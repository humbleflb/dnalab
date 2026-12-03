import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Participant, Workshop as WorkshopType } from '../types'
import { Sparkles, CheckCircle2 } from 'lucide-react'
import KitStep from '../components/KitStep'
import PracticeStep from '../components/PracticeStep'
import TrapsStep from '../components/TrapsStep'
import QuizStep from '../components/QuizStep'
import NpsStep from '../components/NpsStep'

type Step = 'kit' | 'practice' | 'traps' | 'quiz' | 'nps' | 'complete'

export default function Workshop() {
  const navigate = useNavigate()
  const [, setSession] = useState<any>(null)
  const [participant, setParticipant] = useState<Participant | null>(null)
  const [workshop, setWorkshop] = useState<WorkshopType | null>(null)
  const [currentStep, setCurrentStep] = useState<Step>('kit')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sessionData = localStorage.getItem('dnalab_session')
    if (!sessionData) {
      navigate('/')
      return
    }

    const parsed = JSON.parse(sessionData)
    setSession(parsed)
    loadData(parsed)
  }, [navigate])

  const loadData = async (sessionData: any) => {
    try {
      // Load workshop
      const { data: workshopData } = await supabase
        .from('workshops')
        .select('*')
        .eq('id', sessionData.workshopId)
        .single()

      if (workshopData) {
        setWorkshop(workshopData)
      }

      // Load participant
      const { data: participantData } = await supabase
        .from('participants')
        .select('*')
        .eq('id', sessionData.participantId)
        .single()

      if (participantData) {
        setParticipant(participantData)
        setCurrentStep(participantData.current_step as Step)
      }

      setLoading(false)

      // Subscribe to participant updates
      const channel = supabase
        .channel(`participant:${sessionData.participantId}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'participants',
            filter: `id=eq.${sessionData.participantId}`,
          },
          (payload) => {
            setParticipant(payload.new as Participant)
          }
        )
        .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
    } catch (error) {
      console.error('Error loading data:', error)
      setLoading(false)
    }
  }

  const updateStep = async (step: Step) => {
    if (!participant) return

    await supabase
      .from('participants')
      .update({ 
        current_step: step,
        last_seen_at: new Date().toISOString(),
      })
      .eq('id', participant.id)

    setCurrentStep(step)
  }

  const steps: { id: Step; label: string; completed: boolean }[] = [
    { id: 'kit', label: 'Kit e Mascaramento', completed: currentStep !== 'kit' },
    { id: 'practice', label: 'Prática com Copilot', completed: ['traps', 'quiz', 'nps', 'complete'].includes(currentStep) },
    { id: 'traps', label: 'Armadilhas Encontradas', completed: ['quiz', 'nps', 'complete'].includes(currentStep) },
    { id: 'quiz', label: 'Quiz Relâmpago', completed: ['nps', 'complete'].includes(currentStep) },
    { id: 'nps', label: 'Pesquisa de Satisfação', completed: currentStep === 'complete' },
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Sparkles className="w-12 h-12 text-dna-pink mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!participant || !workshop) {
    return null
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-dna-navy text-white py-4 px-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6" />
            <div>
              <h1 className="text-xl font-bold">DNA Lab</h1>
              <p className="text-sm text-gray-300">{participant.name} · {participant.area}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{workshop.title}</p>
            <p className="text-xs text-gray-300">{workshop.client_name}</p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-b border-gray-200 py-4 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${
                      step.completed
                        ? 'bg-green-500 text-white'
                        : currentStep === step.id
                        ? 'bg-dna-pink text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {step.completed ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
                  </div>
                  <p
                    className={`mt-2 text-xs font-medium text-center hidden md:block ${
                      currentStep === step.id ? 'text-dna-pink' : 'text-gray-600'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`h-1 flex-1 mx-2 ${
                      step.completed ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {currentStep === 'kit' && (
          <KitStep
            participant={participant}
            onNext={() => updateStep('practice')}
          />
        )}
        {currentStep === 'practice' && (
          <PracticeStep
            participant={participant}
            workshop={workshop}
            onNext={() => updateStep('traps')}
          />
        )}
        {currentStep === 'traps' && (
          <TrapsStep
            participant={participant}
            onNext={() => updateStep('quiz')}
          />
        )}
        {currentStep === 'quiz' && (
          <QuizStep
            participant={participant}
            onNext={() => updateStep('nps')}
          />
        )}
        {currentStep === 'nps' && (
          <NpsStep
            participant={participant}
            onComplete={() => updateStep('complete')}
          />
        )}
        {currentStep === 'complete' && (
          <div className="text-center py-16">
            <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Parabéns, {participant.name.split(' ')[0]}! 🎉
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Você concluiu o workshop DNA Lab com sucesso!
            </p>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Obrigado por participar. As práticas e aprendizados de hoje já podem ser aplicados na segunda-feira. Qualquer dúvida, conte com a DNA Educação! 💙
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
