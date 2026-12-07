# AI Prompts Used

This document lists the prompts given to the AI assistant (Kiro / Claude) during development, in the order they were used.

---

## Session Overview

All development for this project was conducted using Kiro (powered by Claude). The AI was used to scaffold the full codebase, with the developer (candidate) directing architecture decisions, reviewing each output, identifying gaps, and requesting corrections.

---

## Prompt 1 — Initial Assessment Analysis

**Prompt:**
> "Fully analyse first [the full assessment brief text]"

**Purpose:** Understand the requirements, identify ambiguities, and plan the build before writing any code.

---

## Prompt 2 — Tech Stack Decision

**Prompt:**
> "We use Firebase for backend and database?"
> "Which is easy to develop and explain, Firebase or SQL, Node, Express?"

**Purpose:** Evaluate technology options before committing.

---

## Prompt 3 — Stack Confirmation

**Prompt:**
> "We use Backend Node.js + SQLite"

**Purpose:** Confirm final stack choice.

---

## Prompt 4 — UI Design Direction

**Prompt:**
> "The UI should look fresh, clean, attractive and stand out from others and well aligned and good user experience and doesn't look like AI generated and don't use dark theme, I want modern premium UI that looks great"

**Purpose:** Set visual design requirements before any UI code was written.

---

## Prompt 5 — Website Roadmap

**Prompt:**
> "So before we start build, how the website looks and how to use it — asking for a roadmap"

**Purpose:** Validate the page-by-page structure and user flows before coding started.

---

## Prompt 6 — Start Building

**Prompt:**
> "Start building now and indicate me what you are going to build and what doing now, so step by step for my understanding"

**Purpose:** Begin full project scaffolding with explained steps.

---

## Prompt 7 — Continue Building

**Prompt:**
> "Continue"

**Purpose:** Resume build from where it paused (Order pages, Dashboard, Admin, App wiring).

---

## Prompts Used Per Feature (summarized)

The build was done in one continuous session. The AI scaffolded the following on request:

| Feature | AI Generated |
|---|---|
| Project folder structure | Server and client directory layout |
| Database schema | 5-table SQLite schema via knex |
| Seed data | 2 users + 12 products |
| Auth routes | Register, login, profile, forgot/reset password, change password |
| Products routes | CRUD with multer image upload, search, category filter, pagination |
| Cart routes | Add/update/remove, duplicate merge logic |
| Orders routes | Checkout with transaction, cancel, status update |
| Dashboard routes | Customer stats, admin stats, low stock, user list |
| Auth middleware | JWT verify, admin role check |
| React app structure | Vite + Tailwind setup, all contexts, all pages |
| All UI pages | 20+ pages with premium design system |
| App routing | Protected routes, admin routes, guest-only routes |
| Documentation | README, all assessment docs |
