# ApplyWise – AI-Powered Job Application Copilot

ApplyWise is a full-stack Chrome Extension (Manifest V3) and Node.js/Express modular monolith that helps job seekers analyze job postings, compute transparent deterministic resume match scores, identify skill gaps, optimize resume bullets ethically, draft tailored cover letters, track applications, and prepare with an AI career coach.

## Architecture

- **pnpm Workspace Monorepo:**
  - `packages/shared` (`@applywise/shared`): Shared TypeScript types, Zod schemas, `/api/v1` contracts, extension messaging contracts, and scoring constants.
  - `apps/extension` (`@applywise/extension`): Chrome Extension MV3 (React, TypeScript, Vite, Tailwind CSS) with platform-specific job extractors (`LinkedIn`, `Indeed`, `Greenhouse`, `Lever`), stateless Background Coordinator (`chrome.storage.session`), and Side Panel UI.
  - `apps/server` (`@applywise/server`): Modular monolith REST API (`/api/v1`) organized by domain (`resume`, `jobs`, `analysis`, `applications`, `chat`) with Repository layers, provider-agnostic AI abstraction (`GeminiProvider`), structured `pino` logging, centralized error handling, and rate limiting.
  - `supabase/migrations`: PostgreSQL schema, Row Level Security (RLS) policies, and private Storage buckets (`resumes`, `generated-docs`).

## Deterministic Match Scoring

Instead of letting an LLM invent an arbitrary score, Gemini extracts and structures resume and job data once, and `apps/server/src/ai/services/matching-engine.ts` computes a reproducible weighted score out of 100:

- **Required Skills:** 45%
- **Experience & Seniority Alignment:** 25%
- **Preferred Skills:** 15%
- **Qualifications & ATS Keywords:** 15%

## Local Setup

1. **Install dependencies:**
   ```bash
   pnpm install
   ```
2. **Configure Supabase:**
   - Run the SQL migrations in `supabase/migrations/` (`0001_initial_schema.sql` through `0005_enforce_related_record_ownership.sql` (in numeric order)) in your Supabase project.
3. **Configure Environment Variables:**
   - Copy `apps/server/.env.example` to `apps/server/.env` and fill in `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `GEMINI_API_KEY`.
   - Copy `apps/extension/.env.example` to `apps/extension/.env` and fill in `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY`.
4. **Build shared types & run in development:**
   ```bash
   pnpm build:shared
   pnpm dev:server
   pnpm dev:ext
   ```
5. **Load Extension in Chrome:**
   - Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select `apps/extension/dist`.
6. **Run Typechecks & Tests:**
   ```bash
   pnpm typecheck
   pnpm test
   ```
