import { useSocket } from './hooks/useSocket'
import { Header } from './components/Header'
import { MessagesList } from './components/MessagesList'
import { InputArea } from './components/InputArea'
import { DebugPanel } from './components/DebugPanel'

function App() {
  const { connect, disconnect } = useSocket()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50 to-purple-100 text-slate-900">
      <div className="flex flex-col max-w-5xl mx-auto h-screen lg:h-[92vh] px-4 sm:px-6 py-6 gap-4">
        <div className="flex flex-col flex-1 bg-white/80 backdrop-blur-xl border border-white/60 rounded-3xl shadow-2xl overflow-hidden">
          <Header onConnect={connect} onDisconnect={disconnect} />
          <MessagesList />
          <InputArea />
        </div>
        <DebugPanel />
      </div>
    </div>
  )
}

export default App
