import type { ReactNode } from "react"

interface DataTableProps {
  headers: string[]
  rows: ReactNode[][]
  className?: string
}

export function DataTable({ headers, rows, className = "" }: DataTableProps) {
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
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, colIndex) => (
                <td key={colIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
