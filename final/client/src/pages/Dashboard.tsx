import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { FormField } from "../components/common/FormField"
import { Icon } from "../components/common/Icon"
import { PageHeader } from "../components/common/PageHeader"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { appointments as initialAppointments } from "../data/mockData"
import { getDashboardData, createAppointment, isAbortError } from "../api"
import type { AppointmentRecord, AttentionItem, IconName } from "../types"

const DEFAULT_ATTENTION_ITEMS: AttentionItem[] = [
  {
    id: "att-1",
    type: "orange",
    icon: "clock",
    title: "Ожидает согласования",
    subtitle: "Заказ ЗН-2480 · Kia Rio",
    time: "уже 1 ч 20 мин",
  },
  {
    id: "att-2",
    type: "red",
    icon: "parts",
    title: "Задержка поставки",
    subtitle: "Заказ ЗН-2479 · Skoda Kodiaq",
    time: "поставка ожидалась в 11:00",
  },
  {
    id: "att-3",
    type: "orange",
    icon: "bell",
    title: "Заканчивается запчасть",
    subtitle: "Колодки передние Brembo (3 компл.)",
    time: "требуется заказ",
  },
]

export function Dashboard() {
  const navigate = useNavigate()
  const [userName, setUserName] = useState("Александр")
  const [stats, setStats] = useState<[string, string, string, IconName][]>([
    ["Записи на сегодня", "12", "+3 к вчера", "calendar"],
    ["Открытые заказы", "18", "6 новых", "orders"],
    ["Автомобили в работе", "7", "3 мастера", "work"],
    ["Готовы к выдаче", "5", "На 186 400 ₽", "check"],
  ])
  const [appointmentList, setAppointmentList] = useState<any[]>(initialAppointments)
  const [attentionItems, setAttentionItems] = useState<AttentionItem[]>(DEFAULT_ATTENTION_ITEMS)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    time: "15:00",
    client: "",
    car: "",
    service: "",
    master: "М. Соколов",
  })

  const loadData = useCallback((signal?: AbortSignal) => {
    getDashboardData(signal)
      .then((data) => {
        if (data.user) setUserName(data.user)
        if (data.stats) {
          setStats(data.stats.map((s) => [s.label, s.value, s.note, s.icon]))
        }
        if (data.appointments && data.appointments.length > 0) {
          setAppointmentList(
            data.appointments.map((a: AppointmentRecord) => ({
              time: a.time,
              client: a.client,
              car: a.car,
              service: a.service,
              master: a.master,
              status: <Status type={a.statusType || "blue"}>{a.status || "В работе"}</Status>,
            }))
          )
        }
        if (data.attentionItems && data.attentionItems.length > 0) {
          setAttentionItems(data.attentionItems)
        }
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          // Keep initial local fallback data when backend is offline
        }
      })
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    loadData(controller.signal)
    return () => controller.abort()
  }, [loadData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    setSubmitting(true)
    try {
      await createAppointment(form)
      setIsModalOpen(false)
      setForm({ time: "15:00", client: "", car: "", service: "", master: "М. Соколов" })
      loadData()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Не удалось сохранить запись")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        title={`Добрый день, ${userName}`}
        subtitle="Сводка по автосервису · Сегодня запланировано визитов"
        action="Новая запись"
        onAction={() => {
          setErrorMsg("")
          setIsModalOpen(true)
        }}
      />

      <div className="stats-grid">
        {stats.map(([label, value, note, icon]) => (
          <Card key={label} className="stat-card">
            <div className={`stat-icon ${icon === "check" ? "success" : ""}`}>
              <Icon name={icon} />
            </div>
            <div className="stat-copy">
              <p>{label}</p>
              <strong>{value}</strong>
              <span>{note}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="dashboard-grid">
        <Card className="appointments-card">
          <div className="card-header">
            <div>
              <h2>Ближайшие записи</h2>
              <p>Расписание на сегодня</p>
            </div>
            <Button variant="ghost" onClick={() => navigate("/appointments")}>
              Все записи <Icon name="arrow" size={15} />
            </Button>
          </div>
          <DataTable
            headers={["Время", "Клиент и автомобиль", "Услуга", "Мастер", "Статус"]}
            rows={appointmentList.map((a, i) => [
              <b key={`time-${i}`}>{a.time}</b>,
              <div key={`client-car-${i}`} className="two-line">
                <b>{a.client}</b>
                <span>{a.car}</span>
              </div>,
              a.service,
              a.master,
              a.status,
            ])}
          />
        </Card>

        <Card className="attention-card">
          <div className="card-header">
            <div>
              <h2>Требует внимания</h2>
              <p>{attentionItems.length} актуальные задачи</p>
            </div>
          </div>
          <div className="attention-list">
            {attentionItems.map((item) => (
              <div key={item.id} className={`attention-item ${item.type}`}>
                <span className="attention-icon">
                  <Icon name={item.icon} />
                </span>
                <div>
                  <b>{item.title}</b>
                  <p>{item.subtitle}</p>
                  <small>{item.time}</small>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal isOpen={isModalOpen} title="Новая запись клиента" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleSubmit} className="modal-form">
          {errorMsg && <div className="alert-banner error">{errorMsg}</div>}
          <FormField label="Время">
            <input
              type="text"
              required
              className="form-input"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              placeholder="10:00"
            />
          </FormField>
          <FormField label="Клиент (ФИО)">
            <input
              type="text"
              required
              className="form-input"
              value={form.client}
              onChange={(e) => setForm({ ...form, client: e.target.value })}
              placeholder="Иван Иванов"
            />
          </FormField>
          <FormField label="Автомобиль">
            <input
              type="text"
              required
              className="form-input"
              value={form.car}
              onChange={(e) => setForm({ ...form, car: e.target.value })}
              placeholder="BMW X5 · А001АА"
            />
          </FormField>
          <FormField label="Услуга">
            <input
              type="text"
              required
              className="form-input"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              placeholder="Замена масла"
            />
          </FormField>
          <FormField label="Мастер">
            <input
              type="text"
              required
              className="form-input"
              value={form.master}
              onChange={(e) => setForm({ ...form, master: e.target.value })}
              placeholder="М. Соколов"
            />
          </FormField>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? "Сохранение..." : "Создать запись"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Dashboard
