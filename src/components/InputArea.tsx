import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { useAppDispatch } from '../store/hooks'
import { sendMessage } from '../store/chatSlice'

export function InputArea() {
  const [inputValue, setInputValue] = useState('')
  const dispatch = useAppDispatch()

  const handleSend = () => {
    if (!inputValue.trim()) return

    // Dispatch optimistic update
    dispatch(sendMessage(inputValue.trim()))
    setInputValue('')
  }

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-slate-200/70 bg-white/60 backdrop-blur px-4 sm:px-6 py-4">
      <div className="flex gap-3 items-end">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message... (queued when offline)"
          className="flex-1 px-3 py-2 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white text-slate-900 placeholder:text-slate-400 shadow-inner shadow-slate-900/5 border border-slate-200"
          rows={3}
        />
        <button
          onClick={handleSend}
          disabled={!inputValue.trim()}
          className="px-5 py-2.5 bg-gradient-to-r from-violet-500 to-indigo-500 text-white rounded-xl font-semibold shadow-lg shadow-violet-400/30 hover:shadow-violet-400/50 transition-all disabled:from-slate-500 disabled:to-slate-500 disabled:shadow-none disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>
    </div>
  )
}
