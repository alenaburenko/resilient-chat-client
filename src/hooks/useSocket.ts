import { useEffect, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { updateConnectionStatus, handleAck, handleError, handleIncoming } from '../store/chatSlice'
import { createFakeSocket } from '../services/socket/FakeSocket'
import type { FakeSocketConfig, ISocket } from '../services/socket/types'
import type { ChatMessage, ConnectionStatus } from '../types'

// Compute which messages should be sent for the current connection status.
// Mutates sentMessages to remember what was already sent in this connection.
export function collectPendingPayloads(
  status: ConnectionStatus,
  queuedMessages: ChatMessage[],
  queue: string[],
  sentMessages: Set<string>
) {
  if (status !== 'connected') {
    return []
  }

  const payloads: Array<{ clientId: string; content: string }> = []

  queue.forEach((clientId) => {
    if (sentMessages.has(clientId)) return
    const message = queuedMessages.find((msg) => msg.clientId === clientId)

    if (message && message.status === 'pending' && message.clientId) {
      payloads.push({ clientId: message.clientId, content: message.content })
      sentMessages.add(clientId)
    }
  })

  return payloads
}

export function useSocket() {
  const dispatch = useAppDispatch()
  const socketRef = useRef<ISocket | null>(null)
  const outgoingQueue = useAppSelector((state) => state.chat.outgoingQueue)
  const messages = useAppSelector((state) => state.chat.messages)
  const connectionStatus = useAppSelector((state) => state.chat.connectionStatus)

  useEffect(() => {
    const socketConfig: FakeSocketConfig = {}
    const toNumber = (value: string | undefined) => {
      const parsed = Number(value)
      return Number.isFinite(parsed) ? parsed : undefined
    }

    const errorProbability = toNumber(import.meta.env.VITE_SOCKET_ERROR_PROB)
    const disconnectProbability = toNumber(import.meta.env.VITE_SOCKET_DISCONNECT_PROB)

    if (errorProbability !== undefined) {
      socketConfig.errorProbability = errorProbability
    }
    if (disconnectProbability !== undefined) {
      socketConfig.disconnectProbability = disconnectProbability
    }

    // Initialize socket
    socketRef.current = createFakeSocket(socketConfig)

    const socket = socketRef.current

    // Subscribe to status changes
    const unsubscribeStatus = socket.subscribeToStatusChanges((status) => {
      dispatch(updateConnectionStatus(status))
    })

    // Subscribe to server events
    const unsubscribeEvents = socket.subscribeToServerEvents((event) => {
      switch (event.type) {
        case 'ack':
          dispatch(handleAck({ clientId: event.clientId, serverId: event.serverId }))
          break
        case 'error':
          dispatch(handleError({ clientId: event.clientId, reason: event.reason }))
          break
        case 'incoming':
          dispatch(
            handleIncoming({
              serverId: event.serverId,
              content: event.content,
              createdAt: event.createdAt,
            })
          )
          break
      }
    })

    return () => {
      unsubscribeStatus()
      unsubscribeEvents()
      socket.disconnect()
    }
  }, [dispatch])

  // Track which messages have been sent to avoid duplicates
  const sentMessagesRef = useRef<Set<string>>(new Set())

  // Clear sent cache when we lose connection so queued messages can retry
  useEffect(() => {
    if (connectionStatus !== 'connected') {
      sentMessagesRef.current.clear()
    }
  }, [connectionStatus])

  // Send new messages when they're added to queue and we're connected
  useEffect(() => {
    const socket = socketRef.current
    if (!socket) return

    const payloads = collectPendingPayloads(
      connectionStatus,
      messages,
      outgoingQueue,
      sentMessagesRef.current
    )

    payloads.forEach((payload) => socket.sendMessage(payload))
  }, [messages, outgoingQueue, connectionStatus])

  // Clean up sent messages ref when they're removed from queue
  useEffect(() => {
    // Remove clientIds from sentMessagesRef that are no longer in queue
    const queueSet = new Set(outgoingQueue)
    sentMessagesRef.current.forEach((clientId) => {
      if (!queueSet.has(clientId)) {
        sentMessagesRef.current.delete(clientId)
      }
    })
  }, [outgoingQueue])

  const connect = () => {
    socketRef.current?.connect()
  }

  const disconnect = () => {
    socketRef.current?.disconnect()
  }

  return {
    connect,
    disconnect,
  }
}
