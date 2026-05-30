# Menu Management — HLD

## Description

The Menu Management module allows administrators to organise and maintain the café's food and beverage offerings. Admins can create categories, manage menu items with pricing, images, discounts, and control item visibility across the public menu page and landing page.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Menu**.
2. **Categories** are displayed as tabs/sections.
3. Admin can **create a new category** (name, slug, display order).
4. Within a category, admin can **add a menu item** with:
   - Name, description
   - Price
   - Discount percentage (optional)
   - Image upload
   - Flags: `isBestSeller`, `isPromo`, `isAvailable`
5. Admin can **edit** any existing item (update details, change image, adjust price/discount).
6. Admin can **toggle availability** of an item (quick on/off without editing the full form).
7. Admin can **delete a category** (cascades to its items) or **delete individual items**.
8. Changes are reflected on the public `/menu` page and the landing page featured menu widget.

### What It Can Do

- Create, update, and delete menu categories
- Create, update, and delete menu items
- Set discount percentages (calculated pricing shown publicly)
- Toggle item availability without full edit
- Mark items as "Best Seller" or "Promo"
- Upload item images
- Control display ordering of categories

### What It Cannot Do

- Bulk import/export menu items (CSV, etc.)
- Version history or undo changes
- Scheduled price changes (future pricing)
- Inventory/stock management
- Multi-language menu content

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Menu page] --> VIEW[View categories & items]
    VIEW --> A{Action?}
    
    A -->|Add Category| AC[Fill category form]
    AC --> SAVE_CAT[Save category]
    SAVE_CAT --> VIEW

    A -->|Add Item| AI[Select category → Fill item form]
    AI --> UPLOAD[Upload image optional]
    UPLOAD --> SAVE_ITEM[Save item]
    SAVE_ITEM --> VIEW

    A -->|Edit Item| EI[Open item form with existing data]
    EI --> UPDATE[Update fields]
    UPDATE --> SAVE_EDIT[Save changes]
    SAVE_EDIT --> VIEW

    A -->|Toggle Availability| TA[Click toggle switch]
    TA --> TOGGLE_API[Server action: toggleAvailability]
    TOGGLE_API --> VIEW

    A -->|Delete| DEL[Confirm deletion]
    DEL --> DELETE_API[Server action: delete]
    DELETE_API --> VIEW
```

---

## Architecture Design

### Data Models

```mermaid
classDiagram
    class MenuCategory {
        +String id
        +String name
        +String slug
        +Int displayOrder
        +Boolean isActive
        +DateTime createdAt
        +DateTime updatedAt
    }

    class MenuItem {
        +String id
        +String categoryId
        +String name
        +String description
        +Decimal price
        +Int discountPercent
        +String imageUrl
        +Boolean isAvailable
        +Boolean isBestSeller
        +Boolean isPromo
        +DateTime createdAt
        +DateTime updatedAt
    }

    MenuCategory "1" --> "*" MenuItem : has many
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Landing Page** | `FeaturedMenuWidget` displays best sellers (max 5) from MenuItem |
| **Public Menu Page** | Reads all active categories + available items |
| **Public Panels** | `menu` panel controls visibility of `/menu` in navbar |

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant DB as PostgreSQL
    participant RC as Revalidation Cache

    A->>SA: createMenuItem(formData)
    SA->>SA: Validate with Zod schema
    SA->>DB: INSERT INTO menu_items
    DB-->>SA: Created record
    SA->>RC: revalidatePath("/admin/menu")
    SA->>RC: revalidatePath("/menu")
    SA->>RC: revalidatePath("/")
    SA-->>A: Success response → redirect

    Note over A,RC: Public pages /menu and / are<br/>invalidated to show new item
```

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | Database queries (MenuItem, MenuCategory models) |
| Zod | Form validation schemas |
| `next/cache` → `revalidatePath` | Cache invalidation on mutation |
| File upload utility (`src/lib/upload.ts`) | Image upload for menu items |
| `src/lib/menu.ts` | Price calculation utilities (`getMenuPricing`) |
| `src/components/landing/widgets/HomeMenuPrice.tsx` | Shared price display component |
