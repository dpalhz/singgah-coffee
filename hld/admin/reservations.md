# Reservation Management — HLD

## Description

The Reservation Management module allows administrators to view, process, and manage incoming reservation requests submitted by customers through the public reservation form. Admins track each reservation through a status pipeline and can add internal notes.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Reservations**.
2. A list of reservation requests is displayed, showing customer name, date, status, and room.
3. Admin can **filter** by status (New, Contacted, Confirmed, Cancelled, Completed).
4. Admin clicks a reservation to **view details**:
   - Customer name, phone number
   - Reservation type, booking mode (Shared/Private/Custom)
   - Requested date, time, number of people
   - Selected room (if any)
   - Customer notes
5. Admin can **update the status** through the pipeline:
   - NEW → CONTACTED (admin has reached out via WhatsApp)
   - CONTACTED → CONFIRMED (reservation confirmed)
   - Any → CANCELLED (reservation cancelled)
   - CONFIRMED → COMPLETED (reservation fulfilled)
6. Admin can add **internal admin notes** for team coordination.
7. Admin can **delete** a reservation record.

### What It Can Do

- View all incoming reservations with filtering
- Update reservation status through pipeline stages
- Add admin-only internal notes
- View customer contact details for WhatsApp follow-up
- Delete reservation records

### What It Cannot Do

- Automatically confirm reservations (all manual via WhatsApp)
- Send notifications to customers (done externally via WhatsApp)
- Block conflicting time slots automatically
- Generate reports/analytics on reservation volume
- Allow customers to cancel/modify their own reservations online

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Reservations page] --> LIST[View reservation list]
    LIST --> FILTER{Filter by status?}
    FILTER -->|Yes| FILTERED[Show filtered results]
    FILTER -->|No| ALL[Show all]
    
    FILTERED --> SELECT[Select a reservation]
    ALL --> SELECT
    
    SELECT --> DETAIL[View reservation details]
    DETAIL --> A{Action?}

    A -->|Update Status| STATUS[Change status in pipeline]
    STATUS --> LIST

    A -->|Add Note| NOTE[Write admin note]
    NOTE --> SAVE_NOTE[Save note]
    SAVE_NOTE --> DETAIL

    A -->|Delete| DEL[Confirm deletion]
    DEL --> LIST
```

### Reservation Status Pipeline

```mermaid
stateDiagram
    [*] --> NEW : Customer submits form
    NEW --> CONTACTED : Admin reaches out
    CONTACTED --> CONFIRMED : Reservation confirmed
    CONFIRMED --> COMPLETED : Visit completed
    NEW --> CANCELLED : Cancelled
    CONTACTED --> CANCELLED : Cancelled
    CONFIRMED --> CANCELLED : Cancelled
```

---

## Architecture Design

### Data Model

```mermaid
classDiagram
    class ReservationRequest {
        +String id
        +String roomId
        +String customerName
        +String customerPhone
        +String reservationType
        +String bookingMode
        +Date reservationDate
        +String reservationTime
        +Int peopleCount
        +String notes
        +String status
        +String adminNotes
        +DateTime createdAt
        +DateTime updatedAt
    }

    class Room {
        +String id
        +String name
        +Boolean isAvailable
    }

    Room "1" --> "*" ReservationRequest : has many
```

> **bookingMode**: SHARED | PRIVATE | CUSTOM  
> **status**: NEW | CONTACTED | CONFIRMED | CANCELLED | COMPLETED

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Public Reservation Page** | Customers submit the form → creates NEW reservation |
| **Room Management** | Reservations can reference a specific room |
| **Landing Page** | `ReserveCtaWidget` links to `/reservation` |
| **WhatsApp** | After form submission, user is redirected to WhatsApp with pre-filled message |
| **Public Panels** | `reservation` panel controls CTA visibility |

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Customer Browser
    participant PF as Public Form
    participant SA as Server Action
    participant DB as PostgreSQL
    participant WA as WhatsApp

    C->>PF: Fill reservation form
    PF->>SA: submitReservation(formData)
    SA->>SA: Validate (Zod)
    SA->>DB: INSERT INTO reservation_requests (status: NEW)
    DB-->>SA: Created record
    SA-->>PF: Success + WhatsApp URL
    PF->>WA: Redirect to WhatsApp with pre-filled message

    Note over C,WA: Customer continues conversation on WhatsApp

    participant A as Admin
    A->>DB: View reservations (status: NEW)
    A->>DB: UPDATE status → CONTACTED
    A->>DB: UPDATE status → CONFIRMED
    A->>DB: UPDATE status → COMPLETED
```

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | ReservationRequest model |
| Zod | Form validation (public + admin) |
| `src/lib/reservations.ts` | Reservation utility functions |
| `next/cache` | Path revalidation |
| WhatsApp deep link | External redirect after submission |
| Room model | Optional room association |
