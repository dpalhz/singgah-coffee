# Room Management — HLD

## Description

The Room Management module allows administrators to manage co-working spaces and private rooms available for booking at the café. Each room has capacity, pricing, operating hours, facilities information, and multiple images.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Rooms**.
2. A list of all rooms is displayed with their status and capacity.
3. Admin clicks **Add Room** to create a new room:
   - Name, slug (URL-friendly identifier)
   - Description
   - Capacity (number of people)
   - Minimum order requirement
   - Price per hour
   - Facilities (text description)
   - Booking modes: allow shared, allow private
   - Room images (multiple)
   - Operating hours (per weekday)
4. Admin can **edit** a room's details.
5. Admin can **toggle availability** (make room bookable or not).
6. Admin can **delete** a room.
7. Available rooms appear on `/work-space` and as options in the `/reservation` form.

### What It Can Do

- Full CRUD for rooms
- Configure operating hours per weekday
- Multiple image gallery per room
- Set booking modes (shared/private)
- Toggle room availability
- Set capacity limits and pricing

### What It Cannot Do

- Real-time availability calendar (no slot-level booking)
- Automatic conflict detection for overlapping reservations
- Dynamic pricing (peak hours, weekends)
- Online payment integration
- Room amenity checklist (only free-text facilities)

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Rooms page] --> LIST[View room list]
    LIST --> A{Action?}

    A -->|Add Room| FORM[Fill room form]
    FORM --> DETAILS[Name, slug, capacity, pricing]
    DETAILS --> HOURS[Set operating hours per weekday]
    HOURS --> IMAGES[Upload room images]
    IMAGES --> MODES[Configure booking modes]
    MODES --> SAVE[Save room]
    SAVE --> LIST

    A -->|Edit| EDIT[Open room form]
    EDIT --> MODIFY[Modify details/hours/images]
    MODIFY --> SAVE_EDIT[Save changes]
    SAVE_EDIT --> LIST

    A -->|Toggle Availability| TOGGLE[Switch available on/off]
    TOGGLE --> LIST

    A -->|Delete| DEL[Confirm deletion]
    DEL --> LIST
```

---

## Architecture Design

### Data Models

```mermaid
classDiagram
    class Room {
        +String id
        +String name
        +String slug
        +String description
        +Int capacity
        +String facilities
        +String imageUrl
        +Decimal minimumOrder
        +Decimal pricePerHour
        +Boolean isAvailable
        +Boolean allowShared
        +Boolean allowPrivate
        +DateTime createdAt
        +DateTime updatedAt
    }

    class RoomImage {
        +String id
        +String roomId
        +String imageUrl
        +String altText
        +Int displayOrder
        +DateTime createdAt
    }

    class RoomOperatingHour {
        +String id
        +String roomId
        +Int weekday
        +String openTime
        +String closeTime
    }

    class ReservationRequest {
        +String id
        +String roomId
    }

    Room "1" --> "*" RoomImage : has many
    Room "1" --> "*" RoomOperatingHour : has many
    Room "1" --> "*" ReservationRequest : has many
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Public Work Space Page** | Displays available rooms with details |
| **Public Reservation Form** | Room selector populated from available rooms |
| **Reservation Management** | Reservations reference a room |
| **Public Panels** | Controls visibility of `/work-space` and `/reservation` |

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant DB as PostgreSQL
    participant RC as Revalidation

    A->>SA: createRoom(formData)
    SA->>SA: Validate (Zod)
    SA->>DB: INSERT INTO rooms
    DB-->>SA: Room record

    SA->>DB: INSERT INTO room_operating_hours (bulk)
    SA->>DB: INSERT INTO room_images (if any)

    SA->>RC: revalidatePath("/admin/rooms")
    SA->>RC: revalidatePath("/reservation")
    SA->>RC: revalidatePath("/work-space")
    SA-->>A: Success → redirect
```

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | Room, RoomImage, RoomOperatingHour models |
| Zod | Room form validation |
| `src/lib/upload.ts` | Room image uploads |
| `next/cache` | Path revalidation |
| Reservation module | Rooms are selectable in reservation form |
