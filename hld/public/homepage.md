# Homepage (Landing Page) — HLD

## Description

The homepage is a fully configurable, widget-based landing page that showcases the café's offerings. Each section (hero, menu, events, gallery, etc.) is a separate widget that can be enabled/disabled, reordered, and styled with different templates from the admin panel.

---

## PRD — How the User Uses It

### Steps

1. Customer visits the root URL (`/`).
2. The page renders a sequence of widget sections based on admin configuration:
   - **Hero** — Full-width banner with title, subtitle, and CTA buttons
   - **Category Bar** — Quick navigation icons (Hot Coffee, Cold Brew, Live Music, Events)
   - **Highlights** — Feature cards showcasing café selling points
   - **Featured Menu** — Best-selling menu items with images and prices
   - **Music & Events** — Next live performance and upcoming event
   - **Gallery** — Curated ambience photos
   - **Reserve CTA** — Call-to-action for reservations with contact
3. User can click CTAs to navigate to detail pages (`/menu`, `/reservation`, `/live-music`, etc.).
4. Page uses motion animations (reveal on scroll, hover effects).

### What It Can Do

- Display dynamic, admin-configured content
- Show/hide sections based on enabled widgets and panels
- Render different visual templates per widget
- Animate sections on scroll
- Link to all major public pages

### What It Cannot Do

- User personalisation (same for all visitors)
- Interactive filtering or search
- Real-time updates (cached until admin change)
- Custom widget content editing (content comes from other modules)

---

## User Behaviour Flow

```mermaid
graph TD
    VISIT[Customer visits /] --> LOAD[Server fetches widget config + data]
    LOAD --> RENDER[Render enabled widgets in order]
    
    RENDER --> HERO[Hero Section]
    RENDER --> CATBAR[Category Bar]
    RENDER --> HIGHLIGHTS[Highlights]
    RENDER --> MENU_W[Featured Menu]
    RENDER --> MUSIC[Music & Events]
    RENDER --> GALLERY_W[Gallery]
    RENDER --> CTA[Reserve CTA]

    HERO -->|Click CTA| NAV_MENU[Navigate to /menu]
    HERO -->|Click CTA| NAV_RESERVE[Navigate to /reservation]
    MENU_W -->|Click "All Menu"| NAV_MENU
    MUSIC -->|Click "See Music"| NAV_MUSIC[Navigate to /live-music]
    MUSIC -->|Click "See Events"| NAV_EVENTS[Navigate to /events]
    CTA -->|Click "Reserve"| NAV_RESERVE
    CTA -->|Click "Location"| NAV_CONTACT[Navigate to /contact]
```

---

## Architecture Design

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server
    participant LPD as getHomePageData()
    participant DB as PostgreSQL

    B->>N: GET /
    N->>LPD: Call data orchestrator

    par Parallel fetch
        LPD->>DB: Fetch PublicPanels (enabled)
        LPD->>DB: Fetch LandingWidgets (enabled, ordered)
    end

    LPD->>LPD: Determine which data to load

    par Conditional parallel queries
        LPD->>DB: HeroSlides (if hero enabled)
        LPD->>DB: MenuItems best sellers (if menu enabled)
        LPD->>DB: NextPerformance (if liveMusic enabled)
        LPD->>DB: NextEvent (if events enabled)
        LPD->>DB: GalleryItems (if gallery enabled)
        LPD->>DB: ContactInfo (if contact enabled)
    end

    DB-->>LPD: All results
    LPD-->>N: HomeWidgetData object
    N-->>B: Rendered HTML with widgets
```

### Component Architecture

```mermaid
graph TD
    PAGE["page.tsx (Server Component)"] --> DATA["getHomePageData()"]
    DATA --> HW["HomeWidgets (renders widget list)"]
    
    HW --> W1["HeroWidget → hero/HeroClassic or HeroEditorial"]
    HW --> W2["CategoryBarWidget → category-bar/*"]
    HW --> W3["HighlightsWidget → highlights/*"]
    HW --> W4["FeaturedMenuWidget → featured-menu/*"]
    HW --> W5["MusicEventsWidget → music-events/*"]
    HW --> W6["GalleryWidget → gallery/*"]
    HW --> W7["ReserveCtaWidget → reserve-cta/*"]
```

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| `src/lib/landing-page-data.ts` | Data orchestration (conditional parallel queries) |
| `src/lib/landing-widgets.ts` | Widget definitions and template registry |
| `src/components/landing/HomeWidgets.tsx` | Widget renderer/loop |
| `src/components/landing/widgets/` | All widget routers + template components |
| `src/components/motion/Motion.tsx` | Scroll animations (RevealSection, Stagger, HoverLift) |
| PublicPanel model | Determines which widgets can render |
| LandingWidget model | Controls order, template, enabled state |
