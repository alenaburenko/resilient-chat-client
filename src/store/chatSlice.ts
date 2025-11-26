import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { ChatState, ChatMessage, ConnectionStatus } from '../types'
import { v4 as uuidv4 } from 'uuid'

const initialState: ChatState = {
  connectionStatus: 'disconnected',
  messages: [],
  outgoingQueue: [],
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    updateConnectionStatus: (state, action: PayloadAction<ConnectionStatus>) => {
      state.connectionStatus = action.payload
    },

    sendMessage: (state, action: PayloadAction<string>) => {
      const clientId = uuidv4()
      const newMessage: ChatMessage = {
        clientId,
        from: 'agent',
        content: action.payload,
        createdAt: new Date().toISOString(),
        status: 'pending',
      }

      state.messages.push(newMessage)
      state.outgoingQueue.push(clientId)
    },

    handleAck: (state, action: PayloadAction<{ clientId: string; serverId: string }>) => {
      const { clientId, serverId } = action.payload
      const message = state.messages.find((msg) => msg.clientId === clientId)

      if (message) {
        message.status = 'sent'
        message.serverId = serverId
      }

      // Remove from queue (idempotent)
      state.outgoingQueue = state.outgoingQueue.filter((id) => id !== clientId)
    },

    handleError: (state, action: PayloadAction<{ clientId: string; reason: string }>) => {
      const { clientId, reason } = action.payload
      const message = state.messages.find((msg) => msg.clientId === clientId)

      if (message) {
        message.status = 'failed'
        message.errorReason = reason
      }

      // Remove from queue
      state.outgoingQueue = state.outgoingQueue.filter((id) => id !== clientId)
    },

    handleIncoming: (
      state,
      action: PayloadAction<{ serverId: string; content: string; createdAt: string }>
    ) => {
      const { serverId, content, createdAt } = action.payload
      const newMessage: ChatMessage = {
        serverId,
        from: 'user',
        content,
        createdAt,
        status: 'sent',
      }

      state.messages.push(newMessage)
    },
  },
})

export const { updateConnectionStatus, sendMessage, handleAck, handleError, handleIncoming } =
  chatSlice.actions

export default chatSlice.reducer
