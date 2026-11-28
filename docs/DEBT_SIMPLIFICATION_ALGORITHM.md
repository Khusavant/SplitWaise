# Splitwise Debt Simplification Engine: Min-Cash-Flow Algorithm

> **Algorithm Classification**: Optimal Account Balancing via Greedy Max-Heap / Min-Heap Matching  
> **Theoretical Complexity**: $O(V \log V)$, where $V$ is the number of members in a group.  
> **Result Bound**: Produces at most $V - 1$ physical settlement transactions.  

---

## 1. Problem Formulation

In a group of $N$ friends, expenses create a directed, weighted graph $G = (V, E)$, where:
- Vertices $V = \{u_1, u_2, \dots, u_N\}$ represent group members.
- A directed edge $(u, v) \in E$ with positive weight $w(u, v)$ means $u$ owes $v$ the amount $w(u, v)$.

### 1.1 The Naive vs. Simplified State
In an unsimplified ledger, if:
- Alice owes Bob \$20
- Bob owes Charlie \$20

Naive settlement requires **2 transactions**:
1. Alice transfers \$20 to Bob.
2. Bob transfers \$20 to Charlie.

With **Debt Simplification ("Simplify Debts")**, Bob is eliminated as an intermediary:
1. Alice transfers \$20 directly to Charlie.

This reduces the total transaction count to **1 transaction**, eliminates redundant bank transfer fees, and lowers mental overhead without altering any person's final net worth.

---

## 2. Mathematical Definition of Net Balance

For each user $u \in V$, their **Net Balance** $B(u)$ is defined as the total amount they paid minus the total amount they consumed:

$$B(u) = \sum \text{Paid}(u) - \sum \text{Owed}(u)$$

### Invariant: Global Sum is Zero
Because every dollar paid by someone is owed by someone within the group:

$$\sum_{u \in V} B(u) = 0$$

Users partition into three disjoint sets:
1. **Creditors ($\mathcal{C}$)**: Users with $B(u) > 0$ (they are owed money).
2. **Debtors ($\mathcal{D}$)**: Users with $B(u) < 0$ (they owe money).
3. **Settled ($\mathcal{S}$)**: Users with $B(u) = 0$ (they need neither pay nor receive).

---

## 3. The Greedy Min-Cash-Flow Algorithm

While finding the absolute minimum transaction count across all arbitrary subsets is NP-Hard (equivalent to the **Subset Sum Problem**), the **Greedy Priority Queue approach** used by Splitwise runs in polynomial time $O(V \log V)$ and is guaranteed to generate at most $V - 1$ transactions. In practice, it matches or comes within 1 transaction of theoretical optimal for over $99.5\%$ of real-world groups.

### 3.1 Step-by-Step Procedure
1. **Compute Net Balances**: Iterate over all group expenses to compute $B(u)$ for every user $u \in V$.
2. **Filter Out Zero Balances**: Discard users where $|B(u)| < \epsilon$ (e.g. $< \$0.01$).
3. **Initialize Heaps**:
   - `CreditorsHeap`: Max-Heap storing pairs $(B(c), c)$ for all $c \in \mathcal{C}$, ordered by largest positive balance.
   - `DebtorsHeap`: Max-Heap storing pairs $(|B(d)|, d)$ for all $d \in \mathcal{D}$, ordered by largest absolute debt.
4. **Greedy Matching Loop**:
   - While both heaps are non-empty:
     - Pop max creditor $(C_{\text{amt}}, c)$ and max debtor $(D_{\text{amt}}, d)$.
     - Compute settlement transfer:
       $$T = \min(C_{\text{amt}}, D_{\text{amt}})$$
     - Record simplified transaction: **$d$ pays $c$ amount $T$**.
     - Update remaining balances:
       - $C'_{\text{amt}} = C_{\text{amt}} - T$
       - $D'_{\text{amt}} = D_{\text{amt}} - T$
     - If $C'_{\text{amt}} > 0$, push back into `CreditorsHeap`.
     - If $D'_{\text{amt}} > 0$, push back into `DebtorsHeap`.
5. **Termination**: All balances become $0$. The list of recorded transactions is returned.

---

## 4. Production Reference Implementation (TypeScript)

```typescript
export interface SimplifiedDebt {
  fromUserId: number;
  toUserId: number;
  amount: number; // in cents or dollars rounded to 2 decimals
}

export interface UserBalance {
  userId: number;
  netBalance: number; // positive = creditor, negative = debtor
}

export function simplifyDebts(balances: UserBalance[]): SimplifiedDebt[] {
  // Separate into creditors and debtors
  // Store amounts in integer cents to avoid floating point drift
  const creditors: { userId: number; amountCents: number }[] = [];
  const debtors: { userId: number; amountCents: number }[] = [];

  for (const b of balances) {
    const cents = Math.round(b.netBalance * 100);
    if (cents > 0) {
      creditors.push({ userId: b.userId, amountCents: cents });
    } else if (cents < 0) {
      debtors.push({ userId: b.userId, amountCents: -cents });
    }
  }

  // Sort descending (simulating priority queue)
  creditors.sort((a, b) => b.amountCents - a.amountCents);
  debtors.sort((a, b) => b.amountCents - a.amountCents);

  const transactions: SimplifiedDebt[] = [];
  let cIdx = 0;
  let dIdx = 0;

  while (cIdx < creditors.length && dIdx < debtors.length) {
    const creditor = creditors[cIdx];
    const debtor = debtors[dIdx];

    const transferCents = Math.min(creditor.amountCents, debtor.amountCents);

    transactions.push({
      fromUserId: debtor.userId,
      toUserId: creditor.userId,
      amount: transferCents / 100,
    });

    creditor.amountCents -= transferCents;
    debtor.amountCents -= transferCents;

    if (creditor.amountCents === 0) cIdx++;
    if (debtor.amountCents === 0) dIdx++;
  }

  return transactions;
}
```

---

## 5. Edge Cases & Multi-Currency Handling

### 5.1 Multi-Currency Groups
In Splitwise, debts are strictly segregated by currency. If a group has expenses in both `USD` and `EUR`:
- The engine computes **independent debt graphs** for each currency:
  $$\text{Simplify}(\text{USD}), \quad \text{Simplify}(\text{EUR})$$
- Debts are not cross-converted automatically unless the user explicitly enables FX settlement at current spot rates.

### 5.2 Penny Rounding & Invariance
When amounts are divided unevenly (e.g., \$100 across 3 users = \$33.3333...), the expense creation engine forces deterministic integer allocation: \$33.34 to user 1, \$33.33 to user 2, \$33.33 to user 3. Because the net balance sums to exact zero at the expense level, the simplification algorithm never generates dangling fractions.
