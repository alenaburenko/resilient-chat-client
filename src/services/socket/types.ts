import type { ConnectionStatus, ServerMessageEvent } from '../../types'

export interface ISocket {
  getStatus(): ConnectionStatus

  connect(): void

  disconnect(): void

  sendMessage(payload: { clientId: string; content: string }): void

  subscribeToServerEvents(listener: (event: ServerMessageEvent) => void): () => void

  subscribeToStatusChanges(listener: (status: ConnectionStatus) => void): () => void
}

export interface FakeSocketConfig {
  disconnectProbability?: number

  errorProbability?: number

  ackDelay?: number | { min: number; max: number }

  disconnectCheckInterval?: number | { min: number; max: number }

  incomingMessageInterval?: number | { min: number; max: number }
}
