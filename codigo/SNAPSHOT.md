# Snapshot de Código — BioAgent

**Data:** 2026-03-27

---

## Estrutura do Repositório

```
bioagent/
├── backend/
│   ├── main.py                    # FastAPI app entry point
│   ├── requirements.txt           # Dependências Python
│   ├── supabase_schema.sql        # Schema da base de dados + RLS
│   └── app/
│       ├── routes/
│       │   └── analysis.py        # Rotas de análise (/api/v1/analysis)
│       └── ...
├── frontend/
│   ├── app/                       # Next.js 14 App Router
│   ├── components/                # Componentes React
│   ├── lib/                       # Supabase client, utils
│   ├── middleware.ts               # Protecção de rotas autenticadas
│   ├── next.config.ts
│   └── package.json
```

---

## Dependências Backend

```
fastapi==0.115.0
uvicorn[standard]==0.30.6
pydantic==2.9.2
groq==0.11.0
supabase==2.9.0
python-dotenv==1.0.1
```

---

## Entry Point FastAPI (main.py)

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.analysis import router as analysis_router

app = FastAPI(
    title="BioAgent API",
    version="0.1.0",
)

# PRODUÇÃO: substituir allow_origins=["*"] pelo domínio do frontend
app.add_middleware(CORSMiddleware, allow_origins=["*"], ...)

app.include_router(analysis_router, prefix="/api/v1", tags=["Analysis"])
```

**Nota:** `allow_origins=["*"]` deve ser substituído pelo domínio do frontend em produção — ver `09-decisoes-e-licoes/`.

---

## Schema Supabase (supabase_schema.sql)

O ficheiro completo está em `backend/supabase_schema.sql`. Pontos críticos:

```sql
CREATE TABLE analyses (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES auth.users NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  input      JSONB NOT NULL,
  report     JSONB NOT NULL,
  metadata   JSONB
);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_own_analyses" ON analyses
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

---

## Middleware Next.js (middleware.ts)

O middleware em `frontend/middleware.ts` protege todas as rotas autenticadas usando `@supabase/ssr`. Verifica sessão em cada request SSR.

---

## Fluxo de Análise (pseudo-código)

```python
# POST /api/v1/analysis
async def create_analysis(data: AnalysisInput, user = Depends(verify_jwt)):
    # 1. Verificar JWT → obter user_id
    # 2. Para cada biomarcador, chamar ChEMBL em paralelo (asyncio.gather)
    # 3. Construir prompt com dados ChEMBL + valores do exame
    # 4. Chamar Groq API → relatório estruturado
    # 5. INSERT no Supabase com user_id
    # 6. Retornar relatório (sem PII nos logs)
```

---

## Casos de Referência Incluídos no Repositório

| Ficheiro | Descrição |
|---------|-----------|
| `BioAgent_EGFR_2026-05-04.pdf` | PDF exportado de análise EGFR real (caso de referência) |
| `Captura de ecrã 2026-05-05, às 14.26.22.png` | Screenshot da interface com relatório EGFR |

Estes ficheiros contêm dados de análise molecular mas não dados de identificação pessoal do paciente (cumprindo o princípio de minimização definido em ADR-005).
