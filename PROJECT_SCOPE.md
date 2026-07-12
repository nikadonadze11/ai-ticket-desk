# AI-Triaging Support Desk — Project Scope

## Problem
Support/helpdesk teams receive tickets that must be manually read, categorized, prioritized, and routed before anyone can act on them. This manual triage step is slow, inconsistent (different agents categorize the same issue differently), and delays urgent tickets from reaching the right person quickly.

## Solution
A ticket management API where every incoming ticket is automatically analyzed by an LLM immediately after creation. The AI classifies category, priority, and sentiment, and the ticket is routed/queued accordingly — without blocking the ticket-creation request. Classification runs asynchronously via a background job, and results are pushed to clients in real time.

## Features (for MVP)
- **Auth**: JWT login for internal staff only, role-based access (`admin`, `agent`). No self-registration — admin manually creates agent accounts. Customers never authenticate.
- **Ticket CRUD**: public, unauthenticated ticket creation (name/email/description) so customers don't need an account; view/list/update status/comments are staff-only (JWT-protected).
- **Async AI classification**: on ticket creation, enqueue a background job that calls an LLM to assign category, priority, and sentiment.
- **Queue-based processing**: BullMQ worker handles the classification job with retry on failure; ticket remains usable even if classification fails or is pending.
- **Real-time updates**: WebSocket gateway notifies connected clients when a ticket's AI classification completes.
- **Ticket routing**: based on classification, auto-assign ticket to a queue/team (simple rule-based mapping from category → team).
- **Statistics & analytics dashboard**: endpoints providing aggregate data for visualization — ticket volume over time, breakdown by status/priority/category, open vs. closed ratio, average resolution time, per-agent ticket load. Includes the filterable ticket list endpoint (status, priority, category) as well as chart-ready aggregate data.

## Tech Stack
See [tech-stack.md](tech%20stack.md).

## Phase 2 (post-MVP)
**Conversational front-door bot for the product.** Instead of customers filing a ticket directly, they first talk to a chatbot:
- Chat endpoint/gateway holds conversation state per customer session.
- Bot uses RAG over product docs/FAQ to try to resolve the issue conversationally.
- If the bot can't answer confidently (or the customer asks for a human), it escalates by auto-creating a ticket — pre-filled with the conversation summary — which then flows into the existing AI-classification/routing pipeline.
- Ticket system becomes the escalation path behind the bot, rather than the primary entry point.
