import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { Icon } from "../components/common/Icon"
import { PageHeader } from "../components/common/PageHeader"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { appointments as initialAppointments } from "../data/mockData"
import { getDashboardData, createAppointment } from "../api"
import type { IconName } from "../types"

export function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<[string, string, string, IconName][]>([
    ["Записи на сегодня", "12", "+3 к вчера", "calendar"],
    ["Открытые заказы", "18", "6 новых", "orders"],
    ["Автомобили в работе", "7", "3 мастера", "work"],
    ["Готовы к выдаче", "5", "На 186 400 ₽", "check"],
  ])
  const [appointmentList, setAppointmentList] = useState<any[]>(initialAppointments)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({
    time: "15:00",
    client: "",
    car: "",
    service: "",
    master: "М. Соколов",
  })

  const loadData = () => {
    getDashboardData()
      .then((data) => {
        if (data.stats) {
          setStats(data.stats.map((s) => [s.label, s.value, s.note, s.icon as IconName]))
        }
        if (data.appointments && data.appointments.length > 0) {
          setAppointmentList(
            data.appointments.map((a: any) => ({
              time: a.time,
              client: a.client,
              car: a.car,
              service: a.service,
              master: a.master,
              status: <Status type={a.statusType || "blue"}>{a.status || "В работе"}</Status>,
            }))
          )
        }
      })
      .catch((err) => console.log("Используются локальные данные (сервер пока недоступен):", err.message))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createAppointment(form)
      setIsModalOpen(false)
      setForm({ time: "15:00", client: "", car: "", service: "", master: "М. Соколов" })
      loadData()
    } catch (err: any) {
      alert("Ошибка сохранения: " + err.message)
    }
  }

  return (
    <>
      <PageHeader
        title="Добрый день, Александр"
        subtitle="Вторник, 18 июня · Сегодня запланировано визитов"
        action="Новая запись"
        onAction={() => setIsModalOpen(true)}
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
            headers={[
              "Время",
              "Клиент и автомобиль",
              "Услуга",
              "Мастер",
              "Статус",
            ]}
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
              <p>3 актуальные задачи</p>
            </div>
          </div>
          <div className="attention-list">
            <div className="attention-item orange">
              <span className="attention-icon">
                <Icon name="clock" />
              </span>
              <div>
                <b>Ожидает согласования</b>
                <p>Заказ ЗН-2480 · Kia Rio</p>
                <small>уже 1 ч 20 мин</small>
              </div>
            </div>

            <div className="attention-item red">
              <span className="attention-icon">
                <Icon name="parts" />
              </span>
              <div>
                <b>Задержка поставки</b>
                <p>Заказ ЗН-2479 · Skoda Kodiaq</p>
                <small>поставка ожидалась в 11:00</small>
              </div>
            </div>

            <div className="attention-item orange">
              <span className="attention-icon">
                <Icon name="bell" />
              </span>
              <div>
                <b>Заканчивается запчасть</b>
                <p>Колодки передние Brembo (3 компл.)</p>
                <small>требуется заказ</small>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Modal isOpen={isModalOpen} title="Новая запись клиента" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Время
            </label>
            <input
              type="text"
              required
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="10:00"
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
              placeholder="Иван Иванов"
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
              placeholder="BMW X5 · А001АА"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Услуга
            </label>
            <input
              type="text"
              required
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Замена масла"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Мастер
            </label>
            <input
              type="text"
              required
              value={form.master}
              onChange={(e) => setForm({ ...form, master: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="М. Соколов"
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "1rem" }}>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              Создать запись
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Dashboard
