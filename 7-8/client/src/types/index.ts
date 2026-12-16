import type { ReactNode } from "react"

export type IconName = "home" | "calendar" | "users" | "car" | "orders" | "work" | "parts" | "payment" | "reports" | "settings" | "search" | "plus" | "bell" | "arrow" | "more" | "clock" | "check"

export type StatusType = "green" | "blue" | "orange" | "red" | "gray"

export type ButtonVariant = "primary" | "secondary" | "ghost"

export interface NavItem {
  label: string
  icon: IconName
  path: string
  badge?: number | string
}

export interface Appointment {
  time: string
  client: string
  car: string
  service: string
  master: string
  status: ReactNode
}

export interface TablePageData {
  title: string
  subtitle: string
  action: string
  headers: string[]
  rows: ReactNode[][]
}
