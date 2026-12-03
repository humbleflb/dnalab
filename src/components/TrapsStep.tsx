import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Participant } from '../types'
import { TRAPS } from '../types'
import { Target, CheckCircle2 } from 'lucide-react'

interface TrapsStepProps {
  participant: Participant
  onNext: () => void
}

export default function TrapsStep({ participant, onNext }: TrapsStepProps) {
  const [selectedTraps, setSelectedTraps] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [practiceCompleted, setPracticeCompleted] = useState(false)

  useEffect(() => {
    setSelectedTraps(participant.traps_found || [])
    setNotes(participant.practice_notes || '')
    setPracticeCompleted(participant.practice_completed)
  }, [participant])

  const toggleTrap = async (trapId: string) => {
    const newTraps = selectedTraps.includes(trapId)
      ? selectedTraps.filter(id => id !== trapId)
      : [...selectedTraps, trapId]

    setSelectedTraps(newTraps)

    await supabase
      .from('participants')
      .update({
        traps_found: newTraps,
        last_seen_at: new Date().toISOString(),
      })
      .eq('id', participant.id)
  }

  const saveNotes = async () => {
    await supabase
      .from('participants')
      .update({
        practice_notes: notes,
        last_seen_at: new Date().toISOString(),
      })
      .eq('id', participant.id)
  }

  const completePractice = async () => {
    await supabase
      .from('participants')
      .update({
        practice_completed: true,
        practice_notes: notes,
        traps_found: selectedTraps,
        last_seen_at: new Date().toISOString(),
      })
      .eq('id', participant.id)

    setPracticeCompleted(true)
  }

  const areaTraps = TRAPS.filter(trap => trap.areas.includes(participant.area))

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Armadilhas Encontradas na Planilha
        </h2>
        <p className="text-lg text-gray-600">
          Marque as armadilhas que você identificou nos dados da MedLog. Isso vai alimentar o debrief ao vivo!
        </p>
      </div>

      {/* Traps grid */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Target className="w-6 h-6 text-dna-pink" />
          Armadilhas da sua área ({participant.area})
        </h3>
        <div className="space-y-3">
          {areaTraps.map((trap) => (
            <label
              key={trap.id}
              className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-all"
            >
              <input
                type="checkbox"
                checked={selectedTraps.includes(trap.id)}
                onChange={() => toggleTrap(trap.id)}
                className="mt-1 w-5 h-5 text-dna-pink rounded focus:ring-dna-pink"
              />
              <div className="flex-1">
                <p className={`font-medium ${selectedTraps.includes(trap.id) ? 'text-dna-pink' : 'text-gray-900'}`}>
                  {trap.label}
                </p>
                <p className="text-sm text-gray-600 mt-1">{trap.description}</p>
              </div>
              {selectedTraps.includes(trap.id) && (
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
              )}
            </label>
          ))}
        </div>
      </div>

      {/* General traps (all areas) */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          Outras Armadilhas (todas as áreas)
        </h3>
        <div className="space-y-3">
          {TRAPS.filter(trap => !trap.areas.includes(participant.area)).map((trap) => (
            <label
              key={trap.id}
              className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-all"
            >
              <input
                type="checkbox"
                checked={selectedTraps.includes(trap.id)}
                onChange={() => toggleTrap(trap.id)}
                className="mt-1 w-5 h-5 text-dna-pink rounded focus:ring-dna-pink"
              />
              <div className="flex-1">
                <p className={`font-medium ${selectedTraps.includes(trap.id) ? 'text-dna-pink' : 'text-gray-900'}`}>
                  {trap.label}
                </p>
                <p className="text-sm text-gray-600 mt-1">{trap.description}</p>
                <p className="text-xs text-gray-500 mt-1">Áreas: {trap.areas.join(', ')}</p>
              </div>
              {selectedTraps.includes(trap.id) && (
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
              )}
            </label>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          📝 Observações Livres (opcional)
        </h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={saveNotes}
          placeholder="Adicione qualquer observação sobre a prática: o que funcionou bem, dúvidas, insights..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-dna-pink focus:border-transparent resize-none"
          rows={4}
        />
      </div>

      {/* Complete practice */}
      <div className="card bg-gradient-to-r from-dna-pink to-dna-pink-light text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">
              {practiceCompleted ? '✅ Prática Concluída!' : '🎯 Concluir Prática'}
            </h3>
            <p className="text-pink-100">
              {practiceCompleted
                ? 'Você registrou suas descobertas. Continue para o Quiz!'
                : 'Marque como concluída para avançar no workshop.'}
            </p>
          </div>
          {!practiceCompleted && (
            <button
              onClick={completePractice}
              className="bg-white text-dna-pink font-semibold py-3 px-6 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Concluir Prática
            </button>
          )}
        </div>
      </div>

      {/* Next button */}
      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={!practiceCompleted}
          className="btn-primary"
        >
          {practiceCompleted ? 'Continuar para Quiz' : 'Conclua a prática para continuar'}
        </button>
      </div>
    </div>
  )
}
