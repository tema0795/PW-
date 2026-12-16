import { useState, useEffect } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { orderRows as initialOrderRows } from "../data/mockData"
import { getOrders, createOrder } from "../api"
import type { StatusType } from "../types"

export function Orders() {
  const [activeTab, setActiveTab] = useState("Все")
  const [search, setSearch] = useState("")
  const [tabs, setTabs] = useState([
    { label: "Все", count: 48 },
    { label: "Новые", count: 6 },
    { label: "В работе", count: 12 },
    { label: "Ожидают", count: 5 },
    { label: "Готовы", count: 5 },
  ])
  const [orders, setOrders] = useState<any[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({
    client: "",
    car: "",
    service: "",
    amount: 15000,
    status: "В работе",
    statusType: "blue" as StatusType,
  })

  const loadData = () => {
    getOrders(activeTab, search)
      .then((data) => {
        if (data.tabs && data.tabs.length > 0) {
          setTabs(data.tabs)
        }
        if (data.orders && data.orders.length > 0) {
          setOrders(data.orders)
        } else if (!search && activeTab === "Все") {
          setOrders(initialOrderRows)
        } else {
          setOrders([])
        }
      })
      .catch(() => {
        setOrders(initialOrderRows)
      })
  }

  useEffect(() => {
    loadData()
  }, [activeTab, search])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createOrder({
        ...form,
        amount: Number(form.amount),
      })
      setIsModalOpen(false)
      setForm({ client: "", car: "", service: "", amount: 15000, status: "В работе", statusType: "blue" })
      loadData()
    } catch (err: any) {
      alert("Ошибка создания заказа: " + err.message)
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
        onAction={() => setIsModalOpen(true)}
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
          onSearchChange={(q) => setSearch(q)}
        />
        <DataTable
          headers={[
            "Заказ",
            "Клиент",
            "Автомобиль",
            "Работы",
            "Сумма",
            "Статус",
          ]}
          rows={formattedRows}
        />
      </Card>

      <Modal isOpen={isModalOpen} title="Создать заказ-наряд" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Клиент
            </label>
            <input
              type="text"
              required
              value={form.client}
              onChange={(e) => setForm({ ...form, client: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Алексей Морозов"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Автомобиль
            </label>
            <input
              type="text"
              required
              value={form.car}
              onChange={(e) => setForm({ ...form, car: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="BMW X3 · А777МР"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Работы / Услуга
            </label>
            <input
              type="text"
              required
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Плановое ТО"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Сумма (₽)
            </label>
            <input
              type="number"
              required
              min={0}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Статус
            </label>
            <select
              value={form.status}
              onChange={(e) => {
                const s = e.target.value
                const map: Record<string, StatusType> = {
                  "В работе": "blue",
                  Согласование: "orange",
                  "Ожидает запчасть": "orange",
                  Готов: "green",
                }
                setForm({ ...form, status: s, statusType: map[s] || "blue" })
              }}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
            >
              <option value="В работе">В работе</option>
              <option value="Согласование">Согласование</option>
              <option value="Ожидает запчасть">Ожидает запчасть</option>
              <option value="Готов">Готов</option>
            </select>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "1rem" }}>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              Создать заказ
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Orders
