import { useState, useEffect, useCallback } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { FormField } from "../components/common/FormField"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { servicesData } from "../data/mockData"
import { getServices, createService, isAbortError } from "../api"
import { useDebouncedValue } from "../hooks/useDebouncedValue"
import type { ServiceRecord, StatusType } from "../types"

export function Services() {
  const { title, subtitle, headers } = servicesData
  const [services, setServices] = useState<(ServiceRecord | any[])[]>([])
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 250)
  const [category, setCategory] = useState("Все категории")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    name: "",
    category: "ТО",
    normHours: 1.0,
    price: 3000,
    status: "Активна",
    statusType: "green" as StatusType,
  })

  const loadData = useCallback(
    (signal?: AbortSignal) => {
      getServices(debouncedSearch, category, signal)
        .then((data) => {
          if (data && data.length > 0) {
            setServices(data)
          } else if (!debouncedSearch && (category === "Все категории" || category === "Все")) {
            setServices(servicesData.rows)
          } else {
            setServices([])
          }
        })
        .catch((err) => {
          if (!isAbortError(err)) {
            setServices(servicesData.rows)
          }
        })
    },
    [debouncedSearch, category]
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
      await createService({
        ...form,
        normHours: Number(form.normHours),
        price: Number(form.price),
      })
      setIsModalOpen(false)
      setForm({ name: "", category: "ТО", normHours: 1.0, price: 3000, status: "Активна", statusType: "green" })
      loadData()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка добавления услуги")
    } finally {
      setSubmitting(false)
    }
  }

  const rows = services.map((s, i) => {
    if (Array.isArray(s)) return s
    return [
      s.name,
      s.category,
      `${s.normHours} ч`,
      `${(s.price || 0).toLocaleString("ru-RU")} ₽`,
      <Status key={`st-${s._id || i}`} type={s.statusType || "green"}>
        {s.status || "Активна"}
      </Status>,
    ]
  })

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        action="Добавить работу"
        onAction={() => {
          setErrorMsg("")
          setIsModalOpen(true)
        }}
      />
      <Card>
        <Toolbar
          placeholder={`Поиск в разделе «${title}»`}
          filter="Все категории"
          filterValue={category}
          searchValue={search}
          onSearchChange={(q) => setSearch(q)}
          onFilterChange={(c) => setCategory(c)}
          filterOptions={["Все категории", "ТО", "Диагностика", "Тормозная система", "Рулевое управление"]}
        />
        <DataTable headers={headers} rows={rows} />
      </Card>

      <Modal isOpen={isModalOpen} title="Добавить работу / услугу" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} className="modal-form">
          {errorMsg && <div className="alert-banner error">{errorMsg}</div>}
          <FormField label="Наименование услуги">
            <input
              type="text"
              required
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Компьютерная диагностика"
            />
          </FormField>
          <FormField label="Категория">
            <input
              type="text"
              required
              className="form-input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Диагностика"
            />
          </FormField>
          <FormField label="Нормо-часы">
            <input
              type="number"
              step="0.1"
              required
              min={0.1}
              className="form-input"
              value={form.normHours}
              onChange={(e) => setForm({ ...form, normHours: Number(e.target.value) })}
            />
          </FormField>
          <FormField label="Стоимость (₽)">
            <input
              type="number"
              required
              min={0}
              className="form-input"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            />
          </FormField>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? "Сохранение..." : "Сохранить"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Services
