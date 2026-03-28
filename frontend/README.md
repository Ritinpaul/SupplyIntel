# 🌌 SupplyIntel — Futuristic Autonomous Supply Chain Dashboard

Welcome to **SupplyIntel**, a premium, high-fidelity autonomous intelligence and procurement dashboard. This frontend is engineered for the future of supply chain visibility, combining high-end fintech aesthetics with powerful automation.

---

## ✨ Features

- **🚀 Autonomous Intelligence Engine**: Real-time supplier telemetry and anomaly detection.
- **🎨 Premium Futuristic UI**: Deep indigo mesh backgrounds, glassmorphism cards, and realistic edge-lighting.
- **📈 Advanced Data Viz**: Glowing, high-depth charts using Recharts with custom SVG filters.
- **🔒 Secure Execution Workflow**: Controlled semi-autonomous RFQ and PO management.
- **⚡ Built for Performance**: Leveraging Next.js 14, Tailwind CSS v4, and TanStack React Query.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Data Fetching**: [TanStack React Query v5](https://tanstack.com/query)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **Simulation**: Custom Axios-Mock-Adapter for decoupled development.

---

## 🚀 Getting Started

### 1. Installation

Clone the repository and install dependencies:

```bash
cd frontend
npm install
```

### 2. Environment Setup

Create a `.env.local` file in the root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_USE_MOCKS=true # Set to false to connect to the live FastAPI backend
```

### 3. Run Locally

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

---

## 🔭 Architecture

The project follows a modular, feature-based architecture:

- `app/`: Next.js App Router pages and layouts.
- `components/ui/`: Reusable, atomic design system components (Glass Cards, Glow Buttons).
- `components/domain/`: Feature-specific business components (AlertCards, ExecutionRows).
- `lib/api/`: Service layer and Mock interceptors.
- `types/`: Unified TypeScript contracts mapping to the backend.

---

## 🛡️ License

Private / Internal Project for **SupplyIntel**.

---

*“Engineering the resilient supply chains of tomorrow, today.”*
