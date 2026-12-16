import type { ReactNode } from "react"

interface DataTableProps {
  headers: string[]
  rows: ReactNode[][]
  className?: string
  emptyMessage?: string
}

export function DataTable({
  headers,
  rows,
  className = "",
  emptyMessage = "Записи не найдены",
}: DataTableProps) {
  return (
    <div className={`table-wrap ${className}`.trim()}>
      <table>
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={header ? `${header}-${index}` : index}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={headers.length} className="empty-state">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, colIndex) => (
                  <td key={colIndex}>{cell}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
