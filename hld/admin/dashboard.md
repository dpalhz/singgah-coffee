# Dashboard — HLD

## Description

The Admin Dashboard provides an overview of the café's operational state. It displays a calendar view of upcoming events and reservations, giving admins a quick snapshot of what's happening.

---

## PRD — How the User Uses It

### Steps

1. Admin logs in and is redirected to **Admin → Dashboard**.
2. The dashboard displays:
   - A calendar view showing upcoming events
   - Quick stats or overview of recent activity
3. Admin can click on calendar entries to navigate to the relevant module.

### What It Can Do

- Display calendar view with events
- Provide quick navigation to modules
- Show at-a-glance operational overview

### What It Cannot Do

- Real-time analytics or visitor counts
- Revenue/sales tracking
- Staff management
- Notification centre
- Custom dashboard widgets

---

## Architecture Design

### Data Flow

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    A->>N: GET /admin/dashboard
    N->>DB: SELECT events (for calendar)
    N->>DB: SELECT recent reservations (overview)
    DB-->>N: Data
    N-->>A: Rendered dashboard

    Note over A,N: Calendar also has API endpoint<br/>GET /admin/dashboard/events<br/>for client-side calendar component
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Events** | Calendar displays events by date |
| **Reservations** | Overview of recent/pending reservations |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| `src/lib/dashboard-calendar.ts` | Calendar data utilities |
| Prisma ORM | Event, ReservationRequest queries |
| Calendar UI component | Client-side calendar rendering |
