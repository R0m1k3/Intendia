# Product
<!-- impeccable:product-schema 1 -->

## Platform
web

## Users
- Primary (and today the only) user: the owner of the Hermes instances, a technically comfortable person who runs
  Hermes Agent on his own servers and uses Intendia every day, on a desktop browser and on a phone, with the same
  priority on both.
- Situation: between other work. He opens Intendia to ask an agent something, follow a run, answer an approval, check
  what the schedules and tasks did, and from time to time to configure an agent (models, providers, guardrails, MCP).
- Intendia is published under MIT for anyone running Hermes, but no other audience has been confirmed: design for the
  primary user first.

## Product Purpose
Intendia is a generic web interface to work with Hermes Agent and administer it, through Hermes' HTTP APIs only (API
server and dashboard), so that it never breaks when Hermes updates itself. Success: the owner does all his daily Hermes
work from Intendia, on desktop and phone, without opening a terminal, and finds what he needs at a glance.

## Positioning
One place for several Hermes instances and their agents: chat sessions grouped by agent and folder, the files the agent
produces, approvals, schedules, tasks, costs and the whole Hermes configuration, without touching Hermes' code or files.

## Operating Context
- Self-hosted: one container next to the Hermes instances, behind one reverse proxy (Nginx).
- Sessions come from Intendia and from elsewhere (CLI, Telegram, Discord, schedules, tasks); runs stream, can take
  minutes, delegate to sub-agents, ask questions and wait for approvals.
- Several instances, each with several agents (Hermes profiles); everything is separated per instance.

## Capabilities and Constraints
- Vocabulary of the UI (French first): Sessions, Tâches, Planning, Fichiers, Coûts et journaux, Activité, Dossiers,
  Agents, Configuration, Accès aux sites, Messageries; "passerelle" = the Hermes gateway process. The UI addresses the
  user with « vous ».
- French and English; the French text is the translation key, so changing a label changes its key.
- Light and dark themes; touch targets of 44 px minimum on touch screens; WCAG AA contrast checked by tests.
- No `confirm()` / `prompt()` / `alert()`: in-app dialogs only.
- Technical details (model, tokens, cost, durations, ids) stay available to the owner, but as secondary information.
- Bundle budget 620 kB (raw) for the web app.

## Brand Commitments
- Name Intendia; logo: black speech bubble with an orange wing on an orange squircle (`apps/web/public/favicon.svg`).
- Keep the incumbent identity (decided 2026-12-01): white work area, light grey sidebar, near-black ink, one orange
  accent, Hanken Grotesk + Spline Sans Mono. The work is a refinement toward "simpler and more readable", not a new
  visual world.

## Evidence on Hand
- Screenshots of every screen: `docs/screenshots/` (README), fake-Hermes bench captures for reviews.
- No testimonials, users or usage figures: never invent any.

## Product Principles
1. The conversation comes first: the agent's work and the next action are always the most visible thing.
2. Calm by default: technical detail is one step away, never in the way.
3. One instance at a time, clearly named; nothing mixes instances by accident.
4. Desktop and phone are both first-class.
5. Never break on a Hermes update: show what is not supported instead of guessing.

## Accessibility & Inclusion
WCAG AA contrast (tested), 44 px touch targets on coarse pointers, every icon-only control labelled, keyboard reachable.
