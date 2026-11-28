# Splitwise Clone: Staged Implementation Roadmap

> **Engineering Objective**: Execute and deliver a running, feature-complete Splitwise software clone with verified reliability gates.  

---

## 🗺️ Execution Milestones

```mermaid
flowchart LR
    Phase1["Phase 1: Core Engines & Database"] --> Phase2["Phase 2: Backend REST API Services"]
    Phase2 --> Phase3["Phase 3: Splitwise 3-Column UI & Navigation"]
    Phase3 --> Phase4["Phase 4: Modals, Splits & Settle Up"]
    Phase4 --> Phase5["Phase 5: Reliability Gate & Acceptance Verification"]
```

---

### Phase 1: Core Engines & Database Layer
- [x] Reverse engineer Splitwise OpenAPI v3 specifications.
- [x] Design relational SQL schema (`users`, `groups`, `group_members`, `expenses`, `expense_users`, `friendships`, `comments`, `activity_logs`).
- [x] Implement the Greedy Priority Queue Min-Cash-Flow Debt Simplification Algorithm.
- [x] Implement all 5 expense splitting models (Equal with penny remainder, Exact, Percentages, Shares, Adjustments).
- [ ] Implement automated unit test suite for calculation engines (`tests/split_engine.test.ts`, `tests/debt_simplifier.test.ts`).

---

### Phase 2: Backend REST API Services
- [ ] Set up fast, non-blocking API server (Node.js/Fastify or Python/FastAPI) matching Splitwise endpoints:
  - Auth routes: `/api/v3.0/get_current_user`, `/api/v3.0/update_user/{id}`.
  - Group routes: `/api/v3.0/get_groups`, `/api/v3.0/get_group/{id}`, `/api/v3.0/create_group`, `/api/v3.0/add_user_to_group`.
  - Expense routes: `/api/v3.0/get_expenses`, `/api/v3.0/create_expense`, `/api/v3.0/update_expense/{id}`, `/api/v3.0/delete_expense/{id}`.
  - Settle Up routes: `/api/v3.0/settle_up`.
  - Activity & Comments: `/api/v3.0/get_comments`, `/api/v3.0/create_comment`.
- [ ] Seed initial realistic demo data (housemates, vacation trip, groceries, dinner, utilities).

---

### Phase 3: Splitwise Frontend UI & 3-Column Navigation
- [ ] Build responsive Splitwise 3-column desktop layout with Tailwind CSS:
  - Top navigation bar with logo, search bar, user dropdown, and quick CTA buttons.
  - Left sidebar with Dashboard, Recent Activity, All Expenses, Groups roster, and Friends roster.
  - Central feed showing active group or friend expense history.
  - Right sidebar showing net balance summary ("You owe", "You are owed", "Total") and group member balances.
- [ ] Implement complete 5-State UI matrix (Ideal, Loading skeleton, Empty with CTA, Partial string truncation, Error with retry).

---

### Phase 4: Interactive Modals, Splits & Settle Up
- [ ] **"Add an Expense" Modal**:
  - Participant tagging (with you and: [Select Group or Friends]).
  - Description and total amount inputs.
  - Payer selection (single payer vs multiple payers).
  - Split options dropdown (Equal, Exact amounts, Percentages, Shares, Adjustments).
  - Validation engine with live feedback (e.g. "$X.XX remaining").
- [ ] **"Settle Up" Modal**:
  - Payer and recipient selector.
  - Pre-filled debt balance with editable partial payment.
  - Payment method selector (Cash, PayPal, Venmo, UPI, Bank Transfer).
- [ ] **Group Settings & "Simplify Debts" Toggle**:
  - Gear icon modal to edit group details.
  - Advanced toggle to enable/disable Debt Simplification with real-time recalculation of settlement paths.

---

### Phase 5: Reliability Gate & Acceptance Verification
- [ ] Run automated end-to-end integration tests.
- [ ] Capture acceptance screenshots into dedicated folder `splitwise/reports/acceptance_artifacts/splitwise_initial/` (per AGENTS.md policy).
- [ ] Verify zero-lag UI responsiveness, keyboard accessibility (WCAG 2.2 AA), and clean process teardown.
- [ ] Provide one-click launch script (`splitwise/start.sh` or `npm run dev`).
