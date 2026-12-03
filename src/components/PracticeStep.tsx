import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import type { Participant, Workshop, CopilotMessage } from '../types'
import { getPromptByArea } from '../data/prompts'
import { Copy, Send, Trash2, AlertCircle, Loader2, Sparkles } from 'lucide-react'

interface PracticeStepProps {
  participant: Participant
  workshop: Workshop
  onNext: () => void
}

export default function PracticeStep({ participant, workshop, onNext }: PracticeStepProps) {
  const [messages, setMessages] = useState<CopilotMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showRefinement, setShowRefinement] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const areaPrompt = getPromptByArea(participant.area)

  useEffect(() => {
    loadMessages()
    subscribeToMessages()
  }, [participant.id])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadMessages = async () => {
    const { data } = await supabase
      .from('copilot_messages')
      .select('*')
      .eq('participant_id', participant.id)
      .order('created_at', { ascending: true })

    if (data) {
      setMessages(data)
    }
  }

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`copilot_messages:${participant.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'copilot_messages',
          filter: `participant_id=eq.${participant.id}`,
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new as CopilotMessage])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      alert('Prompt copiado!')
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const sendToChat = (text: string) => {
    setInput(text)
  }

  const clearChat = async () => {
    if (!confirm('Limpar toda a conversa?')) return

    await supabase
      .from('copilot_messages')
      .delete()
      .eq('participant_id', participant.id)

    setMessages([])
  }

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    if (!workshop.copilot_enabled) {
      alert('O Simulador de Copilot está desativado. Use o Copilot oficial da Microsoft para praticar!')
      return
    }

    setError('')
    setLoading(true)

    try {
      // Save user message
      const { data: userMessage } = await supabase
        .from('copilot_messages')
        .insert({
          workshop_id: workshop.id,
          participant_id: participant.id,
          role: 'user',
          content: input.trim(),
          area: participant.area,
        })
        .select()
        .single()

      if (!userMessage) throw new Error('Failed to save message')

      // Update prompt count
      await supabase
        .from('participants')
        .update({
          prompt_count: participant.prompt_count + 1,
          last_seen_at: new Date().toISOString(),
        })
        .eq('id', participant.id)

      // Build messages array for API
      const apiMessages = [
        ...messages.map(m => ({ role: m.role, content: m.content })),
        { role: 'user' as const, content: input.trim() },
      ]

      // Call Netlify function
      const response = await fetch('/.netlify/functions/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          area: participant.area,
          workshopCode: workshop.code,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Erro ao chamar a API')
      }

      const data = await response.json()

      // Save assistant message
      await supabase
        .from('copilot_messages')
        .insert({
          workshop_id: workshop.id,
          participant_id: participant.id,
          role: 'assistant',
          content: data.message,
          area: participant.area,
        })

      setInput('')
      setShowRefinement(true)
    } catch (err: any) {
      console.error('Send message error:', err)
      setError(err.message || 'Erro ao enviar mensagem')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (!areaPrompt) {
    return <div>Área não encontrada</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Prática com Simulador de Copilot
        </h2>
        <p className="text-lg text-gray-600">
          Use os prompts PACE prontos ou crie os seus. Teste à vontade!
        </p>
      </div>

      {/* Warning banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>🔒 Ambiente de prática:</strong> Dados 100% fictícios (MedLog Distribuidora). Nunca cole dados reais da empresa sem mascarar CPF, CID e outras informações sensíveis.
        </p>
      </div>

      {/* Split screen layout */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Prompts */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              📝 Prompt PACE - {areaPrompt.title}
            </h3>
            <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 whitespace-pre-wrap mb-4 max-h-96 overflow-y-auto">
              {areaPrompt.primaryPrompt}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => copyToClipboard(areaPrompt.primaryPrompt)}
                className="btn-secondary flex-1 flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copiar prompt
              </button>
              <button
                onClick={() => sendToChat(areaPrompt.primaryPrompt)}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Enviar para Copilot
              </button>
            </div>
          </div>

          {showRefinement && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                🔄 2º Pedido (Refinamento)
              </h3>
              <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 whitespace-pre-wrap mb-4">
                {areaPrompt.refinementPrompt}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => copyToClipboard(areaPrompt.refinementPrompt)}
                  className="btn-secondary flex-1 flex items-center justify-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  Copiar
                </button>
                <button
                  onClick={() => sendToChat(areaPrompt.refinementPrompt)}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Enviar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Copilot Simulator */}
        <div className="card flex flex-col h-[600px]">
          <div className="flex items-center justify-between mb-4 pb-4 border-b">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-dna-pink" />
              <h3 className="text-lg font-semibold text-gray-900">
                Simulador de Copilot
              </h3>
            </div>
            <button
              onClick={clearChat}
              className="text-gray-500 hover:text-red-600 transition-colors"
              title="Limpar conversa"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>

          {!workshop.copilot_enabled && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-yellow-800">
                <strong>⚠️</strong> Simulador desativado. Use o Copilot oficial da Microsoft para praticar!
              </p>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto mb-4 space-y-3">
            {messages.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Sparkles className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>Envie um prompt para começar</p>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-dna-pink text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg p-3">
                  <Loader2 className="w-5 h-5 text-gray-500 animate-spin" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Input */}
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Digite sua mensagem..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-dna-pink focus:border-transparent resize-none"
              rows={2}
              disabled={loading || !workshop.copilot_enabled}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading || !workshop.copilot_enabled}
              className="btn-primary px-6"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Next button */}
      <div className="flex justify-end">
        <button onClick={onNext} className="btn-primary">
          Continuar para Armadilhas
        </button>
      </div>
    </div>
  )
}
