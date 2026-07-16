# RAG Workspace Frontend

A frontend-only multi-page prototype for a Retrieval-Augmented Generation workspace. The app uses typed mock data and mock service abstractions so the UI can later be connected to real RAG, upload, retrieval, and settings endpoints.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS and shadcn-style UI primitives
- Lucide React icons
- React Hook Form and Zod for knowledge-base creation validation
- Zustand for lightweight state
- Sonner for toast notifications

## Routes

- / - main chat workspace with sticky composer, mock generation, citations, and source panel
- /knowledge - knowledge-base list, summary cards, create dialog, upload dialog
- /knowledge/[id] - document table, retrieval test, configuration, and activity tabs
- /history - grouped chat history with search and mock actions
- /settings - general, model, retrieval, appearance, and privacy settings

## Run Locally

1. Run npm install.
2. Run npm run dev.
3. Open http://localhost:3000.

## Verification

Run npm run lint and npm run build. Both commands should pass. The app is intentionally mock-first and does not require the FastAPI RAG backend to be running.
