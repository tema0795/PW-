import type { ReactNode } from "react"
import type { ButtonVariant, IconName } from "../../types"
import { Icon } from "./Icon"

interface ButtonProps {
  children: ReactNode
  variant?: ButtonVariant
  icon?: IconName
  onClick?: () => void
  type?: "button" | "submit" | "reset"
  className?: string
}

export function Button({
  children,
  variant = "primary",
  icon,
  onClick,
  type = "button",
  className = "",
}: ButtonProps) {
  const combinedClass = `button button-${variant} ${className}`.trim()
  return (
    <button type={type} className={combinedClass} onClick={onClick}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  )
}

export default Button
