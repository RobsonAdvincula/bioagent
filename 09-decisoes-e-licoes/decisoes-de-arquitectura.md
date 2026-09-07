# Decisões de Arquitectura — BioAgent

**Data:** 2026-03-27

---

## ADR-001 — Groq (LLaMA) em vez de OpenAI (2026-03-27)

**Contexto:** Precisávamos de um LLM para geração de relatórios clínicos em tempo real.

**Decisão:** Usar Groq com LLaMA em vez de OpenAI GPT.

**Razões:**
- Latência Groq significativamente inferior (~12 s vs. ~25 s para o mesmo prompt em GPT-4o)
- Custo por token inferior para o volume esperado no MVP
- LLaMA com contexto científico adequado para interpretação de biomarcadores

**Trade-offs:**
- Groq é um provedor de inferência, não um provedor de modelos — dependência de terceiros para ambos
- Qualidade ligeiramente inferior a GPT-4o para casos muito complexos — aceitável para MVP
- DPA a assinar com Groq antes de produção com dados reais

**Revisão:** Se a qualidade for insuficiente em casos clínicos complexos, ponderar switch para OpenAI ou modelo local (Ollama) para dados mais sensíveis.

---

## ADR-002 — Supabase para DB + Auth (2026-03-27)

**Contexto:** Precisávamos de base de dados com isolamento por utilizador e autenticação integrada.

**Decisão:** Supabase (PostgreSQL + Auth + RLS).

**Razões:**
- RLS nativa elimina a necessidade de filtros manuais por `user_id` no código
- Auth integrada — sem necessidade de gerir tokens JWT manualmente
- SDK TypeScript e Python disponíveis
- Menos infra vs. self-hosted PostgreSQL + Auth

**Trade-offs:**
- Dependência de serviço gerido — dados de saúde em infra Supabase (EUA/EU)
- Plano free tem limitações de performance — escalar antes de produção real
- DPA com Supabase a assinar

---

## ADR-003 — ChEMBL para cruzamento científico (2026-03-27)

**Contexto:** Precisávamos de base de dados científica de biomarcadores para fundamentar o relatório LLM.

**Decisão:** ChEMBL REST API (pública, sem autenticação).

**Razões:**
- Base de dados de compostos bioactivos mais completa publicamente disponível
- API REST sem autenticação — sem gestão de credenciais
- Gratuita e mantida pelo EMBL-EBI (European Bioinformatics Institute)

**Trade-offs:**
- API pública sem SLA — possível indisponibilidade
- Mitigação: degradação graciosa — análise continua sem dados ChEMBL, com nota no relatório

---

## ADR-004 — FastAPI em vez de Django/Flask (2026-03-27)

**Contexto:** Escolha do framework backend Python.

**Decisão:** FastAPI.

**Razões:**
- Validação de tipos com Pydantic integrada — essencial para dados clínicos estruturados
- Performance superior (async nativo)
- Documentação automática OpenAPI — útil para integrações futuras com laboratórios

---

## ADR-005 — Dados mínimos — sem nome do paciente (2026-03-27)

**Contexto:** Definir quais dados pessoais o sistema armazena.

**Decisão:** O sistema não aceita nem armazena o nome do paciente. Apenas valores de biomarcadores.

**Razões:**
- Minimização de dados RGPD — reduz exposição em caso de breach
- Evita necessidade de DPIA mais complexa
- O utilizador (médico/clínica) gere a associação exame→paciente fora do sistema

**Consequências:**
- Utilizador tem de gerir externamente qual análise corresponde a qual paciente
- Aceitável para MVP — em V2, ponderar pseudonimização com ID externo

---

## Lições Aprendidas

| Lição | Data | Contexto |
|-------|------|---------|
| RLS deve ser testada com dois utilizadores reais antes de qualquer go-live | 2026-03-27 | Um bug de RLS em dados de saúde é um incidente crítico |
| Prompts enviados ao Groq não devem conter PII — validar no código | 2026-03-27 | Descoberto durante revisão de segurança — o prompt inicial incluía o campo "patient_name" que foi removido |
| ChEMBL pode demorar 2-3 s por biomarcador — fazer chamadas em paralelo | 2026-03-27 | Primeira implementação era sequencial; paralelização reduziu tempo de ~30 s para ~12 s |
| CORS do FastAPI deve ser configurado para domínios específicos em produção | 2026-03-27 | `allow_origins=["*"]` no main.py — corrigir para domínio do frontend em produção |
