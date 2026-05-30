# Live Music Page — HLD

## Description

The public Live Music page displays the café's music performance schedule, including recurring weekly shows and upcoming special performances.

---

## PRD — How the User Uses It

### Steps

1. Customer navigates to `/live-music`.
2. The page displays:
   - **Routine schedules**: Weekly recurring performances (e.g., "Jazz Night every Friday")
   - **Special performances**: One-off upcoming shows with specific dates
3. Each entry shows:
   - Performer name
   - Genre
   - Poster image (if available)
   - Schedule: weekday (routine) or date (special)
   - Start and end time
4. Customer uses this to plan their visit around music events.

### What It Can Do

- Display recurring weekly music schedules
- Show upcoming special one-off performances
- Display performer details and poster images
- Show performance times

### What It Cannot Do

- Audio/video previews of performers
- Reserve a table for a specific performance
- Subscribe to notifications for new schedules
- View past performance history
- Rate or review performers

---

## User Behaviour Flow

```mermaid
graph TD
    VISIT[Customer visits /live-music] --> LOAD[Fetch active schedules]
    LOAD --> DISPLAY[Display schedules]
    DISPLAY --> ROUTINE[View routine weekly shows]
    DISPLAY --> SPECIAL[View upcoming special shows]
    ROUTINE --> PLAN[Customer plans visit]
    SPECIAL --> PLAN
```

---

## Architecture Design

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    B->>N: GET /live-music
    N->>DB: SELECT live_music_schedules WHERE status = 'SCHEDULED'
    DB-->>N: Schedule list
    N->>N: Separate into ROUTINE vs SPECIAL
    N->>N: Filter SPECIAL to future dates only
    N-->>B: Rendered schedule page
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Admin Live Music** | Source of schedule data |
| **Landing MusicEventsWidget** | Shows next performance on homepage |
| **Category Bar** | "Live Music" icon links here |
| **Public Panels** | `liveMusic` panel controls visibility |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | LiveMusicSchedule model |
| `src/lib/format.ts` | Date formatting |
| `src/components/landing/widgets/helpers.ts` | `weekdayLabel()` for routine display |
| `next/image` | Performer poster images |
