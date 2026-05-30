# Menu Page — HLD

## Description

The public Menu page displays all available food and beverage items organised by category. Customers can browse items, see pricing (with discount calculations), and view item images.

---

## PRD — How the User Uses It

### Steps

1. Customer navigates to `/menu` (from navbar or landing page CTA).
2. Menu categories are displayed as section headers or tabs.
3. Within each category, menu items are shown with:
   - Item name
   - Description
   - Price (with strikethrough + discounted price if applicable)
   - Image
   - "Best Seller" or "Promo" badges (if applicable)
4. Customer browses the menu visually.
5. No cart/ordering functionality — informational only.

### What It Can Do

- Display all available menu items grouped by category
- Show original and discounted prices
- Display item images
- Show "Best Seller" and "Promo" badges
- Filter by category visually
- Hide unavailable items automatically

### What It Cannot Do

- Online ordering or cart functionality
- Search/filter items by name or dietary preference
- Show nutritional information
- Display stock/availability quantities
- Allow customer reviews or ratings

---

## User Behaviour Flow

```mermaid
graph TD
    VISIT[Customer visits /menu] --> LOAD[Server fetches categories + items]
    LOAD --> RENDER[Render categories with items]
    RENDER --> BROWSE[Customer scrolls through categories]
    BROWSE --> VIEW[View item details - image, price, description]
    
    VIEW --> A{Has discount?}
    A -->|Yes| DISCOUNT[Show original price strikethrough + discounted price]
    A -->|No| NORMAL[Show regular price]
```

---

## Architecture Design

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    B->>N: GET /menu
    N->>DB: SELECT categories WHERE isActive = true ORDER BY displayOrder
    N->>DB: SELECT menu_items WHERE isAvailable = true ORDER BY category, name
    DB-->>N: Categories + Items
    N->>N: Group items by category
    N->>N: Calculate discounted prices
    N-->>B: Rendered menu page
```

### Data Display Logic

```mermaid
graph TD
    ITEMS[All Menu Items] --> FILTER{isAvailable?}
    FILTER -->|Yes| GROUP[Group by Category]
    FILTER -->|No| HIDE[Hidden from display]
    
    GROUP --> RENDER[Render each item]
    RENDER --> PRICE{discountPercent > 0?}
    PRICE -->|Yes| CALC["finalPrice = price × (1 - discount/100)"]
    PRICE -->|No| SHOW[Show regular price]
    
    CALC --> DISPLAY["Show: ~~original~~ **discounted**"]
    SHOW --> DISPLAY2["Show: **price**"]
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Admin Menu** | Source of all category and item data |
| **Landing FeaturedMenu** | Shows subset (best sellers) on homepage |
| **Category Bar** | "Hot Coffee" / "Cold Brew" links to menu |
| **Public Panels** | `menu` panel controls `/menu` in navbar |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | MenuCategory, MenuItem queries |
| `src/lib/menu.ts` | `getMenuPricing()` price calculation |
| `src/lib/format.ts` | `formatPrice()` currency formatting |
| `next/image` | Optimised menu item images |
