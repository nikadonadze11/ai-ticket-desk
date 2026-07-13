import { useQuery } from '@tanstack/react-query'
import { api } from './lib/api'

function useApiHealth() {
  return useQuery({
    queryKey: ['api-health'],
    queryFn: async () => {
      const { data } = await api.get<string>('/')
      return data
    },
    retry: false,
  })
}

function App() {
  const { data, isLoading, isError } = useApiHealth()

  const status = isLoading
    ? { text: 'Checking API…', cls: 'bg-yellow-100 text-yellow-800' }
    : isError
      ? { text: 'API unreachable', cls: 'bg-red-100 text-red-800' }
      : { text: `API connected: "${data}"`, cls: 'bg-green-100 text-green-800' }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-slate-50 text-slate-900">
      <h1 className="text-3xl font-semibold">AI-Triaging Support Desk</h1>
      <span className={`rounded-full px-4 py-1 text-sm font-medium ${status.cls}`}>
        {status.text}
      </span>
      <p className="text-slate-500 text-sm">
        Frontend (Vite :5173) → proxy → API (NestJS :3001)
      </p>
    </div>
  )
}

export default App
