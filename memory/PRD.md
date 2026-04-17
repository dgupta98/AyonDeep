# Business Health Dashboard — Contrarian Thinking

## Original Problem Statement
Desktop-first interactive prototype/web app for Contrarian Thinking. A UX design
exercise targeting Mike, 47, an HVAC owner in Phoenix (~$1.8M revenue, 11
employees) who isn't finance-savvy and closes tabs if he can't understand a
screen within 15 seconds. Upload/paste/estimate → 0–100 health score reveal →
metrics dashboard → assumptions panel with live-updating levers. Exactly 4
screens. shadcn/ui throughout, neutral palette with one warm accent, no tables,
no gamification.

## Stack
- Frontend only (React 19, CRA/craco, TailwindCSS, shadcn/ui, recharts, lucide-react, sonner)
- No backend, no DB, no auth
- Pure local React state + mock data

## Design System Highlights
- Typography: Playfair Display (serif headings) + Inter (body) + JetBrains Mono (numeric)
- Accent: single warm ochre `#D97706` / `#B45309` (amber-600/700)
- Background `#FAFAF7`, surface white, hairline borders, soft shadows
- Subtle grain overlay for depth

## Architecture (file map)
```
/app/frontend/src/
├── App.js                          # state machine (screen, panelOpen, levers)
├── index.css                       # theme tokens + animations
├── screens/
│   ├── InputScreen.jsx            # 3 tabs + parsing microstate
│   ├── ScoreRevealScreen.jsx      # animated ring + 4 drivers + 2 CTAs
│   └── DashboardScreen.jsx        # sticky bar + metrics + sheet trigger
├── components/
│   ├── ScoreRing.jsx              # SVG count-up ring
│   ├── MetricCards.jsx            # 5 visual cards (recharts)
│   └── AssumptionsPanel.jsx       # Sheet + scenario tabs + levers
└── lib/
    ├── mockData.js                # BUSINESS, BASELINE, SCENARIOS, paste placeholder
    └── scoreLogic.js              # projectedScore/Outlook/Margin/SDE/Growth
```

## What's Been Implemented (2026-02-17)
### Screen 1 — Input / Upload
- Split layout with editorial serif headline "See how healthy your business really is"
- Right card with shadcn Tabs: Upload CSV (drag-drop zone), Paste numbers (textarea with realistic P&L placeholder), Quick Estimate (5 fields: revenue, payroll, owner pay, overhead, trend up/flat/down)
- Trust cues: ~2 minutes, reads last 12 months, quick estimate fallback
- "Analyze business" CTA triggers a ~1.7s parsing microstate (Revenue found → Expenses parsed → Payroll matched → Building your score) with animated progress bar
- Transitions to Screen 2 automatically

### Screen 2 — Health Score Reveal
- Large centered SVG score ring (0→67 count-up over 1.5s with eased stroke-dashoffset)
- Editorial interpretation headline "Healthy, but too owner-dependent."
- One-sentence explanation
- 4 driver chips with staggered fade-in (120ms each): Revenue trend Strong, Gross margin Watch, Owner earnings Strong, 12-month outlook Improving
- Primary "See what's driving this" + secondary "Try different assumptions →" (opens dashboard with panel pre-opened)

### Screen 3 — Metrics Dashboard
- Sticky top app bar (logo, business name, Start over)
- Sticky summary bar with mini score ring, score/100, delta pill (when modified), interpretation, Reset (when modified) + amber "Adjust levers" CTA
- Top drivers strip: Steady revenue · Healthy cash generation · Owner dependence · Overhead creep
- 5 cards (no tables):
  1. Revenue trend — 12-month area chart with amber gradient, Stable badge
  2. Gross margin 36% — segmented benchmark bar with industry markers, Watch badge, clickable
  3. Owner earnings (SDE) $312k — comparison band with peer range, Strong badge, clickable
  4. Growth vs last year +8% — last-year vs this-year bars, Healthy badge
  5. 12-month outlook 71/100 — projection sparkline, Improving badge
- Clicking Gross Margin or SDE card opens panel with matching lever highlighted

### Screen 4 — Assumptions Panel (right-side Sheet ~460px)
- Header: uppercase "Simulator" + serif "Change the score" + explainer
- Current vs Projected cards with delta pill
- Scenario tabs: Current / Growth plan / Exit plan (applies preset lever values)
- 3 lever cards, each with:
  - Icon + label + helper text
  - Min/max range label (mono)
  - Numeric input (commits on blur/Enter, no mid-typing clamping)
  - shadcn Slider with amber styling
  - Baseline marker tick above slider
  - Per-lever impact pill (+/- pts vs baseline)
- Live-updates: projected score, outlook, all 5 dashboard cards with soft value tweens + border pulse on changed cards
- Footer: Reset to baseline + Apply scenario (closes sheet, keeps state)

## Demo Score Logic (verified by tests)
- projectedScore = clamp(round(67 + ((180000-ownerSalary)/10000)*0.6 + (growthRate-8)*0.8 + (59-costRatio)*1.2), 0, 100)
- projectedOutlook = clamp(round(score + 4 + (growthRate-8)*0.3), 0, 100)
- projectedGrossMargin = round(36 + (59-costRatio)*0.6)
- projectedSDE = round(312000 + (180000-ownerSalary) + (59-costRatio)*8000)

## Testing Outcome
- **Iteration 1 (initial build):** 17 scenarios, 95% success; minor lever-input clamping fixed after test (draft buffer on type, commit on blur/Enter)
- **Iteration 2 (refinement pass per Figma-Make prompt):** 17 scenarios, **100% success**. Verified: inline rail without overlay, dashboard compresses via `pr-[360px]`, button rename, no Apply button, live updates, chart refinements (vertical grid, 6-year bars, SDE peer band, SDE tooltip)

## Refinement Pass (2026-02-17, v2)
Per attached Figma-Make prompt, the following were applied while preserving the overall dashboard layout:
- **Integrated simulator rail** — replaced shadcn Sheet (which had a dark backdrop) with a `<aside>` slide-in rail at 360px, warm off-white `#FBF8F1`, no overlay. Dashboard compresses via `pr-[360px]` with smooth 500ms transition.
- **Button rename** — "Adjust levers" → "Test scenarios"; toggles to "Close simulator" when open.
- **No Apply button** — only "Reset to baseline" remains. Changes are live on every slider move.
- **Score reveal secondary link** — "Try different assumptions" → "Test scenarios".
- **Revenue chart** — added faint vertical month grid lines; crisper, slightly thicker orange line; warmer peach/amber gradient fill.
- **SDE card** — rebuilt benchmark visualization: light track, highlighted peer band $200–350k (ochre-100 with ring), bolder 16px marker, endpoint labels $0 and $500k.
- **Growth card** — replaced 2-bar comparison with a 6-year mini bar chart (2020–2025 muted gray, 2026 projected year highlighted ochre).
- **SDE tooltip** — added shadcn Tooltip explaining Seller's Discretionary Earnings.

## Prioritized Backlog
### P1 (nice-to-have polish)
- Tooltip on "SDE" term (shadcn Tooltip) to explain jargon
- Keyboard shortcut (e.g. "L") to open assumptions panel
- "Save scenario" action to compare multiple what-ifs
### P2 (future)
- Real P&L parsing (CSV / QuickBooks import)
- Multi-business support
- Export a 1-page PDF summary
- Benchmarks panel by industry

## Known Limitations
- Upload tab accepts files but does not actually parse — demo transitions on any input
- Quick estimate fields are decorative — all screens use the baked-in Phoenix HVAC data
- No persistence; refresh resets to Screen 1
