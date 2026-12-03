import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Participant } from '../types'
import { Heart, MessageCircle } from 'lucide-react'

interface NpsStepProps {
  participant: Participant
  onComplete: () => void
}

export default function NpsStep({ participant, onComplete }: NpsStepProps) {
  const [score, setScore] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (participant.nps_score !== null) {
      setScore(participant.nps_score)
      setComment(participant.nps_comment || '')
      setSubmitted(true)
    }
  }, [participant])

  const handleSubmit = async () => {
    if (score === null) {
      alert('Por favor, selecione uma nota de 0 a 10')
      return
    }

    await supabase
      .from('participants')
      .update({
        nps_score: score,
        nps_comment: comment.trim() || null,
        last_seen_at: new Date().toISOString(),
      })
      .eq('id', participant.id)

    setSubmitted(true)
    setTimeout(() => {
      onComplete()
    }, 2000)
  }

  if (submitted) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-pink-100 rounded-full mb-6">
          <Heart className="w-10 h-10 text-dna-pink" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Muito obrigado pelo feedback! 💙
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          Sua opinião é essencial para a DNA Educação continuar evoluindo.
        </p>
        <p className="text-gray-500">
          Redirecionando para a tela final...
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Pesquisa de Satisfação (NPS)
        </h2>
        <p className="text-lg text-gray-600">
          Sua opinião é muito importante para nós! Responda em 1 minuto.
        </p>
      </div>

      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">
          De 0 a 10, quanto você recomendaria este workshop da DNA Educação?
        </h3>

        {/* NPS Scale */}
        <div className="mb-8">
          <div className="grid grid-cols-11 gap-2 mb-3">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
              <button
                key={value}
                onClick={() => setScore(value)}
                className={`aspect-square rounded-lg font-bold text-lg transition-all ${
                  score === value
                    ? 'bg-dna-pink text-white scale-110 shadow-lg'
                    : value <= 6
                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                    : value <= 8
                    ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>😞 Não recomendaria</span>
            <span>😍 Super recomendaria</span>
          </div>
        </div>

        <div className="mb-6">
          <label className="label flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-gray-600" />
            O que mais funcionou ou o que você já quer aplicar na segunda-feira?
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Compartilhe sua experiência (opcional)"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-dna-pink focus:border-transparent resize-none"
            rows={4}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={score === null}
          className="btn-primary w-full"
        >
          {score === null ? 'Selecione uma nota para enviar' : 'Enviar Pesquisa'}
        </button>
      </div>

      <div className="bg-gradient-to-r from-dna-navy to-dna-navy-light text-white rounded-lg p-6 text-center">
        <p className="text-lg font-medium mb-2">
          Obrigado por ter participado do DNA Lab! 🚀
        </p>
        <p className="text-gray-300">
          Leve os aprendizados de hoje para o seu dia a dia e conte com a DNA Educação sempre que precisar!
        </p>
      </div>
    </div>
  )
}
