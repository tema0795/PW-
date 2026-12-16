import type { ReactNode, CSSProperties } from "react"

interface CardProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

export function Card({ children, className = "", style }: CardProps) {
  return (
    <section className={`card ${className}`.trim()} style={style}>
      {children}
    </section>
  )
}

export default Card
