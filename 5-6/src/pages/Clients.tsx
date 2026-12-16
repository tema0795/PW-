import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { clientRows } from "../data/mockData"

export function Clients() {
  const formattedRows = clientRows.map((r, i) => [
    <span key={`avatar-${i}`} className="avatar small">
      {r[0]}
    </span>,
    ...r.slice(1),
  ])

  return (
    <>
      <PageHeader
        title="Клиенты"
        subtitle="1 248 клиентов в базе"
        action="Новый клиент"
      />
      <Card>
        <Toolbar placeholder="Имя, телефон или госномер" />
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
          <span>Показано 1–4 из 1 248</span>
          <div>
            <Button variant="secondary">Назад</Button>
            <Button variant="secondary">Далее</Button>
          </div>
        </div>
      </Card>
    </>
  )
}

export default Clients
