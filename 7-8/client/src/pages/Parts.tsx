import { useState, useEffect } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { partsData } from "../data/mockData"
import { getParts, createPart } from "../api"
import type { StatusType } from "../types"

export function Parts() {
  const { title, headers } = partsData
  const [parts, setParts] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("Все категории")
  const [stats, setStats] = useState({ total: 2840, lowStock: 14 })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({
    article: "",
    name: "",
    brand: "",
    quantity: 10,
    unit: "шт.",
    price: 2500,
  })

  const loadData = () => {
    getParts(search, status)
      .then((data) => {
        if (data.parts && data.parts.length > 0) {
          setParts(data.parts)
          setStats({ total: data.totalCount || 2840, lowStock: data.lowStockCount || 0 })
        } else if (!search && (status === "Все категории" || status === "Все")) {
          setParts(partsData.rows)
        } else {
          setParts([])
        }
      })
      .catch(() => {
        setParts(partsData.rows)
      })
  }

  useEffect(() => {
    loadData()
  }, [search, status])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createPart({
        ...form,
        quantity: Number(form.quantity),
        price: Number(form.price),
      })
      setIsModalOpen(false)
      setForm({ article: "", name: "", brand: "", quantity: 10, unit: "шт.", price: 2500 })
      loadData()
    } catch (err: any) {
      alert("Ошибка добавления запчасти: " + err.message)
    }
  }

  const rows = parts.map((p, i) => {
    if (Array.isArray(p)) return p
    return [
      p.article,
      p.name,
      p.brand,
      `${p.quantity} ${p.unit || "шт."}`,
      `${(p.price || 0).toLocaleString("ru-RU")} ₽`,
      <Status key={`st-${p._id || i}`} type={p.statusType || "green"}>
        {p.status || "В наличии"}
      </Status>,
    ]
  })

  return (
    <>
      <PageHeader
        title={title}
        subtitle={`${stats.total} позиций · ${stats.lowStock} позиций заканчиваются`}
        action="Добавить запчасть"
        onAction={() => setIsModalOpen(true)}
      />
      <Card>
        <Toolbar
          placeholder={`Поиск в разделе «${title}»`}
          filter="Все категории"
          searchValue={search}
          onSearchChange={(q) => setSearch(q)}
          onFilterChange={(st) => setStatus(st)}
          filterOptions={["Все категории", "В наличии", "Заканчивается", "Нет в наличии"]}
        />
        <DataTable headers={headers} rows={rows} />
      </Card>

      <Modal isOpen={isModalOpen} title="Добавить запчасть на склад" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Артикул
            </label>
            <input
              type="text"
              required
              value={form.article}
              onChange={(e) => setForm({ ...form, article: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="BP-9901"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Наименование
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Свечи зажигания иридиевые"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Бренд
            </label>
            <input
              type="text"
              required
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="NGK"
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
                Количество
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
                Ед. измерения
              </label>
              <input
                type="text"
                required
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
                placeholder="шт."
              />
            </div>
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Цена продажи (₽)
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
              Добавить запчасть
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Parts
