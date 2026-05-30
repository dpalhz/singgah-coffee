# Live Music Management — HLD

## Description

The Live Music Management module allows administrators to manage the café's music performance schedule. It supports two schedule types: **Routine** (recurring weekly on a specific weekday) and **Special** (one-off date-based performances). Admins can manage performer details, time slots, and control schedule visibility.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Live Music**.
2. A list of schedules is displayed, grouped or filtered by type (Routine / Special).
3. Admin clicks **Add Schedule** to create a new entry:
   - Performer name, genre
   - Poster image (optional)
   - Schedule type: **ROUTINE** or **SPECIAL**
   - If ROUTINE: select weekday (Monday–Sunday)
   - If SPECIAL: select specific date
   - Start time, end time
   - Featured flag
4. Admin can **edit** an existing schedule.
5. Admin can **change status** of a schedule:
   - SCHEDULED → CANCELLED (cancel a performance)
   - SCHEDULED → FINISHED (mark as done)
   - CANCELLED → SCHEDULED (restore)
6. Admin can **delete** a schedule.
7. Active/scheduled entries appear on the public `/live-music` page and the landing widget.

### What It Can Do

- Create routine (weekly) and special (one-off) schedules
- Status transitions: Schedule, Cancel, Finish, Restore
- Upload performer poster images
- Mark schedules as featured
- Display weekday-based recurring shows

### What It Cannot Do

- Multi-performer lineups for a single slot
- Ticket/cover charge management
- Automatic status change when performance time passes
- Notifications to followers about new performances
- Integration with music streaming platforms

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Live Music page] --> LIST[View schedule list]
    LIST --> A{Action?}

    A -->|Add| FORM[Fill schedule form]
    FORM --> TYPE{Schedule Type?}
    TYPE -->|Routine| WEEKDAY[Select weekday]
    TYPE -->|Special| DATE[Select date]
    WEEKDAY --> TIME[Set start/end time]
    DATE --> TIME
    TIME --> SAVE[Save schedule]
    SAVE --> LIST

    A -->|Edit| EDIT[Open form with existing data]
    EDIT --> MODIFY[Modify fields]
    MODIFY --> SAVE_EDIT[Save changes]
    SAVE_EDIT --> LIST

    A -->|Cancel| CANCEL[Set status = CANCELLED]
    CANCEL --> LIST

    A -->|Finish| FINISH[Set status = FINISHED]
    FINISH --> LIST

    A -->|Restore| RESTORE[Set status = SCHEDULED]
    RESTORE --> LIST

    A -->|Delete| DEL[Confirm deletion]
    DEL --> LIST
```

---

## Architecture Design

### Data Model

```mermaid
classDiagram
    class LiveMusicSchedule {
        +String id
        +String performerName
        +String genre
        +String posterUrl
        +String scheduleType
        +Date scheduleDate
        +Int weekday
        +String startTime
        +String endTime
        +String status
        +Boolean isFeatured
        +DateTime createdAt
        +DateTime updatedAt
    }
```

> **scheduleType**: ROUTINE | SPECIAL  
> **status**: SCHEDULED | CANCELLED | FINISHED

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Landing Page** | `MusicEventsWidget` displays the next scheduled performance |
| **Public Live Music Page** | Shows all SCHEDULED routines + upcoming specials |
| **CategoryBar Widget** | Shows "Live Music" category if `liveMusic` panel is enabled |
| **Public Panels** | `liveMusic` panel controls `/live-music` navbar visibility |

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant DB as PostgreSQL
    participant RC as Revalidation

    A->>SA: createSchedule(formData)
    SA->>SA: Validate (Zod)
    
    alt Schedule Type = ROUTINE
        SA->>DB: INSERT with weekday field
    else Schedule Type = SPECIAL
        SA->>DB: INSERT with scheduleDate field
    end
    
    DB-->>SA: Created record
    SA->>RC: revalidatePath("/admin/live-music")
    SA->>RC: revalidatePath("/live-music")
    SA->>RC: revalidatePath("/")
    SA-->>A: Success

    Note over SA,DB: Status transitions use<br/>separate server actions
```

### Status State Machine

```mermaid
stateDiagram
    [*] --> SCHEDULED : Create
    SCHEDULED --> CANCELLED : Cancel
    SCHEDULED --> FINISHED : Finish
    CANCELLED --> SCHEDULED : Restore
    FINISHED --> [*] : Terminal
```

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | LiveMusicSchedule model |
| Zod | Form validation |
| `src/lib/upload.ts` | Poster image upload |
| `src/lib/format.ts` | Date/time formatting |
| `next/cache` | Path revalidation |
| `src/components/landing/widgets/helpers.ts` | `weekdayLabel()` utility |
