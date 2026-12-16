import { useState, useEffect, useCallback } from "react"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { FormField } from "../components/common/FormField"
import { PageHeader } from "../components/common/PageHeader"
import { Status } from "../components/common/Status"
import { Toolbar } from "../components/common/Toolbar"
import { Button } from "../components/common/Button"
import { Modal } from "../components/common/Modal"
import { getPayments, createPayment, isAbortError } from "../api"
import { useDebouncedValue } from "../hooks/useDebouncedValue"
import type { PaymentRecord, StatusType } from "../types"

const PAYMENT_STATUS_MAP: Record<string, StatusType> = {
  Оплачено: "green",
  "При выдаче": "blue",
  Ожидает: "orange",
}

const FALLBACK_PAYMENTS: PaymentRecord[] = [
  { orderNumber: "ЗН-2478", client: "Ирина Соколова", servicesCost: 4400, partsCost: 5400, total: 9800, status: "Оплачено", statusType: "green" },
  { orderNumber: "ЗН-2481", client: "Алексей Морозов", servicesCost: 12900, partsCost: 15500, total: 28400, status: "При выдаче", statusType: "blue" },
  { orderNumber: "ЗН-2480", client: "Елена Волкова", servicesCost: 3500, partsCost: 0, total: 3500, status: "Ожидает", statusType: "orange" },
]

export function Payments() {
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 250)
  const [status, setStatus] = useState("Все оплаты")
  const [stats, setStats] = useState({
    servicesCost: 684200,
    partsCost: 421850,
    totalSum: 1106050,
    paidSum: 984600,
  })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    orderNumber: "ЗН-2482",
    client: "",
    servicesCost: 5000,
    partsCost: 3000,
    status: "Оплачено",
    statusType: "green" as StatusType,
  })

  const loadData = useCallback(
    (signal?: AbortSignal) => {
      getPayments(debouncedSearch, status, signal)
        .then((data) => {
          if (data.payments && data.payments.length > 0) {
            setPayments(data.payments)
            if (data.stats) setStats(data.stats)
          } else if (!debouncedSearch && (status === "Все оплаты" || status === "Все")) {
            setPayments(FALLBACK_PAYMENTS)
          } else {
            setPayments([])
          }
        })
        .catch((err) => {
          if (!isAbortError(err)) {
            setPayments(FALLBACK_PAYMENTS)
          }
        })
    },
    [debouncedSearch, status]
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
      await createPayment({
        ...form,
        servicesCost: Number(form.servicesCost),
        partsCost: Number(form.partsCost),
      })
      setIsModalOpen(false)
      setForm({ orderNumber: "ЗН-2483", client: "", servicesCost: 5000, partsCost: 3000, status: "Оплачено", statusType: "green" })
      loadData()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка приёма оплаты")
    } finally {
      setSubmitting(false)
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

  const partsShare = stats.totalSum > 0 ? Math.round((stats.partsCost / stats.totalSum) * 100) : 0

  return (
    <>
      <PageHeader
        title="Оплата"
        subtitle="Финансы по заказам за текущий месяц"
        action="Принять оплату"
        onAction={() => {
          setErrorMsg("")
          setIsModalOpen(true)
        }}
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
            <span>{partsShare}% от оборота</span>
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
          placeholder="Заказ или клиент"
          filter="Все оплаты"
          filterValue={status}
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
        <form onSubmit={handleCreate} className="modal-form">
          {errorMsg && <div className="alert-banner error">{errorMsg}</div>}
          <FormField label="Номер заказа">
            <input
              type="text"
              required
              className="form-input"
              value={form.orderNumber}
              onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
            />
          </FormField>
          <FormField label="Клиент (ФИО)">
            <input
              type="text"
              required
              className="form-input"
              value={form.client}
              onChange={(e) => setForm({ ...form, client: e.target.value })}
              placeholder="Евгений Романов"
            />
          </FormField>
          <div className="form-row-2">
            <FormField label="Сумма работ (₽)">
              <input
                type="number"
                min={0}
                className="form-input"
                value={form.servicesCost}
                onChange={(e) => setForm({ ...form, servicesCost: Number(e.target.value) })}
              />
            </FormField>
            <FormField label="Сумма запчастей (₽)">
              <input
                type="number"
                min={0}
                className="form-input"
                value={form.partsCost}
                onChange={(e) => setForm({ ...form, partsCost: Number(e.target.value) })}
              />
            </FormField>
          </div>
          <FormField label="Статус оплаты">
            <select
              className="form-input"
              value={form.status}
              onChange={(e) => {
                const s = e.target.value
                setForm({ ...form, status: s, statusType: PAYMENT_STATUS_MAP[s] || "green" })
              }}
            >
              <option value="Оплачено">Оплачено</option>
              <option value="При выдаче">При выдаче</option>
              <option value="Ожидает">Ожидает</option>
            </select>
          </FormField>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? "Сохранение..." : "Провести оплату"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Payments
