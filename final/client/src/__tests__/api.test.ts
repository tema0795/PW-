import { describe, it, expect, vi, beforeEach } from "vitest"
import {
  getDashboardData,
  getReportsData,
  getAppointments,
  createAppointment,
  getOrders,
  createOrder,
  getClients,
  getVehicles,
  getServices,
  getParts,
  getPayments,
  getSettings,
  updateSettings,
  isAbortError,
} from "../api"

describe("Frontend API client", () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal("fetch", fetchMock)
  })

  function mockJsonResponse(data: unknown, ok = true, status = 200, statusText = "OK") {
    fetchMock.mockResolvedValueOnce({
      ok,
      status,
      statusText,
      json: async () => data,
    })
  }

  it("calls dashboard and reports endpoints with proper URLs", async () => {
    mockJsonResponse({ user: "Александр", stats: [], appointments: [], attentionItems: [] })
    await getDashboardData()
    expect(fetchMock).toHaveBeenCalledWith("/api/dashboard/stats", expect.objectContaining({
      headers: expect.objectContaining({ "Content-Type": "application/json" }),
    }))

    mockJsonResponse({ period: "quarter", monthlyRevenueBars: [1, 2, 3], monthLabels: ["Апр", "Май", "Июн"] })
    await getReportsData("quarter")
    expect(fetchMock).toHaveBeenLastCalledWith("/api/dashboard/reports?period=quarter", expect.any(Object))
  })

  it("encodes search and filter query parameters across resources", async () => {
    mockJsonResponse([])
    await getAppointments("BMW X3")
    expect(fetchMock).toHaveBeenLastCalledWith("/api/appointments?search=BMW%20X3", expect.any(Object))

    mockJsonResponse({ orders: [], tabs: [] })
    await getOrders("Готовы", "ЗН-2478")
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/orders?status=%D0%93%D0%BE%D1%82%D0%BE%D0%B2%D1%8B&search=%D0%97%D0%9D-2478",
      expect.any(Object)
    )

    mockJsonResponse({ clients: [], total: 0, page: 2, pages: 1 })
    await getClients("Иван", 2)
    expect(fetchMock).toHaveBeenLastCalledWith("/api/clients?search=%D0%98%D0%B2%D0%B0%D0%BD&page=2", expect.any(Object))

    mockJsonResponse([])
    await getVehicles("Kia", "Все автомобили")
    expect(fetchMock).toHaveBeenLastCalledWith("/api/vehicles?search=Kia", expect.any(Object))

    mockJsonResponse([])
    await getServices("", "ТО")
    expect(fetchMock).toHaveBeenLastCalledWith("/api/services?category=%D0%A2%D0%9E", expect.any(Object))

    mockJsonResponse({ parts: [], totalCount: 0, lowStockCount: 0 })
    await getParts("Brembo", "Заканчивается")
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/parts?search=Brembo&status=%D0%97%D0%B0%D0%BA%D0%B0%D0%BD%D1%87%D0%B8%D0%B2%D0%B0%D0%B5%D1%82%D1%81%D1%8F",
      expect.any(Object)
    )

    mockJsonResponse({ payments: [], stats: { servicesCost: 0, partsCost: 0, totalSum: 0, paidSum: 0 } })
    await getPayments("", "Оплачено")
    expect(fetchMock).toHaveBeenLastCalledWith("/api/payments?status=%D0%9E%D0%BF%D0%BB%D0%B0%D1%87%D0%B5%D0%BD%D0%BE", expect.any(Object))
  })

  it("sends POST and PUT payloads cleanly", async () => {
    mockJsonResponse({ _id: "1" })
    await createAppointment({ client: "Иван", time: "10:00" })
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/appointments",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ client: "Иван", time: "10:00" }),
      })
    )

    mockJsonResponse({ _id: "2" })
    await createOrder({ client: "Иван", amount: 5000 })
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/orders",
      expect.objectContaining({ method: "POST" })
    )

    mockJsonResponse({ companyName: "АвтоПрофи" })
    await getSettings()
    mockJsonResponse({ companyName: "АвтоПрофи 2" })
    await updateSettings({ companyName: "АвтоПрофи 2" })
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/settings",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({ companyName: "АвтоПрофи 2" }),
      })
    )
  })

  it("throws descriptive error from backend JSON or statusText", async () => {
    mockJsonResponse({ error: "Артикул уже существует" }, false, 409, "Conflict")
    await expect(createOrder({})).rejects.toThrow("Артикул уже существует")

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 502,
      statusText: "Bad Gateway",
      json: async () => {
        throw new Error("Invalid JSON")
      },
    })
    await expect(getSettings()).rejects.toThrow("Ошибка сервера: 502 Bad Gateway")
  })

  it("isAbortError detects DOMException AbortError accurately", () => {
    expect(isAbortError(new DOMException("Aborted", "AbortError"))).toBe(true)
    expect(isAbortError(new Error("Network error"))).toBe(false)
  })
})
