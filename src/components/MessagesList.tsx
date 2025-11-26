import { useEffect, useRef } from 'react'
import { useAppSelector } from '../store/hooks'
import type { ChatMessage } from '../types'

const statusLabels: Record<ChatMessage['status'], string> = {
  pending: 'Pending',
  sent: 'Sent',
  failed: 'Failed',
}

const statusColors: Record<ChatMessage['status'], string> = {
  pending: 'bg-amber-100 text-amber-800',
  sent: 'bg-emerald-100 text-emerald-800',
  failed: 'bg-rose-100 text-rose-800',
}

export function MessagesList() {
  const messages = useAppSelector((state) => state.chat.messages)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4 bg-gradient-to-b from-white/60 via-white/30 to-white/60">
      {messages.length === 0 ? (
        <div className="flex h-full items-center justify-center text-center text-slate-500 font-semibold tracking-wide">
          No messages yet. Start a conversation!
        </div>
      ) : (
        messages.map((message, index) => (
          <MessageItem key={message.serverId || message.clientId || index} message={message} />
        ))
      )}
      <div ref={messagesEndRef} />
    </div>
  )
}

function MessageItem({ message }: { message: ChatMessage }) {
  const isAgent = message.from === 'agent'

  return (
    <div className={`flex ${isAgent ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-lg ${
          isAgent
            ? 'bg-gradient-to-br from-violet-400 to-indigo-400 text-white shadow-violet-400/30'
            : 'bg-white text-slate-900 border border-slate-200 shadow-slate-900/10'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="text-xs font-semibold mb-1 opacity-80 uppercase tracking-wide">
              {isAgent ? 'Agent' : 'User'}
            </div>
            <div className="text-sm leading-relaxed">{message.content}</div>
          </div>
        </div>
        <div className="flex items-center justify-between mt-2 gap-2">
          <span className={`text-[11px] ${isAgent ? 'text-white/80' : 'text-slate-600'}`}>
            {new Date(message.createdAt).toLocaleTimeString()}
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusColors[message.status]}`}
          >
            {statusLabels[message.status]}
          </span>
        </div>
        {message.errorReason && (
          <div className={`mt-1 text-xs font-semibold ${isAgent ? 'text-white' : 'text-rose-600'}`}>
            Error: {message.errorReason}
          </div>
        )}
      </div>
    </div>
  )
}
