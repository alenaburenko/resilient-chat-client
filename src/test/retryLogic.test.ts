import { describe, expect, it } from 'vitest'
import { collectPendingPayloads } from '../hooks/useSocket'
import type { ChatMessage } from '../types'

const buildPendingState = () => {
  const clientId = 'client-1'
  const messages: ChatMessage[] = [
    {
      clientId,
      from: 'agent',
      content: 'Retry me',
      createdAt: new Date().toISOString(),
      status: 'pending',
    },
  ]

  return { messages, outgoingQueue: [clientId], clientId }
}

describe('retry logic', () => {
  it('does not send when not connected', () => {
    const { messages, outgoingQueue } = buildPendingState()
    const sent = new Set<string>()

    const payloads = collectPendingPayloads('disconnected', messages, outgoingQueue, sent)

    expect(payloads).toEqual([])
    expect(sent.size).toBe(0)
  })

  it('collects pending messages when connected and deduplicates within a session', () => {
    const { messages, outgoingQueue, clientId } = buildPendingState()
    const sent = new Set<string>()

    const firstPass = collectPendingPayloads('connected', messages, outgoingQueue, sent)
    expect(firstPass).toEqual([{ clientId, content: 'Retry me' }])
    expect(sent.has(clientId)).toBe(true)

    const secondPass = collectPendingPayloads('connected', messages, outgoingQueue, sent)
    expect(secondPass).toEqual([]) // already marked as sent
  })

  it('allows retry after sent cache is cleared (simulates reconnect)', () => {
    const { messages, outgoingQueue, clientId } = buildPendingState()
    const sent = new Set<string>([clientId])

    sent.clear() // would happen on disconnect
    const payloads = collectPendingPayloads('connected', messages, outgoingQueue, sent)

    expect(payloads).toEqual([{ clientId, content: 'Retry me' }])
  })
})
