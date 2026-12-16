import { useState, useEffect } from "react"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Status } from "../components/common/Status"
import { Toolbar } from "../components/common/Toolbar"
import { Button } from "../components/common/Button"
import { Modal } from "../components/common/Modal"
import { getPayments, createPayment } from "../api"
import type { StatusType } from "../types"

export function Payments() {
  const [payments, setPayments] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("Все оплаты")
  const [stats, setStats] = useState({
    servicesCost: 684200,
    partsCost: 421850,
    totalSum: 1106050,
    paidSum: 984600,
  })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({
    orderNumber: "ЗН-2482",
    client: "",
    servicesCost: 5000,
    partsCost: 3000,
    status: "Оплачено",
    statusType: "green" as StatusType,
  })

  const loadData = () => {
    getPayments(search, status)
      .then((data) => {
        if (data.payments && data.payments.length > 0) {
          setPayments(data.payments)
          if (data.stats) {
            setStats(data.stats)
          }
        } else if (!search && (status === "Все оплаты" || status === "Все")) {
          // fallback
          setPayments([
            { orderNumber: "ЗН-2478", client: "Ирина Соколова", servicesCost: 4400, partsCost: 5400, total: 9800, status: "Оплачено", statusType: "green" },
            { orderNumber: "ЗН-2481", client: "Алексей Морозов", servicesCost: 12900, partsCost: 15500, total: 28400, status: "При выдаче", statusType: "blue" },
            { orderNumber: "ЗН-2480", client: "Елена Волкова", servicesCost: 3500, partsCost: 0, total: 3500, status: "Ожидает", statusType: "orange" },
          ])
        } else {
          setPayments([])
        }
      })
      .catch(() => {
        // fallback
      })
  }

  useEffect(() => {
    loadData()
  }, [search, status])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createPayment({
        ...form,
        servicesCost: Number(form.servicesCost),
        partsCost: Number(form.partsCost),
      })
      setIsModalOpen(false)
      setForm({ orderNumber: "ЗН-2483", client: "", servicesCost: 5000, partsCost: 3000, status: "Оплачено", statusType: "green" })
      loadData()
    } catch (err: any) {
      alert("Ошибка приёма оплаты: " + err.message)
    }
  }

  const rows = payments.map((p, i) => [
    p.orderNumber,
    p.client,
    `${(p.servicesCost || 0).toLocaleString("ru-RU")} ₽`,
    p.partsCost ? `${p.partsCost.toLocaleString("ru-RU")} ₽` : "—",
    <b key={`total-${p._id || i}`}>{(p.total || 0).toLocaleString("ru-RU")} ₽</b>,
    <Status key={`st-${p._id || i}`} type={p.statusType || "green"}>
      {p.status || "Оплачено"}
    </Status>,
  ])

  return (
    <>
      <PageHeader
        title="Оплата"
        subtitle="Финансы по заказам за текущий месяц"
        action="Принять оплату"
        onAction={() => setIsModalOpen(true)}
      />

      <div className="stats-grid three">
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Стоимость работ</p>
            <strong>{stats.servicesCost.toLocaleString("ru-RU")} ₽</strong>
            <span className="positive">+12% к прошлому месяцу</span>
          </div>
        </Card>
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Стоимость запчастей</p>
            <strong>{stats.partsCost.toLocaleString("ru-RU")} ₽</strong>
            <span>38% от оборота</span>
          </div>
        </Card>
        <Card className="stat-card accent">
          <div className="stat-copy">
            <p>Общая сумма</p>
            <strong>{stats.totalSum.toLocaleString("ru-RU")} ₽</strong>
            <span>Оплачено {stats.paidSum.toLocaleString("ru-RU")} ₽</span>
          </div>
        </Card>
      </div>

      <Card>
        <Toolbar
          placeholder="Заказ, клиент или сумма"
          filter="Все оплаты"
          searchValue={search}
          onSearchChange={(q) => setSearch(q)}
          onFilterChange={(st) => setStatus(st)}
          filterOptions={["Все оплаты", "Оплачено", "При выдаче", "Ожидает"]}
        />
        <DataTable
          headers={["Заказ", "Клиент", "Работы", "Запчасти", "Итого", "Оплата"]}
          rows={rows}
        />
      </Card>

      <Modal isOpen={isModalOpen} title="Принять / Зафиксировать оплату" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Номер заказа
            </label>
            <input
              type="text"
              required
              value={form.orderNumber}
              onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Клиент (ФИО)
            </label>
            <input
              type="text"
              required
              value={form.client}
              onChange={(e) => setForm({ ...form, client: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Евгений Романов"
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
                Сумма работ (₽)
              </label>
              <input
                type="number"
                min={0}
                value={form.servicesCost}
                onChange={(e) => setForm({ ...form, servicesCost: Number(e.target.value) })}
                style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
                Сумма запчастей (₽)
              </label>
              <input
                type="number"
                min={0}
                value={form.partsCost}
                onChange={(e) => setForm({ ...form, partsCost: Number(e.target.value) })}
                style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              />
            </div>
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Статус оплаты
            </label>
            <select
              value={form.status}
              onChange={(e) => {
                const s = e.target.value
                const map: Record<string, StatusType> = {
                  Оплачено: "green",
                  "При выдаче": "blue",
                  Ожидает: "orange",
                }
                setForm({ ...form, status: s, statusType: map[s] || "green" })
              }}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
            >
              <option value="Оплачено">Оплачено</option>
              <option value="При выдаче">При выдаче</option>
              <option value="Ожидает">Ожидает</option>
            </select>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "1rem" }}>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              Провести оплату
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Payments
