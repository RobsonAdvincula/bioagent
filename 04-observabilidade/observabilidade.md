# Observabilidade — BioAgent

**Data:** 2026-03-27

---

## Estratégia

O BioAgent tem dois componentes activos a monitorizar: o backend FastAPI e o frontend Next.js. O Supabase tem dashboards nativos para queries e auth. O Groq e ChEMBL são APIs externas monitorizadas por disponibilidade.

**Atenção:** Os logs não devem conter dados de saúde dos pacientes. Configurar exclusão explícita de payloads de análise.

---

## Métricas Chave

| Métrica | Onde | Alarme |
|---------|------|--------|
| Tempo de análise (p50, p95, p99) | FastAPI — request duration | Sim — se p95 > 60 s |
| Taxa de erros Groq API | FastAPI — logging | Sim — se erro rate > 5% |
| Taxa de erros ChEMBL API | FastAPI — logging | Não (degradação graciosa) |
| Análises por hora | Supabase — count(analyses) | Não (informativo) |
| Auth failures | Supabase Auth | Sim — se spike anómalo |
| Uptime backend | Health check `/health` | Sim — UptimeRobot |

---

## Configuração de Logging FastAPI

```python
import logging

logging.basicConfig(
    level=logging.WARNING,
    format="%(asctime)s %(levelname)s %(name)s %(message)s"
)

# NUNCA logar o conteúdo de análises ou dados de biomarcadores
# Correcto:
logger.info("Analysis completed", extra={"analysis_id": analysis_id, "duration_ms": duration})
# ERRADO:
# logger.info(f"Analysis: {biomarkers_data}")  ← dados de saúde no log
```

---

## Health Check

```
GET /health
→ { "status": "ok" }

GET /health/deep
→ {
    "status": "ok",
    "supabase": "connected",
    "groq": "reachable",
    "chembl": "reachable"
  }
```

O health check não expõe dados de configuração ou credenciais.

---

## Alertas

### UptimeRobot (ou equivalente)

- URL: `https://{backend-url}/health`
- Intervalo: 5 min
- Alerta: email + Slack se DOWN por > 2 min

### Groq quota

- Verificar dashboard Groq mensalmente
- Se < 20% de quota restante, escalar plan ou implementar fila de processamento

---

## Supabase Dashboard

- **Auth → Users:** monitorizar registos e tentativas de login falhadas
- **Database → Query Performance:** verificar queries lentas (> 100 ms)
- **Logs → API:** verificar erros 5xx

---

## Runbook de Diagnóstico

| Sintoma | Verificar |
|---------|-----------|
| Análise demora > 60 s | Groq API latência; ChEMBL timeout; ver logs FastAPI |
| 500 em POST /api/v1/analysis | Logs FastAPI — identificar se é Groq, ChEMBL ou Supabase |
| Utilizador não consegue login | Supabase Auth logs; verificar email confirmado |
| PDF não gera | Ver logs FastAPI — biblioteca de PDF; verificar dependências |
| Frontend mostra dados de outro user | **CRÍTICO** — verificar RLS Supabase imediatamente; escalar |
