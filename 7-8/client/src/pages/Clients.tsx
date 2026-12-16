import { useState, useEffect } from "react"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { Icon } from "../components/common/Icon"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { Modal } from "../components/common/Modal"
import { clientRows as initialClientRows } from "../data/mockData"
import { getClients, createClient } from "../api"

export function Clients() {
  const [clients, setClients] = useState<any[]>([])
  const [total, setTotal] = useState(1248)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({
    name: "",
    phone: "",
    car: "",
    subtitle: "Новый клиент",
  })

  const loadData = () => {
    getClients(search, page)
      .then((data) => {
        if (data.clients && data.clients.length > 0) {
          setClients(data.clients)
          setTotal(data.total)
        } else if (!search && page === 1) {
          setClients(initialClientRows)
        } else {
          setClients([])
          setTotal(0)
        }
      })
      .catch(() => {
        setClients(initialClientRows)
      })
  }

  useEffect(() => {
    loadData()
  }, [search, page])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createClient(form)
      setIsModalOpen(false)
      setForm({ name: "", phone: "", car: "", subtitle: "Новый клиент" })
      loadData()
    } catch (err: any) {
      alert("Ошибка создания клиента: " + err.message)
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
        onAction={() => setIsModalOpen(true)}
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
          headers={[
            "",
            "Клиент",
            "Телефон",
            "Автомобиль",
            "История",
            "Последний визит",
            "",
          ]}
          rows={formattedRows}
        />
        <div className="pagination">
          <span>Показано {clients.length} из {total}</span>
          <div>
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Назад
            </Button>
            <Button
              variant="secondary"
              onClick={() => setPage((p) => p + 1)}
            >
              Далее
            </Button>
          </div>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} title="Добавить нового клиента" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              ФИО клиента
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Константин Васильев"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Телефон
            </label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="+7 999 000-00-00"
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "4px", fontSize: "0.875rem", fontWeight: 500 }}>
              Автомобиль
            </label>
            <input
              type="text"
              value={form.car}
              onChange={(e) => setForm({ ...form, car: e.target.value })}
              style={{ width: "100%", padding: "8px 12px", border: "1px solid #d1d5db", borderRadius: "6px" }}
              placeholder="Audi Q7 · М123ММ"
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "1rem" }}>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" type="submit">
              Добавить клиента
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}

export default Clients
