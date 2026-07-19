# Expense Management - HLD

## Description

The Expense Management module allows cafe admins to record and monitor operational spending. It is intended for UMKM cafe operations that need a simple way to track cash outflow such as ingredient purchases, utilities, rent, staff meals, maintenance, marketing, event costs, and other daily expenses.

This module is internal-only. It does not create any public website page.

---

## Goals

- Give owners a clear visual view of spending trends across selected periods.
- Reduce manual notebook or spreadsheet tracking.
- Keep expense evidence in one place through receipt uploads.
- Let admins download a printable PDF summary directly from the expense dashboard.
- Prepare the system for future profit reporting once POS or sales data exists.

---

## PRD - How the User Uses It

### Steps

1. Admin navigates to **Admin -> Expenses -> Dashboard**.
2. The dashboard displays visual spending analytics for the selected period:
   - Total expenses
   - Expense count
   - Average expense per day
   - Growth/decline compared with the previous equivalent period
   - Expense trend graph
   - Top spending categories
   - Recent high-value expenses
3. Admin can change dashboard period filters:
   - This week
   - This month
   - This year
   - Custom date range
4. Admin clicks **Generate PDF** to download a report for the currently selected dashboard period. The report contains the dashboard KPI summary, previous-period comparison, expense trend, category breakdown, and recent high-value expenses.
5. Admin can open **Spending Breakdown** to see category percentage charts and deeper visual analysis.
6. Admin can open **Expense Records** and filter expense rows by:
   - Date range
   - Category
   - Payment method
   - Keyword search
7. Admin can open **Manage Categories** to create, edit, delete, activate, or deactivate expense categories.
8. Admin can open **Bulk Upload** from Expense Records:
   - Download the Excel template
   - Fill multiple expense rows offline
   - Upload the completed Excel file
   - Review an editable preview table auto-prefilled from the uploaded file
   - Correct invalid rows directly in the preview table
   - Confirm save/import only after selected rows are valid
9. Admin clicks **Add Expense** and fills:
   - Expense title
   - Category
   - Expense date
   - Amount
   - Payment method
   - Vendor or supplier name
   - Notes
   - Receipt image or file
10. Admin saves the expense.
11. The expense appears in the records page and updates the dashboard charts.
12. Admin can open an expense detail page to review the receipt, notes, and creator.
13. Admin can edit incorrect records.
14. Admin can delete or void records based on permission.
15. Owner can export filtered expense data to Excel or CSV for bookkeeping.

### Dynamic Expense Categories

Expense categories are managed dynamically by admin users. The system can provide starter categories during seed/setup, but cafe owners can add, rename, reorder, deactivate, or delete categories based on their real operations.

Deleting a category is allowed only when it has no expense records. If the category already has expenses, the safer action is to deactivate it so old reports still keep the original category relationship.

### Suggested Starter Categories

| Category | Example |
|----------|---------|
| Ingredients | Coffee beans, milk, sugar, syrup, food ingredients |
| Packaging | Cups, lids, straws, takeaway bags |
| Utilities | Electricity, water, internet, gas |
| Rent | Shop rent or booth rent |
| Payroll | Staff salary, shift allowance, overtime |
| Maintenance | Machine service, AC service, repairs |
| Marketing | Ads, banners, photo/video content |
| Event | Live music fee, decorations, event supplies |
| Operations | Cleaning supplies, stationery, admin costs |
| Other | Expenses that do not fit other categories |

### What It Can Do

- Create, update, delete, and view expense records.
- Create, update, delete, reorder, activate, and deactivate expense categories.
- Upload receipt or proof-of-payment attachments.
- Download an Excel template for bulk expense upload.
- Bulk import expenses from Excel through an editable preview table before saving.
- Display expense trend graphs by week, month, year, or custom date range.
- Compare the selected period with the previous equivalent period.
- Display spending composition by category on a separate breakdown page.
- Filter and search expense records.
- Show KPI cards for the selected period.
- Generate and download a PDF summary from the expense dashboard using the active period filter.
- Show category, payment method, vendor, and date-based breakdowns for the selected period.
- Export filtered expense data to Excel or CSV.
- Track who created or updated an expense record.
- Feed expense totals into the admin dashboard.

### What It Cannot Do

- Calculate accurate net profit by itself. Profit reporting needs sales/POS data.
- Sync automatically with banks, QRIS providers, e-wallets, or accounting systems.
- Replace full accounting software with ledger, tax, and balance sheet workflows.
- Reduce inventory automatically. Ingredient stock should be handled by a separate inventory module.
- Run payroll calculations in detail.
- Provide multi-step approval workflow in the MVP.
- Attach receipt files per row during bulk upload. MVP bulk upload supports expense data rows only; receipt upload remains available from single-create or edit forms.
- Use the dashboard PDF as a full accounting statement, tax document, or receipt archive. It is a summary of the selected dashboard period.

---

## User Behaviour Flow

```mermaid
graph TD
    START[Admin opens Expense Dashboard] --> PERIOD[Select period: week/month/year/custom]
    PERIOD --> TREND[View expense trend graph]
    TREND --> COMPARE[View growth/decline vs previous period]
    COMPARE --> NEXT_ACTION{Next action?}

    NEXT_ACTION -->|Generate PDF| PDF_REQUEST[Generate report using active period filter]
    PDF_REQUEST --> PDF_BUILD[Build dashboard summary PDF]
    PDF_BUILD --> PDF_DOWNLOAD[Download PDF file]
    PDF_DOWNLOAD --> NEXT_ACTION

    NEXT_ACTION -->|Breakdown| BREAKDOWN[Open Spending Breakdown page]
    BREAKDOWN --> PIE[View category percentage pie/donut chart]
    PIE --> EXTRA_VISUALS[View payment/vendor/date breakdowns]
    EXTRA_VISUALS --> NEXT_ACTION

    NEXT_ACTION -->|Records| LIST[View expense records]
    LIST --> FILTER{Filter needed?}
    FILTER -->|Yes| FILTERED[Apply date/category/payment/search filters]
    FILTER -->|No| ALL[Show current records]
    FILTERED --> RECORD_ACTION{Record action?}
    ALL --> RECORD_ACTION

    RECORD_ACTION -->|Bulk Upload| IMPORT_PAGE[Open bulk upload page]
    IMPORT_PAGE --> TEMPLATE[Download Excel template]
    TEMPLATE --> FILL[Fill expense rows offline]
    FILL --> UPLOAD_EXCEL[Upload completed Excel file]
    UPLOAD_EXCEL --> PREFILL[Parse Excel and prefill editable table form]
    PREFILL --> VALIDATE[Show validation status per row]
    VALIDATE --> FIX_ROWS{Need corrections?}
    FIX_ROWS -->|Yes| EDIT_PREVIEW[Edit rows inline in preview table]
    EDIT_PREVIEW --> VALIDATE
    FIX_ROWS -->|No| IMPORT_DECISION{Save validated rows?}
    IMPORT_DECISION -->|Yes| COMMIT_IMPORT[Save imported expenses]
    IMPORT_DECISION -->|No| IMPORT_PAGE
    COMMIT_IMPORT --> TREND

    NEXT_ACTION -->|Categories| MANAGE_CAT{Manage categories?}
    MANAGE_CAT -->|Yes| CAT_LIST[View category list]
    CAT_LIST --> CAT_ACTION{Category action?}
    CAT_ACTION -->|Create| CAT_CREATE[Create category]
    CAT_ACTION -->|Edit| CAT_EDIT[Edit category]
    CAT_ACTION -->|Delete unused| CAT_DELETE[Delete category]
    CAT_ACTION -->|Deactivate used| CAT_DEACTIVATE[Deactivate category]
    CAT_CREATE --> CAT_LIST
    CAT_EDIT --> CAT_LIST
    CAT_DELETE --> CAT_LIST
    CAT_DEACTIVATE --> CAT_LIST

    RECORD_ACTION -->|Add Expense| FORM[Fill expense form]
    FORM --> UPLOAD{Receipt available?}
    UPLOAD -->|Yes| RECEIPT[Upload receipt]
    UPLOAD -->|No| SAVE[Save expense]
    RECEIPT --> SAVE
    SAVE --> TREND

    RECORD_ACTION -->|Open Detail| DETAIL[Review expense detail]
    DETAIL --> EDIT{Need correction?}
    EDIT -->|Yes| EDIT_FORM[Edit expense]
    EDIT_FORM --> TREND
    EDIT -->|No| RECORD_ACTION

    RECORD_ACTION -->|Export| EXPORT[Download Excel or CSV]
    EXPORT --> RECORD_ACTION

    RECORD_ACTION -->|Delete/Void| VOID[Remove or void record]
    VOID --> TREND
```

---

## Architecture Design

### Admin Routes

| Route | Description |
|-------|-------------|
| `/admin/expenses` | Expense dashboard with trend graph and period filters |
| `/admin/expenses/report.pdf` | Generates and downloads a PDF summary using the dashboard period query parameters |
| `/admin/expenses/breakdown` | Spending breakdown with category percentage and visual analysis |
| `/admin/expenses/records` | Expense records list, filters, and export |
| `/admin/expenses/import` | Bulk upload page with template download, file upload, validation preview, and import confirmation |
| `/admin/expenses/import/template` | Downloads the current Excel import template |
| `/admin/expenses/new` | Create expense form |
| `/admin/expenses/[id]` | Expense detail |
| `/admin/expenses/[id]/edit` | Edit expense form |
| `/admin/expenses/categories` | Expense category list and ordering |
| `/admin/expenses/categories/new` | Create expense category form |
| `/admin/expenses/categories/[id]/edit` | Edit expense category form |

### Dashboard and Visual Analytics

The expense dashboard prioritises charts over static summary cards. KPI cards are still useful, but only as compact context above or beside the charts.

### Period Filters

| Filter | Grouping | Comparison |
|--------|----------|------------|
| This week | Daily | Previous week |
| This month | Daily or weekly | Previous month |
| This year | Monthly | Previous year |
| Custom range | Daily, weekly, or monthly depending on range length | Previous range with same duration |

### Recommended Visuals

| Visual | Page | Purpose |
|--------|------|---------|
| Expense trend line chart | `/admin/expenses` | Shows spending growth/decline over time |
| Daily/weekly/monthly bar chart | `/admin/expenses` | Easier comparison per time bucket |
| KPI cards with delta | `/admin/expenses` | Shows total expense, count, average/day, and change percentage |
| Category donut/pie chart | `/admin/expenses/breakdown` | Shows category spending percentage |
| Category ranking bar chart | `/admin/expenses/breakdown` | Shows largest spending categories by amount |
| Stacked category trend | `/admin/expenses/breakdown` | Shows how category mix changes over time |
| Payment method bar chart | `/admin/expenses/breakdown` | Shows cash, QRIS, bank transfer, and other payment mix |
| Vendor/supplier ranking table | `/admin/expenses/breakdown` | Shows which suppliers receive the most spending |
| Daily spending heatmap | `/admin/expenses/breakdown` | Highlights days with unusually high spending |
| Recent high-value expenses table | `/admin/expenses` | Helps owners quickly spot large cash outflows |

### Permissions

| Permission | Access Key | Purpose |
|------------|------------|---------|
| View Expense Dashboard | `admin.expense.dashboard.view` | View trend graphs, KPI cards, and period comparison |
| View Spending Breakdown | `admin.expense.breakdown.view` | View category percentage and breakdown charts |
| View Expense List | `admin.expense.list` | View expense records list |
| View Expense Detail | `admin.expense.detail` | View one expense record |
| Generate Expense Dashboard PDF | `admin.expense.pdf.generate` | Generate and download the selected-period dashboard report |
| Create Expense | `admin.expense.create` | Add new expenses |
| Edit Expense | `admin.expense.edit` | Correct expense data |
| Delete Expense | `admin.expense.delete` | Delete or void expense records |
| Export Expenses | `admin.expense.export` | Export filtered data |
| Import Expenses | `admin.expense.import` | Bulk upload expense rows from Excel |
| Download Expense Template | `admin.expense.template.download` | Download the Excel import template |
| View Expense Categories | `admin.expense-category.list` | View expense category list |
| Create Expense Category | `admin.expense-category.create` | Add new categories |
| Edit Expense Category | `admin.expense-category.edit` | Rename, reorder, activate, or deactivate categories |
| Delete Expense Category | `admin.expense-category.delete` | Delete unused categories |

### Bulk Upload and Export

Bulk upload is designed for admins who already track expenses in spreadsheets or need to enter many historical records at once.

### Excel Import Template

The template should be downloadable as `.xlsx` and generated from current system data so it always reflects active expense categories and valid payment methods.

| Sheet | Purpose |
|-------|---------|
| `Expenses` | Main sheet where admins fill expense rows |
| `Categories` | Read-only reference list of active category names/slugs |
| `Payment Methods` | Read-only reference list of accepted payment method values |
| `Instructions` | Short examples and required field notes |

### Expense Template Columns

| Column | Required | Example | Notes |
|--------|----------|---------|-------|
| `expense_date` | Yes | `2026-06-12` | Date format should be `YYYY-MM-DD` |
| `title` | Yes | `Beli susu fresh milk` | Max 120 characters |
| `category_slug` | Yes | `ingredients` | Must match an active category slug |
| `amount` | Yes | `250000` | Number only, greater than 0 |
| `payment_method` | Yes | `CASH` | Must match `ExpensePaymentMethod` enum |
| `vendor_name` | No | `Supplier Susu A` | Optional supplier/vendor |
| `notes` | No | `Untuk stok weekend` | Optional notes |

Receipt files are not uploaded through the Excel template in the MVP. If a row needs a receipt, admin can attach it later from the expense edit page.

### Bulk Upload Validation

| Validation | Behaviour |
|------------|-----------|
| File type | Accept `.xlsx`; reject unsupported files |
| Header row | Must match expected template columns |
| Empty rows | Ignored |
| Invalid category | Row marked invalid with message |
| Invalid payment method | Row marked invalid with message |
| Invalid amount | Row marked invalid with message |
| Invalid date | Row marked invalid with message |
| Duplicate-looking rows | Warn, but allow admin to import after review |
| Mixed valid/invalid rows | Show preview; only valid rows can be imported |
| Large file | Enforce row limit, for example 500 rows per upload in MVP |

### Bulk Upload Editable Preview

After the Excel file is uploaded, the system parses the rows and renders an editable table-form preview. No expense data is saved to the database at this stage.

The preview table is auto-prefilled from the uploaded Excel file and should support:

- Total uploaded rows
- Valid rows
- Invalid rows
- Warning rows
- Row-level error messages
- Inline editing for each imported row
- Select/dropdown fields for category and payment method
- Date and amount normalization
- Row remove/skip action
- Revalidation after inline edits
- Save/import button only when selected rows are valid
- Downloadable error report as Excel or CSV

### Preview Table Columns

| Column | Input Type | Behaviour |
|--------|------------|-----------|
| Row number | Static | Keeps source Excel row reference for debugging |
| Expense date | Date input | Auto-prefilled from Excel and normalized to system date format |
| Title | Text input | Auto-prefilled, editable |
| Category | Select | Matched by `category_slug`; editable using active categories |
| Amount | Number input | Auto-prefilled, editable, formatted as currency in display state |
| Payment method | Select | Auto-prefilled from template value, editable |
| Vendor name | Text input | Optional, editable |
| Notes | Textarea or compact text input | Optional, editable |
| Status | Badge/message | Shows valid, warning, or error state |
| Action | Button/menu | Remove row or reset row to uploaded value |

### Import Save Rules

- Uploading a file creates an import draft only.
- Import draft rows are editable in the preview table.
- The system revalidates rows after every edit or before final save.
- Invalid rows cannot be saved.
- Admin can remove invalid rows and save the remaining valid rows.
- Final save should create all selected valid rows in one transaction when feasible.
- If final save fails, no partial expense rows should be created unless the UI clearly reports partial success.

### Export Format

Filtered export should support:

- `.xlsx` for owner-friendly bookkeeping
- `.csv` for compatibility with accounting tools

The exported file should follow active filters from `/admin/expenses/records`, including date range, category, payment method, and keyword search.

### Dashboard PDF Report

The **Generate PDF** action is available on `/admin/expenses` and creates a printable summary of the dashboard's currently selected period. It is separate from the Excel/CSV export on `/admin/expenses/records`: the PDF is intended for review and sharing, while Excel/CSV contains detailed rows for bookkeeping.

The request must carry the same period parameters as the dashboard, for example:

- `/admin/expenses/report.pdf?period=month`
- `/admin/expenses/report.pdf?period=custom&from=2026-07-01&to=2026-07-31`

| PDF Section | Content |
|-------------|---------|
| Report header | Cafe name, report title, selected date range, generated timestamp, and generating admin |
| KPI summary | Total expenses, expense count, average per day, and change versus the previous equivalent period |
| Expense trend | Daily, weekly, or monthly chart using the same bucket rules as the dashboard |
| Category breakdown | Category totals and percentage share, shown as a chart and compact table |
| High-value expenses | Recent largest expenses in the selected period with date, title, category, vendor, and amount |
| Report footer | Page number and a note that the PDF is an operational summary rather than a formal accounting statement |

PDF generation rules:

- Resolve and validate the requested period on the server; do not trust client-provided labels or totals.
- Query fresh aggregated expense data using the same analytics service/query functions as the dashboard so on-screen and PDF values remain consistent.
- Generate the PDF on demand and return it as a download; storing generated files is not required for the MVP.
- Use Indonesian Rupiah formatting and the cafe's configured timezone for dates and timestamps.
- Use a stable filename such as `expense-report-2026-07-01-to-2026-07-31.pdf`.
- Show a clear empty-state report when the selected period has no expenses.
- Keep the layout readable for A4 printing and prevent tables or chart labels from being clipped across pages.
- Do not embed receipt attachments or expose receipt URLs in the PDF.

### Data Models

```mermaid
classDiagram
    class ExpenseCategory {
        +String id
        +String name
        +String slug
        +String description
        +String color
        +Int displayOrder
        +Boolean isActive
        +DateTime createdAt
        +DateTime updatedAt
    }

    class Expense {
        +String id
        +String categoryId
        +String title
        +String vendorName
        +Date expenseDate
        +Decimal amount
        +ExpensePaymentMethod paymentMethod
        +String receiptUrl
        +String notes
        +String createdById
        +String updatedById
        +DateTime createdAt
        +DateTime updatedAt
    }

    class AdminUser {
        +String id
        +String name
        +String email
    }

    ExpenseCategory "1" --> "*" Expense : groups
    AdminUser "1" --> "*" Expense : creates
```

### Suggested Enums

```prisma
enum ExpensePaymentMethod {
  CASH
  QRIS
  BANK_TRANSFER
  E_WALLET
  DEBIT_CARD
  CREDIT_CARD
  OTHER
}
```

### Suggested Prisma Models

```prisma
model ExpenseCategory {
  id           String    @id @default(cuid()) @map("id")
  name         String
  slug         String    @unique
  description  String?
  color        String?
  displayOrder Int       @default(0) @map("display_order")
  isActive     Boolean   @default(true) @map("is_active")
  createdAt    DateTime  @default(now()) @map("created_at")
  updatedAt    DateTime  @updatedAt @map("updated_at")
  expenses     Expense[]

  @@map("expense_categories")
}

model Expense {
  id            String               @id @default(cuid()) @map("id")
  categoryId    String               @map("category_id")
  category      ExpenseCategory      @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  title         String
  vendorName    String?              @map("vendor_name")
  expenseDate   DateTime             @map("expense_date")
  amount        Decimal              @db.Decimal(12, 2)
  paymentMethod ExpensePaymentMethod @default(CASH) @map("payment_method")
  receiptUrl    String?              @map("receipt_url")
  notes         String?
  createdById   String?              @map("created_by_id")
  updatedById   String?              @map("updated_by_id")
  createdAt     DateTime             @default(now()) @map("created_at")
  updatedAt     DateTime             @updatedAt @map("updated_at")

  @@index([categoryId])
  @@index([expenseDate])
  @@index([paymentMethod])
  @@map("expenses")
}
```

> `onDelete: Restrict` prevents deleting a category that still has expense records. This is safer for financial history.

### Data Flow - Manage Category

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant DB as PostgreSQL
    participant RC as Revalidation Cache

    A->>SA: create/update/deleteExpenseCategory(formData)
    SA->>SA: Validate category name, slug, and order
    SA->>DB: Check category usage when deleting
    alt Category has no expenses
        SA->>DB: DELETE expense_categories
    else Category has expenses
        SA->>DB: UPDATE expense_categories SET is_active = false
    end
    SA->>RC: revalidatePath("/admin/expenses")
    SA->>RC: revalidatePath("/admin/expenses/breakdown")
    SA->>RC: revalidatePath("/admin/expenses/records")
    SA-->>A: Redirect to category list
```

### Data Flow - Create Expense

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant U as Upload Utility
    participant DB as PostgreSQL
    participant RC as Revalidation Cache

    A->>SA: createExpense(formData)
    SA->>SA: Validate with Zod schema
    SA->>U: Upload receipt if provided
    U-->>SA: receiptUrl
    SA->>DB: INSERT INTO expenses
    DB-->>SA: Created expense
    SA->>RC: revalidatePath("/admin/expenses")
    SA->>RC: revalidatePath("/admin/expenses/breakdown")
    SA->>RC: revalidatePath("/admin/expenses/records")
    SA->>RC: revalidatePath("/admin/dashboard")
    SA-->>A: Redirect to expense detail/list
```

### Data Flow - Bulk Upload Preview and Save

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant SA as Server Action
    participant P as Excel Parser
    participant DB as PostgreSQL
    participant RC as Revalidation Cache

    A->>SA: uploadExpenseImport(file)
    SA->>P: Parse .xlsx rows
    P-->>SA: Parsed expense draft rows
    SA->>DB: Load active categories and payment methods
    SA->>SA: Validate rows and build editable draft payload
    SA-->>A: Render preview table with prefilled editable rows

    A->>A: Edit invalid or warning rows inline
    A->>SA: validateExpenseImportDraft(editedRows)
    SA->>SA: Revalidate edited rows
    SA-->>A: Updated row statuses and messages

    A->>SA: saveExpenseImport(validSelectedRows)
    SA->>DB: INSERT expenses in transaction
    DB-->>SA: Created expense rows
    SA->>RC: revalidatePath("/admin/expenses")
    SA->>RC: revalidatePath("/admin/expenses/breakdown")
    SA->>RC: revalidatePath("/admin/expenses/records")
    SA->>RC: revalidatePath("/admin/dashboard")
    SA-->>A: Redirect to records with import result summary
```

### Data Flow - Dashboard Analytics Query

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    A->>N: GET /admin/expenses?period=month or from/to
    N->>N: Resolve selected range and previous comparable range
    N->>DB: SUM expenses for selected range
    N->>DB: SUM expenses for previous range
    N->>DB: GROUP BY date bucket for trend chart
    N->>DB: SELECT recent high-value expenses
    DB-->>N: KPI totals, comparison, trend buckets, recent records
    N-->>A: Render expense dashboard charts
```

### Data Flow - Generate Dashboard PDF

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant N as Next.js Server
    participant DB as PostgreSQL
    participant PDF as PDF Generator

    A->>N: GET /admin/expenses/report.pdf?period=custom&from=...&to=...
    N->>N: Authorize admin and validate period parameters
    N->>N: Resolve selected and previous comparable ranges
    N->>DB: Query KPI, trend, category, and high-value expense data
    DB-->>N: Aggregated dashboard report data
    N->>PDF: Render A4 expense dashboard report
    PDF-->>N: PDF byte stream
    N-->>A: 200 application/pdf with download filename
```

The dashboard page and PDF route must reuse the same range-resolution and analytics query functions. This prevents the downloaded report from calculating totals or comparison periods differently from the on-screen dashboard.

### Data Flow - Spending Breakdown Query

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant N as Next.js Server
    participant DB as PostgreSQL

    A->>N: GET /admin/expenses/breakdown?period=month or from/to
    N->>DB: SUM amount grouped by category
    N->>DB: SUM amount grouped by payment method
    N->>DB: SUM amount grouped by vendor
    N->>DB: GROUP BY date bucket and category for stacked trend
    DB-->>N: Breakdown datasets
    N-->>A: Render pie, bar, stacked, and table visuals
```

### Relationship with Other Features

| Feature | Relationship |
|---------|-------------|
| **Admin Dashboard** | Displays a compact current-period expense signal and links to Expense Dashboard |
| **Expense Dashboard** | Main visual surface for expense trend, comparison, and high-value records |
| **PDF Generator** | Renders the selected-period expense dashboard summary as an on-demand A4 document |
| **RBAC** | Controls list/detail/create/edit/delete/export permissions |
| **Media Upload** | Stores receipt image or proof-of-payment URL |
| **Audit Logs** | Records create/edit/delete actions for accountability |
| **Future POS/Sales** | Combines revenue and expenses for profit reporting |
| **Future Inventory** | Ingredient expenses can later be linked to stock purchases |

### Validation Rules

| Field | Rule |
|-------|------|
| Title | Required, max 120 characters |
| Category | Required, must reference active category |
| Expense date | Required, cannot be unreasonably far in the future |
| Amount | Required, greater than 0 |
| Payment method | Required enum value |
| Vendor name | Optional, max 120 characters |
| Receipt | Optional image/PDF, follows upload size limits |
| Notes | Optional, max 1,000 characters |

### Category Validation Rules

| Field | Rule |
|-------|------|
| Name | Required, max 80 characters, unique enough for admin clarity |
| Slug | Required, unique, generated from name but editable |
| Description | Optional, max 240 characters |
| Color | Optional hex color for dashboard/category badges |
| Display order | Optional number, defaults to 0 |
| Active status | Inactive categories cannot be selected for new expenses |

### Dashboard Metrics and Chart Data

| Metric | Description |
|--------|-------------|
| Total Expenses | Sum of expenses in the selected period |
| Expense Count | Number of expense records in the selected period |
| Average Per Day | Total expenses divided by day count in selected period |
| Period Change | Percentage increase/decrease versus previous comparable period |
| Trend Buckets | Daily, weekly, or monthly totals for line/bar chart |
| Top Category | Highest spending category for the selected period |
| Category Percentages | Category share of total spending for pie/donut chart |
| Payment Method Mix | Spending grouped by cash, QRIS, bank transfer, e-wallet, and other methods |
| Top Vendors | Vendors/suppliers ranked by total spending |
| High-Value Expenses | Largest recent records that may need owner attention |

### PDF Request Validation

| Input | Rule |
|-------|------|
| Permission | Admin must have `admin.expense.pdf.generate` |
| Period | Must be `week`, `month`, `year`, or `custom` |
| Custom `from` and `to` | Both required for `custom`; valid dates; `from` must not be after `to` |
| Date range | Must comply with the maximum report range configured for the dashboard |
| Output | Must return `application/pdf` with an attachment filename; validation failures return a normal error response, not a corrupt PDF |

### Visualization Notes

- Chart data should be aggregated on the server before rendering.
- The client should receive chart-ready buckets, not the full raw expense table.
- Empty states must explain when there is no data for the selected period.
- Custom date ranges should automatically choose sensible bucket sizes:
  - 1-31 days: daily buckets
  - 32-180 days: weekly buckets
  - More than 180 days: monthly buckets
- A chart library can be selected during implementation. Recharts is a reasonable candidate if the project does not already have a preferred chart system.

---

## MVP Scope

### Included in MVP

- Dynamic expense category CRUD with optional starter seed data.
- Expense CRUD.
- Excel template download for bulk upload.
- Bulk upload from Excel with editable preview table before save.
- Excel and CSV export for filtered expense records.
- Receipt upload using the existing upload utility.
- Filters by date range, category, payment method, and keyword.
- Expense dashboard with trend chart, period filter, KPI cards, and previous-period comparison.
- On-demand PDF generation from the expense dashboard using the active period filter.
- Separate spending breakdown page with category pie/donut chart and supporting visuals.
- RBAC access keys.
- Dashboard metric integration.

### Future Enhancements

- Budget targets per category.
- Recurring expenses, such as rent or internet.
- Expense approval workflow.
- Import history with rollback per import batch.
- Supplier management.
- Link ingredient purchases to inventory stock.
- Profit and loss report after POS/sales module exists.
- Bank, QRIS, or e-wallet reconciliation through third-party integrations.
