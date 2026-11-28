# SplitWaise 🚀

> **Next-Generation Social Expense Sharing, 3D Debt Topology & WhatsApp-Grade Offline Delta Sync**  
> *Engineered for high-volume group expenses, multi-payer bills, and instant financial settlements.*

[![Continuous Integration (CI)](https://github.com/Khusavant/SplitWaise/actions/workflows/ci.yml/badge.svg)](https://github.com/Khusavant/SplitWaise/actions)
[![Live Demo](https://img.shields.io/badge/Live_Demo-khusavant.github.io%2FSplitWaise-success.svg?logo=github&style=flat)](https://khusavant.github.io/SplitWaise/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.0-61dafb.svg?logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8.svg?logo=tailwindcss)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Cloud_PostgreSQL-3ecf8e.svg?logo=supabase)](https://supabase.com/)
[![PWA](https://img.shields.io/badge/PWA-Chrome_App_Ready-ff5722.svg)](https://web.dev/progressive-web-apps/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🌟 Overview

**SplitWaise** is a production-grade expense management software designed for roommates, shared trips, and group ledgers. It combines an intuitive 3-column desktop and mobile-responsive interface with **Greedy Priority Queue Min-Cash Flow** debt minimization, **3D Holographic Debt Topology**, **Zlib Gzip 500 MB Cloud Storage Compaction**, and **WhatsApp-Grade Offline Background Synchronization**.

---

## 🏗️ Architecture & Stack

```
[ Web & Mobile PWA Client (React 19 / Tailwind CSS v4) ]
                   │
                   ▼  REST API (/api/v3.0) + x-user-id Session Header
[ Express Application Server & Calculation Engines ]
       │                                     │
       ▼                                     ▼
[ Min-Cash-Flow Heap Engine ]     [ Dual Database Layer & Compaction ]
(Greedy Priority Queue O(V log V))       ├── Local Dev: SQLite (WAL Mode)
                                         ├── Production: Supabase PostgreSQL (cesdicdxkpvowrqobfnm)
                                         └── Zlib Gzip 500 MB Cloud Storage Compactor
```

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Lucide | Responsive 3-column interface, mobile bottom navigation, and touch ergonomics. |
| **Motion & Audio** | Web Audio API procedural synthesis, Confetti | Tactile settlement sound effects, celebration confetti bursts, rubber stamp slam. |
| **Backend API** | Node.js, Express, TypeScript | REST API endpoints conforming to standard v3 specifications. |
| **Debt Simplification** | Greedy Priority Queue Engine | $O(V \log V)$ min-cash-flow algorithm reducing settlement transactions to at most $V-1$. |
| **Cloud Database** | **Supabase PostgreSQL** (`cesdicdxkpvowrqobfnm`) | Cloud relational database with Row Level Security (RLS) and real-time ledger consistency. |
| **500 MB Storage Saver** | Zlib Gzip Level 9 Compactor | Archives settled expenses into compact binary blobs (4.7x–6.3x space reduction). |
| **Offline Sync** | Write-Ahead Local Outbox | Queues offline mutations; auto-syncs with WhatsApp-style delta compression on reconnect. |
| **PWA & Desktop App** | Web App Manifest, Service Worker | Installable as a native standalone desktop Chrome App and mobile PWA. |

---

## ⚡ Core Features

### 1. 🌐 3D Holographic Debt Topology & 2D Clarity Diagram
- **2D Clarity Network Diagram:** Non-distorted planar avatar network with animated curved directional flow arcs and high-contrast amount pills.
- **3D Spatial Orbit with Billboarding:** Spatial 3D orbit view where all avatar tags, balance numbers, and amount badges dynamically counter-rotate to face the viewer straight-on at all times.
- **Interactive Repayment Schedule:** Transfer route cards below the visualization that dynamically highlight the corresponding arc and participants on hover.

### 2. 📱 Multi-Device Distributed Sessions
- **Per-Device Operation:** Each friend (Khush, Sarah, Alex, David) can manage and settle payments from their own device/browser session.
- **Instant Device Switcher:** Switch between member profiles with one click in the top navbar.
- **Dynamic Perspective:** Balances, expense feeds, and settlement buttons re-calculate in real time from that specific member's viewpoint.

### 3. 🗜️ Smart 500 MB Supabase Free Tier Storage Optimizer
- **Zlib Gzip Compaction Engine:** Compresses closed/settled ledgers into compact binary blobs in `archived_ledgers`.
- **4.7x to 6.3x Space Reduction:** Frees up relational rows, prunes transient audit logs, and runs `VACUUM;` to prevent hitting Supabase 500 MB limits.
- **In-App Cloud Quota Gauge:** Live monitoring of database size and free space remaining.

### 4. ⚡ Offline-First & WhatsApp-Grade Delta Sync
- **Local Outbox Queue:** When internet drops, expenses and settlements are saved locally without interruption.
- **Background Auto-Sync:** Flushes mutations to `/api/v3.0/sync/outbox` automatically upon connection recovery.
- **Compact Delta Packets:** Transmits only mutated records since `last_sync_timestamp`, keeping bandwidth minimal over 2G/3G connections.

### 5. 💖 Emotional Design & Physical Closure
- **Dual-Zone Emotional Balance Card:** Organic wave divider separating *"Incoming from friends"* from *"To be settled"*.
- **Settlement Celebration Modal:** High-five hands animation, slamming `"PAID! SETTLED $0.00"` rubber stamp, and balancing scales equilibrium.
- **Gentle Nudge System:** Customizable reminder tones (😊 Gentle, 🍕 Playful, ⚡ Fast) with auto clipboard copy.

---

## 🗄️ Supabase Cloud Integration

The project is configured to connect with live Supabase project `cesdicdxkpvowrqobfnm`:
* **Project URL**: `https://cesdicdxkpvowrqobfnm.supabase.co`
* **Anon / Publishable Key**: `sb_publishable_yxAePqV1-jaduwbr4WV6sQ__I_qlXLk`

### Initializing Tables in Supabase
1. Open your [Supabase SQL Editor](https://supabase.com/dashboard/project/cesdicdxkpvowrqobfnm/sql/new).
2. Copy the contents of [`supabase/migrations/20261128_cesdicdxkpvowrqobfnm_init.sql`](supabase/migrations/20261128_cesdicdxkpvowrqobfnm_init.sql).
3. Click **"Run"** to initialize all tables, RLS policies, and indexes.

---

## 🚀 Quick Start & Local Development

### Prerequisites
- Node.js 20+
- npm 10+

### Installation & Run
```bash
# 1. Clone repository
git clone https://github.com/Khusavant/SplitWaise.git
cd SplitWaise

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Start the application
./start.sh
```

The application will start on **`http://localhost:3001`**.

---

## 🧪 Automated Testing

Run the mathematical calculation engine test suite:
```bash
npm test
```

All 21 unit tests verify:
- Transitive debt simplification bounds ($V-1$).
- Zero-sum cash conservation.
- Exact split penny remainder distribution.
- Percentage and weighted ratio allocations.

---

## 🐳 Docker Deployment

Run with Docker Compose:
```bash
docker-compose up --build -d
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
