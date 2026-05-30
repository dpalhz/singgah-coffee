# Gallery Management — HLD

## Description

The Gallery Management module allows administrators to manage the café's photo gallery. Admins can upload images, assign categories, control display ordering, and toggle item visibility.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Gallery**.
2. A grid of gallery items is displayed with thumbnails.
3. Admin clicks **Add Item** to upload a new gallery image:
   - Title
   - Category (e.g., "Interior", "Food", "Events")
   - Image upload
   - Display order
4. Admin can **edit** an existing item (change title, category, image, order).
5. Admin can **toggle active** status (show/hide from public gallery).
6. Admin can **delete** a gallery item.
7. Active items appear on the public `/gallery` page and the landing page gallery widget.

### What It Can Do

- Upload and manage gallery images
- Categorise images
- Control display ordering
- Toggle visibility (active/inactive)
- Delete items

### What It Cannot Do

- Drag-and-drop reordering
- Bulk upload multiple images at once
- Automatic image compression/optimisation
- Album/collection grouping beyond simple categories
- Image tagging or search

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Gallery page] --> GRID[View gallery grid]
    GRID --> A{Action?}

    A -->|Add| FORM[Fill gallery form]
    FORM --> UPLOAD[Upload image]
    UPLOAD --> SAVE[Save item]
    SAVE --> GRID

    A -->|Edit| EDIT[Open item form]
    EDIT --> MODIFY[Change title/category/image]
    MODIFY --> SAVE_EDIT[Save]
    SAVE_EDIT --> GRID

    A -->|Toggle Active| TOGGLE[Switch visibility]
    TOGGLE --> GRID

    A -->|Delete| DEL[Confirm deletion]
    DEL --> GRID
```

---

## Architecture Design

### Data Model

```mermaid
classDiagram
    class GalleryItem {
        +String id
        +String title
        +String imageUrl
        +String category
        +Int displayOrder
        +Boolean isActive
        +DateTime createdAt
        +DateTime updatedAt
    }
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Landing Page** | `GalleryWidget` displays top 3 active gallery items |
| **Public Gallery Page** | Displays all active items with category filtering |
| **Public Panels** | `gallery` panel controls `/gallery` navbar visibility |

### Data Flow — Sequence Diagram

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant FS as File System
    participant DB as PostgreSQL
    participant RC as Revalidation

    A->>SA: createGalleryItem(formData)
    SA->>SA: Validate (Zod)
    SA->>FS: Upload image file
    FS-->>SA: /uploads/gallery/image.jpg
    SA->>DB: INSERT INTO gallery_items
    DB-->>SA: Created record
    SA->>RC: revalidatePath("/admin/gallery")
    SA->>RC: revalidatePath("/gallery")
    SA->>RC: revalidatePath("/")
    SA-->>A: Success
```

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | GalleryItem model |
| Zod | Form validation |
| `src/lib/upload.ts` | Image file upload |
| `next/cache` | Path revalidation |
