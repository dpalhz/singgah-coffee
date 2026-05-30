# Gallery Page — HLD

## Description

The public Gallery page displays a curated collection of photos showcasing the café's ambience, food, events, and interior.

---

## PRD — How the User Uses It

### Steps

1. Customer navigates to `/gallery`.
2. A photo grid is displayed with all active gallery items.
3. Items may be grouped or filterable by category (Interior, Food, Events, etc.).
4. Customer can view images in a grid layout.

### What It Can Do

- Display all active gallery images in a grid
- Show image titles
- Group/filter by category

### What It Cannot Do

- Lightbox/full-screen image viewing
- Image download
- User-submitted photos
- Like/favourite images
- Infinite scroll / pagination (loads all at once)

---

## User Behaviour Flow

```mermaid
graph TD
    VISIT[Customer visits /gallery] --> LOAD[Fetch active gallery items]
    LOAD --> GRID[Display photo grid]
    GRID --> BROWSE[Customer browses photos]
```

---

## Architecture Design

### Data Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    B->>N: GET /gallery
    N->>DB: SELECT gallery_items WHERE isActive = true ORDER BY displayOrder
    DB-->>N: Gallery items
    N-->>B: Rendered gallery grid
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Admin Gallery** | Source of gallery item data |
| **Landing GalleryWidget** | Shows top 3 items on homepage |
| **Public Panels** | `gallery` panel controls visibility |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | GalleryItem model |
| `next/image` | Optimised image rendering |
