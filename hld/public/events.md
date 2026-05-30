# Events Page — HLD

## Description

The public Events page displays all upcoming and past published events hosted at the café. Each event has a detail page with rich text content, images, and event logistics.

---

## PRD — How the User Uses It

### Steps

1. Customer navigates to `/events`.
2. A list of published events is displayed with:
   - Event poster/thumbnail
   - Title
   - Date and time
   - Location
   - Short description
3. Customer clicks an event to view its **detail page** (`/events/[slug]`):
   - Full poster image
   - Rich text body content (formatted text, embedded images)
   - Event gallery images
   - Date, time, location details
4. Customer uses this information to decide whether to attend.

### What It Can Do

- List all published events (chronologically)
- Show event detail with rich text body
- Display event image gallery
- Show event date, time, and location

### What It Cannot Do

- RSVP or ticket purchases
- Add to personal calendar (no iCal/Google Calendar export)
- Filter by date range or category
- Show attendee count or capacity
- Comment or discuss events

---

## User Behaviour Flow

```mermaid
graph TD
    VISIT[Customer visits /events] --> LIST[View published events list]
    LIST --> SELECT[Click on an event]
    SELECT --> DETAIL[View event detail page /events/slug]
    DETAIL --> READ[Read description + view images]
    READ --> ACTION{What next?}
    ACTION -->|Back| LIST
    ACTION -->|Navigate away| OTHER[Other page]
```

---

## Architecture Design

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    B->>N: GET /events
    N->>DB: SELECT events WHERE publicationStatus = 'PUBLISHED' ORDER BY eventDate DESC
    DB-->>N: Event list
    N-->>B: Rendered event list page

    B->>N: GET /events/[slug]
    N->>DB: SELECT event WHERE slug = :slug AND publicationStatus = 'PUBLISHED'
    N->>DB: SELECT event_images WHERE eventId = :id ORDER BY displayOrder
    DB-->>N: Event + images
    N-->>B: Rendered event detail page
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Admin Events** | Source of event data (only PUBLISHED shown) |
| **Landing MusicEventsWidget** | Shows next upcoming event on homepage |
| **Dashboard Calendar** | Admin sees events on calendar view |
| **Public Panels** | `events` panel controls `/events` in navbar |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | Event, EventImage models |
| `src/lib/format.ts` | Date formatting |
| `next/image` | Poster and gallery images |
| Tiptap HTML rendering | Rich text body display |
