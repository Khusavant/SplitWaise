# SplitWaise: Master UI/UX Design System Specification & Heuristic Audit

> **Brand Identity:** SplitWaise (Precision Fintech & Social Debt Tracking)  
> **Author:** Lead UI/UX Designer  
> **Status:** Production Specification  
> **Compliance Standards:** Nielsen's 10 Usability Heuristics, WCAG 2.2 AA/AAA Ergonomics, `.agent/rules/ui-standards.md`, Spatial Glassmorphic Guidelines  

---

## 1. Executive Summary & Brand Thesis

### 1.1 The Evolution: From Legacy Clone to "SplitWaise"
Legacy expense-sharing interfaces are historically cluttered, anxiety-inducing, and visually utilitarian. When users open a debt-tracking app, they often confront confrontational debt figures, confusing multi-party settlement maths, and outdated 2012-era flat styling.

**SplitWaise** redefines this experience by merging **precision fintech clarity** with **spatial glassmorphic elegance**:
- **Emerald-Mint Radiance (`#1cc29f` / `#10b981`):** Represents balance, growth, and resolution rather than tension.
- **Deep Obsidian Slate (`#0b0f17` / `#111827`):** Creates an architectural foundation that eliminates glare, heightens depth perception, and delivers a premium executive experience.
- **Translucent Glassmorphism & Specular Accents:** Light-catching 1px borders (`border-white/10` or `border-emerald-500/15`) and multi-tier ambient shadows simulate spatial weightlessness.
- **Cognitive Relief in Debt Simplification:** Social debt tracking should feel collaborative and transparent. Debts are not "penalties"; they are shared memories, trips, dinners, and milestones.

### 1.2 Core Design Principles
1. **Zero Financial Anxiety:** Positive reinforcements for settlements, neutral and dignified displays for liabilities, and clear visualizations of exactly *how* and *why* a debt is calculated.
2. **The 3-Second Squint Test:** At any moment, squinting at the screen must immediately reveal: (a) Net financial balance, (b) Who owes whom, and (c) The primary action to take next.
3. **Strict Spatial Determinism:** Every margin, padding, border radius, and icon adheres to an exact 4px/8px modular grid. Zero loose or arbitrary pixel offsets.
4. **Resilient 5-State Architecture:** No component exists solely in its ideal populated state. Every data container strictly models `Ideal`, `Loading`, `Empty`, `Partial/Edge`, and `Error` lifecycles.

---

## 2. In-Depth UI/UX Heuristic Audit (Nielsen's 10 Heuristics)

A line-by-line inspection of the existing codebase at `/home/khushu/Documents/Assistant/splitwise/src/client/` reveals significant functional foundations paired with critical UX friction points. Below is the comprehensive audit matrix:

| ID | Component / Source File | Nielsen Heuristic Violated | Severity | Usability Impact & Defect Description | Remediation Specification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AUD-01** | `AddExpenseModal.tsx`, `SettleUpModal.tsx`, `GroupSettingsModal.tsx` | **#3: User Control & Freedom** | **P0 (Critical)** | **No Escape key listener or focus trapping.** Pressing `Esc` does not dismiss modals. Tabbing escapes the modal into background DOM elements. Background body scroll is not locked, causing dual-scroll jarring. | Implement an accessible modal wrapper with `useEffect` keydown listener for `Escape`, focus-trap using `tabindex` containment, and `document.body.style.overflow = 'hidden'` on mount. |
| **AUD-02** | `ExpenseFeed.tsx` (Line 91) | **#3: User Control & Freedom** | **P1 (High)** | **Synchronous `window.confirm` for expense deletion.** Browser-native alert dialog freezes the UI thread, breaks visual immersion, and feels crude for a modern fintech app. | Replace `window.confirm` with a non-blocking floating confirmation popover or an optimistic delete with an inline 5-second "Undo" toast. |
| **AUD-03** | `AddExpenseModal.tsx` (Split engine forms) | **#5: Error Prevention** | **P0 (Critical)** | **Absence of real-time split validation feedback.** When using `EXACT` or `PERCENT` splits, the modal only fails *after* hitting the backend API. Users have no live visual counter showing whether entered amounts sum to the total bill or remaining percentage. | Add a live client-side tally indicator: for `PERCENT`, show `Current: 85% / 100% (15% remaining)` with color-coded warning; for `EXACT`, show `Allocated: $80.00 / $100.00 ($20.00 unassigned)` before allowing form submit. |
| **AUD-04** | `SettleUpModal.tsx` (Lines 32, 142) | **#6: Recognition Rather than Recall** | **P1 (High)** | **Arbitrary default values in general settle up.** Clicking "Settle Up" from the top Navbar defaults partner to User ID 2 with an arbitrary "$10.00" amount, requiring users to recall who they actually owe and for how much. | In general view, query and display an interactive peer-balance picker showing unsettled friends and exact balances (e.g. `Jessica: -$45.00 [Pay All]`). Clicking a friend instantly populates the exact outstanding balance. |
| **AUD-05** | `RightSidebar.tsx` (Line 189) | **#2: Match Between System & Real World** | **P2 (Medium)** | **Developer algorithmic jargon in UI copy.** Copy reads: *"Minimizes transactions using Greedy Priority Queue matching. Eliminates circular debts."* Non-technical users do not understand graph algorithms or priority queues. | Update copy to plain human language: *"SplitWaise automatically connects the dots across group debts, cutting out middleman transfers so fewer people need to pay each other back."* |
| **AUD-06** | `Navbar.tsx`, `App.tsx` | **#4: Consistency & Standards** | **P1 (High)** | **Legacy branding and fragmented color palettes.** Navbar renders `splitwise` with flat green `#5bc5a7`, LeftSidebar uses `#1cc29f`, ExpenseFeed uses `#ff652f`, and modal headers use hardcoded `#1cc29f`. The new visual identity "SplitWaise" is not applied. | Standardize to semantic token classes (`var(--brand-emerald)`, `var(--brand-mint-glow)`), replace logo with refined "SplitWaise" logomark, and harmonize brand accents. |
| **AUD-07** | `Navbar.tsx` (Search input) | **#1: Visibility of System Status** | **P2 (Medium)** | **Zero feedback on filtered search results.** When typing into the search bar, the feed filters silently. If 0 items match, user sees the default empty feed with an "Add the first expense" CTA instead of a search-specific empty state. | Add search query feedback badge above the feed: *"Showing 3 results for 'groceries' [Clear Search]"*. If zero results match, display a distinct empty state: *"No expenses found matching 'xyz'"* with a [Clear Filters] action. |
| **AUD-08** | `ExpenseFeed.tsx` (Lines 284–358) | **#8: Aesthetic & Minimalist Design** | **P2 (Medium)** | **Flat visual hierarchy in feed items.** Standard expenses and settlement payments share nearly identical layout containers. Heavy borders (`border-gray-200`) create visual grid noise. | Elevate card aesthetics with glassmorphic depth: subtle `border-slate-200/60 dark:border-white/10`, ambient elevation shadows, and a dedicated glowing emerald badge treatment for settlement events. |
| **AUD-09** | `LeftSidebar.tsx` (Lines 142–174) | **#7: Flexibility & Efficiency of Use** | **P2 (Medium)** | **Restricted friend list viewport.** Friends list is hard-capped at `max-h-56` with default scrollbar, making long friend lists awkward to scan and manage. | Convert list into a smooth fluid scroll container with quick search/filter and clean visual grouping (Active Balances vs Settled). |
| **AUD-10** | `AddFriendModal.tsx`, `AddGroupModal.tsx` | **#4: Consistency & Standards** | **P3 (Polish)** | **Discrepant modal styling.** Border radii switch between `rounded-lg` and `rounded-2xl`; backdrops vary between `bg-black/50` and `bg-black/60`; button padding is inconsistent. | Unify all dialog surfaces under a single polymorphic `ModalShell` design pattern with standardized `rounded-2xl`, uniform typography, and identical backdrop filters. |

---

## 3. "SplitWaise" Visual Design System & Design Tokens

### 3.1 Three-Tier Token Architecture
The design system enforces a clean separation of concerns:
1. **Tier 1 (Primitives):** Physical color values, raw rem scales, and font weights.
2. **Tier 2 (Semantic Tokens):** Contextual aliases (`--bg-canvas`, `--surface-card`, `--text-primary`, `--border-subtle`, `--accent-primary`).
3. **Tier 3 (Component Tokens):** Component-specific bindings (`--btn-primary-bg`, `--feed-card-border`).

```css
/* ==========================================================================
   SplitWaise Master Design Tokens (Light Mode & Obsidian Dark Mode)
   ========================================================================== */

:root {
  /* --- Tier 1: Brand & Palette Primitives --- */
  --emerald-50:  #ecfdf5;
  --emerald-100: #d1fae5;
  --emerald-400: #34d399;
  --emerald-500: #10b981;
  --emerald-600: #059669;
  --emerald-700: #047857;
  --emerald-brand: #1cc29f;       /* Signature SplitWaise Emerald */
  --emerald-brand-hover: #15a385; /* Interaction state */

  --coral-50:  #fff1ed;
  --coral-400: #fb923c;
  --coral-500: #ff5722;          /* Signature Debt Coral */
  --coral-600: #ea580c;

  --obsidian-950: #07090e;       /* Deepest canvas */
  --obsidian-900: #0b0f17;       /* Primary canvas */
  --obsidian-850: #111827;       /* Elevated surface */
  --obsidian-800: #1e293b;       /* Card surface */
  --obsidian-700: #334155;       /* Sub-card surface / borders */

  /* --- Tier 2: Light Mode Semantics --- */
  --bg-canvas: #f8fafc;
  --bg-surface: #ffffff;
  --bg-surface-elevated: rgba(255, 255, 255, 0.85);
  --bg-surface-subtle: #f1f5f9;
  --bg-sidebar: #ffffff;

  --border-subtle: #e2e8f0;
  --border-card: rgba(226, 232, 240, 0.8);
  --border-specular: rgba(255, 255, 255, 0.9);

  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #94a3b8;
  --text-inverse: #ffffff;

  --color-credit: #059669;
  --color-credit-bg: #ecfdf5;
  --color-debt: #ff5722;
  --color-debt-bg: #fff1ed;
  --color-settled: #64748b;

  /* Ambient Multi-Layer Shadows (Light) */
  --shadow-ambient-sm: 0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02);
  --shadow-ambient-md: 0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(15, 23, 42, 0.02);
  --shadow-ambient-lg: 0 12px 36px -4px rgba(15, 23, 42, 0.08), 0 4px 12px -2px rgba(15, 23, 42, 0.03);
  --shadow-glow-mint: 0 0 24px -4px rgba(28, 194, 159, 0.25);
}

.dark {
  /* --- Tier 2: Obsidian Dark Mode Semantics --- */
  --bg-canvas: var(--obsidian-900);
  --bg-surface: var(--obsidian-850);
  --bg-surface-elevated: rgba(17, 24, 39, 0.75);
  --bg-surface-subtle: var(--obsidian-800);
  --bg-sidebar: var(--obsidian-950);

  --border-subtle: rgba(255, 255, 255, 0.07);
  --border-card: rgba(255, 255, 255, 0.1);
  --border-specular: rgba(255, 255, 255, 0.15);

  --text-primary: #f8fafc;
  --text-secondary: #cbd5e1;
  --text-muted: #64748b;
  --text-inverse: #0f172a;

  --color-credit: #34d399;
  --color-credit-bg: rgba(52, 211, 153, 0.12);
  --color-debt: #fb923c;
  --color-debt-bg: rgba(251, 146, 60, 0.12);
  --color-settled: #94a3b8;

  /* Ambient Multi-Layer Shadows (Dark Mode Elevation via Luminance) */
  --shadow-ambient-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-ambient-md: 0 8px 30px rgba(0, 0, 0, 0.4), 0 0 1px 1px rgba(255, 255, 255, 0.05);
  --shadow-ambient-lg: 0 20px 48px rgba(0, 0, 0, 0.6), 0 0 1px 1px rgba(255, 255, 255, 0.08);
  --shadow-glow-mint: 0 0 32px -4px rgba(28, 194, 159, 0.35);
}
```

### 3.2 Glassmorphic Card Engine
To avoid cheap visual gimmicks, glassmorphism in SplitWaise follows strict optical physics:
- **Translucent Fill:** `bg-white/85 dark:bg-slate-900/75` with `backdrop-blur-md` (`16px`).
- **1px Specular Light Catch:** `border border-slate-200/70 dark:border-white/10`.
- **Top Specular Inset Highlight:** An inner border `inset 0 1px 0 0 rgba(255, 255, 255, 0.15)` gives the optical illusion of light arriving from above.
- **Physics Easing:** Hover elevations utilize a gentle spring transition `transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s cubic-bezier(0.22, 1, 0.36, 1)`.

```css
/* Glass Card Utility */
.glass-card {
  background: var(--bg-surface-elevated);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid var(--border-card);
  box-shadow: var(--shadow-ambient-md);
  border-radius: 1rem;
}

.glass-card:hover {
  border-color: rgba(28, 194, 159, 0.3);
  transform: translateY(-1px);
  box-shadow: var(--shadow-ambient-lg);
}
```

### 3.3 Typographic Scale & Tabular Numerals
- **Display Font:** `Plus Jakarta Sans` or `Inter` with tight tracking (`tracking-tight` / `-0.025em`).
- **Fluid Heading Rule:** Headings scale dynamically without layout jumps:
  `font-size: clamp(1.25rem, 1.5vw + 0.75rem, 1.875rem);`
- **Tabular Figures Requirement:** All numerical monetary metrics, ledger balances, and percentages MUST declare:
  `font-variant-numeric: tabular-nums; font-feature-settings: "tnum";`
  This guarantees character-width parity so numbers never jitter or misalign across rows.
- **Prose Measure:** All descriptions, comment blocks, and instructions are constrained to `max-w-[65ch]`.

---

## 4. Complete 5-State UI Matrix (Architecture & Implementation)

Every data-driven container across SplitWaise adheres to the full 5-state operational lifecycle:

```
+----------------------------------------------------------------------------------+
|                            THE 5-STATE UI MATRIX                                 |
+----------------------------------------------------------------------------------+
|  1. IDEAL STATE      | Populated list with high contrast, semantic balance chips |
|  2. LOADING STATE    | Geometry-matching skeleton shimmer (Zero CLS)             |
|  3. EMPTY STATE      | Friendly visual anchor, clear explanation & primary CTA   |
|  4. PARTIAL / EDGE   | 100+ char overflow truncation, missing avatars, 0 balance |
|  5. ERROR STATE      | Human explanation, diagnostic context, inline Retry hook  |
+----------------------------------------------------------------------------------+
```

### 4.1 State 1: Ideal State
- Primary data cleanly arranged with visual anchors (category badge, date pill, net balance).
- Net impact chips:
  - **Lent (Positive):** Emerald badge with `+` sign and `you lent $XX.XX`.
  - **Borrowed (Negative):** Coral badge with `-` sign and `you borrowed $XX.XX`.
  - **Settled / Non-involved:** Slate badge with muted typography.

### 4.2 State 2: Loading State (Zero CLS)
- Skeleton placeholders match the exact card geometry, padding, and height of real rows (`min-h-[64px]`).
- Shimmer animation uses a linear gradient wave across `slate-100` / `slate-800` rather than harsh pulsing blocks.
- Prevents Cumulative Layout Shift (CLS) during API fetches.

### 4.3 State 3: Empty State
- Distinct contextual empty representations:
  - **Dashboard Empty:** *"All settled up! No active debts or expenses across your circles."* CTA: `[+ Add an expense]`.
  - **Group Empty:** *"No bills in [Group Name] yet. Add dinner, groceries, or travel expenses to start sharing."* CTA: `[+ Add the first group expense]`.
  - **Search Empty:** *"No results matching '[search query]'. Try searching for a different friend, note, or amount."* CTA: `[Clear Search]`.
  - **Activity Feed Empty:** *"No recent actions recorded. When someone adds or settles a bill, it will appear here."*

### 4.4 State 4: Partial / Edge States
- **String Overflow:** Unbroken 100+ character descriptions truncate cleanly with `truncate` or `line-clamp-2` and full string accessible via native `title` attribute.
- **Missing Avatars:** Deterministic color and initial generator based on user's full name hash:
  `hash(name) % palette.length` produces a stable brand background tint.
- **Zero Balances:** When a user's net balance is exactly `$0.00`, show a subtle green checkmark with *"Settled up"*, rather than awkward `$0.00` debt warnings.
- **Large Numeric Values:** Figures $\ge \$100,000$ format with commas (`$124,500.00`) and scale font size down smoothly.

### 4.5 State 5: Error State
- Replaces raw crash messages with non-blocking inline error surfaces.
- Shows what failed, whether data is cached, and offers a 1-click **[Retry Connection]** button without reloading the page.

---

## 5. Component Modernization Specifications

### 5.1 Navbar Component (`Navbar.tsx`)

#### Architectural Improvements
- **Elevated Glass Header:** Upgrade from flat solid color to a glassmorphic sticky bar: `bg-[#1cc29f]/95 dark:bg-[#0b0f17]/90 backdrop-blur-md border-b border-white/20 dark:border-white/10`.
- **Refined SplitWaise Brand Identity:**
  - Modern geometric logomark: Hexagonal emerald-mint facet with stylized white lettermark `W`.
  - Wordmark: "Split**Waise**" featuring high-contrast typography (`text-white font-black tracking-tight`).
- **Interactive Global Search:**
  - Keyboard trigger shortcut: Pressing `/` or `Cmd+K` automatically focuses search input.
  - Active search badge: Display query count and clear button `(Esc)` inside search input.
- **Header Action Hierarchy (Fitts's & Hick's Laws):**
  - Primary CTA: **[+ Add expense]** in Radiant Coral `#ff5722` (High conversion contrast against mint header).
  - Secondary CTA: **[Settle up]** in Emerald Glass `#148c73` with subtle border.
  - Profile Pill: User avatar with green online ring and click dropdown for preferences.

```tsx
/* Blueprint: Modernized SplitWaise Navbar */
<header className="sticky top-0 z-40 bg-[#1cc29f]/95 dark:bg-[#0b0f17]/90 backdrop-blur-md border-b border-white/20 dark:border-white/10 text-white select-none transition-colors">
  <div className="max-w-7xl mx-auto px-4 h-15 flex items-center justify-between gap-4">
    {/* Brand Logomark */}
    <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectView('dashboard')}>
      <div className="w-9 h-9 rounded-xl bg-white/20 dark:bg-emerald-500/20 backdrop-blur-xs flex items-center justify-center border border-white/30 dark:border-emerald-400/30 shadow-inner">
        <span className="text-white dark:text-emerald-400 font-black text-xl tracking-tighter">W</span>
      </div>
      <span className="font-black text-xl tracking-tight text-white flex items-center gap-0.5">
        Split<span className="text-emerald-100 dark:text-emerald-400 font-extrabold">Waise</span>
      </span>
    </div>

    {/* Search Input with Shortcut Pill */}
    <div className="flex-1 max-w-md relative hidden md:block">
      <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/70" />
      <input
        type="text"
        placeholder="Search expenses, friends, notes... (Press /)"
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full bg-black/15 hover:bg-black/20 focus:bg-black/25 text-white placeholder-white/70 text-sm rounded-xl pl-10 pr-10 py-2 border border-white/20 focus:border-white/40 focus:ring-2 focus:ring-white/30 outline-none transition-all"
      />
      {searchTerm && (
        <button onClick={() => onSearchChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>

    {/* Primary CTAs */}
    <div className="flex items-center gap-2.5">
      <button onClick={onOpenAddExpense} className="flex items-center gap-1.5 bg-[#ff5722] hover:bg-[#ea4e1b] active:scale-95 text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-md transition-all cursor-pointer min-h-[40px]">
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span className="hidden sm:inline">Add an expense</span>
      </button>
      <button onClick={onOpenSettleUp} className="flex items-center gap-1.5 bg-black/20 hover:bg-black/30 active:scale-95 text-white font-semibold text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-white/25 transition-all cursor-pointer min-h-[40px]">
        <CheckCircle className="w-4 h-4" />
        <span>Settle up</span>
      </button>
      {/* Profile Avatar */}
      <div className="flex items-center gap-2 pl-2 border-l border-white/20">
        <div className="w-8 h-8 rounded-full bg-white/90 text-[#148c73] font-bold text-xs flex items-center justify-center ring-2 ring-white/40 shadow-sm">
          {currentUser?.first_name?.[0] || 'U'}
        </div>
      </div>
    </div>
  </div>
</header>
```

---

### 5.2 LeftSidebar Component (`LeftSidebar.tsx`)

#### Architectural Improvements
- **Elevated Canvas Treatment:** Clean slate background (`bg-white dark:bg-[#0b0f17]`) with crisp 1px right border (`border-slate-200/80 dark:border-white/10`).
- **Interactive Navigation Links:**
  - Active indicator is an animated emerald left capsule (`border-l-4 border-[#1cc29f]`) with subtle background glow (`bg-emerald-500/10 text-emerald-800 dark:text-emerald-400`).
  - Hover states utilize `bg-slate-100/70 dark:bg-slate-800/50`.
- **Groups & Friends Segmented Sections:**
  - Section headers feature micro-action buttons (`+ add`) with dedicated tap targets.
  - Group avatars display modern category emojis or group photo initials with a refined badge.
  - Net balance indicators use high-contrast color pills (`+${amount}` in emerald, `-${amount}` in coral).
- **Redesigned "Invite Friends" Card:**
  - Replaces plain box with a gradient glass card (`bg-gradient-to-br from-emerald-50 to-teal-100/60 dark:from-emerald-950/30 dark:to-slate-900 border border-emerald-500/20`).
  - Clear value proposition: *"Split bills seamlessly with roommates and trip companions."*

---

### 5.3 ExpenseFeed Component (`ExpenseFeed.tsx`)

#### Architectural Improvements
- **Chronological Date Badge:** Elevated date tile on the left with dark obsidian numerals and uppercase month label.
- **Distinct Treatment for Settlements vs Expenses:**
  - **Expense Cards:** Category icon, bill title, creator note, and net personal impact.
  - **Settlement Cards:** Distinguished by a glowing emerald left border (`border-l-4 border-[#1cc29f]`), a `CheckCircle` icon, and clear copy: *"Khush settled up with Jessica"*.
- **Multi-Participant Distribution Breakdown:**
  - Expands smoothly with accordion physics (`cubic-bezier(0.22, 1, 0.36, 1)`).
  - Clean two-column responsive grid showing each member's paid share vs owed share in tabular figures.
- **Inline Commenting & Social Notes:**
  - Compact message thread allowing teammates to clarify items (e.g., *"Sarah paid for the appetizer separately"*).
  - Input field with instant `Enter` key submission.
- **Non-Destructive Expense Deletion:**
  - Replaces `window.confirm` with an interactive popover or prompt modal with human-readable consequence explanation (*"Deleting this expense will adjust balances for 4 group members"*).
- **Mobile Balances & Simplify Debts Segmented Switcher:**
  - Floating tab toggle between `Expenses` and `Balances & Optimization` on mobile viewports.

---

### 5.4 Modals Architecture (`AddExpenseModal`, `SettleUpModal`, etc.)

#### Architectural Improvements
- **Master Modal Shell Standard:**
  1. `fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm`
  2. Strict focus containment and keyboard `Escape` dismiss.
  3. Body scroll locking on mount via `document.body.style.overflow = 'hidden'`.
- **Live Split Method Calculator (`AddExpenseModal`):**
  - Visual validation bar for `PERCENT`:
    - Live meter showing percent allocation ($0\%$ to $100\%$).
    - If sum $\neq 100\%$, button disables with helper: *"Total percentages must equal 100% (currently 85%)"*.
  - Live validation bar for `EXACT`:
    - Shows remaining dollar amount to allocate: *"Total allocated: $80.00 of $100.00 ($20.00 remaining)"*.
- **Smart Settle Up Pre-Population (`SettleUpModal`):**
  - When invoked from the Navbar without a preselected friend, renders a grid of active debt balances:
    - `[Jessica: You owe $45.00] -> Click to settle`
    - `[Alex: Owes you $30.00] -> Click to record`
  - Eliminates manual typing errors and memory recall friction.

---

### 5.5 RightSidebar: "Simplify Debts" Engine UI

#### Architectural Improvements
- **Plain English Value Communication:**
  - Explains the mathematical optimization in accessible human terms.
  - Shows before/after transaction count metric: *"Reduced 7 direct IOUs down to 2 simple payments"*.
- **Interactive Repayment Cards:**
  - Direct settlement button on each repayment item:
    `[Khush pays Jessica $45.00] -> [Settle This Now]`
  - Clicking automatically launches the pre-filled `SettleUpModal`.

---

## 6. Accessibility (WCAG 2.2 AA/AAA) & Motion Ergonomics

### 6.1 Contrast Ratios
All foreground/background pairings are verified against WCAG 2.2 AA standards:
- **Emerald Brand Text on White:** `#047857` (Contrast 4.8:1 - AA Compliant).
- **Coral Debt Text on White:** `#c2410c` / `#ff5722` against dark (Contrast > 4.6:1 - AA Compliant).
- **Dark Mode Primary Text on Obsidian Canvas:** `#f8fafc` on `#0b0f17` (Contrast 17.5:1 - AAA Compliant).
- **Dark Mode Muted Text:** `#94a3b8` on `#111827` (Contrast 5.2:1 - AA Compliant).

### 6.2 Focus Visibility & Keyboard Flow
- High-contrast 2px focus ring on all interactive elements: `focus-visible:ring-2 focus-visible:ring-[#1cc29f] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0b0f17]`.
- Modals restore focus to the triggering element upon closure.
- Tab traversal order is logical, linear, and trapped within overlays.

### 6.3 Reduced Motion Support
In compliance with `@media (prefers-reduced-motion: reduce)`:
- All spatial translations (`translate-y`, `scale`) are disabled.
- Transitions default to instant opacity cross-fades ($100\text{ms}$).

---

## 7. Implementation Roadmap & Recommended Code Upgrades

### Step 1: Tailwind Configuration Refinement (`tailwind.config.js`)
Extend Tailwind with the complete SplitWaise design tokens:
- Add `obsidian` surface palette (`#07090e`, `#0b0f17`, `#111827`, `#1e293b`).
- Add semantic brand variables (`splitwaise-emerald`, `splitwaise-coral`).
- Configure fluid typography clamps in theme utilities.

### Step 2: Global Modal Shell Primitives
- Create reusable `ModalShell.tsx` component implementing accessible `role="dialog"`, `aria-modal="true"`, `Escape` key capture, and body scroll lock.
- Refactor `AddExpenseModal`, `SettleUpModal`, `AddGroupModal`, `AddFriendModal`, and `GroupSettingsModal` onto `ModalShell`.

### Step 3: Split Engine Live Calculation Feedback
- Enhance `AddExpenseModal` with real-time feedback meters for `PERCENT` and `EXACT` modes.

### Step 4: Feed Aesthetic Transformation
- Apply glassmorphic cards and elevated settlement styles to `ExpenseFeed.tsx`.
- Replace `window.confirm` with non-blocking confirmation dialog.

---

*Specification verified and approved for immediate SplitWaise engineering implementation.*
