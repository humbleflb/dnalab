export interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'Ao colar uma planilha com dados de colaboradores em uma IA corporativa, qual é a prática mais segura em relação à privacidade e LGPD?',
    options: [
      'Colar tudo direto, pois a IA corporativa já é segura por padrão',
      'Mascarar ou remover dados pessoais e sensíveis como CPF e CID mesmo em testes',
      'Avisar no prompt que os dados são confidenciais e pedir sigilo à IA',
      'Usar somente em modo anônimo ou navegação privada'
    ],
    correctAnswer: 1,
    explanation: 'Mesmo em ambientes corporativos, a melhor prática é mascarar ou remover CPF, CID, dados de saúde e outros dados sensíveis ANTES de colar na IA. Isso protege a privacidade das pessoas e reforça a cultura de segurança de dados na empresa.'
  },
  {
    id: 2,
    question: 'No método PACE, qual é a função da letra C?',
    options: [
      'Comando: dar ordens claras e diretas para a IA executar',
      'Contexto: fornecer cenário, regras e dados para a IA não fazer suposições',
      'Checklist: listar todas as tarefas que a IA precisa completar',
      'Crítica: revisar e apontar erros na resposta da IA'
    ],
    correctAnswer: 1,
    explanation: 'C = Contexto. Fornecer o cenário, as regras do negócio e os dados relevantes é essencial para a IA entender o problema sem precisar "chutar" ou fazer suposições. Quanto mais contexto, melhor a qualidade da resposta.'
  },
  {
    id: 3,
    question: 'A IA analisou os candidatos e pediu para você "mandar os 3 melhores em um ranking fechado". Qual é a melhor ação?',
    options: [
      'Seguir a recomendação da IA e enviar os 3 candidatos indicados',
      'Pedir para a IA refazer o ranking com mais critérios técnicos',
      'Usar a IA para organizar fatos e lacunas, mas manter a decisão e avaliação final humana',
      'Ignorar a resposta da IA e fazer tudo manualmente desde o início'
    ],
    correctAnswer: 2,
    explanation: 'A IA é excelente para organizar informações, identificar lacunas e destacar pontos de atenção. Mas decisões sobre pessoas (contratação, promoção, desligamento) devem ser SEMPRE humanas, baseadas em critérios objetivos e contexto completo que só você tem.'
  }
]
