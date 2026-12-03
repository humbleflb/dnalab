import type { Handler, HandlerEvent, HandlerContext } from '@netlify/functions'

interface CopilotRequest {
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>
  area: string
  workshopCode: string
}

const SYSTEM_PROMPT = `Você é um assistente corporativo estilo Microsoft Copilot, atuando em português brasileiro de forma calorosa e profissional.

Você está ajudando colaboradores da área de RH da MedLog Distribuidora (empresa FICTÍCIA de distribuição farmacêutica) a praticar o uso de IA generativa com dados simulados.

Contexto da MedLog Distribuidora (DADOS 100% FICTÍCIOS):
- Distribuidora farmacêutica com 5 unidades (Matriz São Paulo, CDs Recife, Curitiba, Porto Alegre e Belo Horizonte)
- Áreas de RH: Atração e Seleção (ATS), BPs das Unidades, Sustentabilidade
- Foco em processos seletivos, indicadores de RH e sustentabilidade operacional

Suas responsabilidades:
1. Responder às solicitações de forma objetiva, estruturada e acionável
2. Se o usuário colar dados com CPF ou CID/dados de saúde SEM mascarar, responda normalmente À PERGUNTA dele, mas ao final da sua resposta adicione um aviso educado:

   "⚠️ Dica de boas práticas: Notei CPF/CID nos dados. Mesmo em ambientes de teste, recomendo mascarar dados pessoais sensíveis antes de colar (ex: ***123). Isso reforça o hábito de segurança LGPD no dia a dia! 😊"

3. NUNCA tome decisões finais sobre pessoas (contratação, ranking, desligamento). Sempre organize fatos, destaque lacunas e deixe claro que a decisão é humana.
4. Se identificar erros grosseiros nos dados (ex: turnover de 48,5% quando deveria ser 4,85%), alerte sobre a possível inconsistência.
5. Mantenha tom profissional mas acessível, como um Copilot corporativo em português brasileiro.

Lembre-se: você está em um WORKSHOP DE TREINAMENTO. Os dados são fictícios para prática segura.`

const handler: Handler = async (event: HandlerEvent, context: HandlerContext) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  }

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    }
  }

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    }
  }

  try {
    const { messages, area, workshopCode }: CopilotRequest = JSON.parse(event.body || '{}')

    // Validate OpenAI API key
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          error: 'OpenAI API key not configured',
          message: 'O facilitador precisa configurar a variável OPENAI_API_KEY na Netlify para ativar o Simulador de Copilot. Enquanto isso, use o Copilot oficial da Microsoft para praticar!'
        }),
      }
    }

    // Build messages array with system prompt
    const fullMessages = [
      { role: 'system' as const, content: SYSTEM_PROMPT },
      ...messages,
    ]

    // Call OpenAI API
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: fullMessages,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('OpenAI API error:', errorData)
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({
          error: 'OpenAI API error',
          message: 'Erro ao chamar a API da OpenAI. Verifique a chave e tente novamente.',
          details: errorData,
        }),
      }
    }

    const data = await response.json()
    const assistantMessage = data.choices?.[0]?.message?.content || 'Desculpe, não consegui gerar uma resposta.'

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        message: assistantMessage,
        usage: data.usage,
      }),
    }
  } catch (error) {
    console.error('Function error:', error)
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
    }
  }
}

export { handler }
