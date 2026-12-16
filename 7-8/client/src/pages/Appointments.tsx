import { useState, useEffect } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { appointmentsPageData } from "../data/mockData"
import { getAppointments, createAppointment } from "../api"
import type { StatusType } from "../types"

export function Appointments() {
  const { title, subtitle, headers } = appointmentsPageData
  const [appointments, setAppointments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({
    time: "11:00",
    client: "",
    car: "",
    service: "",
    master: "М. Соколов",
    status: "В работе",
    statusType: "blue" as StatusType,
  })

  const loadData = () => {
    setLoading(true)
    getAppointments(search)
      .then((data) => {
        if (data && data.length > 0) {
          setAppointments(data)
        } else if (!search) {
          // fallback if empty
          setAppointments(appointmentsPageData.rows)
        } else {
          setAppointments([])
        }
      })
      .catch(() => {
        setAppointments(appointmentsPageData.rows)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [search])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createAppointment(form)
      setIsModalOpen(false)
      setForm({
        time: "11:00",
        client: "",
        car: "",
        service: "",
        master: "М. Соколов",
        status: "В работе",
        statusType: "blue",
      })
      loadData()
    } catch (err: any) {
      alert("Ошибка добавления записи: " + err.message)
    }
  }

  const rows = appointments.map((a, i) => {
    if (Array.isArray(a)) return a
    return [
      <b key={`time-${i}`}>{a.time}</b>,
      a.client,
      a.car,
      a.service,
      a.master,
      <Status key={`st-${i}`} type={a.statusType || "blue"}>
        {a.status || "В работе"}
      </Status>,
    ]
  })

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        action="Новая запись"
        onAction={() => setIsModalOpen(true)}
      />
      <Card>
        <Toolbar
          placeholder={`Поиск в разделе «${title}»`}
          filter="Все категории"
          onSearchChange={(q) => setSearch(q)}
        />
        <DataTable headers={headers} rows={rows} />
      </Card>

      <Modal isOpen={isModalOpen} title="Новая запись на обслуживание" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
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
              Клиент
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
              placeholder="Toyota Camry · А001АА"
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
              placeholder="Замена тормозных колодок"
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

export default Appointments
