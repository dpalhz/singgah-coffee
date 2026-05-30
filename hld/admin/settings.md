# Site Settings — HLD

## Description

The Site Settings module allows administrators to configure global site properties including branding (name, logo, favicon), theme colours, SEO metadata, footer content, and default WhatsApp contact number used across the site.

---

## PRD — How the User Uses It

### Steps

1. Admin navigates to **Admin → Settings**.
2. A settings form is displayed with sections:
   - **Branding**: Site name, logo URL, favicon URL
   - **Theme**: Primary colour
   - **SEO**: Meta title, meta description
   - **Footer**: Footer text/copyright
   - **Contact**: Default WhatsApp number
3. Admin modifies desired fields.
4. Admin clicks **Save**.
5. Changes apply across all public pages (layout, meta tags, footer).

### What It Can Do

- Set site name (appears in header, title tags)
- Configure logo and favicon
- Set primary accent colour
- Manage SEO meta title and description
- Customise footer text
- Set default WhatsApp number for reservations

### What It Cannot Do

- Multiple theme presets
- Custom CSS injection
- Multi-language settings
- Domain/URL configuration
- Analytics/tracking code injection

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Settings page] --> FORM[View settings form]
    FORM --> EDIT[Modify fields]
    EDIT --> SAVE[Click Save]
    SAVE --> API[Server action: updateSettings]
    API --> REVALIDATE[Revalidate all pages]
    REVALIDATE --> FORM
```

---

## Architecture Design

### Data Model

```mermaid
classDiagram
    class SiteSetting {
        +String id
        +String siteName
        +String logoUrl
        +String faviconUrl
        +String primaryColor
        +String metaTitle
        +String metaDescription
        +String footerText
        +String defaultWhatsapp
        +DateTime updatedAt
    }
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Public Layout** | Site name in header, favicon, meta tags |
| **Footer Component** | Footer text from settings |
| **Reservation Form** | Default WhatsApp number for redirect |
| **Theme** | Primary colour applied via CSS variable |
| **All public pages** | SEO meta tags from settings |

### Dependencies

| Dependency | Purpose |
|-----------|---------|
| Prisma ORM | SiteSetting model |
| Zod | Settings validation |
| `next/cache` | Revalidation of all paths |
| Public layout | Reads settings for meta/theme |
