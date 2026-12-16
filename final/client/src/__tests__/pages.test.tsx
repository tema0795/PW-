import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"

import * as api from "../api"
import { Dashboard } from "../pages/Dashboard"
import { Orders } from "../pages/Orders"
import { Clients } from "../pages/Clients"
import { Parts } from "../pages/Parts"
import { Payments } from "../pages/Payments"
import { Reports } from "../pages/Reports"
import { Settings } from "../pages/Settings"
import { NotFound } from "../pages/NotFound"

vi.mock("../api", async () => {
  const actual = await vi.importActual<typeof import("../api")>("../api")
  return {
    ...actual,
    getDashboardData: vi.fn(),
    createAppointment: vi.fn(),
    getOrders: vi.fn(),
    createOrder: vi.fn(),
    getClients: vi.fn(),
    createClient: vi.fn(),
    getParts: vi.fn(),
    createPart: vi.fn(),
    getPayments: vi.fn(),
    createPayment: vi.fn(),
    getReportsData: vi.fn(),
    getSettings: vi.fn(),
    updateSettings: vi.fn(),
  }
})

describe("Application pages integration tests", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("Dashboard renders API stats, dynamic attention items, and submits new appointment", async () => {
    vi.mocked(api.getDashboardData).mockResolvedValue({
      user: "Александр",
      stats: [
        { label: "Записи на сегодня", value: "9", note: "3 в работе", icon: "calendar" },
        { label: "Открытые заказы", value: "14", note: "4 новых", icon: "orders" },
        { label: "Автомобили в работе", value: "6", note: "2 мастера", icon: "work" },
        { label: "Готовы к выдаче", value: "3", note: "На 54 000 ₽", icon: "check" },
      ],
      appointments: [
        { time: "09:30", client: "Тест Клиент", car: "Audi A4", service: "ТО", master: "Соколов", status: "В работе", statusType: "blue" },
      ],
      attentionItems: [
        { id: "att-dyn", type: "red", icon: "bell", title: "Нет фильтра", subtitle: "MANN OF-2018", time: "срочно" },
      ],
    })
    vi.mocked(api.createAppointment).mockResolvedValue({
      time: "15:00",
      client: "Петр",
      car: "BMW",
      service: "Диагностика",
      master: "М. Соколов",
      status: "В работе",
      statusType: "blue",
    })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(await screen.findByText("Тест Клиент")).toBeInTheDocument()
    expect(screen.getByText("Нет фильтра")).toBeInTheDocument()
    expect(screen.getByText("9")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Новая запись" }))
    fireEvent.change(screen.getByPlaceholderText("Иван Иванов"), { target: { value: "Петр" } })
    fireEvent.change(screen.getByPlaceholderText("BMW X5 · А001АА"), { target: { value: "BMW" } })
    fireEvent.change(screen.getByPlaceholderText("Замена масла"), { target: { value: "Диагностика" } })
    fireEvent.click(screen.getByRole("button", { name: "Создать запись" }))

    await waitFor(() => {
      expect(api.createAppointment).toHaveBeenCalledWith(
        expect.objectContaining({ client: "Петр", car: "BMW", service: "Диагностика" })
      )
    })
  })

  it("Dashboard shows inline error banner if createAppointment fails", async () => {
    vi.mocked(api.getDashboardData).mockRejectedValue(new Error("Offline"))
    vi.mocked(api.createAppointment).mockRejectedValue(new Error("Сервер недоступен"))

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    fireEvent.click(screen.getByRole("button", { name: "Новая запись" }))
    fireEvent.change(screen.getByPlaceholderText("Иван Иванов"), { target: { value: "Петр" } })
    fireEvent.change(screen.getByPlaceholderText("BMW X5 · А001АА"), { target: { value: "BMW" } })
    fireEvent.change(screen.getByPlaceholderText("Замена масла"), { target: { value: "ТО" } })
    fireEvent.click(screen.getByRole("button", { name: "Создать запись" }))

    expect(await screen.findByText("Сервер недоступен")).toBeInTheDocument()
  })

  it("Orders switches tabs and creates new order", async () => {
    vi.mocked(api.getOrders).mockResolvedValue({
      orders: [
        { _id: "o1", orderNumber: "ЗН-2481", client: "Алексей Морозов", car: "BMW X3", service: "ТО", amount: 28400, status: "В работе", statusType: "blue" },
      ],
      tabs: [
        { label: "Все", count: 5 },
        { label: "Готовы", count: 2 },
      ],
    })
    vi.mocked(api.createOrder).mockResolvedValue({
      _id: "o2",
      orderNumber: "ЗН-2482",
      client: "Олег",
      car: "Kia",
      service: "ТО",
      amount: 15000,
      status: "В работе",
      statusType: "blue",
    })

    render(
      <MemoryRouter>
        <Orders />
      </MemoryRouter>
    )

    expect(await screen.findByText("ЗН-2481")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Готовы/ }))
    await waitFor(() => {
      expect(api.getOrders).toHaveBeenCalledWith("Готовы", "", expect.any(AbortSignal))
    })

    fireEvent.click(screen.getByRole("button", { name: "Новый заказ" }))
    fireEvent.change(screen.getByPlaceholderText("Алексей Морозов"), { target: { value: "Олег" } })
    fireEvent.change(screen.getByPlaceholderText("BMW X3 · А777МР"), { target: { value: "Kia" } })
    fireEvent.change(screen.getByPlaceholderText("Плановое ТО"), { target: { value: "ТО" } })
    fireEvent.click(screen.getByRole("button", { name: "Создать заказ" }))

    await waitFor(() => {
      expect(api.createOrder).toHaveBeenCalled()
    })
  })

  it("Clients handles pagination buttons and total count accurately", async () => {
    vi.mocked(api.getClients)
      .mockResolvedValueOnce({
        clients: [{ _id: "c1", initials: "АМ", name: "Алексей Морозов", phone: "+7 999 123-45-67", car: "BMW X3", visitsCount: 8, lastVisit: "18 июня" }],
        total: 60,
        page: 1,
        pages: 2,
      })
      .mockResolvedValueOnce({
        clients: [{ _id: "c2", initials: "ЕВ", name: "Елена Волкова", phone: "+7 916 842-10-04", car: "Kia Rio", visitsCount: 3, lastVisit: "18 июня" }],
        total: 60,
        page: 2,
        pages: 2,
      })

    render(
      <MemoryRouter>
        <Clients />
      </MemoryRouter>
    )

    expect(await screen.findByText("Алексей Морозов")).toBeInTheDocument()
    expect(screen.getByText("60 клиентов в базе")).toBeInTheDocument()

    const prevBtn = screen.getByRole("button", { name: "Назад" })
    const nextBtn = screen.getByRole("button", { name: "Далее" })
    expect(prevBtn).toBeDisabled()
    expect(nextBtn).toBeEnabled()

    fireEvent.click(nextBtn)
    expect(await screen.findByText("Елена Волкова")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Далее" })).toBeDisabled()
  })

  it("Parts renders warehouse stats from API", async () => {
    vi.mocked(api.getParts).mockResolvedValue({
      parts: [{ _id: "p1", article: "BP-4471", name: "Колодки Brembo", brand: "Brembo", quantity: 3, unit: "компл.", price: 8900, status: "Заканчивается", statusType: "orange" }],
      totalCount: 15,
      lowStockCount: 2,
    })

    render(
      <MemoryRouter>
        <Parts />
      </MemoryRouter>
    )

    expect(await screen.findByText("Колодки Brembo")).toBeInTheDocument()
    expect(screen.getByText("15 позиций · 2 позиций заканчиваются")).toBeInTheDocument()
  })

  it("Payments displays financial summary and parts share percentage", async () => {
    vi.mocked(api.getPayments).mockResolvedValue({
      payments: [{ _id: "pay1", orderNumber: "ЗН-2478", client: "Ирина Соколова", servicesCost: 6000, partsCost: 4000, total: 10000, status: "Оплачено", statusType: "green" }],
      stats: { servicesCost: 6000, partsCost: 4000, totalSum: 10000, paidSum: 10000 },
    })

    render(
      <MemoryRouter>
        <Payments />
      </MemoryRouter>
    )

    expect(await screen.findByText("Ирина Соколова")).toBeInTheDocument()
    expect(screen.getByText("40% от оборота")).toBeInTheDocument()
  })

  it("Reports switches period and exports UTF-8 CSV", async () => {
    vi.mocked(api.getReportsData)
      .mockResolvedValueOnce({
        period: "year",
        summary: {
          revenueMonth: "1,1 млн ₽",
          revenueGrowth: "↑ 14,8%",
          averageBill: "24 680 ₽",
          averageBillGrowth: "↑ 3,2%",
          occupancyRate: "82%",
          occupancyTarget: "Цель — 85%",
        },
        monthlyRevenueBars: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120],
        monthLabels: ["Июл", "Авг", "Сен", "Окт", "Ноя", "Дек", "Янв", "Фев", "Мар", "Апр", "Май", "Июн"],
      })
      .mockResolvedValueOnce({
        period: "quarter",
        summary: {
          revenueMonth: "1,2 млн ₽",
          revenueGrowth: "↑ 16%",
          averageBill: "26 000 ₽",
          averageBillGrowth: "↑ 4%",
          occupancyRate: "85%",
          occupancyTarget: "Цель — 85%",
        },
        monthlyRevenueBars: [100, 110, 120],
        monthLabels: ["Апр", "Май", "Июн"],
      })

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})

    render(
      <MemoryRouter>
        <Reports />
      </MemoryRouter>
    )

    expect(await screen.findByText("1,1 млн ₽")).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Период отчёта"), { target: { value: "quarter" } })
    expect(await screen.findByText("Последние 3 месяца, тыс. ₽")).toBeInTheDocument()
    expect(api.getReportsData).toHaveBeenLastCalledWith("quarter", expect.any(AbortSignal))

    fireEvent.click(screen.getByRole("button", { name: "Скачать отчёт" }))
    expect(clickSpy).toHaveBeenCalledTimes(1)
  })

  it("Settings loads and updates company info and work schedule", async () => {
    vi.mocked(api.getSettings).mockResolvedValue({
      companyName: "АвтоПрофи Сервис",
      phone: "+7 (495) 120-45-60",
      address: "Москва, ул. Автозаводская, 18",
      scheduleWeekday: "08:00 — 20:00",
      scheduleWeekend: "09:00 — 18:00",
    })
    vi.mocked(api.updateSettings).mockResolvedValue({
      companyName: "АвтоПрофи Центр",
      phone: "+7 (495) 120-45-60",
      address: "Москва, ул. Автозаводская, 18",
      scheduleWeekday: "09:00 — 21:00",
      scheduleWeekend: "09:00 — 18:00",
    })

    render(
      <MemoryRouter>
        <Settings />
      </MemoryRouter>
    )

    const nameInput = await screen.findByDisplayValue("АвтоПрофи Сервис")
    const weekdayInput = screen.getByDisplayValue("08:00 — 20:00")

    fireEvent.change(nameInput, { target: { value: "АвтоПрофи Центр" } })
    fireEvent.change(weekdayInput, { target: { value: "09:00 — 21:00" } })
    fireEvent.click(screen.getByRole("button", { name: "Сохранить" }))

    expect(await screen.findByText("✓ Настройки успешно сохранены!")).toBeInTheDocument()
    expect(api.updateSettings).toHaveBeenCalledWith(
      expect.objectContaining({
        companyName: "АвтоПрофи Центр",
        scheduleWeekday: "09:00 — 21:00",
      })
    )
  })

  it("NotFound renders 404 message", () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    )
    expect(screen.getByText("404")).toBeInTheDocument()
    expect(screen.getByText("Страница не найдена")).toBeInTheDocument()
  })
})
