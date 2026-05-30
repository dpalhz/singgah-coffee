# Landing Page Configuration — HLD

## Description

The Landing Page Configuration module allows administrators to customise the homepage layout without code changes. Admins can enable/disable widget sections, reorder them, and select visual templates for each widget.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Landing**.
2. A sortable list of landing widgets is displayed:
   - Hero, Category Bar, Highlights, Featured Menu, Music & Events, Gallery, Reserve CTA
3. For each widget, admin can:
   - **Toggle enabled/disabled** (show/hide on homepage)
   - **Change display order** (drag or reorder)
   - **Select template variant** (e.g., Hero → "Classic" or "Editorial")
4. Admin clicks **Save** to apply all changes.
5. The public homepage immediately reflects the new configuration.

### What It Can Do

- Enable/disable individual homepage sections
- Reorder sections (display order)
- Choose from 2 template variants per widget:
  - Hero: Classic / Editorial
  - Category Bar: Default / Links
  - Highlights: Default / Numbered
  - Featured Menu: Default / Spotlight
  - Music & Events: Default / Stacked
  - Gallery: Default / Mosaic
  - Reserve CTA: Default / Split

### What It Cannot Do

- Add custom/new widget types
- Edit widget content directly (content comes from other modules)
- Preview changes before publishing
- A/B testing between templates
- Per-page widget configuration (homepage only)

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Landing page] --> VIEW[View widget list with toggles]
    VIEW --> A{Action?}

    A -->|Toggle Widget| TOGGLE[Enable/Disable widget]
    A -->|Change Template| TEMPLATE[Select template variant]
    A -->|Reorder| ORDER[Change display order]

    TOGGLE --> SAVE[Click Save]
    TEMPLATE --> SAVE
    ORDER --> SAVE

    SAVE --> API[Server action: updateLandingWidgets]
    API --> REVALIDATE[Revalidate homepage cache]
    REVALIDATE --> VIEW
```

---

## Architecture Design

### Data Model

```mermaid
classDiagram
    class LandingWidget {
        +String id
        +String key
        +String label
        +String description
        +Int displayOrder
        +String templateKey
        +Boolean isEnabled
        +DateTime createdAt
        +DateTime updatedAt
    }
```

> **key** values: hero, categoryBar, highlights, featuredMenu, musicEvents, gallery, reserveCta  
> **templateKey** values: classic, editorial, default, links, numbered, spotlight, stacked, mosaic, split

### Widget Template Architecture

```mermaid
graph TD
    subgraph ROUTER["Router Layer (widgets/)"]
        HW[HeroWidget.tsx]
        CBW[CategoryBarWidget.tsx]
        HLW[HighlightsWidget.tsx]
        FMW[FeaturedMenuWidget.tsx]
        MEW[MusicEventsWidget.tsx]
        GW[GalleryWidget.tsx]
        RCW[ReserveCtaWidget.tsx]
    end

    subgraph TEMPLATES["Template Layer (folders)"]
        HC[hero/HeroClassic.tsx]
        HE[hero/HeroEditorial.tsx]
        CBD[category-bar/CategoryBarDefault.tsx]
        CBL[category-bar/CategoryBarLinks.tsx]
        HLD2[highlights/HighlightsDefault.tsx]
        HLN[highlights/HighlightsNumbered.tsx]
        FMD[featured-menu/FeaturedMenuDefault.tsx]
        FMS[featured-menu/FeaturedMenuSpotlight.tsx]
        MED[music-events/MusicEventsDefault.tsx]
        MES[music-events/MusicEventsStacked.tsx]
        GD[gallery/GalleryDefault.tsx]
        GM[gallery/GalleryMosaic.tsx]
        RCD[reserve-cta/ReserveCtaDefault.tsx]
        RCS[reserve-cta/ReserveCtaSplit.tsx]
    end

    HW -->|templateKey=classic| HC
    HW -->|templateKey=editorial| HE
    CBW -->|templateKey=default| CBD
    CBW -->|templateKey=links| CBL
    HLW -->|templateKey=default| HLD2
    HLW -->|templateKey=numbered| HLN
    FMW -->|templateKey=default| FMD
    FMW -->|templateKey=spotlight| FMS
    MEW -->|templateKey=default| MED
    MEW -->|templateKey=stacked| MES
    GW -->|templateKey=default| GD
    GW -->|templateKey=mosaic| GM
    RCW -->|templateKey=default| RCD
    RCW -->|templateKey=split| RCS
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **All content modules** | Widgets pull data from Menu, Events, Live Music, Gallery, etc. |
| **Public Homepage** | Directly controlled by this configuration |
| **Public Panels** | Widgets conditionally render based on panel enabled state |
| **Template system** | Each widget reads `templateKey` to select visual variant |

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant DB as PostgreSQL
    participant RC as Revalidation
    participant HP as Homepage

    A->>SA: updateLandingWidgets(widgetConfigs)
    SA->>DB: UPDATE landing_widgets SET isEnabled, displayOrder, templateKey (bulk)
    DB-->>SA: Updated records
    SA->>RC: revalidatePath("/")
    SA->>RC: revalidatePath("/admin/landing")
    SA-->>A: Success

    Note over HP: Next homepage request rebuilds with new config

    HP->>DB: Fetch landing_widgets (ordered, enabled only)
    HP->>HP: Render widgets in order with selected templates
```

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | LandingWidget model |
| `src/lib/landing-widgets.ts` | Widget definitions, template registry |
| `src/lib/landing-page-data.ts` | Homepage data orchestration |
| `src/components/landing/widgets/` | Widget router + template components |
| `next/cache` | Path revalidation |
