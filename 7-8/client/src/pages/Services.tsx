import { useState, useEffect } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { servicesData } from "../data/mockData"
import { getServices, createService } from "../api"
import type { StatusType } from "../types"

export function Services() {
  const { title, subtitle, headers } = servicesData
  const [services, setServices] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("Все категории")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({
    name: "",
    category: "ТО",
    normHours: 1.0,
    price: 3000,
    status: "Активна",
    statusType: "green" as StatusType,
  })

  const loadData = () => {
    getServices(search, category)
      .then((data) => {
        if (data && data.length > 0) {
          setServices(data)
        } else if (!search && (category === "Все категории" || category === "Все")) {
          setServices(servicesData.rows)
        } else {
          setServices([])
        }
      })
      .catch(() => {
        setServices(servicesData.rows)
      })
  }

  useEffect(() => {
    loadData()
  }, [search, category])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createService({
        ...form,
        normHours: Number(form.normHours),
        price: Number(form.price),
      })
      setIsModalOpen(false)
      setForm({ name: "", category: "ТО", normHours: 1.0, price: 3000, status: "Активна", statusType: "green" })
      loadData()
    } catch (err: any) {
      alert("Ошибка добавления услуги: " + err.message)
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
        onAction={() => setIsModalOpen(true)}
      />
      <Card>
        <Toolbar
          placeholder={`Поиск в разделе «${title}»`}
          filter="Все категории"
          searchValue={search}
          onSearchChange={(q) => setSearch(q)}
          onFilterChange={(c) => setCategory(c)}
          filterOptions={["Все категории", "ТО", "Диагностика", "Тормозная система", "Рулевое управление"]}
        />
        <DataTable headers={headers} rows={rows} />
      </Card>

      <Modal isOpen={isModalOpen} title="Добавить работу / услугу" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Наименование услуги
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Компьютерная диагностика"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Категория
            </label>
            <input
              type="text"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Диагностика"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Нормо-часы
            </label>
            <input
              type="number"
              step="0.1"
              required
              min={0.1}
              value={form.normHours}
              onChange={(e) => setForm({ ...form, normHours: Number(e.target.value) })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Стоимость (₽)
            </label>
            <input
              type="number"
              required
              min={0}
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "1rem" }}>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              Сохранить
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Services
