# Splitwise Clone: UI/UX Design System Specification

> **Standard Compliance**: Mandatory `.agent/rules/ui-standards.md`, WCAG 2.2 AA Accessibility, and fluid spatial layouts.  

---

## 1. Visual Identity & Design Tokens

Splitwise is recognizable by its crisp, high-contrast, emerald-mint aesthetic paired with vibrant semantic indicators for debts and credits.

```css
:root {
  /* Brand Tokens */
  --brand-splitwise: #1cc29f;       /* Signature Splitwise teal */
  --brand-splitwise-hover: #148c73; /* Darker teal for interaction */
  --brand-splitwise-light: #e8f9f5; /* Subtle teal background fill */

  /* Semantic Financial Indicators */
  --color-credit: #5bc5a7;          /* "You are owed" emerald green */
  --color-credit-surface: #ecfdf5;  /* Emerald surface badge */
  --color-debt: #ff652f;            /* "You owe" vibrant coral */
  --color-debt-surface: #fff1ed;    /* Coral surface badge */
  --color-neutral: #94a3b8;         /* Settled up gray */

  /* Neutral Surface Palette (Light Mode) */
  --surface-primary: #ffffff;
  --surface-secondary: #f8fafc;
  --surface-sidebar: #f6f6f6;
  --surface-border: #e2e8f0;
  
  /* Typography */
  --text-primary: #1e293b;
  --text-secondary: #64748b;
  --text-muted: #94a3b8;

  /* Elevation */
  --shadow-modal: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.dark {
  --surface-primary: #0f172a;
  --surface-secondary: #1e293b;
  --surface-sidebar: #111827;
  --surface-border: rgba(255, 255, 255, 0.08);
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
}
```

---

## 2. Splitwise 3-Column Desktop Layout

```
+-----------------------------------------------------------------------------------+
|  HEADER: [Splitwise Logo]  [Search Expenses...]            [+ Add Expense] [Settle] [User] |
+------------------+-----------------------------------------------+----------------+
|  LEFT SIDEBAR    |  CENTER MAIN FEED                             |  RIGHT SIDEBAR |
|                  |                                               |                |
|  - Dashboard     |  Group Header: "Apartment 4B"  [⚙️ Settings]   |  TOTAL BALANCE |
|  - Recent Feed   |  -------------------------------------------  |  YOU OWE:      |
|  - All Expenses  |  [+ Add an expense]      [💵 Settle up]       |    $45.00      |
|                  |                                               |                |
|  GROUPS [+]      |  MAY 2026                                     |  YOU ARE OWED: |
|  • Apartment 4B  |  [Icon] Grocery Shopping                      |    $180.50     |
|  • Japan Trip    |         You paid $120.00                      |                |
|                  |         You lent $60.00                       |  TOTAL:        |
|  FRIENDS [+]     |                                               |   +$135.50     |
|  • Sarah C.      |  [Icon] Wi-Fi Bill                            |                |
|  • Alex M.       |         Sarah paid $75.00                     |  GROUP MEMBERS |
|                  |         You owe $25.00                        |  • Sarah ($0)  |
|                  |                                               |  • Alex (-$45) |
|                  |                                               |  • You (+$45)  |
+------------------+-----------------------------------------------+----------------+
```

### Layout Specifications
1. **Left Sidebar (`240px–280px`)**:
   - Fixed or sticky scroll with intuitive navigation pills.
   - Groups listing with custom colored icons.
   - Friends listing showing active 1:1 net balance sub-pills.
2. **Center Main Feed (Flexible `1fr`, `min-width: 500px`)**:
   - Contextual header with cover photo, title, and action buttons.
   - Chronological list of expenses, grouped by month/date.
   - Item row displays category icon, description, who paid, and user's net impact.
3. **Right Sidebar (`260px–300px`)**:
   - Summary balance widget cards with tabular numeric values (`font-variant-numeric: tabular-nums`).
   - Group member breakdown list showing individual debt positions.
   - Invite link copy widget.

---

## 3. Mandatory 5-State UI Matrix

In compliance with `.agent/rules/ui-standards.md`, every view supports:

1. **Ideal State**: Cleanly formatted expenses with category icons, participant badges, and exact debt amounts.
2. **Loading State**: Shimmer/skeleton placeholders matching the exact card geometry, preventing Cumulative Layout Shift (CLS).
3. **Empty State**: Friendly illustration, descriptive message (e.g. *"You have not added any expenses in this group yet"*), and a prominent green **[+ Add an expense]** primary CTA.
4. **Partial / Edge State**:
   - Truncation on descriptions longer than 60 characters with tooltip.
   - Deterministic avatar initials for users without profile photos.
   - Graceful display for multi-currency mixed balances.
5. **Error State**: Non-blocking banner with human-readable error description, diagnostic code, and an inline **[Retry]** button.

---

## 4. Accessibility (WCAG 2.2 AA) & Ergonomics

- **Keyboard Traversal**: Full `Tab` / `Shift+Tab` flow across inputs, `Enter` / `Space` activation, `Esc` modal dismiss.
- **Focus Indicators**: High-contrast 2px focus ring (`focus-visible:ring-2 focus-visible:ring-emerald-500`).
- **Touch Target**: Minimum `44x44px` on all mobile triggers and buttons.
- **Screen Reader Support**: ARIA attributes on modal dialogs (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`).
- **Tabular Numerals**: `font-variant-numeric: tabular-nums` applied to all monetary figures to guarantee column alignment.
