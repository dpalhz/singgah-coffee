# Public Panels (Navigation) — HLD

## Description

The Public Panels module allows administrators to control which public pages are visible in the site navigation and how they are grouped. This acts as a feature-flag system for the entire public-facing site — disabling a panel hides the page link from the navbar and may hide related content from widgets.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Panels**.
2. A list of all public panels is displayed (menu, events, live music, gallery, etc.).
3. For each panel, admin can:
   - **Toggle enabled/disabled** (show/hide from public site)
   - **Toggle show in navbar** (visible in navigation header)
   - **Set navigation group** (group label for nav organisation)
   - **Set navigation group order** (order within group)
   - **Set display order** (overall ordering)
4. Admin clicks **Save** to apply changes.
5. The public navbar and widget visibility update immediately.

### What It Can Do

- Show/hide entire pages from the public navbar
- Group nav items into logical sections
- Control ordering of nav items
- Affect widget visibility (widgets check panel state before rendering)

### What It Cannot Do

- Restrict access to pages (URL still accessible, just hidden from nav)
- Create new pages/panels dynamically
- Set per-panel SEO/meta overrides
- Schedule panel visibility changes

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Panels page] --> LIST[View all panels with toggles]
    LIST --> MODIFY[Adjust enabled/navbar/group/order]
    MODIFY --> SAVE[Click Save]
    SAVE --> API[Server action: updatePanels bulk]
    API --> REVALIDATE[Revalidate all public paths]
    REVALIDATE --> LIST
```

---

## Architecture Design

### Data Model

```mermaid
classDiagram
    class PublicPanel {
        +String id
        +String key
        +String label
        +String href
        +String navGroup
        +Int navGroupOrder
        +Int displayOrder
        +Boolean isEnabled
        +Boolean showInNavbar
        +DateTime createdAt
        +DateTime updatedAt
    }
```

> **key** values: menu, events, liveMusic, gallery, reservation, contact, faq, etc.

### How Panels Affect the System

```mermaid
graph LR
    subgraph ADMIN["Admin: Panel Config"]
        P1["menu: enabled ✓"]
        P2["events: enabled ✓"]
        P3["gallery: disabled ✗"]
    end

    subgraph PUBLIC["Public Site"]
        NAV[Navbar]
        WIDGET[Landing Widgets]
        PAGES[Page Rendering]
    end

    P1 -->|Shows in nav| NAV
    P2 -->|Shows in nav| NAV
    P3 -->|Hidden from nav| NAV

    P1 -->|CategoryBar shows "menu" items| WIDGET
    P3 -->|GalleryWidget returns null| WIDGET
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **All public pages** | Navbar rendering depends on panel state |
| **Landing widgets** | Widgets call `isPanelEnabled()` before rendering |
| **Header component** | Reads active panels to build navigation |
| **Category Bar widget** | Shows items based on which panels are enabled |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | PublicPanel model |
| `src/lib/public-panels.ts` | Panel query/utility functions |
| `src/components/landing/widgets/helpers.ts` | `isPanelEnabled()` check |
| `src/components/site/Header.tsx` | Reads panels for nav rendering |
| `next/cache` | Path revalidation (all public paths) |
