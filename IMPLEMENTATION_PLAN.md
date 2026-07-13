# Implementation Plan — AI-Triaging Support Desk (MVP)

Fullstack build plan. Scope: [PROJECT_SCOPE.md](PROJECT_SCOPE.md) · Stack: [tech-stack.md](tech-stack.md) · Rules: [CLAUDE.md](CLAUDE.md)

## Method

- **Vertical slices** — each slice ships a feature end-to-end (API + UI) before the next starts. Backend leads by a step within a slice; both sides finish together.
- **Migrations, never `synchronize`** — every schema change is a reviewed, reversible file.
- **Infra-only Docker** — Postgres + Redis in containers; Nest & Vite run on host.
- **One commit per completed slice** (min), pushed to GitHub. Never commit `.env`.
- **Definition of done per slice**: builds, runs, migration applied, feature demoable through the UI, and the slice's acceptance checks pass.

## Status

- ✅ **Slice 0 — Foundation** (done): isolated `docker-compose`, NestJS (`/api`, Swagger, TypeORM, validated config), React+Vite+Tailwind+Query+Router, dev proxy. Full chain verified.
- ⬜ Slice 1 — Auth & Users
- ⬜ Slice 2 — Tickets (CRUD + comments)
- ⬜ Slice 3 — Async AI Classification + Routing
- ⬜ Slice 4 — Real-time Updates
- ⬜ Slice 5 — Analytics & Dashboard

---

## Data model (target)

Built up incrementally via migrations across slices — not all at once.

**User** (Slice 1) — `id` uuid · `email` unique · `passwordHash` · `name` · `role` enum · timestamps
**Ticket** (Slice 2, extended in 3) — `id` uuid · `customerName` · `customerEmail` · `subject` · `description` · `status` enum · `category` enum? · `priority` enum? · `sentiment` enum? · `assignedTeam` enum? · `assignedAgentId` fk→User? · `classificationStatus` enum · timestamps
**Comment** (Slice 2) — `id` uuid · `ticketId` fk→Ticket · `authorId` fk→User · `body` · `createdAt`

**Enums**
- `Role`: `admin | agent`
- `TicketStatus`: `open | in_progress | resolved | closed`
- `TicketPriority`: `low | medium | high | urgent`
- `TicketCategory`: `billing | technical | account | general`
- `Sentiment`: `positive | neutral | negative`
- `Team`: `finance | engineering | support | triage`
- `ClassificationStatus`: `pending | processing | completed | failed`

**Routing map** (category → team): billing→finance, technical→engineering, account→support, general→triage.

---

## Slice 1 — Auth & Users

**Goal:** staff log in; endpoints protected by role. No self-registration — an admin is seeded; admins create agents.

**New deps:** `@nestjs/jwt @nestjs/passport passport passport-jwt bcrypt` + `-D @types/passport-jwt @types/bcrypt`

**Backend**
- [ ] `User` entity + enum `Role`; migration `CreateUsers`
- [ ] `users` module: create/find services (passwords hashed with bcrypt)
- [ ] `auth` module: `POST /api/auth/login` → JWT (payload: sub, email, role)
- [ ] `JwtStrategy` + `JwtAuthGuard` (global-ish, opt-out with `@Public()`)
- [ ] `RolesGuard` + `@Roles('admin')` decorator
- [ ] `POST /api/users` (admin-only) to create agents; `GET /api/auth/me`
- [ ] **Seed script** (`npm run seed`) → creates first admin from env (`ADMIN_EMAIL`/`ADMIN_PASSWORD`)

**Frontend**
- [ ] `AuthContext` (token in memory + `localStorage`), axios request interceptor adds `Bearer`
- [ ] Login page → stores token; 401 response interceptor → redirect to login
- [ ] `ProtectedRoute` wrapper; app shell with logout; show current user (`/auth/me`)

**Acceptance**
- Wrong creds → 401; right creds → token; protected route 401 without token, 200 with; agent hitting admin-only → 403; login through UI reaches a protected page.

---

## Slice 2 — Tickets (CRUD + comments)

**Goal:** customers file tickets unauthenticated; staff list/filter/view/update/comment.

**New deps:** none

**Backend**
- [ ] `Ticket` entity (status only for now) + `Comment` entity; migration `CreateTickets`
- [ ] `POST /api/tickets` **public** (`@Public()`) — name/email/subject/description → status `open`, `classificationStatus` `pending`; returns created ticket
- [ ] `GET /api/tickets` (staff) — filter by `status|priority|category`, paginated
- [ ] `GET /api/tickets/:id` (staff)
- [ ] `PATCH /api/tickets/:id` (staff) — update status, assign agent
- [ ] `POST /api/tickets/:id/comments` (staff); comments returned with ticket
- [ ] DTOs + class-validator on all inputs; Swagger annotations

**Frontend**
- [ ] Public **Submit Ticket** page (unauth route) → success confirmation
- [ ] Staff **Ticket list** (TanStack Query) with filter controls
- [ ] **Ticket detail**: fields, status dropdown (mutation), comment thread + add comment

**Acceptance**
- Public create works logged-out; list/detail require auth; status update persists; filters change results; new comment appears; invalid payload → 400.

---

## Slice 3 — Async AI Classification + Routing

**Goal:** on creation, a background job classifies the ticket (category/priority/sentiment) and routes it to a team, without blocking creation. Survives failures.

**New deps:** `@nestjs/bullmq bullmq @anthropic-ai/sdk` · set real personal `ANTHROPIC_API_KEY` in `api/.env`

**Backend**
- [ ] Register BullMQ with Redis (6380) via config
- [ ] Extend `Ticket` migration `AddClassificationFields` (category, priority, sentiment, assignedTeam, classificationStatus)
- [ ] On `POST /tickets` → enqueue `classify` job `{ ticketId }` (after commit)
- [ ] `ClassificationProcessor` (worker): status→`processing` → call Anthropic (`claude-haiku-4-5`, structured JSON: category/priority/sentiment) → validate → apply routing map → persist → status `completed`
- [ ] Retry: BullMQ `attempts: 3`, backoff; final failure → status `failed` (ticket still usable)
- [ ] `AnthropicService` wrapping the SDK; prompt + JSON parsing isolated + unit-tested with a mock

**Frontend**
- [ ] Ticket list/detail render `classificationStatus` (pending/processing/failed/done) and the category/priority/sentiment/team badges
- [ ] "Pending" state visible immediately after submit

**Acceptance**
- Create returns instantly (not blocked on LLM); worker fills fields within seconds; killing Redis/bad key → ticket still created, status `failed`, no crash; routing team matches category.

---

## Slice 4 — Real-time Updates

**Goal:** connected staff see classification results live, no refresh.

**New deps:** `@nestjs/websockets @nestjs/platform-socket.io` (+ `socket.io-client` already in web)

**Backend**
- [ ] WebSocket gateway (Socket.IO), JWT-authenticated handshake (staff only)
- [ ] Emit `ticket.classified` (and `ticket.updated`) with ticket payload when the worker completes

**Frontend**
- [ ] `socket.io-client` connection with token; on `ticket.classified` → update TanStack Query cache (`setQueryData`/invalidate)
- [ ] Live badge flip from "pending" → classified without reload

**Acceptance**
- Two browsers: submit in one, the staff list in the other updates live; unauthenticated socket rejected; reconnect works.

---

## Slice 5 — Analytics & Dashboard

**Goal:** aggregate endpoints + charts.

**New deps:** none (`recharts` already in web)

**Backend**
- [ ] `GET /api/analytics/overview` — totals, open vs closed, avg resolution time, per-agent load
- [ ] `GET /api/analytics/volume?range=` — tickets over time
- [ ] `GET /api/analytics/breakdown` — counts by status/priority/category
- [ ] Efficient SQL (QueryBuilder group-by), staff-only

**Frontend**
- [ ] Dashboard page: volume line chart, status/priority/category bars, open-vs-closed, avg-resolution + per-agent tiles (Recharts)
- [ ] Filterable ticket list reused/linked

**Acceptance**
- Numbers match seeded/known data; charts render; endpoints auth-guarded; empty-state handled.

---

## Cross-cutting (fold in as needed)

- **Error handling**: global exception filter → consistent JSON error shape.
- **Type matching**: generate a typed API client from Swagger once `openapi-typescript` supports TS 6 (peer conflict today) — or pin a compatible version; until then, hand-written response types.
- **Testing**: Jest unit tests for services (auth, classification parsing, routing, analytics SQL); e2e for auth + ticket create/list.
- **Seed/dev data**: `npm run seed` for admin + a batch of sample tickets to make analytics meaningful.
- **Config**: every new env var added to `env.validation.ts` **and** `.env.example` in the same change.

## Out of scope (Phase 2)

Conversational front-door bot + RAG over product docs that escalates into this ticket pipeline. Not built in the MVP.

## Suggested order

`Slice 1 → 2 → 3 → 4 → 5`, commit per slice. Slices 3–4 are the AI core and the most instructive; 1–2 unblock them.
