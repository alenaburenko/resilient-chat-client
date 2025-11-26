import { useAppSelector } from '../store/hooks'

export function DebugPanel() {
  const outgoingQueue = useAppSelector((state) => state.chat.outgoingQueue)

  return (
    <div className="bg-white/70 backdrop-blur-lg border border-slate-200/80 rounded-2xl px-4 py-3 text-slate-800 shadow-lg shadow-black/5">
      <div className="text-xs font-semibold text-slate-700 mb-2 uppercase tracking-[0.08em]">
        Debug: Outgoing Queue
      </div>
      <div className="text-xs text-slate-700">
        {outgoingQueue.length === 0 ? (
          <span className="text-slate-400">Queue is empty</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {outgoingQueue.map((clientId) => (
              <span
                key={clientId}
                className="px-2 py-1 bg-violet-100 border border-violet-200 text-violet-800 rounded font-mono text-[11px]"
              >
                {clientId.substring(0, 8)}...
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="text-xs text-slate-600 mt-1">Count: {outgoingQueue.length}</div>
    </div>
  )
}
