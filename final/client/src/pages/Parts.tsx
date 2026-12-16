import { useState, useEffect, useCallback } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { FormField } from "../components/common/FormField"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { Status } from "../components/common/Status"
import { partsData } from "../data/mockData"
import { getParts, createPart, isAbortError } from "../api"
import { useDebouncedValue } from "../hooks/useDebouncedValue"
import type { PartRecord } from "../types"

export function Parts() {
  const { title, headers } = partsData
  const [parts, setParts] = useState<(PartRecord | any[])[]>([])
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 250)
  const [status, setStatus] = useState("Все категории")
  const [stats, setStats] = useState({ total: 2840, lowStock: 14 })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    article: "",
    name: "",
    brand: "",
    quantity: 10,
    unit: "шт.",
    price: 2500,
  })

  const loadData = useCallback(
    (signal?: AbortSignal) => {
      getParts(debouncedSearch, status, signal)
        .then((data) => {
          if (data.parts && data.parts.length > 0) {
            setParts(data.parts)
            setStats({ total: data.totalCount ?? data.parts.length, lowStock: data.lowStockCount ?? 0 })
          } else if (!debouncedSearch && (status === "Все категории" || status === "Все")) {
            setParts(partsData.rows)
          } else {
            setParts([])
          }
        })
        .catch((err) => {
          if (!isAbortError(err)) {
            setParts(partsData.rows)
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
      await createPart({
        ...form,
        quantity: Number(form.quantity),
        price: Number(form.price),
      })
      setIsModalOpen(false)
      setForm({ article: "", name: "", brand: "", quantity: 10, unit: "шт.", price: 2500 })
      loadData()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка добавления запчасти")
    } finally {
      setSubmitting(false)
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
        onAction={() => {
          setErrorMsg("")
          setIsModalOpen(true)
        }}
      />
      <Card>
        <Toolbar
          placeholder={`Поиск в разделе «${title}»`}
          filter="Все категории"
          filterValue={status}
          searchValue={search}
          onSearchChange={(q) => setSearch(q)}
          onFilterChange={(st) => setStatus(st)}
          filterOptions={["Все категории", "В наличии", "Заканчивается", "Нет в наличии"]}
        />
        <DataTable headers={headers} rows={rows} />
      </Card>

      <Modal isOpen={isModalOpen} title="Добавить запчасть на склад" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} className="modal-form">
          {errorMsg && <div className="alert-banner error">{errorMsg}</div>}
          <FormField label="Артикул">
            <input
              type="text"
              required
              className="form-input"
              value={form.article}
              onChange={(e) => setForm({ ...form, article: e.target.value })}
              placeholder="BP-9901"
            />
          </FormField>
          <FormField label="Наименование">
            <input
              type="text"
              required
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Свечи зажигания иридиевые"
            />
          </FormField>
          <FormField label="Бренд">
            <input
              type="text"
              required
              className="form-input"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              placeholder="NGK"
            />
          </FormField>
          <div className="form-row-2">
            <FormField label="Количество">
              <input
                type="number"
                required
                min={0}
                className="form-input"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
              />
            </FormField>
            <FormField label="Ед. измерения">
              <input
                type="text"
                required
                className="form-input"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="шт."
              />
            </FormField>
          </div>
          <FormField label="Цена продажи (₽)">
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
              {submitting ? "Сохранение..." : "Добавить запчасть"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Parts
