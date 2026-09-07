# BioAgent — Dossier de Projecto

Este directório segue a estrutura padrão Wise Pirates de documentação de projectos.

## AVISO DE DADOS SENSÍVEIS

O BioAgent processa **dados de saúde** (categoria especial RGPD, Art.º 9.º). Toda a documentação de segurança, privacidade e conformidade deve ser lida antes de qualquer alteração ao sistema.

Ver `03-seguranca-e-privacidade/seguranca-assessment.md` — secção Lethal Trifecta.

## Índice de Pastas

| Pasta | Conteúdo |
|-------|---------|
| `01-planeamento/` | Plano estratégico 2026, âmbito, fases |
| `02-arquitectura/` | Diagrama de arquitectura (Mermaid), fluxo de dados FastAPI + Next.js + Supabase |
| `03-seguranca-e-privacidade/` | **CRÍTICO** — Lethal Trifecta assessment; RGPD dados saúde; controlos |
| `04-observabilidade/` | Logs FastAPI, métricas Supabase, alertas |
| `05-autenticacao/` | Supabase Auth; RLS; middleware Next.js |
| `06-avaliacao-baterias/` | Testes de análise, casos EGFR, validação LLM |
| `07-deploy-e-operacao/` | Runbook Railway/Supabase; variáveis de ambiente |
| `08-cliente-e-demo/` | Guia de demo com caso EGFR; onboarding |
| `09-decisoes-e-licoes/` | ADRs: Groq vs OpenAI, ChEMBL, Supabase RLS |
| `codigo/` | Snapshot das rotas FastAPI e componentes Next.js chave |

## Projecto em Resumo

**BioAgent** — Plataforma de análise molecular assistida por IA.  
Stack: FastAPI + Next.js 14 + Supabase + Groq (LLaMA) + ChEMBL API.  
Estado: MVP em produção.  
Dados: Saúde (RGPD Categoria Especial).
