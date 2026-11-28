# Splitwise Expense Splitting Engine: Mathematical Models

> **Purpose**: Complete mathematical formulas, rounding invariants, and validation rules for all 5 Splitwise bill-splitting modes.  

---

## 1. Split Modes Overview

| Mode | Input Parameters | Formula / Algorithm |
| :--- | :--- | :--- |
| **1. Split Equally** | None (or user subset) | $\lfloor \frac{C \cdot 100}{N} \rfloor$ cents + distribution of remainder cents. |
| **2. Split by Exact Amounts** | $A_1, A_2, \dots, A_N$ | Direct input with invariant: $\sum_{i=1}^N A_i = C$. |
| **3. Split by Percentages** | $P_1, P_2, \dots, P_N$ | $\sum P_i = 100.0\%$; $O_i = \text{round}(C \times \frac{P_i}{100})$ with penny balance correction. |
| **4. Split by Shares** | $S_1, S_2, \dots, S_N$ | Total shares $S_{\text{tot}} = \sum S_i$; $O_i = \text{round}(C \times \frac{S_i}{S_{\text{tot}}})$. |
| **5. Split by Adjustments** | $\Delta_1, \Delta_2, \dots, \Delta_N$ | Base equal split on $C - \sum \Delta_i$, plus individual offset $\Delta_i$. |

---

## 2. Algorithmic Specifications

### 2.1 Mode 1: Equal Split with Deterministic Remainder
When dividing total cost $C$ (in dollars) equally among $N$ consumers:
1. Convert to integer cents: $T = \text{round}(C \times 100)$.
2. Calculate base cents per person:
   $$b = \lfloor \frac{T}{N} \rfloor$$
3. Calculate remainder cents:
   $$R = T \pmod N$$
4. Allocate $b + 1$ cents to the first $R$ users (or payer first, then alphabetical by user ID), and $b$ cents to the remaining $N - R$ users.

#### Example: \$100.00 across 3 people ($T = 10000$, $N = 3$)
- $b = \lfloor 10000 / 3 \rfloor = 3333\text{ cents} = \$33.33$
- $R = 10000 \pmod 3 = 1\text{ cent}$
- User 1: \$33.34
- User 2: \$33.33
- User 3: \$33.33
- **Sum**: $33.34 + 33.33 + 33.33 = 100.00$ (exact).

---

### 2.2 Mode 2: Split by Exact Amounts
Each participant specifies an explicit dollar contribution $A_i$.
- **Validation Constraint**:
  $$| \sum_{i=1}^N A_i - C | < 0.001$$
- If the sum is less than $C$, the UI displays: *"You have \$X.XX remaining of \$C"*.
- If the sum exceeds $C$, the UI displays: *"You are \$X.XX over \$C"*.
- The submission is rejected until the discrepancy is exactly zero.

---

### 2.3 Mode 3: Split by Percentages
Users specify percentages $P_1, P_2, \dots, P_N$.
- **Validation Constraint**:
  $$| \sum_{i=1}^N P_i - 100.00 | < 0.01$$
- **Penny Allocation**:
  For each user $i$, initial owed cents:
  $$c_i = \lfloor \frac{C \times P_i \times 100}{100} \rfloor = \lfloor C \times P_i \rfloor$$
  Any rounding difference $\Delta = T - \sum c_i$ is distributed in descending order of largest fractional remainder $(C \times P_i) - c_i$ (Hare-Niemeyer largest remainder method).

---

### 2.4 Mode 4: Split by Shares / Ratios
Useful for couples, families, or staying different nights on a trip.
- Each user is assigned an integer or float weight $S_i \ge 0$ (default $S_i = 1$).
- Total shares: $S_{\text{tot}} = \sum_{i=1}^N S_i$.
- Individual share fraction: $f_i = \frac{S_i}{S_{\text{tot}}}$.
- Owed cents computed using largest remainder method to guarantee exact penny balance.

---

### 2.5 Mode 5: Split by Adjustments
Useful when one person had an extra item (e.g. ordered a cocktail for \$15, and the rest is split equally).
- Base adjusted pool:
  $$C_{\text{base}} = C - \sum_{i=1}^N \Delta_i$$
- If $C_{\text{base}} < 0$, the adjustment configuration is invalid.
- Each user owes:
  $$O_i = \text{EqualSplit}(C_{\text{base}}, N) + \Delta_i$$

---

## 3. Multi-Payer Architecture

Splitwise supports complex bills where more than one person paid upfront.
- Payer inputs: $P_1, P_2, \dots, P_M$ where $\sum P_j = C$.
- Consumer inputs: $O_1, O_2, \dots, O_N$ where $\sum O_i = C$.
- Each user $k$'s net position for the bill is:
  $$\text{Net}_k = \text{Paid}_k - \text{Owed}_k$$

This unified matrix handles all combinations seamlessly:
- Single payer, equal split
- Single payer, unequal split
- Multiple payers, equal split
- Multiple payers, unequal split
