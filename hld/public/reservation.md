# Reservation Page — HLD

## Description

The public Reservation page allows customers to submit a reservation request for a table or room at the café. After submission, the customer is redirected to WhatsApp with a pre-filled message to continue the booking conversation with staff.

---

## PRD — How the User Uses It

### Steps

1. Customer navigates to `/reservation`.
2. A reservation form is displayed with fields:
   - Customer name
   - Phone number (WhatsApp)
   - Reservation date (date picker)
   - Reservation time
   - Number of people
   - Room selection (optional — from available rooms)
   - Booking mode: Shared / Private / Custom
   - Notes (optional)
3. Customer fills in the form and clicks **Submit**.
4. Form is validated (client + server side).
5. Reservation is saved to the database with status `NEW`.
6. Customer is **redirected to WhatsApp** with a pre-filled message containing reservation details.
7. The conversation continues on WhatsApp with café staff.

### What It Can Do

- Submit reservation requests with date, time, and party size
- Select from available rooms
- Choose booking mode (shared/private/custom)
- Redirect to WhatsApp after submission for direct communication
- Validate form inputs (required fields, phone format, future dates)

### What It Cannot Do

- Real-time availability checking (no conflict detection)
- Instant confirmation (all reservations require manual admin processing)
- Online payment or deposit
- Modify or cancel existing reservations online
- View reservation status after submission
- Time-slot-based booking (free-form time input)

---

## User Behaviour Flow

```mermaid
graph TD
    VISIT[Customer visits /reservation] --> FORM[View reservation form]
    FORM --> FILL[Fill in details]
    FILL --> ROOM{Select room?}
    ROOM -->|Yes| SELECT_ROOM[Choose available room]
    ROOM -->|No| SKIP[Skip room selection]
    SELECT_ROOM --> MODE[Select booking mode]
    SKIP --> MODE
    MODE --> SUBMIT[Click Submit]
    SUBMIT --> VALIDATE{Valid?}
    VALIDATE -->|No| ERROR[Show validation errors]
    ERROR --> FILL
    VALIDATE -->|Yes| SAVE[Save to database - status: NEW]
    SAVE --> WHATSAPP[Redirect to WhatsApp]
    WHATSAPP --> CHAT[Customer chats with staff]

    Note1[Admin processes reservation<br/>through status pipeline]
    SAVE -.-> Note1
```

---

## Architecture Design

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant C as Customer Browser
    participant N as Next.js Server
    participant V as Zod Validator
    participant DB as PostgreSQL
    participant WA as WhatsApp

    C->>N: Load /reservation page
    N->>DB: SELECT rooms WHERE isAvailable = true
    DB-->>N: Available rooms
    N-->>C: Rendered form with room options

    C->>N: POST submitReservation(formData)
    N->>V: Validate schema
    
    alt Validation fails
        V-->>N: Errors
        N-->>C: Return validation errors
    end

    V-->>N: Valid ✓
    N->>DB: INSERT INTO reservation_requests (status: NEW)
    DB-->>N: Created record

    N-->>C: Success + WhatsApp deep link URL
    C->>WA: Open WhatsApp with pre-filled message
    
    Note over WA: Message includes:<br/>Name, Date, Time,<br/>People, Room, Notes
```

### WhatsApp Integration Flow

```mermaid
graph LR
    FORM_DATA[Form Data] --> BUILD[Build WhatsApp message]
    BUILD --> ENCODE[URL-encode message]
    ENCODE --> LINK["wa.me/{phone}?text={message}"]
    LINK --> REDIRECT[Redirect customer]
    REDIRECT --> WHATSAPP[WhatsApp opens with pre-filled text]
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Admin Reservations** | Admin processes submitted requests through status pipeline |
| **Room Management** | Available rooms populate the room selector |
| **Site Settings** | Default WhatsApp number for redirect |
| **Landing ReserveCTA** | CTA widget links to this page |
| **Public Panels** | `reservation` panel controls visibility |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | ReservationRequest, Room models |
| Zod | Form validation schema |
| `src/lib/reservations.ts` | Reservation utilities |
| Site Settings | WhatsApp phone number |
| WhatsApp deep link API | `https://wa.me/{phone}?text={message}` |
