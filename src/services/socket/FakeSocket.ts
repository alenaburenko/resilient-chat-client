import type { ISocket, FakeSocketConfig } from './types'
import type { ConnectionStatus, ServerMessageEvent } from '../../types'

type Timeout = ReturnType<typeof setTimeout>

export function createFakeSocket(config: FakeSocketConfig = {}): ISocket {
  const serverEventListeners = new Set<(event: ServerMessageEvent) => void>()
  const statusListeners = new Set<(status: ConnectionStatus) => void>()
  const pendingMessages = new Map<
    string,
    { clientId: string; content: string; timeoutId: Timeout }
  >()

  const settings: Required<FakeSocketConfig> = {
    disconnectProbability: config.disconnectProbability ?? 0.1,
    errorProbability: config.errorProbability ?? 0.05,
    ackDelay: config.ackDelay ?? { min: 100, max: 500 },
    disconnectCheckInterval: config.disconnectCheckInterval ?? { min: 5000, max: 10000 },
    incomingMessageInterval: config.incomingMessageInterval ?? { min: 2000, max: 5000 },
  }

  let status: ConnectionStatus = 'disconnected'
  let disconnectCheckTimer: Timeout | undefined
  let incomingMessageTimer: Timeout | undefined

  const updateStatus = (nextStatus: ConnectionStatus) => {
    if (status !== nextStatus) {
      status = nextStatus
      notifyStatusListeners(status)
    }
  }

  const clearPendingMessages = () => {
    pendingMessages.forEach(({ timeoutId }) => clearTimeout(timeoutId))
    pendingMessages.clear()
  }

  const getRandomDelay = (delay: number | { min: number; max: number }) => {
    if (typeof delay === 'number') return delay
    return Math.floor(Math.random() * (delay.max - delay.min + 1)) + delay.min
  }

  const notifyServerEventListeners = (event: ServerMessageEvent) => {
    serverEventListeners.forEach((listener) => {
      try {
        listener(event)
      } catch (error) {
        console.error('Error in server event listener:', error)
      }
    })
  }

  const notifyStatusListeners = (nextStatus: ConnectionStatus) => {
    statusListeners.forEach((listener) => {
      try {
        listener(nextStatus)
      } catch (error) {
        console.error('Error in status listener:', error)
      }
    })
  }

  const handleMessageResponse = (payload: { clientId: string; content: string }) => {
    const shouldError = Math.random() < settings.errorProbability
    if (shouldError) {
      notifyServerEventListeners({
        type: 'error',
        clientId: payload.clientId,
        reason: 'Server error: message processing failed',
      })
      return
    }

    notifyServerEventListeners({
      type: 'ack',
      clientId: payload.clientId,
      serverId: `server-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    })
  }

  const stopIncomingMessages = () => {
    if (incomingMessageTimer) {
      clearTimeout(incomingMessageTimer)
      incomingMessageTimer = undefined
    }
  }

  const startIncomingMessages = () => {
    stopIncomingMessages()

    const scheduleNextMessage = () => {
      const interval = getRandomDelay(settings.incomingMessageInterval)
      incomingMessageTimer = setTimeout(() => {
        if (status === 'connected') {
          const cannedMessages = [
            'Hi, I have a question about my order.',
            'Can you explain the pricing again?',
            'I want to update my delivery address.',
            'When should I expect the shipment?',
            'Thanks, that makes sense now.',
          ]

          notifyServerEventListeners({
            type: 'incoming',
            serverId: `incoming-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            content: cannedMessages[Math.floor(Math.random() * cannedMessages.length)],
            createdAt: new Date().toISOString(),
          })

          scheduleNextMessage()
        }
      }, interval)
    }

    scheduleNextMessage()
  }

  const stopDisconnectCheck = () => {
    if (disconnectCheckTimer) {
      clearTimeout(disconnectCheckTimer)
      disconnectCheckTimer = undefined
    }
  }

  const startDisconnectCheck = () => {
    stopDisconnectCheck()

    const scheduleNextCheck = () => {
      const interval = getRandomDelay(settings.disconnectCheckInterval)
      disconnectCheckTimer = setTimeout(() => {
        if (status === 'connected' && Math.random() < settings.disconnectProbability) {
          updateStatus('disconnected')
          stopIncomingMessages()
          clearPendingMessages()

          // Auto-reconnect after a delay
          setTimeout(() => {
            if (status === 'disconnected') {
              connect()
            }
          }, 2000)
        } else if (status === 'connected') {
          scheduleNextCheck()
        }
      }, interval)
    }

    scheduleNextCheck()
  }

  const connect = () => {
    if (status === 'connected' || status === 'connecting') return
    updateStatus('connecting')

    setTimeout(() => {
      updateStatus('connected')
      startDisconnectCheck()
      startIncomingMessages()
    }, 500)
  }

  const disconnect = () => {
    updateStatus('disconnected')
    stopDisconnectCheck()
    stopIncomingMessages()
    clearPendingMessages()
  }

  const sendMessage = (payload: { clientId: string; content: string }) => {
    if (status !== 'connected') {
      console.warn('Cannot send message: not connected')
      return
    }

    const delay = getRandomDelay(settings.ackDelay)
    const timeoutId = setTimeout(() => {
      handleMessageResponse(payload)
      pendingMessages.delete(payload.clientId)
    }, delay)

    pendingMessages.set(payload.clientId, { ...payload, timeoutId })
  }

  const subscribeToServerEvents = (listener: (event: ServerMessageEvent) => void) => {
    serverEventListeners.add(listener)
    return () => {
      serverEventListeners.delete(listener)
    }
  }

  const subscribeToStatusChanges = (listener: (status: ConnectionStatus) => void) => {
    statusListeners.add(listener)
    return () => {
      statusListeners.delete(listener)
    }
  }

  return {
    getStatus: () => status,
    connect,
    disconnect,
    sendMessage,
    subscribeToServerEvents,
    subscribeToStatusChanges,
  }
}
