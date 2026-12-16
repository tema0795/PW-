import type { ButtonHTMLAttributes, ReactNode } from "react"
import type { ButtonVariant, IconName } from "../../types"
import { Icon } from "./Icon"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: ButtonVariant
  icon?: IconName
}

export function Button({
  children,
  variant = "primary",
  icon,
  type = "button",
  className = "",
  ...rest
}: ButtonProps) {
  const combinedClass = `button button-${variant} ${className}`.trim()
  return (
    <button type={type} className={combinedClass} {...rest}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  )
}

export default Button
