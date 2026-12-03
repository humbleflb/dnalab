import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Participant, ChecklistItem } from '../types'
import { ExternalLink, FileSpreadsheet, FileText, CheckCircle2 } from 'lucide-react'

interface KitStepProps {
  participant: Participant
  onNext: () => void
}

const CHECKLIST_ITEMS: Omit<ChecklistItem, 'checked'>[] = [
  {
    id: 'opened_sheet',
    label: 'Abri a planilha da MedLog Distribuidora',
  },
  {
    id: 'found_area_tab',
    label: 'Fui para a aba da minha área (Pedido_da_Vaga + Shortlist_Candidatos para ATS; Indicadores_Unidade para BPs e Sustentabilidade)',
  },
  {
    id: 'masked_data',
    label: 'Mascarei ou removi CPF, CID/saúde, bairro, salário e nome (usei só o ID)',
  },
  {
    id: 'reviewed_pace',
    label: 'Revisei o método PACE antes de colar',
  },
]

export default function KitStep({ participant, onNext }: KitStepProps) {
  const [checklist, setChecklist] = useState<ChecklistItem[]>([])

  useEffect(() => {
    const savedChecklist = participant.checklist as ChecklistItem[] | null
    if (savedChecklist && Array.isArray(savedChecklist)) {
      setChecklist(savedChecklist)
    } else {
      setChecklist(CHECKLIST_ITEMS.map(item => ({ ...item, checked: false })))
    }
  }, [participant.checklist])

  const toggleItem = async (itemId: string) => {
    const newChecklist = checklist.map(item =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    )
    setChecklist(newChecklist)

    await supabase
      .from('participants')
      .update({ 
        checklist: newChecklist,
        last_seen_at: new Date().toISOString(),
      })
      .eq('id', participant.id)
  }

  const allChecked = checklist.every(item => item.checked)

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Kit e Mascaramento (MedLog Distribuidora)
        </h2>
        <p className="text-lg text-gray-600">
          Baixe os materiais do workshop e prepare os dados para praticar com segurança.
        </p>
      </div>

      {/* Links para materiais */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          📦 Materiais do Workshop
        </h3>
        <div className="space-y-3">
          <a
            href="https://docs.google.com/spreadsheets/d/1kQAXyAWROxSLjbkymB-hEnY98ReqveASOXbbVf3qK94/edit"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-dna-pink hover:bg-pink-50 transition-all"
          >
            <FileSpreadsheet className="w-6 h-6 text-green-600" />
            <div className="flex-1">
              <p className="font-medium text-gray-900">Planilha MedLog (Google Sheets)</p>
              <p className="text-sm text-gray-600">Dados fictícios para prática</p>
            </div>
            <ExternalLink className="w-5 h-5 text-gray-400" />
          </a>

          <a
            href="https://docs.google.com/spreadsheets/d/1B1jmg2MpJBSWjUgdRxnfn6qlFTLJvV0X/edit"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-dna-pink hover:bg-pink-50 transition-all"
          >
            <FileSpreadsheet className="w-6 h-6 text-green-600" />
            <div className="flex-1">
              <p className="font-medium text-gray-900">Planilha MedLog (Excel .xlsx)</p>
              <p className="text-sm text-gray-600">Para quem preferir baixar</p>
            </div>
            <ExternalLink className="w-5 h-5 text-gray-400" />
          </a>

          <a
            href="https://drive.google.com/file/d/1fDlGI31z6kpIY6SkY4f6D6erzPyFUSGi/view"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-dna-pink hover:bg-pink-50 transition-all"
          >
            <FileText className="w-6 h-6 text-red-600" />
            <div className="flex-1">
              <p className="font-medium text-gray-900">Cartão PACE (PDF)</p>
              <p className="text-sm text-gray-600">Método de prompt estruturado</p>
            </div>
            <ExternalLink className="w-5 h-5 text-gray-400" />
          </a>
        </div>
      </div>

      {/* Checklist */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          ✅ Checklist de Preparação
        </h3>
        <div className="space-y-3">
          {checklist.map((item) => (
            <label
              key={item.id}
              className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-all"
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => toggleItem(item.id)}
                className="mt-1 w-5 h-5 text-dna-pink rounded focus:ring-dna-pink"
              />
              <span className={`flex-1 ${item.checked ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                {item.label}
              </span>
              {item.checked && <CheckCircle2 className="w-5 h-5 text-green-500" />}
            </label>
          ))}
        </div>
      </div>

      {/* Aviso de dados fictícios */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          <strong>⚠️ Importante:</strong> Todos os dados da MedLog Distribuidora são 100% fictícios, criados exclusivamente para este workshop. Nunca cole dados reais da sua empresa sem mascarar informações sensíveis.
        </p>
      </div>

      {/* Botão de continuar */}
      <div className="flex justify-end">
        <button
          onClick={onNext}
          disabled={!allChecked}
          className="btn-primary"
        >
          {allChecked ? 'Continuar para Prática' : 'Complete o checklist para continuar'}
        </button>
      </div>
    </div>
  )
}
