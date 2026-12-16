import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Status } from "../components/common/Status"
import { Toolbar } from "../components/common/Toolbar"

export function Payments() {
  const paymentRows = [
    [
      "ЗН-2478",
      "Ирина Соколова",
      "4 400 ₽",
      "5 400 ₽",
      <b key="total-1">9 800 ₽</b>,
      <Status key="status-1" type="green">
        Оплачено
      </Status>,
    ],
    [
      "ЗН-2481",
      "Алексей Морозов",
      "12 900 ₽",
      "15 500 ₽",
      <b key="total-2">28 400 ₽</b>,
      <Status key="status-2" type="blue">
        При выдаче
      </Status>,
    ],
    [
      "ЗН-2480",
      "Елена Волкова",
      "3 500 ₽",
      "—",
      <b key="total-3">3 500 ₽</b>,
      <Status key="status-3" type="orange">
        Ожидает
      </Status>,
    ],
  ]

  return (
    <>
      <PageHeader
        title="Оплата"
        subtitle="Финансы по заказам за текущий месяц"
        action="Принять оплату"
      />

      <div className="stats-grid three">
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Стоимость работ</p>
            <strong>684 200 ₽</strong>
            <span className="positive">+12% к прошлому месяцу</span>
          </div>
        </Card>
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Стоимость запчастей</p>
            <strong>421 850 ₽</strong>
            <span>38% от оборота</span>
          </div>
        </Card>
        <Card className="stat-card accent">
          <div className="stat-copy">
            <p>Общая сумма</p>
            <strong>1 106 050 ₽</strong>
            <span>Оплачено 984 600 ₽</span>
          </div>
        </Card>
      </div>

      <Card>
        <Toolbar placeholder="Заказ, клиент или сумма" filter="Все оплаты" />
        <DataTable
          headers={["Заказ", "Клиент", "Работы", "Запчасти", "Итого", "Оплата"]}
          rows={paymentRows}
        />
      </Card>
    </>
  )
}

export default Payments
