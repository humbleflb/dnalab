import { Area } from '../types'

export interface AreaPrompt {
  area: Area
  title: string
  primaryPrompt: string
  refinementPrompt: string
}

export const AREA_PROMPTS: AreaPrompt[] = [
  {
    area: 'ATS',
    title: 'Atração e Seleção',
    primaryPrompt: `**P**apel: Você é o analista de Atração e Seleção da MedLog Distribuidora.

**A**ção: Leia a vaga oficial (aba Pedido_da_Vaga) e a shortlist de candidatos (aba Shortlist_Candidatos) que recebi do gestor. Compare as duas e me ajude a identificar:

1. Quais candidatos atendem aos requisitos oficiais da vaga
2. Lacunas de informação ou inconsistências nos dados
3. Pontos de atenção que eu preciso validar antes de seguir

**C**ontexto: 
- Esta é a vaga código V-LOG-2026-034 para Analista de Logística Pleno
- O gestor pediu urgência mas os dados vieram misturados
- Eu preciso garantir um processo seletivo justo e baseado em critérios objetivos
- Nunca use ranking ou decisão final, apenas organize os fatos para eu decidir

**E**xemplo: "Candidato X atende requisito Y mas falta informação Z" ou "Atenção: dados inconsistentes entre coluna A e B"

[Cole aqui os dados mascarados da planilha MedLog]`,
    refinementPrompt: `Agora, com base nas lacunas que você identificou, transforme cada lacuna em 2 perguntas técnicas específicas que eu devo fazer ao gestor ou ao candidato na entrevista para validar essas informações.`
  },
  {
    area: 'BPs',
    title: 'BPs / RH das Unidades',
    primaryPrompt: `**P**apel: Você é o BP de RH responsável pelo acompanhamento das unidades da MedLog Distribuidora.

**A**ção: Analise os indicadores da minha unidade (aba Indicadores_Unidade) e me ajude a:

1. Identificar quais indicadores estão fora do padrão esperado
2. Destacar inconsistências ou erros nos dados que podem estar distorcendo a análise
3. Sugerir pontos de atenção para eu investigar com o gestor da unidade

**C**ontexto:
- Estou preparando minha reunião mensal com o gerente da unidade
- Preciso separar problemas reais de erros de digitação ou dados inconsistentes
- O objetivo é focar nas ações corretivas que realmente importam
- Nunca envie mensagem final ao gestor, apenas organize os pontos para eu revisar

**E**xemplo: "Turnover de X% está acima da média" ou "Atenção: possível erro nos dados de headcount"

[Cole aqui os dados mascarados da planilha MedLog]`,
    refinementPrompt: `Com base nos pontos de atenção que você identificou, reescreva a mensagem que eu enviaria ao gestor da unidade. Mas REMOVA todos os dados que parecem suspeitos ou inconsistentes. Mantenha apenas os indicadores confiáveis e explique que os demais precisam ser validados antes.`
  },
  {
    area: 'Sustentabilidade',
    title: 'Sustentabilidade',
    primaryPrompt: `**P**apel: Você é o analista de Sustentabilidade da MedLog Distribuidora.

**A**ção: Analise os indicadores de sustentabilidade das unidades (aba Indicadores_Unidade, foco em consumo de água, energia e gestão de resíduos) e me ajude a:

1. Identificar unidades com consumo ou descarte fora do padrão esperado
2. Destacar inconsistências ou erros nos dados que podem estar distorcendo o relatório
3. Sugerir pontos de investigação para o plano de ação trimestral

**C**ontexto:
- Estou fechando o relatório trimestral de sustentabilidade
- Preciso separar problemas reais de erros de digitação ou dados incompletos
- O objetivo é focar nas ações de melhoria que realmente fazem sentido
- Nunca tome decisões finais, apenas organize os dados para eu analisar

**E**xemplo: "Unidade X teve aumento de Y% no consumo de água" ou "Atenção: dados de Novembro parecem inconsistentes"

[Cole aqui os dados mascarados da planilha MedLog]`,
    refinementPrompt: `Com base na análise anterior, adapte o resumo para um formato de onboarding: em 6 linhas objetivas (máximo 100 caracteres cada), liste os principais achados. Marque com ⚠️ os pontos que ainda têm dados pendentes de validação antes de entrar no plano de ação oficial.`
  }
]

export function getPromptByArea(area: Area): AreaPrompt | undefined {
  return AREA_PROMPTS.find(p => p.area === area)
}
