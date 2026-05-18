export function DataTable({ children }: { children: React.ReactNode }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">{children}</table>
    </div>
  );
}
export function Th({ children }: { children: React.ReactNode }) {
  return <th className="border-line bg-card/70 border-b px-4 py-3 font-black">{children}</th>;
}
export function Td({ children }: { children: React.ReactNode }) {
  return <td className="border-line border-b px-4 py-3 align-top">{children}</td>;
}
