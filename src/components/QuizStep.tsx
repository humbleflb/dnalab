import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Participant, QuizAnswer } from '../types'
import { QUIZ_QUESTIONS } from '../data/quiz'
import { Brain, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'

interface QuizStepProps {
  participant: Participant
  onNext: () => void
}

export default function QuizStep({ participant, onNext }: QuizStepProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswer[]>([])
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [quizCompleted, setQuizCompleted] = useState(false)

  useEffect(() => {
    const savedAnswers = participant.quiz_answers as QuizAnswer[] | null
    if (savedAnswers && Array.isArray(savedAnswers) && savedAnswers.length === QUIZ_QUESTIONS.length) {
      setAnswers(savedAnswers)
      setQuizCompleted(true)
    }
  }, [participant])

  const question = QUIZ_QUESTIONS[currentQuestion]

  const handleAnswer = async () => {
    if (selectedAnswer === null) return

    const correct = selectedAnswer === question.correctAnswer
    const newAnswer: QuizAnswer = {
      question: question.id,
      answer: selectedAnswer,
      correct,
    }

    const newAnswers = [...answers, newAnswer]
    setAnswers(newAnswers)
    setShowFeedback(true)

    // If last question, save final score
    if (currentQuestion === QUIZ_QUESTIONS.length - 1) {
      const score = newAnswers.filter(a => a.correct).length
      await supabase
        .from('participants')
        .update({
          quiz_answers: newAnswers,
          quiz_score: score,
          last_seen_at: new Date().toISOString(),
        })
        .eq('id', participant.id)

      setQuizCompleted(true)
    }
  }

  const handleNext = () => {
    setSelectedAnswer(null)
    setShowFeedback(false)
    if (currentQuestion < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const score = answers.filter(a => a.correct).length

  if (quizCompleted) {
    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
            score === 3 ? 'bg-green-100' : score === 2 ? 'bg-yellow-100' : 'bg-orange-100'
          }`}>
            <Brain className={`w-10 h-10 ${
              score === 3 ? 'text-green-600' : score === 2 ? 'text-yellow-600' : 'text-orange-600'
            }`} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Quiz Concluído!
          </h2>
          <p className="text-2xl text-gray-600 mb-2">
            Você acertou <strong className="text-dna-pink">{score} de {QUIZ_QUESTIONS.length}</strong>
          </p>
          <p className="text-gray-600">
            {score === 3
              ? '🎉 Excelente! Você dominou os conceitos!'
              : score === 2
              ? '👍 Muito bem! Você já está pronto para aplicar no dia a dia!'
              : '👏 Bom começo! Revise o material para fixar os conceitos.'}
          </p>
        </div>

        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Respostas</h3>
          <div className="space-y-4">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const userAnswer = answers[idx]
              const correct = userAnswer.correct

              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-lg border-2 ${
                    correct ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
                  }`}
                >
                  <div className="flex items-start gap-3 mb-2">
                    {correct ? (
                      <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-2">{q.question}</p>
                      <p className="text-sm text-gray-700">
                        <strong>Sua resposta:</strong> {q.options[userAnswer.answer]}
                      </p>
                      {!correct && (
                        <p className="text-sm text-gray-700 mt-1">
                          <strong>Resposta correta:</strong> {q.options[q.correctAnswer]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button onClick={onNext} className="btn-primary">
            Continuar para Pesquisa de Satisfação
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Quiz Relâmpago
        </h2>
        <p className="text-lg text-gray-600">
          3 perguntas rápidas para validar o aprendizado. Você recebe feedback imediato!
        </p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2">
        {QUIZ_QUESTIONS.map((_, idx) => (
          <div
            key={idx}
            className={`flex-1 h-2 rounded-full ${
              idx < currentQuestion
                ? 'bg-green-500'
                : idx === currentQuestion
                ? 'bg-dna-pink'
                : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      {/* Question */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-6 h-6 text-dna-pink" />
          <span className="text-sm font-medium text-gray-600">
            Pergunta {currentQuestion + 1} de {QUIZ_QUESTIONS.length}
          </span>
        </div>

        <h3 className="text-xl font-semibold text-gray-900 mb-6">
          {question.question}
        </h3>

        <div className="space-y-3 mb-6">
          {question.options.map((option, idx) => (
            <label
              key={idx}
              className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedAnswer === idx
                  ? 'border-dna-pink bg-pink-50'
                  : 'border-gray-200 hover:border-dna-pink-light'
              } ${showFeedback && 'pointer-events-none opacity-60'}`}
            >
              <input
                type="radio"
                name="answer"
                checked={selectedAnswer === idx}
                onChange={() => setSelectedAnswer(idx)}
                className="mt-1 w-5 h-5 text-dna-pink focus:ring-dna-pink"
                disabled={showFeedback}
              />
              <span className="flex-1 text-gray-900">{option}</span>
            </label>
          ))}
        </div>

        {showFeedback && (
          <div
            className={`p-4 rounded-lg border-2 mb-6 ${
              selectedAnswer === question.correctAnswer
                ? 'border-green-500 bg-green-50'
                : 'border-red-500 bg-red-50'
            }`}
          >
            <div className="flex items-start gap-3">
              {selectedAnswer === question.correctAnswer ? (
                <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className={`font-semibold mb-2 ${
                  selectedAnswer === question.correctAnswer ? 'text-green-900' : 'text-red-900'
                }`}>
                  {selectedAnswer === question.correctAnswer ? 'Correto!' : 'Ops, não foi dessa vez!'}
                </p>
                <p className="text-sm text-gray-700">{question.explanation}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3">
          {!showFeedback && (
            <button
              onClick={handleAnswer}
              disabled={selectedAnswer === null}
              className="btn-primary"
            >
              Confirmar Resposta
            </button>
          )}
          {showFeedback && (
            <button onClick={handleNext} className="btn-primary">
              {currentQuestion < QUIZ_QUESTIONS.length - 1 ? 'Próxima Pergunta' : 'Ver Resultado'}
            </button>
          )}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-800">
          Leia com calma e escolha a opção que melhor reflete as boas práticas do workshop.
        </p>
      </div>
    </div>
  )
}
