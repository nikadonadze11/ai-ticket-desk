# CLAUDE.md — Workspace Rules

This directory (`C:\Users\NikolozDonadze\workshop`) is for **personal practice/MVP projects** (currently: an AI-Triaging Support Desk built with NestJS — see [PROJECT_SCOPE.md](PROJECT_SCOPE.md) and [tech stack.md](tech-stack.md)).

**This machine is shared with the user's day job.** The user works at a company (project name: **unistream**) on this same machine, using Azure DevOps for PRs and DataGrip for databases. Nothing done in this workshop directory may interfere with that work environment. Read this file fully before running Docker, git, or DB-related commands here.

## Work environment on this machine (do not touch)

- **Work repo**: `C:\Users\NikolozDonadze\unistream-api` — never read, write, or run commands inside this path unless explicitly asked to.
- **Work Docker Compose project**: `unistream-dev`, defined at `C:\Users\NikolozDonadze\unistream-api\docker-compose-dev.yml`.
- **Work Docker network**: `unistream`.
- **Work Docker volumes** (prefix `unistream-dev_*`): `unistream-dev_minio_data`, `unistream-dev_nats_data`, `unistream-dev_qdrant_storage`, `unistream-dev_redis_data`.
- **Work containers** (names seen running): `lurien`, `unistream-openresty`, `unistream-mcp-server`, `rosetta`, `unistream-frontend`, `unistream-redis`, `qdrant`, `nats`. Images pulled from `unistream.azurecr.io`.
- **Ports occupied by work stack** (observed): `80`, `4000`, `4222`, `6333`, `6334`, `6379`, `7000`, `8222`, `9090`. Treat these as permanently off-limits for this project, even if they appear free at some point.
- No Azure CLI (`az`) is installed and no global git identity (`user.name`/`user.email`) is set — don't install/configure either without being asked.
- **Work secrets/credentials**: never read, copy, or reuse any work `.env`, connection string, API key, or token (including anything under the work repo or `unistream.azurecr.io` registry logins). This project uses only its own personal credentials.

## Rules for this project

1. **Never run unscoped Docker commands.** No `docker system prune`, `docker stop $(docker ps -q)`, `docker network prune`, `docker volume prune`, or similar blanket commands — they can take down the work stack. Always scope Docker Compose commands to this project explicitly (its own `-p <project-name>` / compose file), never operate on `unistream-dev`.
2. **Use a distinct Compose project name and network** for this project (e.g. `ai-ticket-desk`) so `docker compose` here can never resolve to or affect the `unistream` network/containers.
3. **Use non-conflicting ports.** Default choices for this project: Postgres on `5433` (not `5432`/host default), Redis on `6380` (not `6379`, which the work Redis already uses). Before adding any new local service/port, re-run `docker ps` and check listening ports rather than assuming the environment hasn't changed since this file was written.
4. **Git stays local to this project.** Do not push this project's code to Azure DevOps or any work-related remote. If/when a remote is needed, use a separate remote (e.g. GitHub) explicitly chosen by the user. Do not modify global git config.
5. **DataGrip**: when connecting to this project's Postgres, create a new, clearly named connection (e.g. `ai-ticket-desk-local`) — never reuse or modify existing work DB connections.
6. **Stay inside `C:\Users\NikolozDonadze\workshop`** for all file operations related to this project unless the user explicitly directs otherwise.
7. **Secrets & credentials are personal, never work's.** This project keeps its own `.env` (git-ignored) with a **personal** Anthropic API key and its own JWT/DB secrets. Never reuse or read work credentials or work `.env` files. Never commit `.env`, keys, or tokens — a `.gitignore` covering `.env*`, `node_modules`, and build output must exist before the first commit.
8. **Prefix everything with `ai-ticket-desk`.** In compose, set explicit `container_name: ai-ticket-desk-*` and named volumes `ai-ticket-desk_*` so this project's resources group together and are visually impossible to confuse with `unistream-dev_*` in Docker Desktop.
9. **No global Docker Desktop actions.** The Docker engine is shared across both stacks. The "Clean up / Purge data", "Remove all" (containers/images/volumes), and prune buttons in the Docker Desktop UI ignore project grouping and would wipe the work stack too — never use them. Only start/stop/remove the `ai-ticket-desk` group. Restarting or quitting Docker Desktop stops *both* stacks, so avoid it unless intended.
10. **Verify before any destructive or outward action.** Before `docker compose ... down -v`, removing volumes, `git push`, or any DB drop/migration, confirm the target is this project (correct `-p ai-ticket-desk`, `localhost:5433`, a non-work git remote). When the target is ambiguous, ask rather than proceed.

## Project reference

- Scope, MVP features, and Phase 2 plan: [PROJECT_SCOPE.md](PROJECT_SCOPE.md)
- Full tech stack (backend + frontend): [tech stack.md](tech-stack.md)
- Environment: Node `v24.15.0`, npm `11.12.1` (confirmed available, no action needed).
