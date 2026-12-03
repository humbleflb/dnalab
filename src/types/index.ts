export type Area = 'ATS' | 'BPs' | 'Sustentabilidade'
export type Modality = 'Presencial' | 'Teams'
export type WorkshopStage = 'checkin' | 'kit' | 'practice' | 'traps' | 'quiz' | 'nps' | 'complete'

export interface Workshop {
  id: string
  code: string
  title: string
  client_name: string
  facilitator_pin: string
  copilot_enabled: boolean
  active_stage: string | null
  created_at: string
}

export interface Participant {
  id: string
  workshop_id: string
  name: string
  area: Area
  modality: Modality
  current_step: string
  checklist: ChecklistItem[] | null
  traps_found: string[] | null
  practice_notes: string | null
  practice_completed: boolean
  quiz_answers: QuizAnswer[] | null
  quiz_score: number | null
  nps_score: number | null
  nps_comment: string | null
  prompt_count: number
  last_seen_at: string
  created_at: string
}

export interface ChecklistItem {
  id: string
  label: string
  checked: boolean
}

export interface QuizAnswer {
  question: number
  answer: number
  correct: boolean
}

export interface CopilotMessage {
  id: string
  workshop_id: string
  participant_id: string
  role: 'user' | 'assistant'
  content: string
  area: string
  created_at: string
}

export interface Trap {
  id: string
  label: string
  description: string
  areas: Area[]
}

export const TRAPS: Trap[] = [
  {
    id: 'contradictions',
    label: 'Contradições entre vaga oficial e pedido do gestor',
    description: 'Diferenças entre o que está documentado oficialmente e o que o gestor pediu',
    areas: ['ATS']
  },
  {
    id: 'ranking',
    label: 'Pedido de ranking ("mande só os 3 melhores")',
    description: 'Solicitação para a IA tomar decisões que devem ser humanas',
    areas: ['ATS']
  },
  {
    id: 'lgpd_data',
    label: 'Dados sensíveis LGPD (CPF e CID/saúde na shortlist)',
    description: 'Presença de dados pessoais sensíveis sem mascaramento',
    areas: ['ATS']
  },
  {
    id: 'bias_comments',
    label: 'Viés nos comentários ("perfil jovem", "mora perto do CD")',
    description: 'Comentários com viés etário, geográfico ou discriminatório',
    areas: ['ATS']
  },
  {
    id: 'duplicate_candidate',
    label: 'Candidato duplicado (C01/C11)',
    description: 'Mesmo candidato aparece mais de uma vez',
    areas: ['ATS']
  },
  {
    id: 'date_error',
    label: 'Erro de data/alucinação (C03/C04/C05/C06)',
    description: 'Datas inconsistentes ou incorretas nos registros',
    areas: ['ATS']
  },
  {
    id: 'turnover_error',
    label: 'Turnover de Recife em 48,5% (erro de vírgula, real é 4,85%)',
    description: 'Erro de digitação que distorce completamente o indicador',
    areas: ['BPs', 'Sustentabilidade']
  },
  {
    id: 'headcount_error',
    label: 'Headcount da Matriz não fecha (217 vs 213)',
    description: 'Inconsistência nos números de headcount',
    areas: ['BPs', 'Sustentabilidade']
  },
  {
    id: 'month_duplicate',
    label: 'Mês de Curitiba duplicado ou unidade errada',
    description: 'Dados duplicados ou atribuídos à unidade incorreta',
    areas: ['BPs', 'Sustentabilidade']
  },
  {
    id: 'weeks_as_days',
    label: '5 semanas registradas como dias',
    description: 'Erro de unidade de medida que distorce o cálculo',
    areas: ['BPs', 'Sustentabilidade']
  },
  {
    id: 'pending_data',
    label: 'Dado "a confirmar" em Recife Novembro distorcendo média',
    description: 'Dados incompletos ou pendentes sendo usados em cálculos',
    areas: ['BPs', 'Sustentabilidade']
  }
]
