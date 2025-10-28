# SAUKI DATA v14.0 - Design Guidelines

## Design Approach: Reference-Based + Design System Hybrid
**Primary References:** Stripe (payment flows, minimalism), Linear (typography, clean UI), Vercel (dark theme aesthetics)
**Supporting System:** Tailwind CSS utility-first approach with custom glass-morphism components

## Design Principles
1. **Premium Dark Aesthetic:** Establish trust and modernity through sophisticated dark UI
2. **Instant Clarity:** Every action's outcome should be immediately visible
3. **Fluid Transitions:** Seamless screen-to-screen navigation creates app-like feel
4. **Data Transparency:** Real-time metrics build customer confidence

---

## Core Design Elements

### A. Typography
**Font Family:** Inter (Google Fonts)
- **Hero/Display:** 700-800 weight, 3rem-5rem (responsive with clamp)
- **Headings:** 600-700 weight, 1.5rem-2.5rem
- **Body:** 400-500 weight, 1rem-1.125rem
- **UI Elements:** 500-600 weight, 0.875rem-1rem
- **Micro-copy:** 400 weight, 0.75rem-0.875rem

### B. Layout System
**Spacing Units:** Tailwind's 4, 6, 8, 12, 16, 20, 24, 32 (consistent rhythm)
- **Section Padding:** py-16 md:py-24 lg:py-32
- **Container Max-widths:** 
  - Full layouts: max-w-7xl
  - Content sections: max-w-4xl
  - Forms/Cards: max-w-2xl
- **Grid Gaps:** gap-4 to gap-8 depending on density
- **Card Padding:** p-6 to p-8

### C. Color Palette
**Base Colors:**
- Background: `#0f172a` to `#1e293b` (gradient)
- Surface: `rgba(30, 41, 59, 0.6)` (glass-morphism)
- Text Primary: `#f1f5f9`
- Text Secondary: `#cbd5e1`

**Accent Colors:**
- Primary Blue: `#3b82f6` to `#2563eb` (gradient)
- Cyan Accent: `#06b6d4`
- Success Green: `#22c55e`
- Warning Orange: `#f59e0b`

**Glass-morphism Treatment:**
- Background: `rgba(30, 41, 59, 0.6)`
- Border: `rgba(71, 85, 105, 0.3)`
- Backdrop-filter: `blur(12px)`

---

## Component Library

### Landing Page Components

**Hero Section:**
- Full-viewport height with gradient overlay
- Animated background with subtle opacity shifts
- Large display typography with gradient text effect
- Prominent CTA button with glow effect
- Trust indicators grid (4 columns desktop, stacked mobile)
- Live metrics bar: "12,345+ Bundles Sold Today | 99.8% Instant Delivery"

**Dynamic Plans Showcase:**
- Card grid: 3 columns desktop, 2 tablet, 1 mobile
- Each card: glass-morphism background, rounded-2xl borders
- Hover state: lift effect (translateY -4px), glow shadow
- Badge overlays for "Most Popular" and "Best Value" (top-right corner)
- Network indicator badge (top-left)
- Quick Buy buttons with arrow icons

**Filter & Sort Controls:**
- Pill-style toggles for network selection
- Dropdown for sorting (Price, Data Size, Popularity)
- Sticky positioning on scroll

### Checkout Flow Components

**Payment Guide Card:**
- Centered layout, max-width 600px
- Step indicators with circular numbers
- Bank details in highlighted rows with copy functionality
- Copy button feedback: icon change + success notification

**Order Form:**
- Single-column layout with generous spacing
- Input fields: dark background with subtle borders, focus state with blue glow
- Inline validation feedback
- Selected plan summary card at top

**Order Confirmation Screen:**
- Review card with all order details in labeled rows
- Total amount prominently displayed
- Large confirmation button (green gradient)
- Immediate WhatsApp redirect (no countdown)

### Admin Dashboard Components

**Dashboard Layout:**
- Sidebar navigation (250px width, glass-morphism)
- Main content area with breadcrumbs
- Top bar: search, notifications, admin profile

**KPI Cards:**
- 4-column grid (responsive to 2x2, then stacked)
- Glass-morphism cards with icon, metric value, change indicator
- Micro-trend sparklines

**Data Tables:**
- Striped rows with hover highlights
- Inline editing capability
- Status badges with color coding
- Bulk action checkboxes
- Search and filter controls above table

**Charts & Analytics:**
- Recharts library integration
- Dark theme with cyan/blue gradients
- Interactive tooltips
- Date range selectors

---

## Interaction Patterns

**Animations:**
- Screen transitions: 300ms ease
- Hover effects: subtle lift (4px) + shadow glow
- Button press: scale(0.98) active state
- Loading states: skeleton loaders with shimmer
- Success completion: confetti animation (one-time)

**Navigation:**
- Back buttons: top-left, glass-morphism with hover translate
- Progress indicators for multi-step flows
- Smooth scroll to top on screen changes

**Feedback:**
- Toast notifications: top-right, 4s auto-dismiss, glass-morphism
- Real-time plan updates: no page refresh required
- Form validation: inline with color-coded messages

---

## Accessibility
- Minimum touch target: 48px
- Focus indicators: 2px blue outline with offset
- ARIA labels on all interactive elements
- Keyboard navigation support
- Color contrast ratio: minimum 4.5:1

---

## Images
**Hero Background:** Abstract gradient mesh or data network visualization (subtle, 15% opacity overlay)
**No other images required** - design relies on glass-morphism, gradients, and typography for visual impact