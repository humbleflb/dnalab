export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      workshops: {
        Row: {
          id: string
          code: string
          title: string
          client_name: string
          facilitator_pin: string
          copilot_enabled: boolean
          active_stage: string | null
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          title: string
          client_name: string
          facilitator_pin: string
          copilot_enabled?: boolean
          active_stage?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          title?: string
          client_name?: string
          facilitator_pin?: string
          copilot_enabled?: boolean
          active_stage?: string | null
          created_at?: string
        }
      }
      participants: {
        Row: {
          id: string
          workshop_id: string
          name: string
          area: 'ATS' | 'BPs' | 'Sustentabilidade'
          modality: 'Presencial' | 'Teams'
          current_step: string
          checklist: Json | null
          traps_found: string[] | null
          practice_notes: string | null
          practice_completed: boolean
          quiz_answers: Json | null
          quiz_score: number | null
          nps_score: number | null
          nps_comment: string | null
          prompt_count: number
          last_seen_at: string
          created_at: string
        }
        Insert: {
          id?: string
          workshop_id: string
          name: string
          area: 'ATS' | 'BPs' | 'Sustentabilidade'
          modality: 'Presencial' | 'Teams'
          current_step?: string
          checklist?: Json | null
          traps_found?: string[] | null
          practice_notes?: string | null
          practice_completed?: boolean
          quiz_answers?: Json | null
          quiz_score?: number | null
          nps_score?: number | null
          nps_comment?: string | null
          prompt_count?: number
          last_seen_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          workshop_id?: string
          name?: string
          area?: 'ATS' | 'BPs' | 'Sustentabilidade'
          modality?: 'Presencial' | 'Teams'
          current_step?: string
          checklist?: Json | null
          traps_found?: string[] | null
          practice_notes?: string | null
          practice_completed?: boolean
          quiz_answers?: Json | null
          quiz_score?: number | null
          nps_score?: number | null
          nps_comment?: string | null
          prompt_count?: number
          last_seen_at?: string
          created_at?: string
        }
      }
      copilot_messages: {
        Row: {
          id: string
          workshop_id: string
          participant_id: string
          role: 'user' | 'assistant'
          content: string
          area: string
          created_at: string
        }
        Insert: {
          id?: string
          workshop_id: string
          participant_id: string
          role: 'user' | 'assistant'
          content: string
          area: string
          created_at?: string
        }
        Update: {
          id?: string
          workshop_id?: string
          participant_id?: string
          role?: 'user' | 'assistant'
          content?: string
          area?: string
          created_at?: string
        }
      }
    }
  }
}
