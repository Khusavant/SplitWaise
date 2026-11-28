# SplitWaise 🚀

> **Next-Generation Social Expense Sharing & Algorithmic Debt Simplification Platform**  
> *Engineered for high-volume group expenses, multi-payer bills, and instant financial settlements.*

---

## 🌟 Overview

**SplitWaise** is a production-ready web application designed for group expense management, roommates, shared trips, and bilateral friend ledgers. It combines an accessible 3-column desktop and mobile-responsive interface with graph-theoretic debt minimization algorithms and **Supabase PostgreSQL** cloud persistence.

---

## 🏗️ Architecture & Stack

```
[ Web & Mobile Client (React 19 / Tailwind CSS) ]
                   │
                   ▼  REST API (/api/v3.0)
[ Express Application Server & Calculation Engines ]
       │                                     │
       ▼                                     ▼
[ Min-Cash-Flow Heap Engine ]     [ Dual Database Layer ]
(Greedy Priority Queue O(V log V))       ├── Local Dev: SQLite (WAL Mode)
                                         └── Production: Supabase PostgreSQL (khusavantlesss)
```

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS, Lucide | Responsive 3-column interface, mobile bottom navigation, and touch ergonomics. |
| **Backend API** | Node.js, Express, TypeScript | REST API endpoints conforming to standard v3 specifications. |
| **Debt Simplification** | Greedy Priority Queue Engine | $O(V \log V)$ min-cash-flow algorithm reducing settlement transactions to at most $V-1$. |
| **Cloud Database** | **Supabase PostgreSQL** (`khusavantlesss`) | Cloud relational database with Row Level Security (RLS) and real-time ledger consistency. |
| **Local Database** | SQLite (WAL Mode) | Zero-configuration offline and rapid testing environment. |
| **DevOps / Deploy** | Docker, GitHub Actions CI/CD | Automated testing, build validation, and containerized deployment. |

---

## ⚡ Core Features

1. **SplitWaise 3-Column Interface**:
   - **Left Navigation**: Instant access to Dashboard, Recent Activity, All Bills, Groups roster, and Friends list.
   - **Central Stream**: Chronological feed with category badges, payer info, lent/borrowed tags, and expandable shares.
   - **Right Balance Panel**: Net balance metrics, member debt breakdown, and live **Simplify Debts** repayment plan.
2. **5 Bill-Splitting Modes**:
   - **Equal**: Fair division with deterministic penny remainder allocation.
   - **Exact Amounts**: Custom amounts with strict balance validation tickers.
   - **Percentages**: Proportional allocation ensuring an exact 100% sum.
   - **Shares**: Weighted ratio splitting (e.g., 2 shares vs 1 share).
   - **Adjustments**: Fixed offset amounts applied against a baseline equal pool.
3. **Multi-Payer Support**:
   - Split bills where multiple users contributed unequal upfront amounts.
4. **Greedy Debt Simplification Engine**:
   - Eliminates circular debt loops ($A \to B \to C \to A$) to optimize repayment paths.
5. **Settle Up System**:
   - Instant zero-sum debt resolution via Cash, Venmo, PayPal, UPI, or Bank Transfer.
6. **Mobile First Responsive Design**:
   - Fixed bottom navigation bar, floating action button (FAB), and group segmented controls (`Expenses` vs `Balances & Simplify`).

---

## 🗄️ Supabase Cloud Integration (`khusavantlesss`)

The project is pre-configured to connect with your Supabase project:
* **Project Reference**: `khusavantlesss`
* **API URL**: `https://khusavantlesss.supabase.co`

### Running Migrations on Supabase
1. Navigate to your [Supabase SQL Editor](https://supabase.com/dashboard/project/khusavantlesss/sql).
2. Open [`supabase/migrations/20261128000000_splitwaise_init.sql`](supabase/migrations/20261128000000_splitwaise_init.sql).
3. Paste and run the script to create all relational tables, RLS policies, indexes, and user profile sync triggers.

---

## 🚀 Quick Start & Local Development

### Prerequisites
- Node.js 20+
- npm 10+

### Installation & Run
```bash
# 1. Clone repository
git clone https://github.com/your-username/splitwaise.git
cd splitwaise

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env

# 4. Start the application
./start.sh
```

The application will start on **`http://localhost:3001`**.

---

## 🐳 Docker Deployment

Run with Docker Compose:
```bash
docker-compose up --build -d
```

---

## 🧪 Testing

Run the automated mathematical calculation engine test suite:
```bash
npm test
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
