# Arquitectura — BioAgent

**Data:** 2026-03-27

---

## Visão Geral

O BioAgent é uma aplicação web full-stack. O frontend Next.js 14 comunica com o backend FastAPI via REST. O FastAPI orquestra chamadas ao Groq LLM e à ChEMBL API, e persiste análises no Supabase (PostgreSQL com RLS).

---

## Diagrama de Componentes

```mermaid
graph TB
    subgraph Browser
        UI[Next.js 14\nFrontend\nTypeScript + Tailwind]
    end

    subgraph Backend
        API[FastAPI\nPython\n/api/v1]
        PDF[PDF Generator]
    end

    subgraph Dados
        SB[(Supabase\nPostgreSQL + Auth\nRow Level Security)]
    end

    subgraph IA
        GQ[Groq API\nLLaMA LLM]
    end

    subgraph Científico
        CH[ChEMBL REST API\nBiomarker Database]
    end

    UI -->|POST /api/v1/analysis\nBearer token| API
    UI -->|GET /api/v1/analyses\nBearer token| API
    API -->|Query compostos\nbioactivos| CH
    API -->|Prompt + contexto\nChEMBL| GQ
    GQ -->|Relatório estruturado| API
    API -->|INSERT análise\nservice role key| SB
    API -->|Gerar PDF| PDF
    PDF -->|Ficheiro PDF| UI
    UI -->|Auth (signIn/signUp)| SB
    SB -->|JWT| UI
```

---

## Fluxo de Análise

```mermaid
sequenceDiagram
    participant U as Utilizador
    participant FE as Next.js Frontend
    participant BE as FastAPI Backend
    participant CH as ChEMBL API
    participant GQ as Groq LLM
    participant DB as Supabase

    U->>FE: Submete painel de biomarcadores
    FE->>BE: POST /api/v1/analysis\n{biomarkers: [...], user_id}
    BE->>CH: GET /compound/{biomarker}\npara cada biomarcador
    CH-->>BE: Dados científicos (compostos, actividade)
    BE->>GQ: Chat completion com prompt\n+ dados ChEMBL + valores do exame
    GQ-->>BE: Relatório estruturado JSON
    BE->>DB: INSERT INTO analyses\n(user_id, input, report, timestamp)
    DB-->>BE: analysis_id
    BE-->>FE: {analysis_id, report, biomarkers_interpreted}
    FE->>U: Exibe relatório
    U->>FE: Clica "Exportar PDF"
    FE->>BE: GET /api/v1/analysis/{id}/pdf
    BE-->>FE: PDF binário
    FE->>U: Download PDF
```

---

## Schema Supabase (simplificado)

```sql
-- Análises de biomarcadores
CREATE TABLE analyses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES auth.users NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  input       JSONB NOT NULL,   -- dados do exame (sem PII)
  report      JSONB NOT NULL,   -- relatório gerado pelo LLM
  metadata    JSONB             -- modelo usado, tempo de análise, etc.
);

-- RLS: utilizador só acede às suas análises
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_analyses" ON analyses
  FOR ALL USING (auth.uid() = user_id);
```

---

## Diagrama de Autenticação

```mermaid
sequenceDiagram
    participant U as Utilizador
    participant FE as Next.js
    participant SB as Supabase Auth
    participant BE as FastAPI

    U->>FE: Login (email + password)
    FE->>SB: signInWithPassword()
    SB-->>FE: JWT (access_token + refresh_token)
    FE->>FE: Guarda token em cookie httpOnly\n(middleware Next.js)
    FE->>BE: POST /api/v1/analysis\nAuthorization: Bearer {token}
    BE->>SB: Verifica JWT (via Supabase client)
    SB-->>BE: user_id válido
    BE->>BE: Processa análise com user_id
```

---

## Variáveis de Ambiente

### Backend (FastAPI)

| Variável | Descrição |
|----------|-----------|
| `SUPABASE_URL` | URL da instância Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (acesso admin ao DB) |
| `GROQ_API_KEY` | API key Groq |
| `CHEMBL_BASE_URL` | `https://www.ebi.ac.uk/chembl/api/data` |

### Frontend (Next.js)

| Variável | Descrição |
|----------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL Supabase (pública) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key Supabase (pública) |
| `NEXT_PUBLIC_API_URL` | URL do backend FastAPI |
