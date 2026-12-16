import type { NavItem } from "../types"

export const navigationItems: NavItem[] = [
  { label: "Главная", icon: "home", path: "/" },
  { label: "Запись клиентов", icon: "calendar", path: "/appointments" },
  { label: "Клиенты", icon: "users", path: "/clients" },
  { label: "Автомобили", icon: "car", path: "/vehicles" },
  { label: "Заказы", icon: "orders", path: "/orders", badge: 18 },
  { label: "Работы", icon: "work", path: "/services" },
  { label: "Запчасти", icon: "parts", path: "/parts" },
  { label: "Оплата", icon: "payment", path: "/payments" },
  { label: "Отчёты", icon: "reports", path: "/reports" },
  { label: "Настройки", icon: "settings", path: "/settings" },
]

export default navigationItems
