import type {
  AppointmentRecord,
  ClientRecord,
  DashboardStats,
  OrderRecord,
  OrderTab,
  PartRecord,
  PaymentRecord,
  PaymentStats,
  ReportsData,
  ServiceRecord,
  SettingsRecord,
  VehicleRecord,
} from "../types"

const API_URL = import.meta.env.VITE_API_URL || "/api"

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_URL}${endpoint}`
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  }

  const response = await fetch(url, { ...options, headers })
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.error || `Ошибка сервера: ${response.status} ${response.statusText}`)
  }
  return (await response.json()) as T
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError"
}

// Dashboard & Reports
export const getDashboardData = (signal?: AbortSignal) =>
  request<DashboardStats>("/dashboard/stats", { signal })

export const getReportsData = (period: "year" | "quarter" = "year", signal?: AbortSignal) =>
  request<ReportsData>(`/dashboard/reports?period=${encodeURIComponent(period)}`, { signal })

// Appointments
export const getAppointments = (search = "", signal?: AbortSignal) =>
  request<AppointmentRecord[]>(
    `/appointments${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    { signal }
  )

export const createAppointment = (data: Partial<AppointmentRecord>) =>
  request<AppointmentRecord>("/appointments", { method: "POST", body: JSON.stringify(data) })

export const updateAppointment = (id: string, data: Partial<AppointmentRecord>) =>
  request<AppointmentRecord>(`/appointments/${id}`, { method: "PUT", body: JSON.stringify(data) })

export const deleteAppointment = (id: string) =>
  request<{ message: string }>(`/appointments/${id}`, { method: "DELETE" })

// Orders
export const getOrders = (status = "Все", search = "", signal?: AbortSignal) => {
  const params = new URLSearchParams()
  if (status && status !== "Все") params.append("status", status)
  if (search) params.append("search", search)
  const qs = params.toString()
  return request<{ orders: OrderRecord[]; tabs: OrderTab[] }>(
    `/orders${qs ? `?${qs}` : ""}`,
    { signal }
  )
}

export const createOrder = (data: Partial<OrderRecord>) =>
  request<OrderRecord>("/orders", { method: "POST", body: JSON.stringify(data) })

export const updateOrder = (id: string, data: Partial<OrderRecord>) =>
  request<OrderRecord>(`/orders/${id}`, { method: "PUT", body: JSON.stringify(data) })

export const deleteOrder = (id: string) =>
  request<{ message: string }>(`/orders/${id}`, { method: "DELETE" })

// Clients
export const getClients = (search = "", page = 1, signal?: AbortSignal) => {
  const params = new URLSearchParams()
  if (search) params.append("search", search)
  params.append("page", String(page))
  return request<{ clients: ClientRecord[]; total: number; page: number; pages: number }>(
    `/clients?${params.toString()}`,
    { signal }
  )
}

export const createClient = (data: Partial<ClientRecord>) =>
  request<ClientRecord>("/clients", { method: "POST", body: JSON.stringify(data) })

export const updateClient = (id: string, data: Partial<ClientRecord>) =>
  request<ClientRecord>(`/clients/${id}`, { method: "PUT", body: JSON.stringify(data) })

export const deleteClient = (id: string) =>
  request<{ message: string }>(`/clients/${id}`, { method: "DELETE" })

// Vehicles
export const getVehicles = (search = "", status = "", signal?: AbortSignal) => {
  const params = new URLSearchParams()
  if (search) params.append("search", search)
  if (status && status !== "Все автомобили" && status !== "Все") params.append("status", status)
  const qs = params.toString()
  return request<VehicleRecord[]>(`/vehicles${qs ? `?${qs}` : ""}`, { signal })
}

export const createVehicle = (data: Partial<VehicleRecord>) =>
  request<VehicleRecord>("/vehicles", { method: "POST", body: JSON.stringify(data) })

export const updateVehicle = (id: string, data: Partial<VehicleRecord>) =>
  request<VehicleRecord>(`/vehicles/${id}`, { method: "PUT", body: JSON.stringify(data) })

export const deleteVehicle = (id: string) =>
  request<{ message: string }>(`/vehicles/${id}`, { method: "DELETE" })

// Services
export const getServices = (search = "", category = "", signal?: AbortSignal) => {
  const params = new URLSearchParams()
  if (search) params.append("search", search)
  if (category && category !== "Все категории" && category !== "Все") {
    params.append("category", category)
  }
  const qs = params.toString()
  return request<ServiceRecord[]>(`/services${qs ? `?${qs}` : ""}`, { signal })
}

export const createService = (data: Partial<ServiceRecord>) =>
  request<ServiceRecord>("/services", { method: "POST", body: JSON.stringify(data) })

export const updateService = (id: string, data: Partial<ServiceRecord>) =>
  request<ServiceRecord>(`/services/${id}`, { method: "PUT", body: JSON.stringify(data) })

export const deleteService = (id: string) =>
  request<{ message: string }>(`/services/${id}`, { method: "DELETE" })

// Parts
export const getParts = (search = "", status = "", signal?: AbortSignal) => {
  const params = new URLSearchParams()
  if (search) params.append("search", search)
  if (status && status !== "Все категории" && status !== "Все") params.append("status", status)
  const qs = params.toString()
  return request<{ parts: PartRecord[]; totalCount: number; lowStockCount: number }>(
    `/parts${qs ? `?${qs}` : ""}`,
    { signal }
  )
}

export const createPart = (data: Partial<PartRecord>) =>
  request<PartRecord>("/parts", { method: "POST", body: JSON.stringify(data) })

export const updatePart = (id: string, data: Partial<PartRecord>) =>
  request<PartRecord>(`/parts/${id}`, { method: "PUT", body: JSON.stringify(data) })

export const deletePart = (id: string) =>
  request<{ message: string }>(`/parts/${id}`, { method: "DELETE" })

// Payments
export const getPayments = (search = "", status = "", signal?: AbortSignal) => {
  const params = new URLSearchParams()
  if (search) params.append("search", search)
  if (status && status !== "Все оплаты" && status !== "Все") params.append("status", status)
  const qs = params.toString()
  return request<{ payments: PaymentRecord[]; stats: PaymentStats }>(
    `/payments${qs ? `?${qs}` : ""}`,
    { signal }
  )
}

export const createPayment = (data: Partial<PaymentRecord>) =>
  request<PaymentRecord>("/payments", { method: "POST", body: JSON.stringify(data) })

export const updatePayment = (id: string, data: Partial<PaymentRecord>) =>
  request<PaymentRecord>(`/payments/${id}`, { method: "PUT", body: JSON.stringify(data) })

export const deletePayment = (id: string) =>
  request<{ message: string }>(`/payments/${id}`, { method: "DELETE" })

// Settings
export const getSettings = (signal?: AbortSignal) =>
  request<SettingsRecord>("/settings", { signal })

export const updateSettings = (data: Partial<SettingsRecord>) =>
  request<SettingsRecord>("/settings", { method: "PUT", body: JSON.stringify(data) })
