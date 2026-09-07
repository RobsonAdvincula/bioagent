# Autenticação — BioAgent

**Data:** 2026-03-27

---

## Mecanismo

O BioAgent usa **Supabase Auth** como provedor de identidade. O frontend Next.js 14 integra com o SDK Supabase e o middleware protege rotas autenticadas.

---

## Fluxo de Autenticação

### Login

1. Utilizador submete email + password no frontend
2. `supabase.auth.signInWithPassword()` → Supabase devolve JWT (access token + refresh token)
3. Tokens guardados em cookie httpOnly pelo middleware Next.js (`@supabase/ssr`)
4. Em cada request ao backend, o frontend envia `Authorization: Bearer {access_token}`
5. FastAPI verifica o JWT via `supabase.auth.get_user(token)` — usa a anon key para verificação

### Registo

1. `supabase.auth.signUp()` com email + password
2. Supabase envia email de confirmação
3. Utilizador clica link → conta activada
4. Redirect para login

---

## Middleware Next.js

O middleware em `middleware.ts` protege todas as rotas excepto `/login` e `/signup`:

```typescript
// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function middleware(request) {
  const { supabase, response } = createServerClient(...)
  const { data: { session } } = await supabase.auth.getSession()

  if (!session && !request.nextUrl.pathname.startsWith('/login')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return response
}
```

---

## Row Level Security (RLS) — Supabase

A RLS é a linha de defesa crítica para dados de saúde:

```sql
-- Política aplicada na tabela analyses
-- Utilizador só pode SELECT/INSERT/UPDATE/DELETE nas suas próprias análises
CREATE POLICY "user_own_analyses" ON analyses
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

**Verificação:** Nunca usar a `service_role_key` no frontend — exporia todos os dados de todos os utilizadores, bypass RLS. A service role key está apenas no backend FastAPI em variável de ambiente.

---

## Chaves e Seus Escopos

| Chave | Localização | Escopo | RLS activa? |
|-------|------------|--------|------------|
| `SUPABASE_ANON_KEY` | Frontend (público) | Operações autenticadas com JWT | Sim |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend apenas (env var) | Admin — bypass RLS | Não (cuidado) |

O backend usa a service role key apenas para INSERT de análises (após verificar o JWT do utilizador manualmente). Nunca para SELECT sem filtro por user_id.

---

## Gestão de Sessões

- Access token: validade 1 hora (padrão Supabase)
- Refresh token: válido 30 dias
- O SDK Supabase SSR gere o refresh automático em cookies httpOnly
- Logout: `supabase.auth.signOut()` → invalida tokens

---

## Próximos Passos (V2)

- SSO com provedor institucional (Zitadel / SAML) para clínicas com directório próprio
- MFA obrigatório para contas com acesso a dados de terceiros (ex: médico acede a análises do paciente)
- Auditoria de acessos — log de quem acedeu a que análise e quando
