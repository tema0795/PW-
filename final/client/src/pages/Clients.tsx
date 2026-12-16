import { useState, useEffect, useCallback } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { FormField } from "../components/common/FormField"
import { Icon } from "../components/common/Icon"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { clientRows as initialClientRows } from "../data/mockData"
import { getClients, createClient, isAbortError } from "../api"
import { useDebouncedValue } from "../hooks/useDebouncedValue"
import type { ClientRecord } from "../types"

export function Clients() {
  const [clients, setClients] = useState<(ClientRecord | any[])[]>([])
  const [total, setTotal] = useState(initialClientRows.length)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 250)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    name: "",
    phone: "",
    car: "",
    subtitle: "Новый клиент",
  })

  const loadData = useCallback(
    (signal?: AbortSignal) => {
      getClients(debouncedSearch, page, signal)
        .then((data) => {
          if (data.clients && data.clients.length > 0) {
            setClients(data.clients)
            setTotal(data.total)
            setPages(data.pages || 1)
          } else if (!debouncedSearch && page === 1) {
            setClients(initialClientRows)
            setTotal(initialClientRows.length)
            setPages(1)
          } else {
            setClients([])
            setTotal(0)
            setPages(1)
          }
        })
        .catch((err) => {
          if (!isAbortError(err)) {
            setClients(initialClientRows)
            setTotal(initialClientRows.length)
            setPages(1)
          }
        })
    },
    [debouncedSearch, page]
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
      await createClient(form)
      setIsModalOpen(false)
      setForm({ name: "", phone: "", car: "", subtitle: "Новый клиент" })
      loadData()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка создания клиента")
    } finally {
      setSubmitting(false)
    }
  }

  const formattedRows = clients.map((r, i) => {
    if (Array.isArray(r)) {
      return [
        <span key={`avatar-${i}`} className="avatar small">
          {r[0]}
        </span>,
        ...r.slice(1),
      ]
    }
    return [
      <span key={`avatar-${r._id || i}`} className="avatar small">
        {r.initials || "КЛ"}
      </span>,
      <div key={`c-${r._id || i}`} className="two-line">
        <b>{r.name}</b>
        <span>{r.subtitle || "Клиент"}</span>
      </div>,
      r.phone,
      r.car || "—",
      `${r.visitsCount || 1} визитов`,
      r.lastVisit || "Сегодня",
      <Icon key={`i-${r._id || i}`} name="more" />,
    ]
  })

  return (
    <>
      <PageHeader
        title="Клиенты"
        subtitle={`${total} клиентов в базе`}
        action="Новый клиент"
        onAction={() => {
          setErrorMsg("")
          setIsModalOpen(true)
        }}
      />
      <Card>
        <Toolbar
          placeholder="Имя, телефон или госномер"
          searchValue={search}
          onSearchChange={(q) => {
            setSearch(q)
            setPage(1)
          }}
        />
        <DataTable
          headers={["", "Клиент", "Телефон", "Автомобиль", "История", "Последний визит", ""]}
          rows={formattedRows}
        />
        <div className="pagination">
          <span>
            Показано {clients.length} из {total} (стр. {page} из {pages})
          </span>
          <div>
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Назад
            </Button>
            <Button
              variant="secondary"
              disabled={page >= pages}
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
            >
              Далее
            </Button>
          </div>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} title="Добавить нового клиента" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} className="modal-form">
          {errorMsg && <div className="alert-banner error">{errorMsg}</div>}
          <FormField label="ФИО клиента">
            <input
              type="text"
              required
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Константин Васильев"
            />
          </FormField>
          <FormField label="Телефон">
            <input
              type="text"
              required
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+7 999 000-00-00"
            />
          </FormField>
          <FormField label="Автомобиль">
            <input
              type="text"
              className="form-input"
              value={form.car}
              onChange={(e) => setForm({ ...form, car: e.target.value })}
              placeholder="Audi Q7 · М123ММ"
            />
          </FormField>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? "Сохранение..." : "Добавить клиента"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Clients
