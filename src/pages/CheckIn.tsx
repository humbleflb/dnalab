import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Area, Modality } from '../types'
import { Sparkles } from 'lucide-react'

export default function CheckIn() {
  const navigate = useNavigate()
  const { code: urlCode } = useParams()
  
  const [code, setCode] = useState(urlCode || 'GRUPOSC')
  const [name, setName] = useState('')
  const [area, setArea] = useState<Area>('ATS')
  const [modality, setModality] = useState<Modality>('Presencial')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (urlCode) {
      setCode(urlCode.toUpperCase())
    }
  }, [urlCode])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Validate workshop exists
      const { data: workshop, error: workshopError } = await supabase
        .from('workshops')
        .select('*')
        .eq('code', code.toUpperCase())
        .single()

      if (workshopError || !workshop) {
        setError('Código da sala não encontrado. Verifique com o facilitador.')
        setLoading(false)
        return
      }

      // Create or update participant
      const { data: participant, error: participantError } = await supabase
        .from('participants')
        .insert({
          workshop_id: workshop.id,
          name: name.trim(),
          area,
          modality,
          current_step: 'kit',
          checklist: [],
          traps_found: [],
          practice_completed: false,
          prompt_count: 0,
          last_seen_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (participantError) {
        console.error('Participant error:', participantError)
        setError('Erro ao fazer check-in. Tente novamente.')
        setLoading(false)
        return
      }

      // Save to localStorage
      localStorage.setItem('dnalab_session', JSON.stringify({
        workshopId: workshop.id,
        participantId: participant.id,
        name: name.trim(),
        area,
        modality,
        workshopCode: code.toUpperCase(),
      }))

      // Navigate to workshop
      navigate('/workshop')
    } catch (err) {
      console.error('Check-in error:', err)
      setError('Erro inesperado. Tente novamente.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dna-navy via-dna-navy-light to-dna-navy flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-dna-pink rounded-full mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">DNA Lab</h1>
          <p className="text-gray-300">DNA Educação · Workshop de IA Corporativa</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-5">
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
              <label className="label">Nome Completo</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                placeholder="Seu nome"
                required
              />
            </div>

            <div>
              <label className="label">Sua Área</label>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value as Area)}
                className="input-field"
                required
              >
                <option value="ATS">ATS (Atração e Seleção)</option>
                <option value="BPs">BPs / RH das Unidades</option>
                <option value="Sustentabilidade">Sustentabilidade</option>
              </select>
            </div>

            <div>
              <label className="label">Modalidade</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setModality('Presencial')}
                  className={`py-3 px-4 rounded-lg border-2 transition-all ${
                    modality === 'Presencial'
                      ? 'border-dna-pink bg-pink-50 text-dna-pink font-semibold'
                      : 'border-gray-300 text-gray-700 hover:border-dna-pink'
                  }`}
                >
                  Presencial
                </button>
                <button
                  type="button"
                  onClick={() => setModality('Teams')}
                  className={`py-3 px-4 rounded-lg border-2 transition-all ${
                    modality === 'Teams'
                      ? 'border-dna-pink bg-pink-50 text-dna-pink font-semibold'
                      : 'border-gray-300 text-gray-700 hover:border-dna-pink'
                  }`}
                >
                  Teams
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? 'Entrando...' : 'Entrar no Workshop'}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-400 text-sm mt-6">
          Primeira vez? É só preencher e clicar em Entrar (5 segundos!)
        </p>
      </div>
    </div>
  )
}
