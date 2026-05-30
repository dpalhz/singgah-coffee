# Contact Page — HLD

## Description

The public Contact page displays the café's contact information, physical address, WhatsApp number, email, and admin contact persons.

---

## PRD — How the User Uses It

### Steps

1. Customer navigates to `/contact`.
2. Page displays:
   - Café address
   - Google Maps embed or link
   - WhatsApp number (clickable)
   - Email address
   - Opening hours
   - Admin contact persons (name, role, WhatsApp)

### What It Can Do

- Display contact information
- Provide clickable WhatsApp links
- Show admin contact persons with roles
- Display opening hours

### What It Cannot Do

- Contact form (messaging done via WhatsApp)
- Live chat
- Directions/routing
- Store locator (single location only)

---

## Architecture Design

### Data Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    B->>N: GET /contact
    N->>DB: SELECT contact_info
    N->>DB: SELECT admin_contacts WHERE isActive = true ORDER BY displayOrder
    DB-->>N: Contact data
    N-->>B: Rendered contact page
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Admin Settings** | Contact info configured here |
| **Landing ReserveCTA** | "Location & Contact" button links here |
| **Public Panels** | `contact` panel controls visibility |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | ContactInfo, AdminContact models |
| WhatsApp deep links | Clickable contact links |
