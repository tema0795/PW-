import { useState, useEffect, useCallback } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { FormField } from "../components/common/FormField"
import { Icon } from "../components/common/Icon"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { vehicleRows as initialVehicleRows } from "../data/mockData"
import { getVehicles, createVehicle, isAbortError } from "../api"
import { useDebouncedValue } from "../hooks/useDebouncedValue"
import type { StatusType, VehicleRecord } from "../types"

const VEHICLE_STATUS_MAP: Record<string, StatusType> = {
  "В сервисе": "blue",
  Ожидает: "orange",
  Готов: "green",
}

export function Vehicles() {
  const [vehicles, setVehicles] = useState<(VehicleRecord | any[])[]>([])
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 250)
  const [filter, setFilter] = useState("Все автомобили")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    model: "",
    details: "",
    plate: "",
    owner: "",
    status: "В сервисе",
    statusType: "blue" as StatusType,
  })

  const loadData = useCallback(
    (signal?: AbortSignal) => {
      getVehicles(debouncedSearch, filter, signal)
        .then((data) => {
          if (data && data.length > 0) {
            setVehicles(data)
          } else if (!debouncedSearch && (filter === "Все автомобили" || filter === "Все")) {
            setVehicles(initialVehicleRows)
          } else {
            setVehicles([])
          }
        })
        .catch((err) => {
          if (!isAbortError(err)) {
            setVehicles(initialVehicleRows)
          }
        })
    },
    [debouncedSearch, filter]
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
      await createVehicle(form)
      setIsModalOpen(false)
      setForm({ model: "", details: "", plate: "", owner: "", status: "В сервисе", statusType: "blue" })
      loadData()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка добавления автомобиля")
    } finally {
      setSubmitting(false)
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
        onAction={() => {
          setErrorMsg("")
          setIsModalOpen(true)
        }}
      />
      <Card>
        <Toolbar
          placeholder="Марка, модель, номер или владелец"
          filter="Все автомобили"
          filterValue={filter}
          searchValue={search}
          onSearchChange={(q) => setSearch(q)}
          onFilterChange={(f) => setFilter(f)}
          filterOptions={["Все автомобили", "В сервисе", "Ожидает", "Готов"]}
        />
        <DataTable
          headers={["Автомобиль", "Госномер", "Владелец", "Последний визит", "История", "Статус"]}
          rows={rows}
        />
      </Card>

      <Modal isOpen={isModalOpen} title="Добавить автомобиль в базу" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} className="modal-form">
          {errorMsg && <div className="alert-banner error">{errorMsg}</div>}
          <FormField label="Марка и модель">
            <input
              type="text"
              required
              className="form-input"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              placeholder="Porsche Macan"
            />
          </FormField>
          <FormField label="Характеристики (год, двигатель, пробег)">
            <input
              type="text"
              className="form-input"
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
              placeholder="2021 · Бензин · 42 000 км"
            />
          </FormField>
          <FormField label="Госномер">
            <input
              type="text"
              required
              className="form-input"
              value={form.plate}
              onChange={(e) => setForm({ ...form, plate: e.target.value })}
              placeholder="У777УУ 777"
            />
          </FormField>
          <FormField label="Владелец">
            <input
              type="text"
              required
              className="form-input"
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
              placeholder="Сергей Смирнов"
            />
          </FormField>
          <FormField label="Статус">
            <select
              className="form-input"
              value={form.status}
              onChange={(e) => {
                const s = e.target.value
                setForm({ ...form, status: s, statusType: VEHICLE_STATUS_MAP[s] || "blue" })
              }}
            >
              <option value="В сервисе">В сервисе</option>
              <option value="Ожидает">Ожидает</option>
              <option value="Готов">Готов</option>
            </select>
          </FormField>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? "Сохранение..." : "Добавить"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Vehicles
