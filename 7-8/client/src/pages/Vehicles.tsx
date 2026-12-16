import { useState, useEffect } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { Icon } from "../components/common/Icon"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { vehicleRows as initialVehicleRows } from "../data/mockData"
import { getVehicles, createVehicle } from "../api"
import type { StatusType } from "../types"

export function Vehicles() {
  const [vehicles, setVehicles] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("Все автомобили")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({
    model: "",
    details: "",
    plate: "",
    owner: "",
    status: "В сервисе",
    statusType: "blue" as StatusType,
  })

  const loadData = () => {
    getVehicles(search, filter)
      .then((data) => {
        if (data && data.length > 0) {
          setVehicles(data)
        } else if (!search && (filter === "Все автомобили" || filter === "Все")) {
          setVehicles(initialVehicleRows)
        } else {
          setVehicles([])
        }
      })
      .catch(() => {
        setVehicles(initialVehicleRows)
      })
  }

  useEffect(() => {
    loadData()
  }, [search, filter])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createVehicle(form)
      setIsModalOpen(false)
      setForm({ model: "", details: "", plate: "", owner: "", status: "В сервисе", statusType: "blue" })
      loadData()
    } catch (err: any) {
      alert("Ошибка добавления автомобиля: " + err.message)
    }
  }

  const rows = vehicles.map((v, i) => {
    if (Array.isArray(v)) return v
    return [
      <div key={`v-${v._id || i}`} className="vehicle-cell">
        <span className="car-icon">
          <Icon name="car" />
        </span>
        <div className="two-line">
          <b>{v.model}</b>
          <span>{v.details || "—"}</span>
        </div>
      </div>,
      v.plate,
      v.owner,
      v.lastVisit || "Сегодня",
      `${v.repairsCount || 1} ремонтов`,
      <Status key={`vs-${v._id || i}`} type={v.statusType || "blue"}>
        {v.status || "В сервисе"}
      </Status>,
    ]
  })

  return (
    <>
      <PageHeader
        title="Автомобили"
        subtitle={`${vehicles.length} автомобилей в реестре`}
        action="Добавить автомобиль"
        onAction={() => setIsModalOpen(true)}
      />
      <Card>
        <Toolbar
          placeholder="Марка, модель, номер или владелец"
          filter="Все автомобили"
          searchValue={search}
          onSearchChange={(q) => setSearch(q)}
          onFilterChange={(f) => setFilter(f)}
          filterOptions={["Все автомобили", "В сервисе", "Ожидает", "Готов"]}
        />
        <DataTable
          headers={[
            "Автомобиль",
            "Госномер",
            "Владелец",
            "Последний визит",
            "История",
            "Статус",
          ]}
          rows={rows}
        />
      </Card>

      <Modal isOpen={isModalOpen} title="Добавить автомобиль в базу" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Марка и модель
            </label>
            <input
              type="text"
              required
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Porsche Macan"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Характеристики (год, двигатель, пробег)
            </label>
            <input
              type="text"
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="2021 · Бензин · 42 000 км"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Госномер
            </label>
            <input
              type="text"
              required
              value={form.plate}
              onChange={(e) => setForm({ ...form, plate: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="У777УУ 777"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Владелец
            </label>
            <input
              type="text"
              required
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Сергей Смирнов"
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
                  "В сервисе": "blue",
                  Ожидает: "orange",
                  Готов: "green",
                }
                setForm({ ...form, status: s, statusType: map[s] || "blue" })
              }}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
            >
              <option value="В сервисе">В сервисе</option>
              <option value="Ожидает">Ожидает</option>
              <option value="Готов">Готов</option>
            </select>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "1rem" }}>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              Добавить
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Vehicles
