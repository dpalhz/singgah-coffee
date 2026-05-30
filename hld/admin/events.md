# Event Management — HLD

## Description

The Event Management module allows administrators to create, edit, publish, and manage events hosted at the café. Events support a full publication workflow (Draft → Published), rich text descriptions, multiple images, and featured flags.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Events**.
2. A list of all events is displayed with their status (Draft/Published), date, and title.
3. Admin clicks **Create Event** to start a new event:
   - Title, slug (auto-generated or custom)
   - Description (short text)
   - Body (Tiptap rich text editor)
   - Poster image upload
   - Event date, start time, end time
   - Location
   - Featured flag
   - Publication status: DRAFT or PUBLISHED
4. Admin can **upload additional images** to the event gallery.
5. Admin can **edit** an existing event (update any field).
6. Admin can **publish/unpublish** an event (toggle publication status).
7. Admin can **delete** events (single or bulk selection).
8. Only **PUBLISHED** events appear on the public `/events` page.

### What It Can Do

- Full CRUD for events
- Rich text body editing (Tiptap editor with formatting, images, embeds)
- Multiple image gallery per event
- Publication workflow (Draft → Published)
- Bulk delete events
- Set event as "featured" for priority display
- Auto-generate slugs from title

### What It Cannot Do

- Recurring/repeating events
- Ticket sales or RSVP management
- Event capacity limits or attendee tracking
- Email notifications to subscribers
- Calendar integration (Google Calendar, iCal export)

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Events page] --> LIST[View event list with status badges]
    LIST --> A{Action?}

    A -->|Create| CREATE[Fill event form]
    CREATE --> EDITOR[Write rich text body in Tiptap]
    EDITOR --> IMAGES[Upload poster + gallery images]
    IMAGES --> STATUS{Set status}
    STATUS -->|Draft| SAVE_DRAFT[Save as Draft]
    STATUS -->|Published| SAVE_PUB[Save as Published]
    SAVE_DRAFT --> LIST
    SAVE_PUB --> LIST

    A -->|Edit| EDIT[Open event form with existing data]
    EDIT --> MODIFY[Modify fields]
    MODIFY --> SAVE_EDIT[Save changes]
    SAVE_EDIT --> LIST

    A -->|Publish or Unpublish| TOGGLE[Toggle publication status]
    TOGGLE --> LIST

    A -->|Delete| SELECT[Select events]
    SELECT --> CONFIRM[Confirm deletion]
    CONFIRM --> DELETE_API[Server action: delete]
    DELETE_API --> LIST
```

---

## Architecture Design

### Data Models

```mermaid
classDiagram
    class Event {
        +String id
        +String title
        +String slug
        +String description
        +String body
        +String posterUrl
        +Date eventDate
        +String startTime
        +String endTime
        +String location
        +String status
        +String publicationStatus
        +Boolean isFeatured
        +DateTime createdAt
        +DateTime updatedAt
    }

    class EventImage {
        +String id
        +String eventId
        +String imageUrl
        +String altText
        +Int displayOrder
        +DateTime createdAt
    }

    Event "1" --> "*" EventImage : has many
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Landing Page** | `MusicEventsWidget` displays the next upcoming published event |
| **Public Events Page** | Lists all PUBLISHED events ordered by date |
| **Public Event Detail** | Single event page at `/events/[slug]` |
| **Dashboard** | Calendar API shows events on the admin dashboard calendar |
| **Public Panels** | `events` panel controls `/events` navbar visibility |

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant V as Zod Validator
    participant DB as PostgreSQL
    participant FS as File System
    participant RC as Revalidation

    A->>SA: createEvent(formData)
    SA->>V: Validate event schema
    V-->>SA: Valid ✓

    alt Has poster image
        SA->>FS: Upload poster file
        FS-->>SA: /uploads/events/poster.jpg
    end

    SA->>DB: INSERT INTO events (title, slug, body, ...)
    DB-->>SA: Created event record

    alt Has gallery images
        SA->>FS: Upload gallery images
        FS-->>SA: Image URLs
        SA->>DB: INSERT INTO event_images (multiple)
    end

    SA->>RC: revalidatePath("/admin/events")
    SA->>RC: revalidatePath("/events")
    SA->>RC: revalidatePath("/")
    SA-->>A: Success → redirect to event list
```

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | Event + EventImage models |
| Zod | Event form validation |
| Tiptap | Rich text editor for event body |
| `src/lib/upload.ts` | Poster and gallery image uploads |
| `src/lib/events.ts` | Event utility functions (slug generation, sanitisation) |
| `next/cache` | Path revalidation on mutations |
| `src/lib/format.ts` | Date formatting for display |
