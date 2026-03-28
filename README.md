# SupplyIntel

> Autonomous supply chain intelligence platform powered by the TinyFish Web Agent API.  
> Built for the TinyFish $2M Pre-Accelerator Hackathon.

---

## What It Does

SupplyIntel monitors supplier portals, competitor sites, and regulatory databases using AI browser agents. It tracks prices, stock levels, lead times, and tariff changes — firing structured alerts when anomalies are detected.

**Free tier — Intelligence:** Continuous monitoring with risk scoring and Slack/email alerts.  
**Paid tier — Execution:** Autonomous RFQ and PO submission with a human approval gate.

---

## Tech Stack

| Layer | Tool |
|-------|------|
| Web agent | TinyFish Web Agent API |
| Backend | FastAPI + Python |
| Frontend | Next.js 14 (App Router) |
| Database | MongoDB |
| Agents | AG2 (AutoGen) |
| Workflows | Temporal.io |
| LLM | Gemini / Fireworks.ai |
| Alerts | Composio (Slack) + ElevenLabs |
| Observability | AgentOps |

---

## Project Structure

```
├── backend/              # FastAPI backend
│   ├── main.py
│   ├── config.py
│   └── app/
│       ├── agents/       # AG2 researcher, analyst, executor agents
│       ├── db/           # MongoDB client + seeds
│       ├── models/       # Pydantic schemas
│       ├── routers/      # REST API endpoints
│       ├── services/     # TinyFish client, crawler, intelligence, alerts
│       └── workflows/    # Temporal durable workflows
├── frontend/             # Next.js 14 dashboard
│   ├── app/              # App Router pages
│   ├── components/       # UI, domain, chart components
│   └── lib/              # API client, Zustand stores
├── scripts/              # Seed data and verification scripts
├── docker-compose.yml    # Local MongoDB + services
└── .env.example          # Environment variable reference
```

---

## Getting Started

### Prerequisites
- Python 3.11+, Node.js 18+, MongoDB (local or Atlas), TinyFish API key

### Backend
```bash
cp .env.example .env        # Fill in your API keys
pip install -r requirements.txt
uvicorn backend.main:app --port 8000 --reload
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local  # Set NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                 # http://localhost:3000
```

### Seed Demo Data
```bash
python scripts/seed_demo.py
```

---

## Environment Variables

See `.env.example` for the full list. Required keys:

| Variable | Description |
|----------|-------------|
| `TINYFISH_API_KEY` | TinyFish Web Agent API key |
| `MONGODB_URI` | MongoDB connection string |
| `GEMINI_API_KEY` | Google Gemini API key (LLM analysis) |
| `FIREWORKS_API_KEY` | Fireworks.ai inference key |
| `AGENTOPS_API_KEY` | AgentOps observability key |
| `COMPOSIO_API_KEY` | Composio integrations key (Slack alerts) |

---

## API Docs

When the backend is running: **http://localhost:8000/docs**

Key endpoints:
- `GET /api/v1/monitors` — list all monitors
- `POST /api/v1/monitors/{id}/crawl` — trigger immediate crawl
- `GET /api/v1/alerts` — fetch alerts
- `GET /api/v1/intelligence/analyses` — risk intelligence reports
- `POST /api/v1/executions/{id}/approve` — approve an agent action

---

## License

MIT
