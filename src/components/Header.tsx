import { useAppSelector } from '../store/hooks'
import type { ConnectionStatus } from '../types'

interface HeaderProps {
  onConnect: () => void
  onDisconnect: () => void
}

const statusLabels: Record<ConnectionStatus, string> = {
  connecting: 'Connecting…',
  connected: 'Connected',
  disconnected: 'Disconnected',
}

const statusColors: Record<ConnectionStatus, string> = {
  connecting: 'bg-amber-100 text-amber-800 border border-amber-200',
  connected: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  disconnected: 'bg-rose-100 text-rose-800 border border-rose-200',
}

export function Header({ onConnect, onDisconnect }: HeaderProps) {
  const connectionStatus = useAppSelector((state) => state.chat.connectionStatus)

  const handleToggle = () => {
    if (connectionStatus === 'connected') {
      onDisconnect()
    } else {
      onConnect()
    }
  }

  return (
    <header className="bg-white/70 backdrop-blur px-4 sm:px-6 py-4 border-b border-slate-200/80 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 sm:justify-between">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2 text-sm uppercase tracking-[0.08em] text-slate-600">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-indigo-400 text-lg font-semibold shadow-md shadow-violet-400/30 text-white">
              🤖
            </span>
            <div>
              <div className="text-sm font-semibold text-slate-900">MyChatBot</div>
              <div className="text-xs text-slate-500">Resilient channel</div>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${statusColors[connectionStatus]}`}
          >
            <span className="inline-flex h-2 w-2 rounded-full bg-current opacity-80" />
            {statusLabels[connectionStatus]}
          </span>
        </div>
        <div className="flex w-full sm:w-auto">
          <button
            onClick={handleToggle}
            className={`w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-semibold shadow-lg transition-all text-white ${
              connectionStatus === 'connected'
                ? 'bg-gradient-to-r from-rose-500 to-rose-600 hover:shadow-rose-500/40'
                : 'bg-gradient-to-r from-violet-500 to-indigo-500 hover:shadow-violet-500/40'
            }`}
          >
            {connectionStatus === 'connected' ? 'Disconnect' : 'Connect'}
          </button>
        </div>
      </div>
    </header>
  )
}
