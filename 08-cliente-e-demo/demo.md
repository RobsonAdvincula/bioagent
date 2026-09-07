# Guia de Demo e Onboarding — BioAgent

**Data:** 2026-03-27

---

## Público-alvo da Demo

- Profissional de saúde (médico, especialista, investigador)
- Gestor de laboratório clínico
- Potencial parceiro / investidor (área healthtech)

---

## Caso de Demo — EGFR (15 minutos)

Este é o caso de referência documentado em `BioAgent_EGFR_2026-05-04.pdf`.

### Setup prévio

- Conta de demo criada e activa
- Backend em produção a responder em < 5 s para /health
- Dados do painel EGFR prontos para submeter

### Sequência

**1. Contexto (2 min)**

"Um doente realizou um painel molecular. Os resultados chegaram — mutação EGFR L858R, PD-L1 positivo com TPS 60%, CEA elevado. O médico generalista tem 5 minutos para perceber o que isto significa antes da consulta."

**2. Login e interface (1 min)**

Mostrar a interface limpa, o formulário de submissão.

**3. Submeter o caso EGFR ao vivo (1 min)**

Preencher o formulário com os dados do caso ou usar a API diretamente:

```bash
curl -X POST {api-url}/api/v1/analysis \
  -H "Authorization: Bearer {demo-token}" \
  -H "Content-Type: application/json" \
  -d '{
    "biomarkers": [
      {"name":"EGFR","type":"mutation","value":"L858R"},
      {"name":"PD-L1","type":"expression","value":"positive","tps":60},
      {"name":"CEA","type":"protein","value":8.5,"unit":"ng/mL","reference_max":5.0}
    ]
  }'
```

**4. Aguardar resultado (~12 s) e mostrar relatório (5 min)**

Destacar:
- Secção por biomarcador: "O EGFR L858R é uma mutação driver — significa que existe uma alteração específica num gene que pode ser alvo de terapia"
- Cruzamento ChEMBL: compostos bioactivos relevantes identificados
- Secção de relevância clínica: "Este perfil é consistente com candidatura a inibidores de EGFR de 1ª geração (erlotinib, gefitinib) — a decisão é sempre do especialista"
- Disclaimer visível no rodapé

**5. Export PDF (2 min)**

Clicar "Exportar PDF" — mostrar o documento de 2 páginas.

**6. Perguntas e próximos passos (4 min)**

- "Quantos painéis analisam por semana?"
- "Que biomarcadores são mais comuns no vosso contexto?"
- Proposta de piloto com dados reais (anonimizados)

---

## Onboarding de Novo Utilizador

### Conta individual

1. Aceder a `{frontend-url}/signup`
2. Registar com email profissional
3. Confirmar email
4. Login → submeter primeiro painel

### Integração institucional (laboratório / clínica)

Requer:
- Acordo de subcontratação RGPD (DPA) assinado
- Definir responsável de protecção de dados do lado do cliente
- Formação de 30 min para utilizadores
- Teste piloto com 10 painéis anonimizados antes de dados reais

---

## Mensagem de Disclaimer (obrigatória em toda a comunicação)

> "O BioAgent é uma ferramenta de apoio à interpretação de resultados de análises moleculares. Os relatórios gerados são informativos e não constituem diagnóstico médico. A decisão clínica é sempre da responsabilidade do profissional de saúde qualificado."
