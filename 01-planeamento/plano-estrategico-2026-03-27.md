# Plano Estratégico — BioAgent

**Data:** 2026-03-27  
**Responsável:** Robson Advincula  
**Estado:** MVP concluído

---

## 1. Problema de Negócio

A interpretação de resultados de análises moleculares — biomarcadores, mutações genéticas, expressão proteica — requer formação especializada que nem sempre está disponível ao paciente ou ao clínico generalista. O cruzamento com literatura científica (bases como ChEMBL) é manual e demorado.

## 2. Visão

Plataforma que permite a qualquer profissional de saúde ou investigador submeter resultados de exames moleculares e receber, em segundos, um relatório estruturado, fundamentado em evidência científica, e em linguagem compreensível.

## 3. Posicionamento

- **Não é** um dispositivo médico (não emite diagnóstico)
- **É** uma ferramenta de apoio à decisão clínica e à literacia em saúde
- Complementa, não substitui, o clínico especialista

## 4. Objectivos e KPIs

| Objectivo | KPI | Meta V1 |
|-----------|-----|---------|
| Rapidez de análise | Tempo médio de análise (10 biomarcadores) | < 30 s |
| Qualidade do relatório | Validação por especialista (escala 1-5) | ≥ 4 |
| Acessibilidade linguística | % frases compreendidas por não-médico | ≥ 90% |
| Segurança de dados | Incidentes de exposição de dados saúde | 0 |

## 5. Âmbito V1

**Incluído:**
- Upload de painel de biomarcadores (JSON ou formulário web)
- Análise com Groq LLM (LLaMA) com contexto ChEMBL
- Relatório estruturado: biomarcador → valores referência → interpretação → relevância clínica
- Export PDF
- Histórico por utilizador com autenticação Supabase
- Row Level Security — cada utilizador acede apenas às suas análises

**Excluído explicitamente:**
- Diagnóstico clínico definitivo — fora de âmbito por razões regulatórias (MDR EU 2017/745)
- Integração HL7/FHIR com laboratórios — complexidade de certificação; V2
- Análise de imagens DICOM — requer pipeline de ML separado; V3

## 6. Riscos

| Risco | Prob | Impacto | Mitigação |
|-------|------|---------|-----------|
| LLM gera interpretação incorrecta | Médio | Muito alto | Disclaimer claro; validação por especialista antes de cada major release; nunca emitir diagnóstico |
| Exposição de dados de saúde | Baixo | Crítico | RLS Supabase; dados não em logs; ver `03-seguranca-e-privacidade/` |
| ChEMBL API indisponível | Baixo | Médio | Graceful degradation — análise continua sem cruzamento ChEMBL; nota no relatório |
| Groq API quota excedida | Médio | Alto | Rate limiting no backend; fila de processamento se volume escalar |

## 7. Cronograma

| Semana | Actividade |
|--------|-----------|
| 1 | Backend FastAPI + integração Groq + ChEMBL |
| 2 | Supabase — schema + RLS + Auth |
| 3 | Frontend Next.js + middleware autenticação |
| 4 | Export PDF + histórico |
| 5 | Testes com casos EGFR; ajustes; validação por especialista |

## 8. Conformidade Regulatória

O BioAgent é uma ferramenta de informação, não um dispositivo médico. Para efeitos de MDR EU:
- Não emite diagnóstico automatizado
- Inclui disclaimer em todos os relatórios: "Este relatório é informativo e não substitui avaliação clínica"
- Se em V2 for adicionada funcionalidade de recomendação terapêutica, requer avaliação MDR
