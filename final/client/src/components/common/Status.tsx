import type { ReactNode } from "react"
import type { StatusType } from "../../types"

interface StatusProps {
  type: StatusType
  children: ReactNode
  className?: string
}

export function Status({ type, children, className = "" }: StatusProps) {
  return (
    <span className={`status status-${type} ${className}`.trim()}>
      <span className="status-dot" />
      {children}
    </span>
  )
}

export default Status
