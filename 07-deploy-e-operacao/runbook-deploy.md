# Runbook de Deploy — BioAgent

**Data:** 2026-03-27

---

## Pré-requisitos

- Projecto Supabase criado com schema e RLS aplicados
- API key Groq disponível
- Repositório clonado

---

## Deploy Inicial

### 1. Supabase — Setup da base de dados

```bash
# Aplicar schema
psql "{supabase-connection-string}" < backend/supabase_schema.sql
```

Verificar no Supabase Studio:
- Tabela `analyses` criada
- RLS activada
- Policy `user_own_analyses` aplicada

### 2. Backend FastAPI — Deploy (Railway)

```bash
# Criar novo serviço Railway (NUNCA reutilizar serviço existente de outro projecto)
railway init
railway up --detach
```

Variáveis de ambiente a configurar no Railway:

```env
SUPABASE_URL=https://{project-ref}.supabase.co
SUPABASE_SERVICE_ROLE_KEY={service-role-key}
GROQ_API_KEY={groq-api-key}
CHEMBL_BASE_URL=https://www.ebi.ac.uk/chembl/api/data
PORT=8000
```

Verificar deploy:
```bash
curl https://{railway-url}/health
# Esperado: {"status":"ok"}
```

### 3. Frontend Next.js — Deploy (Cloudflare Pages ou Vercel)

```bash
# Ficheiro .env.local (nunca commitar)
NEXT_PUBLIC_SUPABASE_URL=https://{project-ref}.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY={anon-key}
NEXT_PUBLIC_API_URL=https://{railway-url}

# Build e deploy
npm run build
```

Configurar as variáveis de ambiente na plataforma de deploy (não usar `.env.local` em produção).

### 4. Validação pós-deploy

```bash
# 1. Health check backend
curl https://{api-url}/health

# 2. Testar análise com conta de teste
# (ver Bateria 1 — Teste 1.2 em 06-avaliacao-baterias/baterias.md)

# 3. Verificar RLS — tentativa de acesso cruzado
# (ver Bateria 1 — Teste 1.4)

# 4. Abrir frontend e fazer login
```

---

## Actualizar Backend

```bash
# 1. Testar localmente com dados reais antes de deploy
uvicorn main:app --reload

# 2. Commit e push (uma alteração por deploy)
git add {ficheiros específicos}
git commit -m "feat: {descrição}"
git push

# 3. Railway faz auto-deploy do main (verificar)
# Alternativa: railway up --detach

# 4. Verificar /health após deploy
curl https://{api-url}/health

# 5. Testar o fluxo afectado com dados reais
```

---

## Rollback

```bash
# Railway — reverter para deploy anterior
railway deploy --detach {commit-anterior-sha}

# Verificar /health após rollback
```

---

## Variáveis de Ambiente — Checklist

| Variável | Backend | Frontend | Secreta? |
|----------|---------|---------|---------|
| `SUPABASE_URL` | Sim | Sim (NEXT_PUBLIC_) | Não |
| `SUPABASE_SERVICE_ROLE_KEY` | Sim | **Nunca** | Sim |
| `SUPABASE_ANON_KEY` | Não | Sim (NEXT_PUBLIC_) | Não |
| `GROQ_API_KEY` | Sim | **Nunca** | Sim |
| `CHEMBL_BASE_URL` | Sim | Não | Não |

---

## Operação

### Backup Supabase

Supabase Pro inclui backups automáticos diários. No plano gratuito, fazer export manual semanal:

```bash
pg_dump "{supabase-connection-string}" > backup_$(date +%Y%m%d).sql
```

### Rotação de credenciais

| Credencial | Frequência |
|-----------|-----------|
| Groq API key | Se suspeita de comprometimento |
| Supabase service role key | Semestral |
| Supabase anon key | Anual (ou se comprometida) |
