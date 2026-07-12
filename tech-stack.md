# Tech Stack — AI-Triaging Support Desk

## Backend
| Layer | Choice |
|---|---|
| Framework | NestJS (TypeScript) |
| Database | PostgreSQL |
| ORM | TypeORM |
| Auth | `@nestjs/passport` + `@nestjs/jwt` (JWT, staff-only) |
| Queue | BullMQ + Redis |
| Real-time | NestJS WebSocket gateway (Socket.IO) |
| AI/LLM | Anthropic (Claude) API |
| Validation | class-validator / class-transformer |
| API docs | `@nestjs/swagger` |
| Local infra | Docker Compose (Postgres + Redis) |
| Testing | Jest (Nest CLI default) |

## Frontend
| Layer | Choice |
|---|---|
| Framework | React + Vite (TypeScript) |
| Styling | Tailwind CSS (no component library — hand-built components) |
| Routing | React Router |
| Data fetching/cache | TanStack Query (React Query) |
| Charts | Recharts |
| Real-time | `socket.io-client` |
| Phase 2 chat UI | Custom minimal chat component |
