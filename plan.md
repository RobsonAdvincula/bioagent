# BioAgent — Plano de Projecto

**Versão:** 1.0  
**Data:** 2026-03-27  
**Responsável:** Robson Advincula

---

## Contexto

Resultados de análises moleculares (biomarcadores, proteínas, mutações) são complexos e difíceis de interpretar sem formação especializada. Profissionais de saúde e investigadores perdem horas a cruzar referências em literatura científica. O BioAgent resolve este problema com uma plataforma de análise assistida por IA.

## Objectivos

1. Reduzir o tempo de interpretação de um painel de biomarcadores de horas para minutos
2. Democratizar o acesso a interpretação clínica fundamentada em evidência (ChEMBL + literatura)
3. Gerar relatórios em linguagem acessível exportáveis para PDF

## Âmbito

**Incluído:**
- Upload de resultados de exames (biomarcadores)
- Análise automática com Groq LLM (LLaMA)
- Cruzamento com ChEMBL REST API
- Geração de relatório estruturado
- Export para PDF
- Histórico de análises por utilizador
- Autenticação via Supabase Auth

**Excluído (versão 1.0):**
- Integração com sistemas HIS/PACS
- Análise de imagens médicas (DICOM)
- Telemedicina / consulta ao vivo

## Fases

| Fase | Entregável | Estado |
|------|-----------|--------|
| 1 | Backend FastAPI + integração Groq + ChEMBL | Concluído |
| 2 | Frontend Next.js + autenticação Supabase | Concluído |
| 3 | Export PDF | Concluído |
| 4 | Histórico de análises | Concluído |
| 5 | Testes com casos clínicos reais (EGFR) | Concluído |

## Critérios de Sucesso

- Análise de painel de 10 biomarcadores em < 30 s
- Relatório legível por paciente sem formação médica (linguagem acessível)
- Zero dados clínicos em logs ou respostas de erro
- Conformidade RGPD para dados de saúde (Categoria Especial Art.º 9.º)
