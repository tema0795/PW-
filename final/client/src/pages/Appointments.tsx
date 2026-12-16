import { useState, useEffect, useCallback } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { FormField } from "../components/common/FormField"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { appointmentsPageData } from "../data/mockData"
import { getAppointments, createAppointment, isAbortError } from "../api"
import { useDebouncedValue } from "../hooks/useDebouncedValue"
import type { AppointmentRecord, StatusType } from "../types"

export function Appointments() {
  const { title, subtitle, headers } = appointmentsPageData
  const [appointments, setAppointments] = useState<(AppointmentRecord | any[])[]>([])
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 250)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    time: "11:00",
    client: "",
    car: "",
    service: "",
    master: "М. Соколов",
    status: "В работе",
    statusType: "blue" as StatusType,
  })

  const loadData = useCallback(
    (signal?: AbortSignal) => {
      getAppointments(debouncedSearch, signal)
        .then((data) => {
          if (data && data.length > 0) {
            setAppointments(data)
          } else if (!debouncedSearch) {
            setAppointments(appointmentsPageData.rows)
          } else {
            setAppointments([])
          }
        })
        .catch((err) => {
          if (!isAbortError(err)) {
            setAppointments(appointmentsPageData.rows)
          }
        })
    },
    [debouncedSearch]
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
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка добавления записи")
    } finally {
      setSubmitting(false)
    }
  }

  const rows = appointments.map((a, i) => {
    if (Array.isArray(a)) return a
    return [
      <b key={`time-${a._id || i}`}>{a.time}</b>,
      a.client,
      a.car,
      a.service,
      a.master,
      <Status key={`st-${a._id || i}`} type={a.statusType || "blue"}>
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
        onAction={() => {
          setErrorMsg("")
          setIsModalOpen(true)
        }}
      />
      <Card>
        <Toolbar
          placeholder={`Поиск в разделе «${title}»`}
          filter="Все категории"
          searchValue={search}
          onSearchChange={(q) => setSearch(q)}
        />
        <DataTable headers={headers} rows={rows} />
      </Card>

      <Modal isOpen={isModalOpen} title="Новая запись на обслуживание" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} className="modal-form">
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
          <FormField label="Клиент">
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
              placeholder="Toyota Camry · А001АА"
            />
          </FormField>
          <FormField label="Услуга">
            <input
              type="text"
              required
              className="form-input"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              placeholder="Замена тормозных колодок"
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

export default Appointments
