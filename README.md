# BioAgent

> Plataforma de análise molecular assistida por IA — interpreta resultados de exames de biomarcadores e gera relatórios clínicos em linguagem acessível.

![FastAPI](https://img.shields.io/badge/FastAPI-backend-green)
![Next.js](https://img.shields.io/badge/Next.js-frontend-black)
![Supabase](https://img.shields.io/badge/Supabase-database-darkgreen)
![Groq](https://img.shields.io/badge/Groq-LLM-orange)

---

## O Problema

Resultados de análises moleculares (biomarcadores, proteínas, mutações genéticas) são complexos e difíceis de interpretar sem formação especializada. Pacientes e profissionais perdem tempo a cruzar referências e literatura científica.

## A Solução

O BioAgent recebe os dados do exame, cruza com bases de dados científicas (ChEMBL) e gera um relatório estruturado com:
- Interpretação clínica de cada biomarcador
- Comparação com valores de referência
- Recomendações baseadas em evidência
- Export para PDF

---

## Arquitectura

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────┐
│   Next.js       │────▶│   FastAPI        │────▶│   Groq LLM  │
│   Frontend      │     │   Backend        │     │  (análise)  │
└─────────────────┘     └──────────────────┘     └─────────────┘
                                │
                    ┌───────────┴───────────┐
                    │                       │
              ┌─────▼─────┐         ┌──────▼──────┐
              │  Supabase  │         │   ChEMBL    │
              │  Database  │         │   API       │
              └───────────┘         └─────────────┘
```

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js 14 + TypeScript + Tailwind CSS |
| Backend | FastAPI + Python |
| Base de dados | Supabase (PostgreSQL) |
| LLM | Groq (LLaMA) |
| Dados científicos | ChEMBL REST API |
| Export | PDF generation |
| Auth | Supabase Auth + Middleware Next.js |

---

## Setup

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload

# Frontend
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

---

## Funcionalidades

- Upload de resultados de exames
- Análise automática com LLM especializado
- Base de dados de biomarcadores integrada (ChEMBL)
- Relatório PDF exportável
- Histórico de análises por utilizador
- Interface responsiva

---

*Built by [Robson Advincula](https://linkedin.com/in/robsonadvincula) — AI & Automation Consultant*
