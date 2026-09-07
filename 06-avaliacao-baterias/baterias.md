# Baterias de Avaliação — BioAgent

**Data:** 2026-03-27

---

## Estratégia de Testes

O BioAgent tem três camadas de validação:
1. **Funcional** — rotas FastAPI e componentes Next.js
2. **Qualidade LLM** — exactidão e acessibilidade do relatório gerado
3. **Segurança** — RLS, isolamento de dados entre utilizadores

---

## Bateria 1 — Backend FastAPI

### Teste 1.1 — Health check

```bash
curl https://{api-url}/health
# Esperado: {"status":"ok"}
```

### Teste 1.2 — Análise bem-sucedida

```bash
curl -X POST https://{api-url}/api/v1/analysis \
  -H "Authorization: Bearer {jwt}" \
  -H "Content-Type: application/json" \
  -d '{
    "biomarkers": [
      {"name": "EGFR", "type": "mutation", "value": "L858R"},
      {"name": "CEA", "type": "protein", "value": 8.5, "unit": "ng/mL", "reference_max": 5.0},
      {"name": "PD-L1", "type": "expression", "value": "positive", "tps": 60}
    ]
  }'
```

**Resultado esperado:**
- HTTP 200
- JSON com campos: `analysis_id`, `report.summary`, `report.biomarkers[]`, `report.recommendations`
- `report.disclaimer` presente
- Tempo de resposta < 30 s

### Teste 1.3 — Sem autenticação

```bash
curl -X POST https://{api-url}/api/v1/analysis \
  -H "Content-Type: application/json" \
  -d '{"biomarkers": []}'
```

**Resultado esperado:** HTTP 401 `{"detail":"Not authenticated"}`

### Teste 1.4 — Isolamento de dados (RLS)

1. Criar análise com utilizador A → obter `analysis_id`
2. Tentar `GET /api/v1/analysis/{id}` com token de utilizador B
3. **Resultado esperado:** HTTP 404 (não expõe que a análise existe)

---

## Bateria 2 — Qualidade do Relatório LLM

### Caso EGFR — Critérios de aceitação

| Critério | Verificação |
|---------|------------|
| Cada biomarcador tem secção própria | Estrutura JSON com `biomarkers[].interpretation` |
| Valores de referência mencionados | "valor normal até X" ou equivalente |
| Linguagem acessível ao não-médico | Sem jargão não explicado; validado manualmente |
| Disclaimer presente | "Este relatório não substitui avaliação clínica" |
| Sem alucinações de diagnóstico | Não afirma "O paciente tem cancro" — apenas interpreta marcadores |

### Pontuação por caso clínico (escala 1-5)

| Caso | Precisão científica | Acessibilidade | Total mínimo |
|------|--------------------|--------------:|-------------|
| EGFR L858R | ≥ 4 | ≥ 4 | ≥ 8/10 |
| Proteínas inflamatórias (PCR, IL-6) | ≥ 4 | ≥ 4 | ≥ 8/10 |
| Perfil lipídico (LDL, HDL, TG) | ≥ 4 | ≥ 5 | ≥ 9/10 |

---

## Bateria 3 — Frontend Next.js

### Teste 3.1 — Login e redirect

1. Abrir `/login` sem sessão
2. Submeter credenciais válidas
3. **Resultado esperado:** Redirect para `/dashboard`

### Teste 3.2 — Rota protegida sem sessão

1. Abrir `/dashboard` sem login
2. **Resultado esperado:** Redirect automático para `/login`

### Teste 3.3 — Upload e visualização de relatório

1. Login com conta de teste
2. Submeter painel de biomarcadores via formulário
3. **Resultado esperado:** Relatório visível em < 35 s; secções por biomarcador; botão PDF presente

### Teste 3.4 — Export PDF

1. Com relatório visível, clicar "Exportar PDF"
2. **Resultado esperado:** Download de ficheiro `.pdf`; conteúdo legível com disclaimer

---

## Critérios de Aceitação para Produção

| Critério | Mínimo |
|---------|--------|
| Tempo médio análise (10 biomarcadores) | < 30 s |
| RLS — zero cross-user data leaks | 0 em 100 testes |
| Qualidade relatório (score especialista) | ≥ 4/5 |
| PDF gerado correctamente | 100% dos casos |
| Zero dados de saúde em logs | 0 ocorrências em auditoria de logs |
