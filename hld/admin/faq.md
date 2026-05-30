# FAQ Management — HLD

## Description

The FAQ Management module allows administrators to create and manage Frequently Asked Questions displayed on the public FAQ page. Each FAQ entry has a question, answer, display ordering, and visibility toggle.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → FAQ**.
2. A list of FAQ entries is displayed in order.
3. Admin clicks **Add FAQ** to create a new entry:
   - Question text
   - Answer text
   - Display order (numeric)
4. Admin can **edit** an existing FAQ.
5. Admin can **toggle active** status.
6. Admin can **delete** a FAQ entry.
7. Active FAQs appear on the public `/faq` page in an accordion format.

### What It Can Do

- Create, update, and delete FAQ entries
- Control display ordering
- Toggle visibility

### What It Cannot Do

- Rich text formatting in answers
- Categorisation/grouping of FAQs
- Search within FAQs
- Analytics (which FAQs are most viewed)

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens FAQ page] --> LIST[View FAQ list]
    LIST --> A{Action?}

    A -->|Add| FORM[Fill question + answer]
    FORM --> SAVE[Save FAQ]
    SAVE --> LIST

    A -->|Edit| EDIT[Open FAQ form]
    EDIT --> SAVE_EDIT[Save changes]
    SAVE_EDIT --> LIST

    A -->|Toggle Active| TOGGLE[Switch visibility]
    TOGGLE --> LIST

    A -->|Delete| DEL[Confirm + delete]
    DEL --> LIST
```

---

## Architecture Design

### Data Model

```mermaid
classDiagram
    class Faq {
        +String id
        +String question
        +String answer
        +Int displayOrder
        +Boolean isActive
        +DateTime createdAt
        +DateTime updatedAt
    }
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Public FAQ Page** | Displays active FAQs in accordion |
| **Public Panels** | `faq` panel controls `/faq` navbar visibility |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | Faq model |
| Zod | Form validation |
| `next/cache` | Path revalidation |
