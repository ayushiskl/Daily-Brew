# Daily Brew — Design System & UI/UX Specification (`design.md`)

> **Design Vision**: Daily Brew bridges **artisanal specialty-coffee warmth** on the customer storefront with **calm, high-density operational precision** inside the internal AI-powered customer-support dashboard. Both experiences share a unified visual DNA rooted in roasted espresso, warm steamed cream, toasted caramel, and muted oat beige — ensuring the brand feels cohesive whether a customer is exploring cold brew on a `375px` phone or a support agent is resolving a delayed shipment in two clicks.

---

## 1. Visual Direction & Coffee-Inspired Surface Philosophy

- **Storefront Aesthetic**: Editorial, photography-first, tactile, and warm. Background surfaces use subtle coffee-parchment gradients (`#FAF5EE` → `#F3E9DC`), delicate roasted-bean watermark motifs at `3–4%` opacity, and full-bleed dark-roast espresso photography wrapped in translucent dark gradients so cream typography always passes WCAG AA contrast.
- **Admin Support Aesthetic**: Clean, distraction-free warm alabaster (`#FBF8F4`) canvas with a deep espresso left rail (`#1C110B`), crisp pure-white elevated cards (`#FFFFFF`), muted beige hairlines (`#E6D8C7`), and unmistakable semantic alert badges for delayed orders (`> 7 days`) and repeat open tickets (`> 1 open ticket`).
- **Dual-Experience Cohesion**: A subtle, unobtrusive `"Support Console"` / `"View Storefront"` switcher links both applications seamlessly for reviewers and internal staff.

---

## 2. Color System (Exact HEX Palette)

### 2.1 Core Brand & Surface Colors

| Token Name | HEX | Role & Usage |
|---|---|---|
| `--color-espresso-950` | `#120A07` | Deepest roast; dark gradient hero anchor, dark modal scrims |
| `--color-espresso-900` | `#1E120C` | Primary dark surface; Admin sidebar, Storefront footer, primary headings on cream |
| `--color-espresso-800` | `#2E1C13` | Elevated dark surface; active sidebar items, dark promo sections, primary CTA buttons |
| `--color-espresso-700` | `#4A2F20` | Primary button hover, secondary dark accents |
| `--color-coffee-muted` | `#6E5544` | Secondary body text, subtitles, metadata labels on light backgrounds |
| `--color-caramel-600` | `#A96A2E` | Caramel hover state, active links, strong warm emphasis |
| `--color-caramel-500` | `#C88A4B` | Signature caramel accent; star ratings, discount badges, active borders, offer highlights |
| `--color-caramel-200` | `#ECD3B5` | Soft caramel tint; highlighted chips, active pill backgrounds, matched-order highlight |
| `--color-beige-300` | `#D7C4AE` | Input borders, dividers, subtle structural strokes |
| `--color-beige-200` | `#E6D8C7` | Muted beige; card borders, subtle section separators, skeleton shimmer base |
| `--color-cream-100` | `#F3E9DC` | Warm cream secondary canvas; alternating storefront sections, brewing guide cards |
| `--color-cream-50` | `#FAF5EE` | Primary warm cream page background (Storefront) |
| `--color-alabaster` | `#FBF8F4` | Clean light workspace canvas (Admin Dashboard) |
| `--color-surface-white` | `#FFFFFF` | Pure card backgrounds, input fields, dropdowns, tables |

### 2.2 Semantic & Operational Status Colors

| Token Name | Foreground HEX | Background HEX | Border HEX | Usage |
|---|---|---|---|---|
| **Success / Delivered / Good Eval** | `#1E6B45` | `#EAF6EF` | `#B8E0C9` | Delivered orders, positive eval scores, saved toast, active offer |
| **Warning / Delayed / Packed** | `#9A5512` | `#FDF3E3` | `#F2CFA0` | Packed orders, approaching SLA, cache miss indicators |
| **Danger / Flagged / Returned** | `#A62626` | `#FDECEC` | `#F5BDBD` | **Flag: Shipped > 7 days**, **Flag: > 1 Open Ticket**, Returned orders, errors |
| **Info / Shipped / AI Routed** | `#24557A` | `#EBF3FA` | `#BFD8ED` | Shipped in-transit status, FastAPI retrieval badge, LLM-skipped badge |
| **AI Accent / Optimized** | `#6B3FA0` | `#F4EEFA` | `#D7C2ED` | Optimized Brew Buddy mode, LLM-as-a-Judge badges |

### 2.3 Gradients & Coffee-Inspired Background Treatments

- **Hero Overlay Gradient**: `linear-gradient(105deg, rgba(18, 10, 7, 0.88) 0%, rgba(30, 18, 12, 0.68) 48%, rgba(30, 18, 12, 0.28) 100%)`
- **Mobile Hero Gradient (375px)**: `linear-gradient(180deg, rgba(18, 10, 7, 0.55) 0%, rgba(18, 10, 7, 0.85) 75%, rgba(18, 10, 7, 0.94) 100%)`
- **Warm Latte Section Glow**: `radial-gradient(circle at 85% 15%, rgba(200, 138, 75, 0.14) 0%, rgba(250, 245, 238, 0) 55%)`
- **Offer Banner Gradient**: `linear-gradient(90deg, #1E120C 0%, #3A2216 55%, #5A3520 100%)` with `#F7D6A8` accent code chip.
- **Subtle Coffee Paper Texture**: Optional CSS micro-grain overlay (`opacity: 0.025`, `pointer-events: none`) over `#FAF5EE` for tactile specialty-roaster richness without hurting text sharpness.

### 2.4 Accessibility Contrast Requirements

- All body text (`#1E120C` on `#FAF5EE` = `15.4:1`, `#6E5544` on `#FAF5EE` = `6.1:1`, `#FAF5EE` on `#1E120C` = `15.4:1`) strictly exceeds **WCAG 2.1 AA** (`4.5:1`).
- Never place `#C88A4B` text on `#FFFFFF` for small body copy; use `#A96A2E` or `#8F551E` for readable caramel text links on light surfaces.

---

## 3. Typography System

### 3.1 Font Families (Google Fonts)

1. **Display / Editorial Serif**: `'Playfair Display', Georgia, serif` — Hero titles, section headings, brand wordmark, editorial quotes.
2. **Primary UI / Body Sans**: `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif` — Navigation, body copy, product specs, admin tables, buttons, forms.
3. **Monospace / Operational Data**: `'JetBrains Mono', ui-monospace, monospace` — Order IDs (`DB10231`), AWB numbers (`DL883201`), coupon codes (`BREW15`), phone numbers, token counts, INR costs, latency (`0.42s`).

### 3.2 Type Scale

| Role | Desktop Size | Mobile (375px) Size | Weight | Line Height | Tracking | Font |
|---|---|---|---|---|---|---|
| **Hero Display** | `64px` (`4rem`) | `38px` (`2.375rem`) | `700` | `1.08` | `-0.02em` | Playfair Display |
| **H1 Page Title** | `44px` (`2.75rem`) | `30px` (`1.875rem`) | `700` | `1.15` | `-0.015em` | Playfair Display |
| **H2 Section Title** | `34px` (`2.125rem`) | `26px` (`1.625rem`) | `600` | `1.22` | `-0.01em` | Playfair Display |
| **H3 Card / Admin Header** | `22px` (`1.375rem`) | `19px` (`1.1875rem`) | `600` | `1.3` | `-0.005em` | Plus Jakarta Sans |
| **H4 Subheading** | `18px` (`1.125rem`) | `16px` (`1rem`) | `600` | `1.4` | `0` | Plus Jakarta Sans |
| **Body Large** | `18px` (`1.125rem`) | `16px` (`1rem`) | `400` | `1.65` | `0` | Plus Jakarta Sans |
| **Body Base** | `15px` (`0.9375rem`) | `15px` (`0.9375rem`) | `400` | `1.6` | `0` | Plus Jakarta Sans |
| **UI Label / Table** | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `500` | `1.45` | `0.005em` | Plus Jakarta Sans |
| **Caption / Eyebrow** | `12px` (`0.75rem`) | `12px` (`0.75rem`) | `600` | `1.4` | `0.12em` (uppercase) | Plus Jakarta Sans |
| **Data / Mono** | `13px` (`0.8125rem`) | `12px` (`0.75rem`) | `500` | `1.4` | `0.01em` | JetBrains Mono |

---

## 4. Spacing, Layout Grid, Elevation & Motion

### 4.1 Spacing & Container System

- **Base Unit**: `4px` (`0.25rem`).
- **Storefront Max Width**: `1280px` centered container; horizontal padding `16px` on `375px` mobile, `24px` on `768px` tablet, `32px` on desktop.
- **Storefront Vertical Section Rhythm**: `64px` mobile / `96px` desktop between major sections.
- **Admin Workspace Layout**: Fixed `256px` left sidebar on desktop (`>= 1024px`), collapsible slide-over drawer on mobile/tablet; `64px` top utility bar; main content max-width `1440px` with `24px` padding and `20px` card gutters.

### 4.2 Border Radii & Elevation

| Element | Border Radius | Shadow / Border |
|---|---|---|
| Buttons & Inputs | `10px` (pill `9999px` for storefront hero/category chips) | `1px solid #D7C4AE` on inputs; focus ring `0 0 0 3px rgba(200, 138, 75, 0.35)` |
| Storefront Product Cards | `18px` | `1px solid #E6D8C7`, `0 8px 28px rgba(30, 18, 12, 0.06)` (hover: `0 16px 36px rgba(30, 18, 12, 0.12)`) |
| Admin Operational Cards | `14px` | `1px solid #E6D8C7`, `0 2px 10px rgba(30, 18, 12, 0.04)` |
| Badges & Pills | `9999px` | `1px solid` semantic border |
| Modals & Drawers | `20px` | `0 24px 64px rgba(18, 10, 7, 0.28)` |

### 4.3 Smooth Animation Specification

- **Standard Transition**: `200ms cubic-bezier(0.22, 1, 0.36, 1)` for hover states, pills, and focus rings.
- **Card Lift**: `transform: translateY(-4px)` over `280ms ease-out` on storefront product cards.
- **Accordion & Banner Collapse**: Smooth grid-row / max-height + opacity transition (`250ms ease-in-out`).
- **Hero Stagger Reveal**: Subtle fade-up (`16px -> 0px`, `500ms`) on initial hero headline, subcopy, and CTAs.
- **Accessibility**: Respect `@media (prefers-reduced-motion: reduce)` by disabling transforms and reducing transitions to `0.01ms`.

---

## 5. Photography & Imagery Guidelines

- **Art Direction**: Warm natural lighting, deep espresso liquids pouring over crystal ice, matte kraft/amber glass cold-brew bottles, whole roasted Arabica beans on dark slate or warm linen.
- **Aspect Ratios**:
  - Homepage Hero: Full-viewport `100svh` (min `640px`, max `900px`), `object-cover object-center`.
  - Product Cards: `4:5` portrait aspect ratio on soft `#F3E9DC` studio backdrop.
  - Product Detail Gallery: `1:1` square primary image (`375px` full-width swipeable/selectable thumbnails on mobile, sticky left column on desktop).
  - Brewing Guide Steps: `16:10` warm editorial frames or crisp custom coffee-process illustrations.
- **Resilient Loading**: Every `<img>` uses `loading="lazy"` (except hero LCP image which uses `fetchPriority="high"`), smooth fade-in, and an SVG espresso-cup fallback so broken external links never degrade layout.

---

## 6. Component Specifications

### 6.1 Buttons

| Variant | Background | Text | Border | Hover State | Min Tap Height |
|---|---|---|---|---|---|
| **Primary (Espresso)** | `#1E120C` | `#FAF5EE` | None | `#3A2216` + subtle lift | `44px` |
| **Accent (Caramel)** | `#C88A4B` | `#120A07` | None | `#B5783A` | `44px` |
| **Secondary (Outline)** | Transparent | `#1E120C` | `1.5px solid #1E120C` | `#1E120C` bg / `#FAF5EE` text | `44px` |
| **Ghost** | Transparent | `#4A2F20` | None | `#F3E9DC` bg | `40px` |
| **Danger** | `#A62626` | `#FFFFFF` | None | `#8C1E1E` | `40px` |

- All buttons show a crisp spinner + disabled opacity (`0.6`) during async actions (e.g., `"Sending Reply..."`, `"Running Evaluation..."`).

### 6.2 Date-Gated Promotional Offer Banner (Part A Critical Component)

- **Position**: Top-most bar above the storefront sticky navbar (plus mirrored on the `/offers` page and product details promo callout).
- **Data Contract**: Driven strictly by `/api/offers/active` (backed by `offers.json` / MongoDB `offers` collection) with `startDate` and `endDate`.
- **Auto-Hide Rule**: Evaluates `startDate <= now <= endDate` on both server and client. If no active offer exists, returns `null` (`0px` height, zero empty bar, zero hardcoded fallback date).
- **Anatomy**:
  - Left/Center: Sparkle/coffee icon + Offer headline (e.g., `"Flat 15% off with code BREW15"` or `"Buy 2 get 1 free"`).
  - Inline interactive **Code Chip** (`BREW15` in `JetBrains Mono` on `#F7D6A8` / `#1E120C`) with one-click copy (`"Copied!"` feedback for 2s).
  - Validity pill on desktop (`"Valid till DD MMM"`) + subtle dismiss `×` button (session-only).
  - At `375px`: Wraps cleanly into 2 compact centered lines without horizontal scroll.

### 6.3 Cards

1. **Storefront Product Card**: `4:5` image container with top-left badge (`Best Seller` / `Save 10%` in `#1E120C` or `#C88A4B`), category eyebrow, Playfair product title, tasting notes subtitle, star rating + review count, price (`₹540` bold) + strikethrough MRP (`₹600`), and `"View Product"` CTA.
2. **Admin KPI Card**: White card (`#FFFFFF`), `1px solid #E6D8C7`, top icon pill, metric label (`13px` muted), large bold tabular figure (`28px`), and trend/context footer (`"4 delayed >7d"` in `#A62626`).
3. **Order Card / Row**: Monospace `orderId`, customer name + phone, formatted date, status pill (`packed` amber, `shipped` blue, `delivered` green, `returned` red), courier + monospace `awb` (or `"Not assigned yet"` muted italic when empty), items summary, ₹ total, and prominent red **`DELAYED >7 DAYS`** badge whenever `status === 'shipped'` and age exceeds 7 days.
4. **Support Ticket Card**: Channel icon (`WhatsApp` / `Email`), monospace `ticketId`, customer phone, relative timestamp, message preview, and prominent red **`MULTIPLE OPEN TICKETS (N)`** flag when the customer has `> 1` open ticket.

### 6.4 Navigation

- **Storefront Navbar**:
  - Height `72px` desktop / `60px` mobile; translucent warm cream (`rgba(250, 245, 238, 0.92)` with `backdrop-filter: blur(12px)`) over solid pages, transitioning from transparent-over-hero on `/` once scrolled past `48px`.
  - Left: Daily Brew serif wordmark + minimalist coffee-drop mark.
  - Center links: `Home`, `Shop`, `Offers`, `Brew Guide` (anchor), `About`, `FAQ`.
  - Right actions: `"Ask Brew Buddy"` trigger button + `"Support Portal"` subtle link to `/admin`.
  - Mobile (`375px`): Hamburger icon opening a full-height warm espresso slide-over drawer with `48px` tap rows.
- **Admin Navigation**:
  - Left sidebar (`#1E120C`, `256px` wide) with brand logo + `"Internal Support Ops"` badge, 6 nav items with Lucide icons and live badge counters (e.g., Open Tickets count, Delayed Orders count), and footer user chip + `"View Storefront ↗"` + `"Sign Out"`.
  - Topbar: Current screen title, global quick search input (`Search Phone / Order ID / AWB...` jumping straight to `/admin/orders?q=...`), and system status pill (API + AI Service health dot).

### 6.5 Floating Brew Buddy Widget (Storefront)

- Bottom-right circular espresso button (`56px × 56px`, `#1E120C` with caramel ring) accessible on all storefront screens.
- Opens a `380px` wide (`calc(100vw - 24px)` on `375px` mobile) slide-up chat panel powered by the optimized FastAPI `/api/ai/chat` endpoint, showing suggested starter chips (`"How do I make cold brew?"`, `"Cold brew shelf life?"`, `"Caffeine content?"`, `"Where is my order?"`) and KB-grounded answers.

---

## 7. Responsive Breakpoint Strategy (Mobile-First 375px Priority)

| Breakpoint | Width | Layout Rules |
|---|---|---|
| **Mobile (Primary Target)** | `375px – 639px` | Single-column stacks, `16px` horizontal gutters, `44px+` touch targets, `0px` horizontal overflow (`overflow-x: hidden` never used to mask broken grids — components must genuinely fit `375px`), sticky bottom product price/CTA bar on Product Detail page, stacked admin cards instead of wide overflowing tables. |
| **Tablet** | `640px – 1023px` | 2-column product grids, 2-column KPI grids, collapsible admin sidebar drawer, 2-column footer. |
| **Desktop** | `1024px – 1440px+` | 3–4 column product grids, 2-column sticky Product Detail split (`52%` gallery / `48%` details), persistent `256px` admin sidebar, split-pane Support Tickets queue (`36%` list / `64%` order + editable reply workspace). |

---

## 8. Storefront Screen Specifications (6 Screens)

### 8.1 Homepage (`/`)

- **Purpose**: Establish Daily Brew as a luxury craft D2C coffee brand and funnel shoppers to products, offers, and Brew Buddy.
- **Vertical Layout & Components**:
  1. **Date-Gated Promotional Offer Banner**: Auto-visible only within active `startDate`–`endDate`; collapses cleanly when inactive.
  2. **Sticky Storefront Navbar**: Overlays hero seamlessly, solidifies to warm cream on scroll.
  3. **Full-Screen Coffee Photography Hero (`min-h-[88svh]`)**:
     - Full-bleed dark roasted cold-brew photography with espresso dark gradient overlay.
     - Eyebrow badge (`"SMALL-BATCH 16-HOUR COLD EXTRACTION"` in `#ECD3B5`).
     - Large Playfair Display heading (`"Cold Brew, Crafted Slowly for Brighter Mornings."`).
     - Concise 2-line subcopy + dual CTA buttons: Primary Caramel `"Explore Cold Brew"` (`/products`) and Outline Cream `"Try Brew Buddy AI"` (opens chat drawer).
     - Subtle trust strip at bottom (`100% Arabica` · `Zero Added Sugar` · `Ships Across India in 1–2 Days`).
  4. **Featured Products Strip**: 3–4 data-driven product cards fetched from `/api/products?featured=true`, highlighting `"Daily Brew Classic Cold Brew, 200 ml × 6 pack"` and `"Daily Brew Hazelnut Cold Brew"`.
  5. **Coffee Categories Showcase**: 3 large editorial visual cards (`Cold Brew Packs`, `Specialty Coffee Beans`, `Artisanal Instant Coffee`) with subtle image zoom on hover, linking to `/products?category=...`.
  6. **Brand Story Split Section**: Warm `#F3E9DC` band with asymmetric photography + editorial copy explaining 100% Chikmagalur Arabica sourcing, 12–16 hour cold steeping, and cold-chain freshness + `"Read Our Story"` CTA (`/about`).
  7. **Visual Brewing Guide (`#brew-guide`)**: 3-step horizontal card deck (desktop) / vertical timeline (mobile) directly mirroring `kb-002` (`01. Coarse Grind — 1:8 Ratio` → `02. Cold Steep — 12–16 Hours` → `03. Strain & Pour Over Ice`), complete with storage tips (`2–6°C`, finish in 7 days).
  8. **Mid-Page Promotional Offer Spotlight**: Dynamically rendered from the active offer config (hidden automatically if no active offer exists), with one-click coupon copy and direct shop CTA.
  9. **Customer Reviews Band**: Aggregate star rating (`4.8 / 5` from verified coffee drinkers) + 3 editorial testimonial cards on `#FFFFFF` with verified buyer badges and product tags.
  10. **Dark Espresso Footer (`#1E120C`)**: Brand wordmark, navigation links, customer support info, storage/caffeine quick note, link to `/admin` Support Portal, and copyright.
- **Interactions**: Hero CTA smooth scroll/route navigation, coupon code clipboard copy, product card hover lift, category filtering links, Brew Buddy widget launch.

### 8.2 Product Listing (`/products`)

- **Layout**: Compact editorial page header (`"Our Coffee Collection"`), horizontal filter bar (Category pills: `All`, `Cold Brew`, `Coffee Beans`, `Instant Coffee` + Sort dropdown: `Featured`, `Price: Low to High`, `Price: High to Low`, `Top Rated`), and responsive 1/2/3-column product card grid.
- **Interactions**: URL query param synchronization (`?category=cold-brew`), skeleton loading cards while fetching `/api/products`, empty-state reset button if filters yield zero items.

### 8.3 Product Details (`/products/:slug`) — **Part A Core Template**

- **Critical Requirement**: Zero hardcoded product copy — every field hydrates from the JSON-seeded `/api/products/:slug` API (and supports a visible **"Switch Product Demo"** pill strip at the top/header allowing instant switching between `"Daily Brew Classic Cold Brew"` and `"Daily Brew Hazelnut Cold Brew"` to prove template reusability in 1 click).
- **Layout (Mobile-First `375px` → Desktop 2-Column)**:
  1. **Active Offer Banner** (top of page, date-gated).
  2. **Breadcrumb + Quick Template Switcher Bar**: `Home / Cold Brew / Daily Brew Classic Cold Brew` + subtle `"Preview another JSON product"` switcher (`Classic Cold Brew` | `Hazelnut Cold Brew` | `Arabica Beans`).
  3. **Above-the-Fold Product Split**:
     - Left (`52%` desktop, full width `375px`): Main `1:1` coffee product photo with subtle warm frame + thumbnail selector strip + pack-size pill (`200 ml × 6 pack`).
     - Right (`48%` desktop): Category eyebrow, Playfair H1 product title, star rating anchor (jumps to reviews), **Pricing Block** (`₹540` bold + `₹600` strikethrough MRP + `"Save ₹60 (10% OFF)"` caramel pill + inclusive of taxes), inline active offer callout chip (only when offer is within active dates), quantity stepper (`1–10`), primary `"Add to Bag"` CTA (triggers warm cart feedback toast/drawer), and shipping/storage micro-facts (`Ships in 1–2 days` · `Keep refrigerated 2–6°C`).
  4. **3 Key Benefits Strip**: 3 structured cards with minimalist coffee icons (`Zero Added Sugar`, `16-Hour Cold Steeped`, `150 mg Natural Caffeine` — fully driven by `product.benefits[]`).
  5. **Ingredients & How to Serve (2-Column Editorial Tabs/Cards)**:
     - **Ingredients**: Full ingredient list, nutrition/caffeine snapshot, allergen/dietary tags (`Vegan`, `No Preservatives`).
     - **How to Serve**: Numbered serving rituals (e.g., *Over Ice*, *Creamy Oat Latte*, *Tonic Cold Brew*) driven by `product.howToServe[]`.
  6. **Product FAQs (`4 FAQs` Accordion)**: Driven strictly by `product.faqs[]`; single-open accessible accordion with smooth rotation chevron and `"Still have a question? Ask Brew Buddy"` CTA.
  7. **Customer Reviews Block**: Rating breakdown bar (`5★` to `1★`), overall score, and review cards (`author`, `verified`, `date`, `rating`, `title`, `comment`) driven by `product.reviews[]`.
  8. **Sticky Mobile Purchase Bar (`375px` only)**: Fixed bottom bar showing `₹540` (`₹600` MRP) and `"Add to Bag"` once primary CTA scrolls out of view.

### 8.4 About Daily Brew (`/about`)

- **Layout**: Full-width warm editorial header, 3-chapter coffee craft narrative (*Origin: Single-Estate Chikmagalur Arabica*, *Method: 16-Hour Cold Extraction*, *Promise: Honest Food, Transparent Science*), roast/extraction stats strip, and `"Explore Our Coffees"` CTA.

### 8.5 Offers (`/offers`)

- **Layout**: Header explaining current Daily Brew deals, **Active Offers Grid** (only offers where `startDate <= now <= endDate`, displaying bold promo headline, copyable coupon code, validity range, minimum order terms, and `"Shop Eligible Products"` button). If no offers are currently active, displays a clean `"No active promotions right now — check back soon"` card (never showing expired codes as active).

### 8.6 FAQ (`/faq`)

- **Layout**: Centered search input (`"Search brewing, storage, caffeine, shipping..."`), category filter tabs (`All`, `Brewing`, `Storage`, `Caffeine`, `Orders`, `Health & Safety`), expandable accordion fed dynamically from the public Knowledge Base entries, and a prominent `"Need personalized help? Chat with Brew Buddy"` card at the bottom.

---

## 9. Internal Admin & Support Dashboard Screen Specifications (6 Screens)

### 9.1 Overview Dashboard (`/admin`)

- **Purpose**: Executive and support-lead pulse check across orders, tickets, and AI cost efficiency.
- **Layout**:
  - **Top 5 KPI Cards**:
    1. `Total Orders` (e.g., `1,000`)
    2. `Open Support Tickets` (live count)
    3. `Delayed Shipments (>7d)` (highlighted in `#A62626` danger styling when `> 0`)
    4. `Repeat Open-Ticket Customers (>1)` (highlighted in `#A62626` when `> 0`)
    5. `Brew Buddy Cost Savings` (live `%` reduction & ₹/1,000 Qs from latest authentic eval run)
  - **2-Column Action Panel**:
    - Left: **Urgent Attention Queue** — Top 5 flagged open tickets (repeat customers or delayed orders) with one-click `"Open Ticket"` button.
    - Right: **Brew Buddy Benchmark Snapshot** — Compact Baseline vs. Optimized bar comparison (Avg Input Tokens & Est. Cost ₹/1k) with `"View Full Evaluation"` link.
  - **Quick Lookup Bar**: Embedded Phone / Order ID / AWB search box routing immediately to `/admin/orders?q=...`.

### 9.2 Brew Buddy AI Assistant (`/admin/brew-buddy`)

- **Purpose**: Live testing console for support staff and reviewers to query Brew Buddy and inspect every optimization step transparently.
- **Layout (Split 60% Chat / 40% Live Telemetry Inspector on Desktop; Stacked on Mobile)**:
  - **Left Pane (Chat Console)**:
    - Mode Toggle Pill: `Optimized Pipeline` (default) vs `Baseline (Naive Full KB)` vs `Compare Side-by-Side`.
    - Quick Test Prompt Chips (pulled from tricky assignment cases: `"How do I make cold brew at home?"`, `"cold brew kitne din chalega?"`, `"Is it okay to drink coffee during pregnancy?"`, `"Where is my order DB10231?"`, `"Who won the IPL?"`).
    - Message thread with clear groundedness badges and support-handoff callouts.
  - **Right Pane (Telemetry & Grounding Inspector)**:
    - **Route Badge**: `LLM Skipped (Order Handoff)` | `Cache Hit` | `Small Model (Flash-Lite)` | `Large Model (Flash)` | `Baseline Full KB`.
    - **Metrics Grid** (JetBrains Mono): `Input Tokens`, `Output Tokens`, `Latency (s)`, `Est. Cost (₹)`, `Cache Status`.
    - **Retrieved KB Chunks**: Expandable cards showing exact `kb-XXX` IDs, topic, similarity/BM25 score, and snippet injected into the prompt.

### 9.3 Order Management (`/admin/orders`) — **Part C Core Search & Flags**

- **Purpose**: Ultra-fast `"Where is my order?"` lookup across 1,000+ orders.
- **Layout**:
  1. **Prominent Search & Filter Bar**:
     - Large unified search input: `"Search by Phone (9876500011), Order ID (DB10231), or AWB (DL883201)..."` with instant search + sample quick-fill chips (`Asha R: 9876500011`, `DB10231`, `DL883355`).
     - Filter pills: `All Orders`, `Delayed (>7d Shipped)`, `Packed`, `Shipped`, `Delivered`, `Returned`.
  2. **Customer Resolution Banner (Shown on Search Match)**:
     - Displays resolved customer summary (`Asha R` · `9876500011` · `2 Orders Total` · `1 Open Ticket`), flagging **`REPEAT OPEN TICKETS`** if open tickets `> 1`, and clearly stating: *"Showing all orders for this customer, newest first"*.
  3. **Orders Table (Desktop) / Stacked Cards (Mobile)**:
     - Columns: `Order ID` (mono), `Customer & Phone`, `Created Date`, `Status Pill`, `Courier & AWB`, `Items`, `Total (₹)`, `Operational Flags`.
     - Directly matched order row gets a soft caramel left border (`4px solid #C88A4B`) and `"Matched"` chip.
     - Orders with `status === "shipped"` and age `> 7 days` show a soft red row tint (`#FDF6F6`) and high-contrast red pill: **`DELAYED • X DAYS`**.
     - Pagination controls (`25 per page`) when browsing the full 1,000-order list.

### 9.4 Support Tickets (`/admin/tickets`) — **Part C Core Ticket Queue & Editable Suggested Replies**

- **Purpose**: Triage open tickets with zero tab-switching between order status and customer replies.
- **Layout (Two-Pane Master-Detail on Desktop; List -> Drawer on Mobile)**:
  - **Left Pane (`38%` — Ticket Queue)**:
    - Filter tabs: `Open (N)` | `Flagged Only` | `Resolved`.
    - Each ticket item displays: Channel badge (`WhatsApp` green icon / `Email` slate icon), `ticketId`, customer name/phone, snippet of message, and bright red flag pills:
      - **`>1 OPEN TICKETS`** (if customer has multiple open tickets)
      - **`DELAYED ORDER`** (if customer's latest order is shipped `> 7 days`)
  - **Right Pane (`62%` — Ticket Workspace)**:
    1. **Customer & Ticket Header**: Customer name, phone, channel, original message bubble, timestamp, and any active warning banners (`"Attention: This customer has 2 open tickets"` / `"Alert: Latest order shipped 11 days ago and is still undelivered"`).
    2. **Customer's Latest Order Card** (plus `"View all N orders"` expandable drawer): Displays latest order ID, status badge (`packed` / `shipped` / `delivered` / `returned`), date, courier, AWB, items, and total. If no order exists, shows a clear fallback state.
    3. **Editable Suggested Reply Composer**:
       - Label: `"Suggested Reply (Auto-tailored for status: SHIPPED)"` with status badge.
       - Pre-populated, editable `<textarea>` with warm focus border, character count, and action buttons:
         - `"Reset to Template"` (restores status-specific template)
         - `"Send Reply"` (persists reply to ticket history)
         - `"Send & Mark Resolved"` (primary espresso button)
    4. **Conversation / Sent Replies Log**: Chronological log of previously sent agent replies with timestamps and agent name.

### 9.5 AI Evaluation (`/admin/ai-evaluation`) — **Part B Core Benchmark Viewer**

- **Purpose**: Present honest, verifiable Baseline vs. Optimized Brew Buddy results directly inside the product.
- **Layout**:
  1. **Header Strip**: Last run timestamp, Gemini models used, cost formula banner (`Cost ₹ = (in_tok/1M × in_rate + out_tok/1M × out_rate) × USD_to_INR`), and `"Re-run Evaluation"` button (with confirmation modal warning about real API calls).
  2. **Headline Comparison Table** (matching the exact 6-column PDF specification):
     - `Version` | `Avg input tokens` | `Avg output tokens` | `Est. cost per 1,000 questions (₹)` | `Avg latency (s)` | `Good answers (out of 15)`
  3. **Visual Delta Charts (2-Column)**:
     - Bar chart comparing Avg Input Tokens (Baseline vs. Optimized).
     - Route Distribution breakdown (how many of the 15 questions were `LLM Skipped`, `Small Model`, `Large Model`, `Cache Hit`).
  4. **Per-Question 15-Row Audit Table**:
     - Filter by category tag (`All`, `Medical`, `Hinglish`, `Off-topic`, `Angry`, `Unanswerable`, `Order Status`, `General`).
     - Expandable row showing: Question, Expected Answer Rubric (`eval/expected.md`), Side-by-side Baseline Answer vs. Optimized Answer, Token/Latency diff, Route taken, Human Score (`Good`/`Bad`), and optional LLM-as-a-Judge rationale.

### 9.6 Product Management (`/admin/products`)

- **Purpose**: Manage JSON-backed catalog items and live offer banner schedules without touching code.
- **Layout**:
  - **Tab 1: Products Catalog**: Table listing Product thumbnail, Title, Slug, Category, Price / MRP, Featured toggle, and `Edit` / `Preview on Storefront ↗` actions. Clicking `Edit` or `+ Add Product` opens a structured slide-over editor (pricing, 3 benefits, ingredients, how to serve, 4 FAQs).
  - **Tab 2: Promotional Offer Banners**: List of all offers with live computed status badge (`ACTIVE NOW` green, `SCHEDULED` blue, `EXPIRED` muted grey), promo code, `startDate` & `endDate` pickers, and quick edit modal — allowing live demonstration of the storefront offer banner appearing or automatically hiding when dates move outside the current window.
