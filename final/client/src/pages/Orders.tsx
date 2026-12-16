import { useState, useEffect, useCallback } from "react"
import { useSearchParams } from "react-router-dom"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { FormField } from "../components/common/FormField"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { orderRows as initialOrderRows } from "../data/mockData"
import { getOrders, createOrder, isAbortError } from "../api"
import { useDebouncedValue } from "../hooks/useDebouncedValue"
import type { OrderRecord, OrderTab, StatusType } from "../types"

const ORDER_STATUS_MAP: Record<string, StatusType> = {
  "В работе": "blue",
  Согласование: "orange",
  "Ожидает запчасть": "orange",
  Готов: "green",
}

export function Orders() {
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState("Все")
  const [search, setSearch] = useState(() => searchParams.get("search") || "")
  const debouncedSearch = useDebouncedValue(search, 250)
  const [tabs, setTabs] = useState<OrderTab[]>([
    { label: "Все", count: 48 },
    { label: "Новые", count: 6 },
    { label: "В работе", count: 12 },
    { label: "Ожидают", count: 5 },
    { label: "Готовы", count: 5 },
  ])
  const [orders, setOrders] = useState<(OrderRecord | any[])[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    client: "",
    car: "",
    service: "",
    amount: 15000,
    status: "В работе",
    statusType: "blue" as StatusType,
  })

  useEffect(() => {
    const paramSearch = searchParams.get("search")
    if (paramSearch !== null) {
      setSearch(paramSearch)
    }
  }, [searchParams])

  const loadData = useCallback(
    (signal?: AbortSignal) => {
      getOrders(activeTab, debouncedSearch, signal)
        .then((data) => {
          if (data.tabs && data.tabs.length > 0) {
            setTabs(data.tabs)
          }
          if (data.orders && data.orders.length > 0) {
            setOrders(data.orders)
          } else if (!debouncedSearch && activeTab === "Все") {
            setOrders(initialOrderRows)
          } else {
            setOrders([])
          }
        })
        .catch((err) => {
          if (!isAbortError(err)) {
            setOrders(initialOrderRows)
          }
        })
    },
    [activeTab, debouncedSearch]
  )

  useEffect(() => {
    const controller = new AbortController()
    loadData(controller.signal)
    return () => controller.abort()
  }, [loadData])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSubmitting(true)
    try {
      await createOrder({
        ...form,
        amount: Number(form.amount),
      })
      setIsModalOpen(false)
      setForm({ client: "", car: "", service: "", amount: 15000, status: "В работе", statusType: "blue" })
      loadData()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка создания заказа")
    } finally {
      setSubmitting(false)
    }
  }

  const formattedRows = orders.map((r, i) => {
    if (Array.isArray(r)) {
      return [
        <b key={`order-${i}`} className="order-number">
          {r[0]}
        </b>,
        ...r.slice(1),
      ]
    }
    return [
      <b key={`order-${r._id || i}`} className="order-number">
        {r.orderNumber}
      </b>,
      r.client,
      r.car,
      r.service,
      `${(r.amount || 0).toLocaleString("ru-RU")} ₽`,
      <Status key={`st-${r._id || i}`} type={r.statusType || "blue"}>
        {r.status || "В работе"}
      </Status>,
    ]
  })

  return (
    <>
      <PageHeader
        title="Заказы"
        subtitle={`${orders.length} заказов в списке`}
        action="Новый заказ"
        onAction={() => {
          setErrorMsg("")
          setIsModalOpen(true)
        }}
      />

      <div className="mini-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            className={activeTab === tab.label ? "active" : ""}
            onClick={() => setActiveTab(tab.label)}
          >
            {tab.label} <span>{tab.count}</span>
          </button>
        ))}
      </div>

      <Card>
        <Toolbar
          placeholder="Номер, клиент или автомобиль"
          searchValue={search}
          filterValue={activeTab}
          filterOptions={tabs.map((t) => t.label)}
          onSearchChange={(q) => setSearch(q)}
          onFilterChange={(tab) => setActiveTab(tab)}
        />
        <DataTable
          headers={["Заказ", "Клиент", "Автомобиль", "Работы", "Сумма", "Статус"]}
          rows={formattedRows}
        />
      </Card>

      <Modal isOpen={isModalOpen} title="Создать заказ-наряд" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} className="modal-form">
          {errorMsg && <div className="alert-banner error">{errorMsg}</div>}
          <FormField label="Клиент">
            <input
              type="text"
              required
              className="form-input"
              value={form.client}
              onChange={(e) => setForm({ ...form, client: e.target.value })}
              placeholder="Алексей Морозов"
            />
          </FormField>
          <FormField label="Автомобиль">
            <input
              type="text"
              required
              className="form-input"
              value={form.car}
              onChange={(e) => setForm({ ...form, car: e.target.value })}
              placeholder="BMW X3 · А777МР"
            />
          </FormField>
          <FormField label="Работы / Услуга">
            <input
              type="text"
              required
              className="form-input"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              placeholder="Плановое ТО"
            />
          </FormField>
          <FormField label="Сумма (₽)">
            <input
              type="number"
              required
              min={0}
              className="form-input"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
            />
          </FormField>
          <FormField label="Статус">
            <select
              className="form-input"
              value={form.status}
              onChange={(e) => {
                const s = e.target.value
                setForm({ ...form, status: s, statusType: ORDER_STATUS_MAP[s] || "blue" })
              }}
            >
              <option value="В работе">В работе</option>
              <option value="Согласование">Согласование</option>
              <option value="Ожидает запчасть">Ожидает запчасть</option>
              <option value="Готов">Готов</option>
            </select>
          </FormField>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? "Сохранение..." : "Создать заказ"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Orders
