# Feedback Management — HLD

## Description

Feedback Management is an admin module for managing customer testimonials displayed in the landing page Feedback widget. It allows administrators to manage review content, customer photos, ratings, highlights, visibility, featured priority, and display order.

Active feedback can be used as social proof on public pages, especially the landing page. Inactive feedback remains available in the admin portal but is not rendered publicly.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Feedback**.
2. The system displays summary metrics:
   - Total feedback
   - Active feedback
   - Hidden feedback
   - Featured feedback
3. Admin reviews the customer feedback table.
4. Admin clicks **Add Feedback** to create a new testimonial:
   - Customer name
   - Customer role/context
   - Review text
   - Highlight
   - Rating
   - Display order
   - Customer photo via file upload or URL
   - Active status
   - Featured status
5. Admin can open a feedback detail page to inspect full content.
6. Admin can edit an existing feedback item.
7. Admin can toggle active/hidden status.
8. Admin can toggle featured/unfeatured status.
9. Admin can delete feedback.
10. The system revalidates affected pages so the landing page uses the latest data.

### What It Can Do

- Display customer feedback in the admin portal.
- Display feedback summary statistics.
- Create new feedback.
- Edit existing feedback.
- Delete feedback.
- Upload a customer avatar.
- Store an external avatar URL.
- Store a 1-5 rating.
- Store a short highlight label.
- Control display order.
- Activate or hide feedback.
- Mark feedback as featured.
- Display active feedback in the landing page widget.
- Protect admin actions with RBAC access keys.

### What It Cannot Do

- Automatically moderate public feedback submissions.
- Bulk import feedback from CSV.
- Support multi-admin approval workflow.
- Reply to customers or manage threaded conversations.
- Provide impression/click/conversion analytics per feedback item.
- Auto-crop avatars.
- Store multilingual review content.

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Feedback page] --> SUMMARY[View summary metrics]
    SUMMARY --> TABLE[View feedback table]
    TABLE --> ACTION{Action?}

    ACTION -->|Create| CREATE_FORM[Open create form]
    CREATE_FORM --> FILL[Fill customer, quote, rating, avatar, status]
    FILL --> CREATE_ACTION[createFeedback server action]
    CREATE_ACTION --> SAVE_DB[Insert customer_feedbacks]
    SAVE_DB --> REVALIDATE[Revalidate admin feedback and home]
    REVALIDATE --> TABLE

    ACTION -->|View| DETAIL[Open feedback detail]
    DETAIL --> DETAIL_ACTION{Action from detail?}
    DETAIL_ACTION -->|Edit| EDIT_FORM[Open edit form]
    DETAIL_ACTION -->|Toggle active| TOGGLE_ACTIVE[toggleFeedbackActive]
    DETAIL_ACTION -->|Toggle featured| TOGGLE_FEATURED[toggleFeedbackFeatured]
    DETAIL_ACTION -->|Delete| DELETE[deleteFeedback]

    ACTION -->|Edit| EDIT_FORM
    EDIT_FORM --> UPDATE_ACTION[updateFeedback server action]
    UPDATE_ACTION --> UPDATE_DB[Update customer_feedbacks]
    UPDATE_DB --> REVALIDATE

    ACTION -->|Toggle active| TOGGLE_ACTIVE
    TOGGLE_ACTIVE --> UPDATE_STATUS[Flip isActive]
    UPDATE_STATUS --> REVALIDATE

    ACTION -->|Toggle featured| TOGGLE_FEATURED
    TOGGLE_FEATURED --> UPDATE_FEATURED[Flip isFeatured]
    UPDATE_FEATURED --> REVALIDATE

    ACTION -->|Delete| DELETE
    DELETE --> DELETE_DB[Delete feedback row]
    DELETE_DB --> REVALIDATE
```

---

## Architecture Design

### Data Model

```mermaid
classDiagram
    class CustomerFeedback {
        +String id
        +String customerName
        +String customerRole
        +String avatarUrl
        +String quote
        +Int rating
        +String highlight
        +Int displayOrder
        +Boolean isFeatured
        +Boolean isActive
        +DateTime createdAt
        +DateTime updatedAt
    }
```

### Table

```text
customer_feedbacks
```

### Fields

| Field | Type | Required | Purpose |
|-------|------|----------|---------|
| `id` | String | Yes | Primary key. |
| `customerName` | String | Yes | Customer name shown in admin and public widget. |
| `customerRole` | String | No | Customer context, for example regular customer, student, remote worker. |
| `avatarUrl` | String | No | Uploaded avatar URL or external avatar URL. |
| `quote` | String | Yes | Review/testimonial content. |
| `rating` | Int | Yes | Customer rating, clamped to 1-5. |
| `highlight` | String | No | Short badge such as Work friendly or Favorite coffee. |
| `displayOrder` | Int | Yes | Manual public widget ordering. |
| `isFeatured` | Boolean | Yes | Prioritizes the feedback on the landing page. |
| `isActive` | Boolean | Yes | Controls public visibility. |
| `createdAt` | DateTime | Yes | Creation timestamp. |
| `updatedAt` | DateTime | Yes | Last update timestamp. |

### Indexing

```text
@@index([isActive, displayOrder])
```

This index supports public widget queries that only fetch active feedback and sort by display order.

---

## Relationship with Other Features

| Feature | Relationship |
|---------|--------------|
| Landing Page | Feedback widget displays active feedback as social proof. |
| Admin Dashboard | Can surface feedback statistics or shortcuts in future iterations. |
| Upload System | Customer avatar can be uploaded through `saveUploadedImage`. |
| RBAC | Feedback mutations are protected by `admin.feedback.*` access keys. |
| Public Panels / Landing Widgets | Feedback is part of the landing experience; widget visibility is controlled from Landing Page/Panel configuration. |
| Revalidation | Feedback changes revalidate `/admin/feedback` and `/`. |

---

## Data Flow — Create / Update

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant F as Feedback Form
    participant SA as Server Action
    participant UP as Upload Helper
    participant DB as PostgreSQL
    participant RC as Revalidation

    A->>F: Fill feedback form
    F->>SA: Submit FormData
    SA->>SA: requirePermission(admin.feedback.create/edit)
    SA->>SA: Validate customerName and quote
    SA->>SA: Parse rating and displayOrder
    SA->>UP: Upload avatar file if provided
    UP-->>SA: avatarUrl
    SA->>DB: Create or update CustomerFeedback
    DB-->>SA: Saved feedback
    SA->>RC: revalidatePath('/admin/feedback')
    SA->>RC: revalidatePath('/admin/feedback/:id')
    SA->>RC: revalidatePath('/admin/feedback/:id/edit')
    SA->>RC: revalidatePath('/')
    SA-->>A: Redirect with toast
```

---

## Admin Pages

| Page | Purpose |
|------|---------|
| `/admin/feedback` | List, metrics, and row actions. |
| `/admin/feedback/new` | Create feedback form. |
| `/admin/feedback/:id` | Detail page with preview, status, rating, and actions. |
| `/admin/feedback/:id/edit` | Edit feedback form. |

---

## Server Actions

| Action | Access Key | Description |
|--------|------------|-------------|
| `createFeedback` | `admin.feedback.create` | Creates a new feedback item. |
| `updateFeedback` | `admin.feedback.edit` | Updates feedback content and settings. |
| `deleteFeedback` | `admin.feedback.delete` | Deletes feedback. |
| `toggleFeedbackActive` | `admin.feedback.edit` | Toggles visible/hidden state. |
| `toggleFeedbackFeatured` | `admin.feedback.edit` | Toggles featured/unfeatured state. |

---

## Permission Rules

| Access Key | Allowed Action |
|------------|----------------|
| `admin.feedback.list` | View feedback list. |
| `admin.feedback.detail` | View feedback detail. |
| `admin.feedback.create` | Create feedback. |
| `admin.feedback.edit` | Update feedback, active state, and featured state. |
| `admin.feedback.delete` | Delete feedback. |

Expected enforcement:

- Page access uses admin route mapping.
- Mutating server actions call `requirePermission`.
- Super Admin bypasses all permission checks.

---

## Validation Rules

| Rule | Behaviour |
|------|-----------|
| `customerName` required | Redirect back with error toast if empty. |
| `quote` required | Redirect back with error toast if empty. |
| `rating` numeric | Rounded and clamped to 1-5. |
| `displayOrder` numeric | Invalid values become `0`. |
| avatar upload optional | If no file is provided, use `avatarUrl`; if both are empty, UI falls back to initials. |
| `isActive` checkbox | Present means active; missing means hidden. |
| `isFeatured` checkbox | Present means featured; missing means normal priority. |

---

## Public Rendering Rules

Public feedback rendering should use only active feedback:

```text
where isActive = true
order by isFeatured desc, displayOrder asc, createdAt asc
```

Recommended display behavior:

- Featured feedback appears first.
- Display order controls manual ordering.
- Rating is rendered as stars.
- Avatar URL is shown when available.
- Initial fallback is shown when avatar is empty.
- Highlight is optional and displayed as a badge.

---

## Empty / Edge States

| State | Expected Behaviour |
|-------|--------------------|
| No feedback exists | Admin table shows empty state. |
| Feedback has no avatar | Admin and public UI show customer initial. |
| Feedback is inactive | Hidden from public widget but still visible in admin. |
| Feedback is not featured | Still eligible for public display if active, but lower priority. |
| Avatar upload fails | System can continue with URL fallback or no avatar. |
| Deleted feedback detail opened | Page returns 404. |

---

## Non-Functional Requirements

- Admin table must remain readable on mobile.
- Review text should be clamped in list view and shown in full on detail view.
- Uploaded avatar should be stored through the shared upload helper.
- Public landing page must not show inactive feedback.
- Server actions must revalidate affected admin and public paths.
- RBAC checks must run before mutation.

---

## Future Improvements

- Add pagination/search to the feedback admin list.
- Add bulk activate/deactivate.
- Add drag-and-drop display ordering.
- Add public feedback submission with moderation.
- Add testimonial source/channel field.
- Add analytics for public widget impressions.
- Add image cropping before upload.
- Add audit log integration for create/update/delete/toggle.
