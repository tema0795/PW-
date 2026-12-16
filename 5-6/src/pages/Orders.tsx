import { useState } from "react"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { orderRows } from "../data/mockData"

const tabs = [
  { label: "Все", count: 48 },
  { label: "Новые", count: 6 },
  { label: "В работе", count: 12 },
  { label: "Ожидают", count: 5 },
  { label: "Готовы", count: 5 },
]

export function Orders() {
  const [activeTab, setActiveTab] = useState("Все")

  const formattedRows = orderRows.map((r, i) => [
    <b key={`order-${i}`} className="order-number">
      {r[0]}
    </b>,
    ...r.slice(1),
  ])

  return (
    <>
      <PageHeader
        title="Заказы"
        subtitle="18 открытых заказов · 5 готовы к выдаче"
        action="Новый заказ"
      />

      <div className="mini-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            className={activeTab === tab.label ? "active" : ""}
            onClick={() => setActiveTab(tab.label)}
          >
            {tab.label} <span>{tab.count}</span>
          </button>
        ))}
      </div>

      <Card>
        <Toolbar placeholder="Номер, клиент или автомобиль" />
        <DataTable
          headers={[
            "Заказ",
            "Клиент",
            "Автомобиль",
            "Работы",
            "Сумма",
            "Статус",
          ]}
          rows={formattedRows}
        />
      </Card>
    </>
  )
}

export default Orders
