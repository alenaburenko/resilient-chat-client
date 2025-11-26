export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected'

export type MessageStatus = 'pending' | 'sent' | 'failed'

export type ServerMessageEvent =
  | {
      type: 'ack'
      clientId: string // echoes the client's temporary id
      serverId: string // definitive id from "server"
    }
  | {
      type: 'error'
      clientId: string
      reason: string
    }
  | {
      type: 'incoming'
      serverId: string
      content: string
      createdAt: string // ISO string
    }

export interface ChatMessage {
  clientId?: string // only for messages originating from this client
  serverId?: string // authoritative id from "server"
  from: 'agent' | 'user'
  content: string
  createdAt: string // ISO string
  status: MessageStatus
  errorReason?: string // only present when status is 'failed'
}

export interface ChatState {
  connectionStatus: ConnectionStatus
  messages: ChatMessage[]
  // Array of clientIds for messages that should be (re)sent when possible
  outgoingQueue: string[]
}

export interface SendMessagePayload {
  clientId: string
  content: string
}
