import { describe, expect, it } from 'vitest'
import chatReducer, { handleAck, handleError, sendMessage } from '../store/chatSlice'
import type { ChatState } from '../types'

const baseState: ChatState = {
  connectionStatus: 'disconnected',
  messages: [],
  outgoingQueue: [],
}

describe('chatSlice reducers', () => {
  it('queues a new outgoing message as pending', () => {
    const content = 'Hello offline'
    const nextState = chatReducer(baseState, sendMessage(content))

    expect(nextState.messages).toHaveLength(1)
    expect(nextState.messages[0]).toMatchObject({
      content,
      from: 'agent',
      status: 'pending',
    })
    expect(nextState.outgoingQueue).toHaveLength(1)
    expect(nextState.outgoingQueue[0]).toBe(nextState.messages[0].clientId)
  })

  it('marks message as sent and removes it from queue on ack', () => {
    const pendingState: ChatState = chatReducer(baseState, sendMessage('Hi'))
    const clientId = pendingState.outgoingQueue[0]

    const acked = chatReducer(pendingState, handleAck({ clientId, serverId: 'server-1' }))

    expect(acked.messages[0].status).toBe('sent')
    expect(acked.messages[0].serverId).toBe('server-1')
    expect(acked.outgoingQueue).toEqual([])
  })

  it('marks message as failed and removes it from queue on error', () => {
    const pendingState: ChatState = chatReducer(baseState, sendMessage('Oops'))
    const clientId = pendingState.outgoingQueue[0]

    const errored = chatReducer(pendingState, handleError({ clientId, reason: 'Server error' }))

    expect(errored.messages[0].status).toBe('failed')
    expect(errored.messages[0].errorReason).toBe('Server error')
    expect(errored.outgoingQueue).toEqual([])
  })
})
