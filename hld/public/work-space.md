# Work Space Page — HLD

## Description

The public Work Space page displays available co-working rooms and private spaces at the café. Customers can view room details including capacity, facilities, pricing, and operating hours to decide where to work or book.

---

## PRD — How the User Uses It

### Steps

1. Customer navigates to `/work-space`.
2. A list of available rooms/spaces is displayed, each showing:
   - Room name and description
   - Images
   - Capacity (number of people)
   - Facilities available
   - Price per hour
   - Minimum order requirement
   - Booking modes available (shared/private)
   - Operating hours
3. Customer reviews options and navigates to `/reservation` to book.

### What It Can Do

- Display all available work spaces with full details
- Show room images
- Display operating hours per weekday
- Show pricing and minimum order requirements
- Indicate booking modes (shared/private)

### What It Cannot Do

- Real-time availability (occupied/free status)
- Direct booking from this page
- Compare rooms side-by-side
- Virtual tours or 360° views
- Reviews or ratings from previous users

---

## User Behaviour Flow

```mermaid
graph TD
    VISIT[Customer visits /work-space] --> LIST[View available rooms]
    LIST --> BROWSE[Browse room details]
    BROWSE --> DECIDE{Want to book?}
    DECIDE -->|Yes| RESERVE[Navigate to /reservation]
    DECIDE -->|No| LEAVE[Leave page]
```

---

## Architecture Design

### Data Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    B->>N: GET /work-space
    N->>DB: SELECT rooms WHERE isAvailable = true
    N->>DB: SELECT room_images for each room
    N->>DB: SELECT room_operating_hours for each room
    DB-->>N: Rooms + images + hours
    N-->>B: Rendered workspace page
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Admin Rooms** | Source of room data |
| **Reservation Page** | Room selector uses same room data |
| **Public Panels** | Panel controls page visibility |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | Room, RoomImage, RoomOperatingHour models |
| `next/image` | Room images |
