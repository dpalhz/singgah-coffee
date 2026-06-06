# RBAC Management — HLD

## Description

RBAC Management is an admin module for managing roles, permission access keys, access modules, admin-user role assignments, role-level permission adjustments, and RBAC audit logs. The module keeps admin access granular, explicit, and maintainable as the application grows.

Super Admin is the highest privilege level. Super Admin accounts are not created from the UI; they must be inserted through the database or seed. Super Admin bypasses all permission checks and has access to every admin feature.

---

## PRD — How the User Uses It

### Steps

1. Admin opens **Admin → Access Control** to view role, permission, module, admin-user, and audit-log summaries.
2. Admin opens **Access Control → Permissions** to create explicit access keys such as:
   - `admin.event.list`
   - `admin.event.detail`
   - `admin.event.create`
   - `admin.event.edit`
   - `admin.event.delete`
3. Admin opens **Access Control → Modules** to create a reusable permission bundle, for example **Event Management**.
4. Admin assigns permission keys to that module.
5. Admin opens **Access Control → Roles** to create a role, for example **Event Admin**.
6. Admin opens the role detail page and assigns modules to the role.
7. The role inherits all permissions from assigned modules.
8. Admin can adjust role permissions after module assignment:
   - Add individual permissions outside the assigned modules.
   - Remove inherited permissions from assigned modules.
9. Super Admin can create a regular admin user from **Access Control → User Assignments**.
10. Admin opens **Access Control → User Assignments** to assign one or more roles to an admin user.
11. The system calculates user effective permissions from the union of all assigned roles.
12. Every RBAC mutation is recorded in **Access Control → Audit Logs**.

### What It Can Do

- Manage roles: create, edit, delete, and view details.
- Manage permission access keys: create, edit, delete, search, and assign to modules.
- Manage modules: create, edit, delete, view details, assign permissions, and remove permissions.
- Assign modules to roles.
- Add individual permissions to roles.
- Remove inherited permissions from roles.
- Create regular admin users from the UI when the actor is Super Admin.
- Assign multiple roles to one admin user.
- Show inherited, added, removed, and effective permissions.
- Show effective permissions for each admin user.
- Audit every RBAC mutation with actor, target, previous value, and new value.
- Enforce admin page access and mutation access through explicit access keys.

### What It Cannot Do

- Create Super Admin from the UI.
- Reset user passwords.
- Approve temporary access requests.
- Schedule role activation or expiration.
- Support tenant-specific access scopes.
- Support row-level permissions such as "only this event" or "only this branch".

---

## Permission Rules

Permission keys must be granular and action-based.

### Good

```text
admin.event.list
admin.event.detail
admin.event.create
admin.event.edit
admin.event.delete
```

### Bad

```text
admin.event.crud
admin.event.manage
```

Access-key validation rejects generic segments such as `crud` and `manage`.

---

## Permission Concepts

| Concept | Meaning | Example |
|---------|---------|---------|
| Inherited permissions | Permissions received from modules assigned to a role. | Role **Event Admin** gets `admin.event.list` from module **Event Management**. |
| Added permissions | Extra permissions assigned directly to a role outside its modules. | Add `admin.gallery.edit` to **Event Admin**. |
| Removed permissions | Inherited permissions explicitly denied at role level. | Remove `admin.event.delete` from **Event Admin** even though the module includes it. |
| Effective permissions | Final permissions used by authorization checks. | `(inherited + added) - removed`. |

This model allows modules to work as reusable bundles while still allowing precise role-level adjustments.

---

## User Behaviour Flow

```mermaid
graph TD
    START[Super Admin opens Access Control] --> PERM[Create or edit explicit access keys]
    PERM --> MOD[Create module and assign access keys]
    MOD --> ROLE[Create role]
    ROLE --> ASSIGN_MOD[Assign module to role]
    ASSIGN_MOD --> INHERIT[Role inherits module permissions]
    INHERIT --> ADJUST{Need role adjustment?}
    ADJUST -->|Add access| ADD[Add individual permission]
    ADJUST -->|Remove inherited access| REMOVE[Deny inherited permission]
    ADJUST -->|No| EFFECTIVE[Calculate role effective permissions]
    ADD --> EFFECTIVE
    REMOVE --> EFFECTIVE
    EFFECTIVE --> USER[Assign role to user]
    USER --> UNION[User effective permissions = union of all role permissions]
    UNION --> ENFORCE[Admin route and actions check required access key]
    ENFORCE --> AUDIT[RBAC changes written to audit_logs]
```

---

## Architecture Design

### Data Model

```mermaid
erDiagram
    admin_users ||--o{ user_roles : has
    roles ||--o{ user_roles : assigned_to
    roles ||--o{ role_modules : inherits
    modules ||--o{ role_modules : assigned
    modules ||--o{ module_permissions : contains
    permissions ||--o{ module_permissions : bundled
    roles ||--o{ role_permissions : overrides
    permissions ||--o{ role_permissions : overridden
    admin_users ||--o{ audit_logs : actor

    admin_users {
        string id PK
        string name
        string email UK
        string password_hash
        string role
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    roles {
        string id PK
        string name UK
        string description
        datetime created_at
        datetime updated_at
    }

    permissions {
        string id PK
        string name
        string access_key UK
        string description
        datetime created_at
        datetime updated_at
    }

    modules {
        string id PK
        string key UK
        string name UK
        string description
        datetime created_at
        datetime updated_at
    }

    module_permissions {
        string id PK
        string module_id FK
        string permission_id FK
    }

    role_modules {
        string id PK
        string role_id FK
        string module_id FK
    }

    role_permissions {
        string id PK
        string role_id FK
        string permission_id FK
        string effect
    }

    user_roles {
        string id PK
        string user_id FK
        string role_id FK
        datetime created_at
    }

    audit_logs {
        string id PK
        string actor_id FK
        string actor_email
        string action
        string target_type
        string target_id
        json previous_value
        json new_value
        datetime created_at
    }
```

### Relationship with Other Features

| Feature | Relationship |
|---------|--------------|
| Admin Navigation | Sidebar items are filtered in `AdminNav` using effective permission keys hydrated by `AdminShell` from `/api/admin/me/permissions`. |
| Admin Pages | Each protected page calls `requirePagePermission(accessKey)` and renders `AdminAccessDenied` for forbidden access. |
| Auth Proxy | `src/proxy.ts` redirects unauthenticated `/admin/*` requests to `/admin/login`. |
| Admin Server Actions | Mutations call `requirePermission(accessKey)` and throw when access is missing. |
| API Routes | Route handlers call `authorizeAdminAccess(accessKey)` and return `401`/`403` JSON responses. |
| Existing Admin Modules | Each module has explicit keys such as event, menu, reservation, room, gallery, feedback, FAQ, landing, panels, and settings. |
| Audit Logs | All RBAC mutations write before/after snapshots. |

---

## Permission Calculation

### Role Effective Permissions

```text
inherited = all permissions from assigned modules
added = role_permissions where effect = ALLOW
removed = role_permissions where effect = DENY
effective = (inherited + added) - removed
```

### User Effective Permissions

```text
user_effective_permissions = union(effective_permissions_of_all_assigned_roles)
```

### Super Admin

```text
if admin_users.role == SUPER_ADMIN:
  allow request without checking RBAC tables
```

### Example

```text
Role: Event Admin

Assigned module:
- Event Management

Inherited:
- admin.event.list
- admin.event.detail
- admin.event.create
- admin.event.edit
- admin.event.delete

Removed:
- admin.event.delete

Effective:
- admin.event.list
- admin.event.detail
- admin.event.create
- admin.event.edit
```

---

## Data Flow — Role Module Assignment

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant AUTH as RBAC Guard
    participant DB as PostgreSQL
    participant AUDIT as Audit Log
    participant RC as Revalidation

    A->>SA: updateRoleModules(roleId, formData)
    SA->>AUTH: requirePermission(admin.rbac.role.edit)
    AUTH-->>SA: allowed
    SA->>DB: SELECT previous role snapshot
    SA->>DB: DELETE role_modules WHERE role_id = roleId
    SA->>DB: INSERT selected module IDs
    SA->>DB: SELECT new role snapshot
    SA->>AUDIT: role.modules.updated with previous/new value
    SA->>RC: revalidate RBAC pages
    SA-->>A: redirect to role detail with toast
```

---

## Data Flow — Authorization Check

```mermaid
sequenceDiagram
    participant REQ as Admin Request
    participant PROXY as NextAuth Proxy
    participant SURFACE as Page / Action / Route
    participant PAGE_GUARD as requirePagePermission
    participant RBAC as requirePermission
    participant DB as PostgreSQL

    REQ->>PROXY: request /admin/*
    alt no auth token
        PROXY-->>REQ: redirect /admin/login
    else has auth token
        PROXY-->>SURFACE: continue request

        alt Admin page render
            SURFACE->>PAGE_GUARD: requirePagePermission(accessKey)
            PAGE_GUARD->>RBAC: requirePermission(accessKey)
            RBAC->>DB: load user + role assignments + overrides
            alt key exists
                PAGE_GUARD-->>SURFACE: return null (continue render)
            else key missing
                PAGE_GUARD-->>SURFACE: return AdminAccessDenied
            end
        else Server action
            SURFACE->>RBAC: requirePermission(accessKey)
            RBAC->>DB: load user + role assignments + overrides
            RBAC-->>SURFACE: allow or throw ForbiddenError
        else Route handler
            SURFACE->>RBAC: authorizeAdminAccess(accessKey)
            RBAC->>DB: load user + role assignments + overrides
            RBAC-->>SURFACE: null or NextResponse 401/403
        end
    end
```

---

## UI Pages

| Page | Path | Purpose |
|------|------|---------|
| Summary | `/admin/rbac` | Metrics, role coverage, recent audit events, and access-control health. |
| Roles | `/admin/rbac/roles` | Create, search, edit, and delete roles. |
| Role Detail | `/admin/rbac/roles/[id]` | Assign modules, manage adjustments, and view effective permissions. |
| Permissions | `/admin/rbac/permissions` | Create, search, edit, and delete permission keys. |
| Modules | `/admin/rbac/modules` | Create, search, edit, and delete modules. |
| Module Detail | `/admin/rbac/modules/[id]` | Assign permissions to a module and view roles using it. |
| User Assignments | `/admin/rbac/user-assignments` | Create regular admin users, assign roles to admin users, and view user effective permissions. |
| Audit Logs | `/admin/rbac/audit-logs` | Inspect RBAC audit trail. |

---

## Empty and Edge States

| Case | Expected Behaviour |
|------|--------------------|
| Role has no modules and no added permissions | Effective permissions are empty. |
| Role removes a permission that is not inherited | The adjustment is allowed but has no effect until the permission is inherited. |
| User has multiple roles | Effective permissions are the union of all assigned roles. |
| Same permission is added and removed in one role | Removal wins for that role to avoid accidental overexposure. |
| Permission key is deleted | Related module and role permission rows must be removed by cascade or transaction. |
| Module is deleted | Role-module assignments are removed; direct role permissions remain unchanged. |

---

## Dependencies

| Dependency | Purpose |
|------------|---------|
| Prisma ORM | RBAC tables, joins, transactions, and audit-log writes. |
| NextAuth | Admin authentication session. |
| Next.js Server Actions | RBAC mutation workflow. |
| Next.js Route Handlers | API authorization pattern. |
| `src/lib/rbac.ts` | Permission calculation, Super Admin bypass, guard helpers, and audit helper. |
| `src/lib/rbac-page.tsx` | Page guard wrapper that converts forbidden access into `AdminAccessDenied`. |
| `src/app/api/admin/me/permissions/route.ts` | Provides effective permission keys for client navigation filtering. |
| `src/components/admin/AdminShell.tsx` | Hydrates effective permission keys on the client and caches them in session storage. |
| `src/components/admin/AdminNav.tsx` | Shows only menu items whose access keys exist in effective permissions. |
| `src/lib/admin-route-access.ts` | Central route-to-access-key map (currently maintained as reference, not active runtime guard). |
| `src/components/admin/rbac/SearchableCheckboxList.tsx` | Bulk searchable assignment UI. |

---

## Seed Data

Seed creates default RBAC modules and access keys for existing admin modules:

- Dashboard
- Menu
- Live Music
- Events
- Reservations
- Rooms
- Gallery
- Feedback
- FAQ
- Landing
- Panels
- Settings
- Access Control

Example roles:

- Event Admin
- Content Manager
- Customer Support

---

## Notes for Future Expansion

- For every new admin feature, define access keys before building UI actions.
- Add those keys into seed data so fresh environments get complete permissions.
- Add `requirePagePermission()` to every new protected admin page.
- Add `requirePermission()` to every new server action that mutates admin data.
- Add `authorizeAdminAccess()` to every protected admin route handler.
- Keep `src/lib/constants/admin-nav.ts` access keys aligned with page guards so sidebar visibility matches server enforcement.
- Use module bundles for broad assignment, then role adjustments for exceptions.
- Add tenant, branch, or row-level scope only as a separate access model; do not overload permission keys with data ownership rules.
