# Promos Page — HLD

## Description

The public Promos page displays active promotional offers at the café, including discounts, special deals, and limited-time offers.

---

## PRD — How the User Uses It

### Steps

1. Customer navigates to `/promos`.
2. A list of active promotions is displayed, each showing:
   - Promo title
   - Description
   - Promotional image
   - Valid period (start date – end date)
   - Terms and conditions
3. Customer reviews available promos.

### What It Can Do

- Display currently active promotions
- Show validity dates and terms
- Display promotional images

### What It Cannot Do

- Promo codes or digital coupons
- Claim/redeem promos online
- Notify when new promos are added
- Personalised promo recommendations
- Expired promo archive

---

## Architecture Design

### Data Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    B->>N: GET /promos
    N->>DB: SELECT promos WHERE isActive = true AND endDate >= NOW()
    DB-->>N: Active promos
    N-->>B: Rendered promos page
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Menu (discounts)** | Menu items have `discountPercent` — separate from promos |
| **Public Panels** | Panel controls page visibility |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | Promo model |
| `src/lib/format.ts` | Date formatting |
| `next/image` | Promo images |
