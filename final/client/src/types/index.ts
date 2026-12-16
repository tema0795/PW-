import type { ReactNode } from "react"

export type IconName =
  | "home"
  | "calendar"
  | "users"
  | "car"
  | "orders"
  | "work"
  | "parts"
  | "payment"
  | "reports"
  | "settings"
  | "search"
  | "plus"
  | "bell"
  | "arrow"
  | "more"
  | "clock"
  | "check"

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

export interface AppointmentRecord {
  _id?: string
  time: string
  date?: string
  client: string
  car: string
  service: string
  master: string
  status: string
  statusType: StatusType
}

export interface OrderRecord {
  _id?: string
  orderNumber: string
  client: string
  car: string
  service: string
  amount: number
  status: string
  statusType: StatusType
  servicesCost?: number
  partsCost?: number
  paymentStatus?: "Оплачено" | "При выдаче" | "Ожидает"
  notes?: string
}

export interface OrderTab {
  label: string
  count: number
}

export interface ClientRecord {
  _id?: string
  initials?: string
  name: string
  subtitle?: string
  phone: string
  car?: string
  visitsCount?: number
  lastVisit?: string
}

export interface VehicleRecord {
  _id?: string
  model: string
  details?: string
  plate: string
  owner: string
  lastVisit?: string
  repairsCount?: number
  status: string
  statusType: StatusType
}

export interface ServiceRecord {
  _id?: string
  name: string
  category: string
  normHours: number
  price: number
  status: string
  statusType: StatusType
}

export interface PartRecord {
  _id?: string
  article: string
  name: string
  brand: string
  quantity: number
  unit?: string
  price: number
  status?: string
  statusType?: StatusType
}

export interface PaymentRecord {
  _id?: string
  orderNumber: string
  client: string
  servicesCost: number
  partsCost: number
  total?: number
  status: string
  statusType: StatusType
}

export interface PaymentStats {
  servicesCost: number
  partsCost: number
  totalSum: number
  paidSum: number
}

export interface SettingsRecord {
  _id?: string
  companyName: string
  phone: string
  address: string
  scheduleWeekday: string
  scheduleWeekend: string
}

export interface AttentionItem {
  id: string
  type: "orange" | "red" | "blue"
  icon: IconName
  title: string
  subtitle: string
  time: string
}

export interface DashboardStats {
  user: string
  stats: { label: string; value: string; note: string; icon: IconName }[]
  appointments: AppointmentRecord[]
  attentionItems: AttentionItem[]
}

export interface ReportsData {
  period?: "year" | "quarter"
  summary: {
    revenueMonth: string
    revenueGrowth: string
    averageBill: string
    averageBillGrowth: string
    occupancyRate: string
    occupancyTarget: string
  }
  monthlyRevenueBars: number[]
  monthLabels: string[]
}

export interface TablePageData {
  title: string
  subtitle: string
  action: string
  headers: string[]
  rows: ReactNode[][]
}
