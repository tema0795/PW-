import type { ReactNode, ChangeEvent } from "react"

interface SelectProps {
  children: ReactNode
  value?: string
  onChange?: (e: ChangeEvent<HTMLSelectElement>) => void
  className?: string
}

export function Select({
  children,
  value,
  onChange,
  className = "",
}: SelectProps) {
  return (
    <select
      className={`select ${className}`.trim()}
      value={value}
      onChange={onChange}
    >
      {children}
    </select>
  )
}

export default Select
