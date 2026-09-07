# Assessment de Segurança e Privacidade — BioAgent

**Data:** 2026-03-27  
**Classificação:** CRÍTICO — Dados de Saúde (RGPD Art.º 9.º Categoria Especial)

---

## LETHAL TRIFECTA — AVALIAÇÃO POSITIVA

```
⚠️  O BioAgent atinge o Lethal Trifecta:

    1. DADOS SENSÍVEIS         ✅  Dados de saúde (biomarcadores, resultados moleculares)
                                   — Categoria Especial RGPD Art.º 9.º
                                   — Podem revelar condições médicas, predisposições genéticas

    2. EXPOSIÇÃO À INTERNET    ✅  Backend FastAPI exposto publicamente
                                   — Frontend Next.js publicamente acessível
                                   — ChEMBL e Groq são APIs externas

    3. CONTROLO LIMITADO       ✅  Groq (LLM externo) processa o conteúdo dos exames
                                   — ChEMBL é uma API de terceiros
                                   — Supabase é serviço gerido (não infra própria)

→  NÍVEL DE RISCO: ALTO
→  OBRIGATÓRIO: Avaliação de Impacto sobre Protecção de Dados (AIPD/DPIA)
   antes de qualquer go-live com dados de pacientes reais.
```

---

## Mapa de Dados Sensíveis

| Dado | Categoria RGPD | Flui para | Persiste? |
|------|---------------|-----------|-----------|
| Valores de biomarcadores | Dados de saúde (Art.º 9.º) | Groq API (externo), Supabase | Sim — Supabase |
| Mutações genéticas (ex: EGFR) | Dados genéticos (Art.º 9.º) | Groq API (externo), Supabase | Sim — Supabase |
| Resultado do exame | Dados de saúde | Groq API (externo), PDF | Sim — PDF download |
| Email do utilizador | Dados pessoais | Supabase Auth | Sim |
| user_id (UUID) | Pseudo-anónimo | Supabase, FastAPI | Sim |
| Nome do paciente | Dados pessoais | **Não deve estar no sistema** | Não (por design) |

**Princípio de minimização:** O sistema não deve receber ou guardar o nome do paciente. O utilizador deve carregar apenas os valores numéricos/categóricos do exame, sem identificadores directos.

---

## Análise de Ameaças (STRIDE)

### S — Spoofing
- **Ameaça:** Utilizador não autenticado acede a análises de outro utilizador
- **Controlo:** Supabase RLS garante que cada utilizador só acede ao seu `user_id`; JWT verificado em cada request FastAPI

### T — Tampering
- **Ameaça:** Manipulação do relatório em trânsito
- **Controlo:** HTTPS obrigatório em todos os endpoints; CORS configurado para domínios permitidos apenas

### R — Repudiation
- **Ameaça:** Utilizador nega ter submetido análise
- **Controlo:** `created_at` e `user_id` guardados imutavelmente no Supabase; não aplicável — sem requisito legal de auditoria para V1

### I — Information Disclosure
- **Ameaça:** Dados de saúde expostos em logs ou respostas de erro
- **Controlo:** FastAPI não inclui payloads de análise em logs; erros retornam mensagens genéricas sem dados clínicos

### D — Denial of Service
- **Ameaça:** Flood de análises esgota quota Groq ou sobrecarrega o backend
- **Controlo:** Rate limiting por utilizador no FastAPI (a implementar); quota Groq monitorizada

### E — Elevation of Privilege
- **Ameaça:** Utilizador comum acede a todas as análises (admin bypass)
- **Controlo:** Service role key Supabase apenas no backend (nunca no frontend); anon key no frontend com RLS activa

---

## Groq — Transferência de Dados para Terceiros

O BioAgent envia dados de saúde para a API Groq (EUA). Esta é a maior exposição de risco:

| Aspecto | Estado | Acção |
|---------|--------|-------|
| Contrato de subcontratação (DPA) com Groq | A verificar — Groq disponibiliza DPA empresarial | Assinar DPA antes de produção |
| Dados enviados para Groq incluem PII | **Não deve** — apenas valores numéricos de biomarcadores | Validar no prompt — nunca incluir nome ou ID real |
| Dados guardados pela Groq para treino | Verificar política; activar opt-out se disponível | Verificar com equipa Groq |

---

## Controlos Implementados

| Controlo | Estado |
|---------|--------|
| Supabase RLS por utilizador | Implementado |
| JWT verificado em cada request | Implementado |
| HTTPS em todos os endpoints | Implementado |
| Dados de saúde não em logs | A verificar — FastAPI logging config |
| Minimização — sem nome do paciente | Por design; validar no input |
| Disclaimer no relatório PDF | Implementado — "não substitui avaliação clínica" |

---

## Obrigações RGPD

| Obrigação | Responsável | Estado |
|-----------|------------|--------|
| Base legal — consentimento explícito do paciente para análise IA | Controlador (clínica/utilizador) | Fora do sistema — responsabilidade do utilizador |
| AIPD/DPIA | Controlador + Wise Pirates | **Pendente — obrigatória** |
| Registo de actividades de tratamento | Controlador | A incluir no registo RGPD |
| DPA com Groq | Controlador | **Pendente — obrigatório antes de produção** |
| DPA com Supabase | Controlador | Supabase disponibiliza DPA — assinar |
| Direito de apagamento (Art.º 17.º) | BioAgent API | Implementar endpoint DELETE /analyses/{id} |

---

## Recomendações Críticas Antes de Produção com Dados Reais

1. **Assinar DPA com Groq e Supabase** antes de processar dados de pacientes reais
2. **Realizar AIPD/DPIA** com DPO qualificado
3. **Implementar endpoint de apagamento** para cumprir Art.º 17.º RGPD
4. **Confirmar que prompts enviados ao Groq não contêm PII** — apenas valores de exame
5. **Configurar retenção de dados** — definir período máximo de retenção de análises no Supabase
6. **Audit log** — registar quem acedeu a que análise e quando
