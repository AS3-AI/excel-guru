/** A read-only spreadsheet snapshot: first row is column letters, first column row numbers. */
export function SheetPreview({ rows }: { rows: string[][] }) {
  return (
    <div className="my-s4 w-fit max-w-full overflow-x-auto rounded-ledger border-2 border-solid border-ink bg-surface">
      <table className="border-collapse font-ledger-code text-[0.85rem] tabular-nums [&_td]:min-w-[72px] [&_td]:border-r [&_td]:border-b [&_td]:border-solid [&_td]:border-border [&_td]:px-[10px] [&_td]:py-[6px] [&_tr:first-child_td]:bg-surface-sunk [&_tr:first-child_td]:text-center [&_tr:first-child_td]:text-muted [&_td:first-child]:min-w-[32px] [&_td:first-child]:bg-surface-sunk [&_td:first-child]:text-center [&_td:first-child]:text-muted">
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
