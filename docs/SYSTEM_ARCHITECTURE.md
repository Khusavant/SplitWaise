# Splitwise Clone: System Architecture & Engineering Design

> **Document Version**: 1.0  
> **Status**: Approved Architectural Specification  

---

## 1. High-Level System Architecture

The Splitwise clone is engineered as a **Modular Modern Web Architecture** with decoupled layers for presentation, API routing, business domain rules, and financial ledger persistence.

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (Web & Mobile Responsive)"]
        UI["Splitwise 3-Column UI (React 19 / Next.js)"]
        StateEngine["Zustand Client Store & TanStack Query"]
        OptimisticUI["Optimistic Ledger Updater"]
    end

    subgraph APILayer ["API Gateway & Application Services"]
        APIGateway["REST API Routes (/api/v3.0)"]
        AuthGuard["JWT / Session Auth & RBAC"]
        ValidationPipe["Zod Schema Validator"]
    end

    subgraph DomainLayer ["Domain Services & Calculation Engines"]
        ExpenseService["Expense & Ledger Service"]
        SplitEngine["Expense Split Calculator (Equal, Exact, %, Shares)"]
        DebtSimplifier["Min-Cash-Flow Priority Queue Optimizer"]
        NotificationEngine["Activity & Audit Log Worker"]
    end

    subgraph DataLayer ["Persistence & Cache"]
        SQLDB[("PostgreSQL / SQLite ACID Storage")]
        AuditLedger[("Immutable Transaction Log")]
        CacheStore[("Redis / In-Memory Balance Cache")]
    end

    UI --> StateEngine
    StateEngine --> OptimisticUI
    OptimisticUI --> APIGateway
    APIGateway --> AuthGuard
    AuthGuard --> ValidationPipe
    ValidationPipe --> ExpenseService
    ExpenseService --> SplitEngine
    ExpenseService --> DebtSimplifier
    ExpenseService --> SQLDB
    ExpenseService --> AuditLedger
    ExpenseService --> CacheStore
    ExpenseService --> NotificationEngine
```

---

## 2. Core Architectural Principles

### 2.1 Double-Entry & Zero-Sum Invariant
Every transaction registered in the system (whether an expense, a multi-payer bill, or a debt settlement) must satisfy the zero-sum ledger invariant:

$$\sum_{i=1}^{M} \Delta \text{Balance}_i = 0$$

- An expense splits a total cost $C$ across payers $\mathcal{P}$ and consumers $\mathcal{C}$.
- For every user $u$, their balance delta is:
  $$\Delta B_u = \text{paid\_share}_u - \text{owed\_share}_u$$
- The system rejects any transaction where $\sum \text{paid\_share} \neq C$ or $\sum \text{owed\_share} \neq C$.

### 2.2 Asynchronous Non-Blocking Execution
Adhering to our mandatory runtime reliability standards:
- All external calls, calculations, and database transactions are fully asynchronous and never block the main loop.
- Debt simplification for large groups runs in an isolated worker or asynchronous task pipeline with bounded timeouts ($< 2.0\text{s}$).

### 2.3 Idempotency & Concurrency Control
- Financial mutations (creating an expense, settling up, editing a bill) accept an optional `idempotency_key` (UUID v4).
- Database writes occur inside strict ACID transactions with optimistic locking or row-level locks on the parent group or friendship record to prevent race conditions during simultaneous expense submissions.

---

## 3. Subsystem Breakdown

### 3.1 Authentication & User Session
- **Auth Provider**: JWT Bearer tokens with secure HttpOnly cookie support.
- **Session Lifespan**: Access token (15 mins) with rotating Refresh token (30 days).
- **Guest / Virtual Friends**: Allows adding friends who haven't yet created an account (stored with `is_registered: false` and email placeholder), so users can split bills immediately without waiting for friends to sign up.

### 3.2 Groups & Friendship Isolation
- **Group Isolation Boundary**: Group balances are hermetic. An expense inside "Housemates" only updates debts between members of "Housemates".
- **Global Rollup**: A user's total balance on the global dashboard is computed as:
  $$\text{Total Net Balance} = \sum_{g \in \text{Groups}} \text{NetBalance}(g) + \sum_{f \in \text{Friends}} \text{NetBalance}(f)$$

### 3.3 Debt Simplification Worker
- Runs on-demand when viewing a group where `simplify_debts = true` or when requesting simplified repayment instructions.
- Generates a transient or cached list of `simplified_debts: [{ from_user_id, to_user_id, amount }]`.
- Does **not** mutate historical expense records; instead, it dynamically calculates the optimal transfer graph based on current net balances.

### 3.4 Settle Up & Payments
- Recording a payment creates an expense record flagged with `is_payment = true` and `category_id = 99` (Payment).
- In a settlement, User A pays User B an amount $X$:
  - User A's `paid_share = X`, `owed_share = 0` $\implies \Delta B_A = +X$ (reducing A's debt).
  - User B's `paid_share = 0`, `owed_share = X` $\implies \Delta B_B = -X$ (reducing B's credit).
  - Net sum is zero: $(+X) + (-X) = 0$.

---

## 4. Error Handling & Operational Lifecycle

Every API call and background operation implements the explicit state lifecycle:

$$\text{IDLE} \longrightarrow \text{REQUESTED} \longrightarrow \text{RUNNING} \longrightarrow \begin{cases} \text{SUCCEEDED} \\ \text{FAILED} \\ \text{CANCELLED} \\ \text{TIMED\_OUT} \end{cases}$$

- **Standardized Error Envelope**:
  ```json
  {
    "success": false,
    "error": {
      "code": "INVALID_SPLIT_SUM",
      "message": "The sum of owed shares ($99.98) does not equal the total expense cost ($100.00).",
      "details": {
        "expected": "100.00",
        "received": "99.98",
        "discrepancy": "-0.02"
      }
    }
  }
  ```
