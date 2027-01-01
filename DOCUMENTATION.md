# ResumeIQ.ai — Comprehensive System Architecture & SRS Documentation

> **System Name:** ResumeIQ.ai  
> **Architecture:** Turborepo Monorepo (React 19 / Hono / Node.js 24)  
> **Version:** 2.0.0 (Comprehensive Release)  
> **PDF Export:** [ResumeIQ_Documentation.pdf](./ResumeIQ_Documentation.pdf)

---

## Table of Contents
1. [Executive Overview & System Vision](#1-executive-overview--system-vision)
2. [Software Requirements Specification (SRS)](#2-software-requirements-specification-srs)
   - [2.1 Functional Requirements](#21-functional-requirements)
   - [2.2 Non-Functional Requirements](#22-non-functional-requirements)
   - [2.3 User Personas & Access Control Roles](#23-user-personas--access-control-roles)
3. [Technology Stack & Frameworks Architecture](#3-technology-stack--frameworks-architecture)
4. [Deep-Dive Directory & Subfolder Code Map](#4-deep-dive-directory--subfolder-code-map)
   - [4.1 Root Workspace & Tooling](#41-root-workspace--tooling)
   - [4.2 apps/web (Frontend Architecture)](#42-appsweb-frontend-architecture)
   - [4.3 apps/server (Backend Architecture)](#43-appsserver-backend-architecture)
   - [4.4 packages/* (Domain & Shared Libraries)](#44-packages-domain--shared-libraries)
5. [Data Models, Database Schemas & ERD](#5-data-models-database-schemas--erd)
6. [API Protocols: oRPC, Better Auth & Model Context Protocol (MCP)](#6-api-protocols-orpc-better-auth--model-context-protocol-mcp)
7. [Core Subsystem Workflows & Logic](#7-core-subsystem-workflows--logic)
8. [Deployment, Environment Configuration & DevOps](#8-deployment-environment-configuration--devops)

---

## 1. Executive Overview & System Vision

**ResumeIQ.ai** is an enterprise-grade, privacy-first, full-lifecycle career acceleration platform. Engineered as a high-performance TypeScript monorepo, ResumeIQ.ai integrates real-time reactive resume authoring, deterministic ATS scoring, multi-model AI copilot tailoring, adaptive voice/text mock interview simulations, and job application tracking.

### Core Architectural Pillars
- **Full Type-Safety (End-to-End):** Powered by oRPC, Zod schemas, and TypeScript 5.9+, guaranteeing contract consistency from PostgreSQL tables up to React components.
- **High-Performance Monorepo:** Managed via Turborepo 2.x and pnpm workspaces, enforcing explicit boundaries between frontend (`apps/web`), backend (`apps/server`), and modular domain packages (`packages/*`).
- **Multi-Engine AI Flexibility:** Modular LLM adapter supporting OpenAI, Anthropic Claude, Google Gemini, Groq, Ollama, DeepSeek, OpenRouter, and Mistral with user-managed API keys or platform credits.
- **Model Context Protocol (MCP) Native:** Embedded MCP server enabling local desktop AI assistants (Claude Desktop, Cursor, Antigravity) to directly inspect, query, and edit resume data.
- **Sub-Millisecond Reactive Editing:** Atomic JSON Patch RFC 6902 mutations with instant client-side rendering and dual PDF engines (React-PDF for high-precision printing + PDF.js for canvas previews).

---

## 2. Software Requirements Specification (SRS)

### 2.1 Functional Requirements

- **FR-01: Real-Time Resume Builder & Layout Customizer:** Multi-section resume builder with live preview. Users can add, reorder, hide, and customize standard sections (Basics, Summary, Experience, Education, Skills, Projects, Awards, Certifications, Publications, Volunteer, Languages, Profiles) and unlimited custom sections.
- **FR-02: 12 Built-In Professional Template Engines:** Renders resumes across 12 distinct typographical templates (`Azurill`, `Bronzor`, `Chikorita`, `Ditto`, `Gengar`, `Glalie`, `Kakuna`, `Leafish`, `Nosepass`, `Onyx`, `Pikapika`, `Rhyhorn`) with configurable page sizing (A4 / US Letter), custom fonts (Google Fonts + CJK fallbacks), typography scales, margins, and custom CSS stylesheets.
- **FR-03: Autonomous AI Resume Agent & Copilot:** Interactive AI agent workspace capable of reading working resumes, executing targeted multi-path JSON patches, refining bullet points with action verbs and quantifiable metrics, and restructuring content to match target job descriptions.
- **FR-04: AI Mock Interview Studio:** Supports tailored technical and behavioral simulated interviews. It parses skills from candidate resumes, accepts target job descriptions, generates dynamic sequential interview questions, captures voice/text candidate answers, and outputs structured competency reports with score breakdowns.
- **FR-05: Job Application Tracker with ATS Match Scoring:** Tracks job applications through a visual Kanban/table pipeline (Draft, Applied, Screening, Interviewing, Offer, Rejected, Archived). Links to live resumes, calculates real-time keyword/qualification ATS match scores, and stores uploaded PDF attachments.
- **FR-06: Multi-Format Resume Importer & Parser:** Parses and converts legacy files into structured ResumeIQ JSON schemas. Supported input formats include ResumeIQ v4 JSON, standard JSON Resume schema, PDF documents (via AI extraction), and DOCX files.
- **FR-07: Multi-Provider Authentication & Security:** Authentication subsystem (Better Auth) supporting email/password credentials, email verification, password reset, Two-Factor Authentication (TOTP), Passkeys (WebAuthn), OAuth 2.0 (Google, GitHub, LinkedIn), and API Key management for programmatic access.
- **FR-08: 55+ Locales Internationalization (i18n):** Supports 55 languages and Right-to-Left (RTL) text orientation (Arabic, Hebrew, Persian) utilizing Lingui.js and compiled message catalogs.

### 2.2 Non-Functional Requirements
- **Performance:** Initial paint < 1.2s; preview re-render < 16ms (60 FPS during editing).
- **Security:** Argon2id password hashing, AES-GCM-256 for saved API keys, strict CORS, and CSRF protection.
- **Scalability:** Stateless Hono Node.js server container scaling horizontally; Redis-backed caching & rate-limiting.
- **Reliability:** Debounced auto-save with optimistic UI updates and snapshot version rollback.
- **Accessibility:** WCAG 2.1 Level AA compliance, Base UI semantic primitives, RTL orientation support.

---

## 3. Technology Stack & Frameworks Architecture

| Layer | Technology | Purpose & Justification |
|-------|------------|-------------------------|
| **Monorepo Build** | Turborepo 2.x + pnpm 11 | High-speed parallel task pipeline, strict workspace boundaries, source-consumed package exports. |
| **Frontend Web App** | TanStack Start + React 19 + Vite | High-performance modern React 19 runtime, file-based routing, server-assisted preloading, Vite HMR. |
| **UI & Styling** | Tailwind CSS v4 + Base UI + Phosphor Icons | Tailwind utility system, headless accessible Base UI components, Phosphor icon set. |
| **Data Fetching & RPC** | oRPC + TanStack React Query v5 | End-to-end typed Remote Procedure Calls without code generation; query caching, mutations, and optimistic state. |
| **Backend HTTP Server** | Hono + Node.js 24 | Ultra-lightweight, high-throughput web framework hosting REST, oRPC, Better Auth, and MCP server. |
| **Database & ORM** | PostgreSQL 16 + Drizzle ORM | Relational integrity, Drizzle schema definition, automated type-safe migrations with Drizzle Kit. |
| **Authentication** | Better Auth | Comprehensive auth handling: TOTP 2FA, Passkeys (WebAuthn), OAuth 2.0, API keys, and session tokens. |
| **Document Rendering** | @react-pdf/renderer + PDF.js + docx | Pixel-perfect print document layout generation, client-side PDF previewing, and DOCX generation. |
| **Storage Subsystem** | AWS S3 / SeaweedFS / Local Filesystem | Storage abstraction for profile avatars, resume attachments, and rendered PDF files. |
| **Cache & Rate Limiting** | Redis (ioredis) | Distributed rate limiting, statistics caching, session verification, and AI token tracking. |
| **AI Integration** | Vercel AI SDK + Multi-LLM Providers | Unified streaming AI completion, JSON Schema tool calling, and structured prompt engineering. |

---

## 4. Deep-Dive Directory & Subfolder Code Map

```
builder/
├── apps/
│   ├── web/                               # TanStack Start / React 19 / Vite Web Frontend
│   │   ├── locales/                       # 55 Lingui translation catalogs (*.po)
│   │   ├── public/                        # Static assets, template previews, PWA icons
│   │   └── src/
│   │       ├── components/                # Shared layout & UI components (loading, error screens)
│   │       ├── dialogs/                   # Global modal dialogs (create, duplicate, import, 2FA)
│   │       ├── features/                  # Domain feature modules:
│   │       │   ├── applications/          # Job application tracker & ATS insights
│   │       │   ├── assessment/            # Career assessment engines
│   │       │   ├── auth/                  # Login, registration, 2FA forms
│   │       │   ├── command-palette/       # ⌘K global quick-search modal
│   │       │   ├── interview/             # AI Mock Interview Studio (3-step flow)
│   │       │   ├── locale/                # Locale combobox & switcher
│   │       │   ├── resume/                # Resume editor state, preview, export, custom CSS
│   │       │   ├── settings/              # Account, API keys, AI provider settings
│   │       │   ├── theme/                 # Dark/light theme switcher
│   │       │   └── user/                  # User dropdown menu & profile avatar
│   │       ├── hooks/                     # Custom React hooks (confirm dialogs, prompt dialogs)
│   │       ├── libs/                      # oRPC isomorphic client, SEO generators, theme helpers
│   │       ├── routes/                    # File-based TanStack routes:
│   │       │   ├── __root.tsx             # Root application wrapper
│   │       │   ├── _home/                 # Marketing homepage & showcase sections
│   │       │   ├── agent/                 # AI resume-writing agent workspace
│   │       │   ├── auth/                  # Login, register, verify, forgot-password
│   │       │   ├── builder/$resumeId/     # Core resume studio (canvas + left/right sidebars)
│   │       │   ├── dashboard/             # Dashboard, resumes list, applications, interview
│   │       │   └── $username/$slug.tsx    # Public shareable resume viewer
│   │       ├── main.tsx                   # React 19 DOM bootstrap entrypoint
│   │       └── router.tsx                 # TanStack Router configuration
│   │
│   └── server/                            # Hono / Node.js 24 Backend App
│       └── src/
│           ├── http/                      # Middleware, CORS, security, /api/auth mount
│           ├── mcp/                       # Model Context Protocol (MCP) server & tools
│           ├── openapi/                   # OpenAPI v3 schema & Swagger UI
│           ├── rpc/                       # oRPC router handler mounted at /api/rpc
│           ├── startup/                   # Bootstrap checks, storage init, auto-migrations
│           ├── static/                    # Static asset handler for uploads and SPA dist
│           └── index.ts                   # Main server composition & listener
│
└── packages/                              # Modular Domain Libraries
    ├── ai/                                # AI prompts, client wrappers, multi-provider connectors
    ├── api/                               # oRPC routers, DTO schemas, feature business logic
    ├── auth/                              # Better Auth configuration, plugins, types
    ├── config/                            # Shared workspace configuration constants
    ├── db/                                # PostgreSQL client & Drizzle ORM schemas
    ├── docx/                              # DOCX compilation & styling engine
    ├── email/                             # Nodemailer transport & React Email templates
    ├── env/                               # Zod environment variable parsing
    ├── fonts/                             # Google Fonts metadata & CJK fallback stacks
    ├── import/                            # Parsers for PDF, DOCX, JSON Resume, LinkedIn
    ├── mcp/                               # MCP tools, prompts, resources, server card
    ├── pdf/                               # React-PDF renderer & 12 template engines
    ├── resume/                            # RFC 6902 JSON Patch helpers & resume utilities
    ├── schema/                            # Canonical Zod schemas for resume data models
    ├── ui/                                # 40+ accessible UI primitives built on Base UI
    └── utils/                             # Low-level string, date, object, and style utilities
```

---

## 5. Data Models, Database Schemas & ERD

```
┌─────────────────┐       1:N       ┌────────────────────────┐
│      users      │ ─────────────── │        resumes         │
│                 │                 │                        │
│ • id (PK)       │                 │ • id (PK)              │
│ • name          │                 │ • userId (FK -> users) │
│ • email         │                 │ • title                │
│ • role          │                 │ • slug                 │
│ • image         │                 │ • data (JSONB)         │
│ • emailVerified │                 │ • locked               │
└────────┬────────┘                 └───────────┬────────────┘
         │                                      │
         │ 1:N                                  │ 1:N
         ▼                                      ▼
┌─────────────────────────┐         ┌────────────────────────┐
│      applications       │         │    resume_snapshots    │
│                         │         │                        │
│ • id (PK)               │         │ • id (PK)              │
│ • userId (FK -> users)  │         │ • resumeId (FK)        │
│ • resumeId (FK) ────────┘         │ • data (JSONB)         │
│ • company               │         │ • name                 │
│ • role                  │         └────────────────────────┘
│ • stage                 │
│ • matchScore            │
└────────┬────────────────┘
         │ 1:N
         ▼
┌─────────────────────────┐
│  application_documents  │
│                         │
│ • id (PK)               │
│ • applicationId (FK)    │
│ • fileUrl               │
│ • contentType           │
└─────────────────────────┘
```

---

## 6. Core Subsystem Workflows

### 6.1 Real-Time JSON Patch Resume Engine
Resume edits are structured as RFC 6902 JSON Patch arrays (`add`, `remove`, `replace`, `move`).
- **Minimal Network Payload:** Transmits only changed keys (e.g. `/basics/name`).
- **Instant Undo/Redo:** Inverse patches allow unlimited client-side undo/redo history.
- **Concurrent AI Editing:** The AI agent can surgically update bullet points without conflicts.

### 6.2 AI Mock Interview Studio
1. **Setup & Parsing:** Parses candidate skills from selected resume + target job role.
2. **Adaptive Simulation:** Generates sequential interview questions, assesses speech clarity, and asks intelligent follow-ups.
3. **Scorecard Matrix:** Computes Domain Knowledge, Problem Solving, and Communication scores with concrete feedback.

---

## 7. Deployment & Environment Setup

### Required Environment Variables (.env)
```env
APP_URL=http://localhost:3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres
AUTH_SECRET=your_super_secret_32_character_key
REDIS_URL=redis://localhost:6379
ENCRYPTION_SECRET=your_hex_32_byte_secret
SMTP_FROM=ResumeIQ <noreply@localhost>
```

### Production Build & Deployment Commands
```bash
# 1. Start database & cache
docker compose -f compose.dev.yml up -d postgres redis seaweedfs

# 2. Apply migrations
pnpm db:migrate

# 3. Build monorepo
pnpm build

# 4. Run production server
node apps/server/dist/index.js
```
