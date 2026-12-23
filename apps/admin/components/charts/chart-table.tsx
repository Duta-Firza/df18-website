import { cn } from '@df18/ui/lib/cn'
import type { ReactNode } from 'react'

export type ChartTableColumn = { label: string; numeric?: boolean }

/**
 * "Lihat sebagai tabel": the numbers behind a chart in a collapsed, scrollable table (keyboard and
 * screen-reader access to every data point; the SVG itself only has a summary).
 */
export function ChartTable({ columns, rows, caption }: { columns: ChartTableColumn[]; rows: { key: string; cells: ReactNode[] }[]; caption?: string }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-xs text-primary">Lihat sebagai tabel</summary>
      <div className="mt-2 max-h-72 overflow-auto rounded-lg border border-line">
        <table className="w-full text-left text-xs [&_td]:px-3 [&_td]:py-1.5 [&_th]:px-3 [&_th]:py-1.5">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="sticky top-0 bg-surface-2 text-subtle">
            <tr>
              {columns.map((c) => (
                <th key={c.label} className={cn(c.numeric && 'text-right', 'font-medium whitespace-nowrap')}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.key}>
                {r.cells.map((cell, i) => (
                  <td key={i} className={cn(columns[i]?.numeric ? 'text-right font-mono tabular-nums' : 'whitespace-nowrap')}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
