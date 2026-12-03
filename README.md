# DNA Lab

MVP da aplicação web **DNA Lab** (DNA Educação) para workshops de IA corporativa, com simulador de Copilot, jornada guiada para participantes e painel em tempo real para facilitadores.

## 🚀 Stack Tecnológica

- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Backend:** Netlify Functions (serverless)
- **Banco de Dados:** Supabase (PostgreSQL com Realtime)
- **Deploy:** Netlify
- **IA:** OpenAI API (GPT-4o-mini)

## 📦 Instalação

```bash
npm install
```

## ⚙️ Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto (baseado em `.env.example`):

```env
# OpenAI API (OBRIGATÓRIO para Netlify Functions)
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini

# Supabase (já configurado com fallback no código)
VITE_SUPABASE_URL=https://ulbwhmyldcrgtlccvrpa.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_FaBCYYExitzk3kGYxLLQag_oCaf1L_X
```

### Configuração na Netlify

No painel da Netlify, configure as variáveis de ambiente:

1. Acesse **Site settings > Environment variables**
2. Adicione:
   - `OPENAI_API_KEY` (obrigatória)
   - `OPENAI_MODEL` (opcional, padrão: gpt-4o-mini)
   - `VITE_SUPABASE_URL` (opcional, já tem fallback)
   - `VITE_SUPABASE_ANON_KEY` (opcional, já tem fallback)

## 🏃 Desenvolvimento Local

```bash
# Desenvolvimento (Vite + Netlify Dev)
npm run dev

# Build de produção
npm run build

# Preview do build
npm run preview
```

## 🔐 Credenciais Padrão

- **Código da Sala:** `GRUPOSC`
- **PIN do Facilitador:** `DNA2026`

## 📊 Banco de Dados Supabase

O projeto já está conectado ao Supabase com as seguintes tabelas (Realtime ativado):

- `workshops` - Dados dos workshops
- `participants` - Participantes e progresso
- `copilot_messages` - Histórico de conversas com o simulador

## 🎯 Funcionalidades

### Para Participantes (`/` ou `/sala/GRUPOSC`)

1. **Check-in rápido:** Código da sala, nome, área e modalidade (5 segundos)
2. **Jornada guiada em 5 etapas:**
   - Kit e Mascaramento (MedLog Distribuidora)
   - Prática com Simulador de Copilot (split-screen)
   - Armadilhas Encontradas
   - Quiz Relâmpago (3 perguntas)
   - Pesquisa de Satisfação (NPS)

### Para Facilitadores (`/facilitador`)

- Login com código + PIN
- Dashboard em tempo real com Supabase Realtime
- KPIs: participantes, prática concluída, prompts, quiz e NPS
- Controles: ativar/desativar simulador, link da sala, exportar CSV
- Visão por área com filtros
- Radar do Debrief (armadilhas mais encontradas)
- Feed de NPS com comentários

## 📱 Responsividade

Interface otimizada para:
- **Desktop:** Split-screen na prática, tabelas completas no painel
- **Mobile:** Layout adaptado, cards empilhados

## 🎨 Identidade Visual

- **Navy DNA:** `#0B1B3B` / `#0F244D`
- **Rosa DNA:** `#E91E63` / `#EC4899`
- **Fundo:** `#F8FAFC`
- **Tipografia:** Inter / Plus Jakarta Sans

**Regra absoluta:** Zero travessões (`—`) em toda a interface.

## 🌐 Deploy na Netlify

1. Conecte o repositório GitHub na Netlify
2. Configure as variáveis de ambiente
3. Build settings já configurados no `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`

## 🔒 Segurança

- Chave da OpenAI **NUNCA** exposta no frontend
- Todas as chamadas à API passam pela Netlify Function
- Dados fictícios da MedLog para prática segura
- Avisos de LGPD no simulador de Copilot

## 📝 Notas de Desenvolvimento

- O Supabase já está provisionado com seed data (`GRUPOSC`)
- O simulador avisa sobre CPF/CID não mascarados (educação LGPD)
- Realtime updates automáticos no painel do facilitador
- LocalStorage salva sessão do participante (não perde progresso no refresh)

## 🛠️ Suporte

Para dúvidas ou suporte:
- **DNA Educação:** contato@dnaeducacao.com.br
- **Repositório:** https://github.com/humbleflb/dnalab

---

Desenvolvido com 💙 pela DNA Educação
