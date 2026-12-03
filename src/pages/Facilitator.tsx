import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Workshop, Participant, Area } from '../types'
import { TRAPS } from '../types'
import {
  Lock,
  Users,
  CheckCircle2,
  MessageSquare,
  Trophy,
  Link as LinkIcon,
  Download,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react'

export default function Facilitator() {
  const [authenticated, setAuthenticated] = useState(false)
  const [code, setCode] = useState('GRUPOSC')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  const [workshop, setWorkshop] = useState<Workshop | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [filterArea, setFilterArea] = useState<Area | 'all'>('all')

  useEffect(() => {
    const authData = sessionStorage.getItem('facilitator_auth')
    if (authData) {
      const { workshopId } = JSON.parse(authData)
      setAuthenticated(true)
      loadDashboard(workshopId)
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const { data, error: loginError } = await supabase
      .from('workshops')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('facilitator_pin', pin)
      .single()

    if (loginError || !data) {
      setError('Código ou PIN incorretos')
      return
    }

    sessionStorage.setItem('facilitator_auth', JSON.stringify({ workshopId: data.id }))
    setAuthenticated(true)
    setWorkshop(data)
    loadDashboard(data.id)
  }

  const loadDashboard = async (workshopId: string) => {
    // Load workshop
    const { data: workshopData } = await supabase
      .from('workshops')
      .select('*')
      .eq('id', workshopId)
      .single()

    if (workshopData) {
      setWorkshop(workshopData)
    }

    // Load participants
    const { data: participantsData } = await supabase
      .from('participants')
      .select('*')
      .eq('workshop_id', workshopId)
      .order('created_at', { ascending: false })

    if (participantsData) {
      setParticipants(participantsData)
    }

    // Subscribe to changes
    const workshopChannel = supabase
      .channel(`workshop:${workshopId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'workshops',
          filter: `id=eq.${workshopId}`,
        },
        (payload) => {
          setWorkshop(payload.new as Workshop)
        }
      )
      .subscribe()

    const participantsChannel = supabase
      .channel(`participants:${workshopId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'participants',
          filter: `workshop_id=eq.${workshopId}`,
        },
        async () => {
          const { data } = await supabase
            .from('participants')
            .select('*')
            .eq('workshop_id', workshopId)
            .order('created_at', { ascending: false })
          if (data) setParticipants(data)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(workshopChannel)
      supabase.removeChannel(participantsChannel)
    }
  }

  const toggleCopilot = async () => {
    if (!workshop) return
    await supabase
      .from('workshops')
      .update({ copilot_enabled: !workshop.copilot_enabled })
      .eq('id', workshop.id)
  }

  const copyRoomLink = () => {
    const link = `${window.location.origin}/sala/${workshop?.code}`
    navigator.clipboard.writeText(link)
    alert('Link copiado!')
  }

  const exportCSV = () => {
    if (!participants.length) return

    const headers = [
      'Nome',
      'Área',
      'Modalidade',
      'Etapa Atual',
      'Prática Concluída',
      'Nº Prompts',
      'Armadilhas Encontradas',
      'Quiz Score',
      'NPS',
    ]

    const rows = participants.map(p => [
      p.name,
      p.area,
      p.modality,
      p.current_step,
      p.practice_completed ? 'Sim' : 'Não',
      p.prompt_count,
      (p.traps_found || []).length,
      p.quiz_score || '-',
      p.nps_score !== null ? p.nps_score : '-',
    ])

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dnalab_${workshop?.code}_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dna-navy via-dna-navy-light to-dna-navy flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-dna-pink rounded-full mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">Painel do Facilitador</h1>
            <p className="text-gray-300">DNA Lab · DNA Educação</p>
          </div>

          <div className="card">
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="label">Código da Sala</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="input-field uppercase"
                  placeholder="Ex: GRUPOSC"
                  required
                />
              </div>

              <div>
                <label className="label">PIN do Facilitador</label>
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="input-field"
                  placeholder="PIN de acesso"
                  required
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button type="submit" className="btn-primary w-full">
                Acessar Painel
              </button>
            </form>
          </div>

          <p className="text-center text-gray-400 text-sm mt-6">
            PIN padrão: DNA2026
          </p>
        </div>
      </div>
    )
  }

  if (!workshop) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Sparkles className="w-12 h-12 text-dna-pink animate-pulse" />
      </div>
    )
  }

  const filteredParticipants = filterArea === 'all'
    ? participants
    : participants.filter(p => p.area === filterArea)

  const stats = {
    total: participants.length,
    completed: participants.filter(p => p.practice_completed).length,
    totalPrompts: participants.reduce((sum, p) => sum + p.prompt_count, 0),
    avgQuiz: participants.filter(p => p.quiz_score !== null).length > 0
      ? (participants.reduce((sum, p) => sum + (p.quiz_score || 0), 0) / participants.filter(p => p.quiz_score !== null).length).toFixed(1)
      : '-',
    avgNps: participants.filter(p => p.nps_score !== null).length > 0
      ? (participants.reduce((sum, p) => sum + (p.nps_score || 0), 0) / participants.filter(p => p.nps_score !== null).length).toFixed(1)
      : '-',
  }

  const trapCounts = TRAPS.map(trap => ({
    trap,
    count: participants.filter(p => (p.traps_found || []).includes(trap.id)).length,
  })).sort((a, b) => b.count - a.count)

  const npsDistribution = {
    promoters: participants.filter(p => p.nps_score !== null && p.nps_score >= 9).length,
    passives: participants.filter(p => p.nps_score !== null && p.nps_score >= 7 && p.nps_score <= 8).length,
    detractors: participants.filter(p => p.nps_score !== null && p.nps_score <= 6).length,
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-dna-navy text-white py-4 px-6 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6" />
              <div>
                <h1 className="text-xl font-bold">Painel do Facilitador</h1>
                <p className="text-sm text-gray-300">{workshop.title} · {workshop.client_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={copyRoomLink}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              >
                <LinkIcon className="w-4 h-4" />
                Copiar Link da Sala
              </button>
              <button
                onClick={exportCSV}
                className="flex items-center gap-2 px-4 py-2 bg-dna-pink hover:bg-dna-pink-light rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                Exportar CSV
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleCopilot}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
            >
              {workshop.copilot_enabled ? (
                <>
                  <ToggleRight className="w-5 h-5 text-green-400" />
                  <span className="text-sm">Simulador Ativado</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5 text-gray-400" />
                  <span className="text-sm">Simulador Desativado</span>
                </>
              )}
            </button>
            <div className="text-sm">
              Código da sala: <strong className="text-dna-pink-light">{workshop.code}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="card">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-dna-pink" />
              <div>
                <p className="text-sm text-gray-600">Participantes</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Prática Concluída</p>
                <p className="text-2xl font-bold">
                  {stats.completed}/{stats.total}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total de Prompts</p>
                <p className="text-2xl font-bold">{stats.totalPrompts}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3">
              <Trophy className="w-8 h-8 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Média Quiz</p>
                <p className="text-2xl font-bold">{stats.avgQuiz}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">NPS Médio</p>
                <p className="text-2xl font-bold">{stats.avgNps}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Area filter */}
        <div className="card mb-6">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Filtrar por área:</span>
            <div className="flex gap-2">
              {['all', 'ATS', 'BPs', 'Sustentabilidade'].map((area) => (
                <button
                  key={area}
                  onClick={() => setFilterArea(area as Area | 'all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    filterArea === area
                      ? 'bg-dna-pink text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {area === 'all' ? 'Todas' : area}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Participants list */}
        <div className="card mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Participantes ({filteredParticipants.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Nome</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Área</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Modalidade</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Etapa</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Prática</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Prompts</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Armadilhas</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Quiz</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">NPS</th>
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.map((p) => (
                  <tr key={p.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm">{p.name}</td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-1 text-xs font-medium bg-dna-pink/10 text-dna-pink rounded">
                        {p.area}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                        p.modality === 'Presencial'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}>
                        {p.modality}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center text-sm">{p.current_step}</td>
                    <td className="py-3 px-4 text-center">
                      {p.practice_completed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600 mx-auto" />
                      ) : (
                        <Minus className="w-5 h-5 text-gray-300 mx-auto" />
                      )}
                    </td>
                    <td className="py-3 px-4 text-center text-sm font-medium">{p.prompt_count}</td>
                    <td className="py-3 px-4 text-center text-sm font-medium">
                      {(p.traps_found || []).length}
                    </td>
                    <td className="py-3 px-4 text-center text-sm font-medium">
                      {p.quiz_score !== null ? `${p.quiz_score}/3` : '-'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {p.nps_score !== null ? (
                        <span className={`inline-flex items-center gap-1 ${
                          p.nps_score >= 9
                            ? 'text-green-600'
                            : p.nps_score >= 7
                            ? 'text-yellow-600'
                            : 'text-red-600'
                        }`}>
                          {p.nps_score}
                          {p.nps_score >= 9 ? (
                            <TrendingUp className="w-4 h-4" />
                          ) : p.nps_score >= 7 ? (
                            <Minus className="w-4 h-4" />
                          ) : (
                            <TrendingDown className="w-4 h-4" />
                          )}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Trap radar */}
        <div className="card mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            🎯 Radar do Debrief: Armadilhas Mais Encontradas
          </h2>
          <div className="space-y-3">
            {trapCounts.slice(0, 10).map(({ trap, count }) => (
              <div key={trap.id}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{trap.label}</span>
                  <span className="text-sm font-bold text-dna-pink">{count} pessoas</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-dna-pink h-3 rounded-full transition-all"
                    style={{ width: `${(count / participants.length) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* NPS distribution */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            📊 Distribuição do NPS
          </h2>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{npsDistribution.promoters}</p>
              <p className="text-sm text-gray-600">Promotores (9-10)</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-yellow-600">{npsDistribution.passives}</p>
              <p className="text-sm text-gray-600">Neutros (7-8)</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-red-600">{npsDistribution.detractors}</p>
              <p className="text-sm text-gray-600">Detratores (0-6)</p>
            </div>
          </div>

          {participants.filter(p => p.nps_comment).length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Comentários</h3>
              <div className="space-y-3">
                {participants
                  .filter(p => p.nps_comment)
                  .map((p) => (
                    <div key={p.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-sm">{p.name}</span>
                        <span className="text-xs text-gray-500">· {p.area}</span>
                        <span className={`ml-auto font-bold ${
                          p.nps_score! >= 9
                            ? 'text-green-600'
                            : p.nps_score! >= 7
                            ? 'text-yellow-600'
                            : 'text-red-600'
                        }`}>
                          {p.nps_score}/10
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{p.nps_comment}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
