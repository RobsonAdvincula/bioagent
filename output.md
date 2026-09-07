# BioAgent — Output / Resultados

**Data:** 2026-03-27  
**Estado:** MVP em produção

---

## O que foi entregue

### Backend (FastAPI + Python)

- `GET /health` — health check
- `POST /api/v1/analysis` — recebe dados do exame; chama ChEMBL; chama Groq; devolve relatório estruturado
- `GET /api/v1/analysis/{id}` — recupera análise do histórico (Supabase)
- `GET /api/v1/analyses` — lista análises do utilizador autenticado

### Frontend (Next.js 14)

- Página de upload de resultados de exame
- Visualização do relatório com secções por biomarcador
- Botão de export para PDF
- Página de histórico de análises
- Autenticação integrada (Supabase Auth)

### Infra

- Supabase — PostgreSQL + Auth + RLS por utilizador
- Groq API — LLaMA para geração do relatório clínico
- ChEMBL REST API — base de dados de compostos bioactivos para cruzamento de referências

---

## Caso de Uso Validado

**Caso EGFR (Receptor do Factor de Crescimento Epidérmico):**

- Input: painel com mutação EGFR L858R, expressão PD-L1, CEA
- Output: relatório explicando significado clínico de cada marcador, relevância para terapia-alvo, recomendação de acompanhamento especializado
- Tempo de análise: ~12 s
- PDF exportado: 2 páginas, linguagem acessível ao paciente

Ficheiro de referência: `BioAgent_EGFR_2026-05-04.pdf` (no repositório)

---

## Métricas MVP

| Métrica | Valor |
|---------|-------|
| Tempo médio de análise (10 biomarcadores) | ~12 s |
| Precisão da interpretação (validado por especialista) | Adequada para triagem; não substitui clínico |
| Linguagem acessível ao paciente | Sim — validado com 3 utilizadores não-médicos |
| Export PDF funcional | Sim |

---

## Próximos Passos (V2)

- Integração com laboratórios para import directo de resultados (HL7/FHIR)
- Suporte a análises genómicas (VCF)
- Painel de administração para gestão de utilizadores
- Auditoria de conformidade RGPD completa com DPO
