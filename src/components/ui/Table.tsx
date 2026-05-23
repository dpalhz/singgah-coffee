import clsx from "clsx";

type TableProps = React.HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode;
  tableClassName?: string;
};

export function Table({ children, className, tableClassName, ...props }: TableProps) {
  return (
    <div {...props} className={clsx("admin-table-card card overflow-x-auto", className)}>
      <table
        className={clsx("admin-data-table w-full min-w-[720px] text-left text-sm", tableClassName)}
      >
        {children}
      </table>
    </div>
  );
}

export function THead({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement> & { children: React.ReactNode }) {
  return (
    <thead {...props} className={className}>
      {children}
    </thead>
  );
}

export function TBody({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement> & { children: React.ReactNode }) {
  return (
    <tbody {...props} className={className}>
      {children}
    </tbody>
  );
}

export function Tr({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement> & { children: React.ReactNode }) {
  return (
    <tr
      {...props}
      className={clsx(
        "transition-colors hover:bg-[color-mix(in_srgb,var(--surface)_52%,transparent)]",
        className,
      )}
    >
      {children}
    </tr>
  );
}

export function Th({
  children,
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & { children?: React.ReactNode }) {
  return (
    <th
      {...props}
      className={clsx(
        "border-line bg-card/70 border-b px-4 py-3 font-black whitespace-nowrap",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  label,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement> & { children: React.ReactNode; label?: string }) {
  return (
    <td
      {...props}
      className={clsx("border-line border-b px-4 py-3 align-top", className)}
      data-label={label}
    >
      {children}
    </td>
  );
}
