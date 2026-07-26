# Enterprise Multi-Tenant AI Behavioral Anomaly Detection SaaS Platform

An enterprise-grade, event-driven cybersecurity platform designed for real-time security operations centers (SOC). The platform continuously ingests user and device access-log telemetry, computes stateful sliding-window behavioral features asynchronously via **Apache Kafka** and **Redis**, evaluates risk vectors using an unsupervised **Python FastAPI Machine Learning Engine**, and surfaces explainable security incidents on a high-contrast **3D WebGL / Red-Team Matrix Dashboard**.

---

## 🏛️ System Architecture Blueprint

```
                               ┌──────────────────────────────────────────────┐
                               │             SOC Analyst Dashboard            │
                               │          (Vite / HTML / Three.js 3D)          │
                               └──────────────────────┬───────────────────────┘
                                                      │ (HTTP / WSS)
                                                      ▼
                                           ┌──────────────────────┐
                                           │     API Gateway      │ (Port 4000: CORS, Rate-Limit, AuthGuard)
                                           └──────────┬───────────┘
                                                      │
         ┌───────────────────┬────────────────────────┼───────────────────────┬───────────────────┐
         │ (Sync REST)       │ (Sync REST)            │ (Sync REST)           │ (Sync REST)       │ (Sync REST)
         ▼                   ▼                        ▼                       ▼                   ▼
┌──────────────────┐┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐┌──────────────────┐
│  Auth-Service    ││ Org-Service      │   │   Log-Service    │   │  Alert-Service   ││Analytics-Service │
│(Port 4001: JWT,  ││(Port 4005: Orgs, │   │(Port 4002: Ingest│   │(Port 4003: Rules,││(Port 4004: SOC   │
│ DB-driven RBAC)  ││ Depts, Teams)    │   │ -> Kafka Producer│   │ Alert Lifecycle) ││ Metrics & Reports│
└──────────────────┘└──────────────────┘   └──────────┬───────┘   └─────────┬────────┘└──────────────────┘
                                                      │ (Produces)          │
                                                      ▼                     ▼
                                           ┌────────────────────────────────────────┐
                                           │          Apache Kafka Broker           │
                                           │ Topics: telemetry.raw, feature.vector, │
                                           │         alert.detected, audit.events   │
                                           └──────────────────┬─────────────────────┘
                                                              │ (Consumes Stream)
                                                              ▼
                                                   ┌─────────────────────┐
                                                   │   Feature-Service   │ (Redis State Store, Sliding Windows,
                                                   └──────────┬──────────┘  Threat Intel Matcher)
                                                              │
                                                              ▼
                                                   ┌─────────────────────┐ (Sync REST)  ┌──────────────────┐
                                                   │ Python ML Service   │ ────────────►│ Threat Intel DB  │
                                                   │ (Isolation Forest)  │              │ (IP/Domain/Hash) │
                                                   └──────────┬──────────┘              └──────────────────┘
                                                              │ (Emits Alert Event)
                                                              ▼
                                                   ┌─────────────────────┐
                                                   │Notification Workers │ (BullMQ: Email, Slack, Teams,
                                                   └─────────────────────┘  Discord, Webhook)
```

---

## 🏗️ Production Directory Structure (Monorepo Topology)

```
cyber-anomaly-detection/
├── .github/                       # Production CI/CD Workflow Pipelines
├── .vscode/                       # Workspace IDE & Debugger Configurations
├── apps/                          # Monorepo Microservices Array
│   ├── alert-service/             # ML Anomaly Evaluation & Alert Lifecycle (Port 4003)
│   │   ├── prisma/                # Prisma Multi-Tenant Schema
│   │   └── src/                   # Clean Architecture (Domain, App, Infra, Presentation)
│   ├── auth-service/              # Multi-Tenant Auth, JWT & DB-driven RBAC (Port 4001)
│   │   ├── prisma/                # Master PostgreSQL Schema Definitions
│   │   └── src/                   # User Registration & Tenant Provisioning
│   ├── dashboard-service/         # High-Throughput Analytics & SOC Overview APIs (Port 4004)
│   │   ├── prisma/                # Dashboard Schema Sync
│   │   └── src/                   # Overview Metrics & Category Heatmaps
│   ├── feature-service/           # Kafka Stream Consumer & Redis Sliding Window Store
│   │   └── src/                   # Stateful Feature Extraction (5m, 1h windows)
│   ├── gateway/                   # Ingress API Gateway, Helmet & Rate Limiting (Port 4000)
│   │   └── src/                   # Express Proxy Matrix Routing
│   ├── log-service/               # Sub-10ms Telemetry Ingestion & Kafka Producer (Port 4002)
│   │   └── src/                   # Telemetry Ingestion Controllers
│   ├── notification-service/      # BullMQ Async Workers (Email, Slack, Teams, Webhook)
│   │   └── src/                   # Queue Processors & Exponential Retries
│   ├── python-ml-service/         # FastAPI Python 3.11 Isolation Forest Engine (Port 8000)
│   │   ├── models/                # Scikit-Learn Anomaly Classifier & XAI Engine
│   │   └── scripts/               # Synthetic Telemetry Data Generator (200 events)
│   └── soc-dashboard-ui/          # 3D WebGL / Red-Team Analyst Interface (Port 3000/3007)
│       └── src/                   # Three.js 3D Globe, Matrix Rain, 3D Card Tilt Effects
├── deliverables/                  # Technical Assessment Submission Artifacts
│   ├── assessment_report.md       # Technical Assessment Report (HirePro Deliverable)
│   └── synthetic_telemetry.json   # 200 Ground-Truth Labeled Access Log Telemetry Events
├── packages/                      # Shared Monorepo Packages
│   └── common/                    # Core Infrastructure (@cyber/common)
│       └── src/                   # AppErrors, Pino Logger, AuthGuard, RBACGuard, Kafka Wrappers
├── scripts/                       # Automated DevOps Utilities
│   └── verify-health.sh           # Automated Container & Microservices Health Verification
├── docker-compose.yml             # Orchestration for PostgreSQL, Redis, Kafka, Zookeeper, Python ML
├── package.json                   # Root Monorepo Workspace Manifest
├── README.md                      # Production Staff-Engineer Developer Documentation
└── tsconfig.base.json             # Master TypeScript Configuration
```

---

## ⚡ Core Engineering & Architecture Highlights

### 1. Sub-10ms Asynchronous Telemetry Ingestion
- Telemetry ingestion (`log-service`) validates request payloads using **Zod**, immediately dispatches partition-keyed messages to Apache Kafka (`telemetry.raw`), and responds with `202 Accepted` within `< 10ms`.
- Asynchronous Kafka buffering insulates upstream ingestion services from ML prediction latency or throughput bottlenecks during traffic spikes.

### 2. Multi-Tenant Data Isolation (PostgreSQL Discriminators + RLS)
- Complete multi-tenancy support across Organizations, Departments, Teams, and Users.
- Enforces data isolation via `organization_id` discriminator columns combined with **Prisma Client Extensions (`$extends`)** to automatically inject tenant scope filters on every database query.

### 3. Stateful Feature Aggregation & Redis Windowing
- `feature-service` consumes Kafka streams and maintains real-time sliding windows in **Redis**:
  - `loginFailCount5m`: Failed login velocity in past 5-minute window.
  - `commandFrequency1h`: Interactive command execution rate in past 1-hour window.
  - `rareCommandExecuted`: Scans for administrative/scanning binaries (`nmap`, `tcpdump`, `mimikatz`, `wireshark`).
  - `privilegeEscalationAttempt`: Scans for privilege modification binaries (`sudo chmod 777`, `su -`, `doas`).

### 4. Dynamic Database-Driven RBAC Matrix
- Eliminates hardcoded role enums in favor of dynamic database models (`Role`, `Permission`, `RolePermission`, `UserRole`).
- Supports custom organizational roles (`SOC Lead`, `Tier 1 Analyst`, `Compliance Auditor`) with permission sets cached in Redis.

### 5. Explainable AI Engine (XAI) & Anomaly Taxonomy
- Unsupervised **Isolation Forest** algorithms in `python-ml-service` score behavioral vectors from `0.0` (Benign) to `100.0` (Critical).
- Categorizes attack vectors into:
  - `CREDENTIAL_STUFFING`
  - `GEO_IMPOSSIBLE_TRAVEL`
  - `PRIVILEGE_ESCALATION`
  - `DEVICE_SPOOFING`
  - `LATERAL_MOVEMENT`
  - `INSIDER_DRIFT`
- Returns normalized feature attribution weights (`login_fail_count_5m: 65%`, `privilege_escalation_attempt: 95%`) displayed directly in the UI.

### 6. Interactive 3D WebGL & Red-Team Matrix Dashboard
- High-performance web application (`apps/soc-dashboard-ui`) built with Vite, HTML, CSS, JavaScript, and **Three.js (WebGL)**.
- Features an interactive 3D Cyber Threat Globe, Hacker Matrix digital rain overlay, Red-Team Exploit Banner toggle, attack simulator controls, and an ML Explainability drawer modal.

---

## 🛠️ Microservices & Ports Directory

| Microservice | Directory Path | Port | Key Responsibilities |
| :--- | :--- | :--- | :--- |
| **API Gateway** | `apps/gateway` | `4000` | Ingress Proxy, Helmet Headers, CORS, Global Rate Limiter |
| **Auth Service** | `apps/auth-service` | `4001` | User Registration, JWT Tokens, Refresh Tokens, Multi-Tenant Auth |
| **Log Service** | `apps/log-service` | `4002` | Low-Latency Telemetry Ingestion (`< 10ms`) & Kafka Producer |
| **Alert Engine** | `apps/alert-service` | `4003` | Incident Lifecycle, Rule Engine, ML Client, Alert Persistence |
| **Dashboard Service** | `apps/dashboard-service` | `4004` | High-Throughput SOC Metrics, Heatmaps & Overview APIs |
| **Python ML Engine** | `apps/python-ml-service` | `8000` | FastAPI Isolation Forest Anomaly Scoring & XAI Feature Attribution |
| **Notification Worker**| `apps/notification-service` | — | BullMQ Workers for Slack, Email, Teams, Discord Webhooks |
| **Feature Service** | `apps/feature-service` | — | Kafka Stream Processor & Redis Sliding Window Feature Store |
| **SOC Dashboard UI** | `apps/soc-dashboard-ui` | `3000` | Production 3D WebGL / Hacker View Analyst Interface |

---

## 💻 Tech Stack & Infrastructure

- **Backend Runtime**: Node.js 20+ (TypeScript ESM), Python 3.11 (FastAPI)
- **Architecture**: Monorepo (`npm workspaces`), Clean Architecture, DDD, SOLID
- **Databases**: PostgreSQL 15 (Prisma ORM with 13 Master Multi-Tenant Tables)
- **Caching & State**: Redis 7
- **Message Streaming**: Apache Kafka & Zookeeper
- **Job Queue**: BullMQ
- **Frontend**: Vite, HTML5, CSS3, JavaScript (ES6+), Three.js WebGL
- **Security**: JWT Access Tokens, Refresh Token Rotation, Helmet, Rate Limiting, Dynamic DB RBAC

---

## 🚀 Step-by-Step Local Setup & Execution Guide

### 1. Clone & Install Monorepo Dependencies
```bash
git clone https://github.com/13siddhu/cyber-anomaly-detection.git
cd cyber-anomaly-detection
npm install
```

### 2. Start Infrastructure Containers via Docker Compose
Ensure Docker Desktop is running, then start PostgreSQL, Redis, Kafka, Zookeeper, and Python ML containers:
```bash
docker-compose up -d
```

### 3. Synchronize PostgreSQL Database Schema
Push the master multi-tenant schema to PostgreSQL on port 5434:
```bash
cd apps/auth-service && npx prisma db push --force-reset && cd ../..
```

### 4. Build All Microservices & Frontend
Compile all TypeScript packages and the Vite UI bundle:
```bash
npm run build
```

### 5. Run Synthetic Telemetry Generator
Generate 200 ground-truth labeled access-log events following the HirePro assessment schema:
```bash
python3 apps/python-ml-service/scripts/generate_synthetic_dataset.py
```
*Output*: `synthetic_telemetry.json` (200 synthetic events with ground-truth attack labels).

### 6. Run System Health Verification Script
Execute the automated health check script to verify container and service statuses:
```bash
./scripts/verify-health.sh
```

### 7. Launch Frontend SOC Dashboard UI
```bash
cd apps/soc-dashboard-ui
npm run dev
```
Open **`http://localhost:3000`** (or `http://localhost:3007`) in your browser.

---

## 📄 Key Assessment Deliverables

- **Synthetic Data Generator**: [`apps/python-ml-service/scripts/generate_synthetic_dataset.py`](file:///home/siddhartha/Desktop/dev%20projects/Honeywell/apps/python-ml-service/scripts/generate_synthetic_dataset.py)
- **Assessment Technical Report**: [`deliverables/assessment_report.md`](file:///home/siddhartha/Desktop/dev%20projects/Honeywell/deliverables/assessment_report.md)
- **System Verification Script**: [`scripts/verify-health.sh`](file:///home/siddhartha/Desktop/dev%20projects/Honeywell/scripts/verify-health.sh)
- **Architecture Implementation Blueprint**: [`implementation_plan.md`](file:///home/siddhartha/.gemini/antigravity-ide/brain/fd1a4843-fbaf-446f-b184-7e247a60c620/implementation_plan.md)
- **Walkthrough Document**: [`walkthrough.md`](file:///home/siddhartha/.gemini/antigravity-ide/brain/fd1a4843-fbaf-446f-b184-7e247a60c620/walkthrough.md)
