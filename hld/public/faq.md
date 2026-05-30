# FAQ Page — HLD

## Description

The public FAQ page displays frequently asked questions in an accordion/expandable format, helping customers find quick answers.

---

## PRD — How the User Uses It

### Steps

1. Customer navigates to `/faq`.
2. A list of questions is displayed in accordion format.
3. Customer clicks a question to expand and reveal the answer.
4. Customer can expand multiple questions.

### What It Can Do

- Display active FAQs in ordered accordion format
- Expand/collapse individual questions

### What It Cannot Do

- Search within FAQs
- Submit new questions
- Rate helpfulness of answers
- Categorise FAQs into groups

---

## Architecture Design

### Data Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    B->>N: GET /faq
    N->>DB: SELECT faqs WHERE isActive = true ORDER BY displayOrder
    DB-->>N: FAQ list
    N-->>B: Rendered FAQ accordion page
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Admin FAQ** | Source of FAQ content |
| **Public Panels** | `faq` panel controls visibility |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | Faq model |
| Client-side accordion | Expand/collapse interaction |
