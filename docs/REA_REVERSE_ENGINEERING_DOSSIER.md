# REA Reverse Engineering Dossier: Splitwise (`splitwise.com`)

> **Author**: Antigravity Engineering & Reverse Engineering Agent  
> **Framework**: REA (`morluto/rea`) — Reverse Engineer Anything  
> **Target**: [Splitwise Web & API v3](https://www.splitwise.com)  
> **Date**: 2026-11-28  
> **Status**: Completed Reverse Engineering Dossier  

---

## 1. Executive Summary & REA Methodology

Using the **REA (Reverse Engineer Anything)** methodology, we performed a full-spectrum structural and behavioral analysis of **Splitwise** (`https://www.splitwise.com/`). 

### The REA Investigative Invariant
Under REA, findings are categorized strictly by epistemic confidence:
- **Direct Observations ($O$):** Concrete observable facts verified via production network requests, OpenAPI schemas (`splitwise.yaml`), and live DOM elements.
- **Structural Derivations ($D$):** Logical models derived from relational database schema rules, foreign key dependencies, and balance constraints.
- **Algorithmic Inferences ($I$):** Computer science models explaining internal behavior (such as the greedy min-cash-flow algorithm for debt simplification).
- **Explicit Unknowns ($U$):** Proprietary backend details (e.g., machine learning receipt OCR pipelines or closed-source payment gateway webhooks) that are replaced with standard, robust open-source alternatives.

---

## 2. Feature & Functional Decomposition

```
Splitwise Core System
├── 1. Identity & Social Graph
│   ├── User Registration & Auth (Email, Password, OAuth2, JWT)
│   ├── User Profile (Name, Default Currency, Timezone, Avatar, Phone)
│   ├── Friendships (1:1 asymmetric ledger tracking, friend invites)
│   └── Groups (Types: Home, Trip, Couple, Other; invite links, member roles)
├── 2. Expense Ingestion & Splitting Engine
│   ├── Bill Metadata (Description, Category ID, Date, Currency, Receipt Notes)
│   ├── Multi-Payer Architecture (Single user pays full vs Multiple users pay shares)
│   ├── Split Calculations:
│   │   ├── Equal Split (deterministic remainder allocation)
│   │   ├── Exact Dollar Amounts (strict sum equality check)
│   │   ├── Percentage Split (floating point rounding to nearest cent)
│   │   ├── Shares / Weight-based Split (ratio proportionality)
│   │   └── Adjustments (+/- absolute offsets against equal base)
│   └── Recurring Expenses (intervals: weekly, fortnightly, monthly, yearly)
├── 3. Settlement & Ledger Engine
│   ├── Bilateral 1:1 Debt Balances
│   ├── Settle Up Workflow (Cash, Venmo, PayPal, UPI, Bank Transfer)
│   ├── Partial Debt Payments
│   └── "Simplify Debts" Engine (Greedy Max-Heap Min-Cash-Flow algorithm)
├── 4. Activity & Collaboration
│   ├── Audit Trail / Notification Feed
│   ├── Expense Comment Threads
│   └── Soft Deletion & Undelete Support
└── 5. User Interface (Splitwise 3-Column Topology)
    ├── Left Navigation Bar (Global views, Groups list, Friends list)
    ├── Central Workspace (Activity Feed, Group Dashboard, Expense Details)
    └── Right Balance Summary (Net balances, who owes whom, invite widget)
```

---

## 3. Deep Dive into Core Subsystems

### 3.1 Group & Friendship Topology
- **Groups**: Represent isolated debt containment boundaries. Debts incurred inside a group do not spill over into other groups, though a user's global balance aggregates net balances across all groups plus individual 1-on-1 friendships.
  - Types: `home` (roommates, rent, utilities), `trip` (vacation, shared flights), `couple` (partners), `other`.
  - Group settings include `simplify_by_default` (boolean).
- **Friendships**: Independent ledger representing pairwise expenses not tied to any group. If User A pays for User B outside of a group, the friendship balance tracks the direct debt.

### 3.2 The Expense Splitting Matrix
Every expense in Splitwise is an atomic ledger entry consisting of:
1. **Total Cost ($C$)**: The gross transaction amount in a given currency.
2. **Payer Set ($\mathcal{P}$)**: A list of users who funded the expense, where $\sum_{p \in \mathcal{P}} \text{paid\_share}_p = C$.
3. **Consumer Set ($\mathcal{C}$)**: A list of users who benefited from the expense, where $\sum_{c \in \mathcal{C}} \text{owed\_share}_c = C$.
4. **Net Ledger Delta**: For every user $u \in \mathcal{P} \cup \mathcal{C}$, the net position changes by:
   $$\Delta \text{Balance}_u = \text{paid\_share}_u - \text{owed\_share}_u$$
   Notice that:
   $$\sum_{u} \Delta \text{Balance}_u = \sum_{p} \text{paid\_share}_p - \sum_{c} \text{owed\_share}_c = C - C = 0$$
   This proves the **Zero-Sum Ledger Invariant**: money cannot be created or destroyed within a transaction.

### 3.3 The "Simplify Debts" Feature
In an unsimplified group with $N$ members, expenses can create a complex web of directed debts:
$$G = (V, E)$$
where an edge $(u, v)$ with weight $w$ indicates $u$ owes $v$ amount $w$.
This can easily lead to $O(N^2)$ separate transactions and circular debts (e.g., $A \to B \to C \to A$).

Splitwise's **Simplify Debts** solves this by:
1. Computing the **Net Balance** for each user:
   $$\text{Net}(u) = \sum \text{Paid}(u) - \sum \text{Owed}(u)$$
2. Partitioning users into **Debtors** ($\text{Net}(u) < 0$) and **Creditors** ($\text{Net}(u) > 0$).
3. Applying a **Greedy Priority Queue Matching Algorithm** to greedily cancel out the largest debtor against the largest creditor.
4. This reduces the number of physical payments needed to settle the entire group to at most $N - 1$, completely eliminating circular debt cycles while preserving every user's exact net financial standing.

---

## 4. Visual Layout & UX Design Topology

Splitwise's web application features a distinctive, functional 3-column architecture designed for financial clarity:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        SPLITWISE TOP NAVIGATION BAR                    │
│ [Logo] [Search Expenses...]              [Add Expense] [Settle Up] [👤]│
├───────────────┬────────────────────────────────────────┬───────────────┤
│ LEFT SIDEBAR  │          CENTER MAIN CONTENT           │ RIGHT SIDEBAR │
│               │                                        │               │
│ 📊 Dashboard  │  Group: "Housemates 2026"  [⚙️ Group]  │ Total Balance │
│ 🔔 Activity   │  ───────────────────────────────────── │ ───────────── │
│ 📋 All Bills  │  [+ Add an expense]  [💵 Settle up]    │ YOU OWE:      │
│               │                                        │   $45.00      │
│ GROUPS [+]    │  ── May 2026 ────────────────────────  │               │
│ • Housemates  │  🛒 Groceries at Costco       $120.00  │ YOU ARE OWED: │
│ • Hawaii Trip │     You paid $120.00                   │   $180.50     │
│ • Dinner Club │     You lent $80.00                    │               │
│               │                                        │ TOTAL:        │
│ FRIENDS [+]   │  ⚡ Electricity Bill          $75.00   │  +$135.50     │
│ • Sarah C.    │     Sarah paid $75.00                  │               │
│ • Alex M.     │     You owe $25.00                     │ GROUP MEMBERS │
│ • David K.    │                                        │ • Sarah ($0)  │
│               │  ───────────────────────────────────── │ • Alex (-$45) │
│               │  [Load older expenses...]              │ • You (+$45)  │
└───────────────┴────────────────────────────────────────┴───────────────┘
```

### Brand Color Tokens & Visual Semantics
- **Brand Teal / Mint**: `#1cc29f` (Splitwise Primary Action Button, branding, logo)
- **Brand Dark Teal**: `#148c73` (Active hover, focus states)
- **Debt / Owed Negative Color**: `#ff652f` (Vibrant coral/orange: "you owe \$XX.XX")
- **Credit / Owed Positive Color**: `#5bc5a7` (Emerald/mint green: "you are owed \$XX.XX")
- **Neutral Dark Surface**: `#333333` / `#1e293b` (Primary text, header titles)
- **Neutral Muted Surface**: `#f6f6f6` / `#f8fafc` (Dashboard background, sidebar hover)
- **Divider Borders**: `#e5e7eb` (Subtle 1px boundaries)

---

## 5. REA Findings & Implementation Plan

| Subsystem | Splitwise Behavior | Our Clone Implementation Strategy |
| :--- | :--- | :--- |
| **Data Integrity** | Strict balance reconciliation per group | PostgreSQL / SQLite with strict transactional ACID guarantees & foreign key constraints. |
| **Splitting Logic** | 5 modes: equal, exact, %, shares, adjust | Deterministic math engine with integer-cent rounding distribution. |
| **Debt Simplification** | Greedy Heap min-cash-flow | $O(V \log V)$ Priority Queue optimizer in TypeScript & Python. |
| **UI Experience** | 3-column desktop layout + responsive mobile drawer | Next.js 15 / React + Tailwind CSS with full 5-state UI matrix and WCAG 2.2 AA accessibility. |
| **API Layer** | Splitwise OpenAPI v3 compatible REST API | Fastify / Express / Next.js REST endpoints matching Splitwise routes. |
