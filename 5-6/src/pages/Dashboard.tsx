import { useNavigate } from "react-router-dom"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { Icon } from "../components/common/Icon"
import { PageHeader } from "../components/common/PageHeader"
import { appointments } from "../data/mockData"
import type { IconName } from "../types"

export function Dashboard() {
  const navigate = useNavigate()

  const stats: readonly [string, string, string, IconName][] = [
    ["Записи на сегодня", "12", "+3 к вчера", "calendar"],
    ["Открытые заказы", "18", "6 новых", "orders"],
    ["Автомобили в работе", "7", "3 мастера", "work"],
    ["Готовы к выдаче", "5", "На 186 400 ₽", "check"],
  ]

  return (
    <>
      <PageHeader
        title="Добрый день, Александр"
        subtitle="Вторник, 18 июня · Сегодня запланировано 12 визитов"
        action="Новая запись"
      />

      <div className="stats-grid">
        {stats.map(([label, value, note, icon]) => (
          <Card key={label} className="stat-card">
            <div className={`stat-icon ${icon === "check" ? "success" : ""}`}>
              <Icon name={icon} />
            </div>
            <div className="stat-copy">
              <p>{label}</p>
              <strong>{value}</strong>
              <span>{note}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="dashboard-grid">
        <Card className="appointments-card">
          <div className="card-header">
            <div>
              <h2>Ближайшие записи</h2>
              <p>Расписание на сегодня</p>
            </div>
            <Button variant="ghost" onClick={() => navigate("/appointments")}>
              Все записи <Icon name="arrow" size={15} />
            </Button>
          </div>
          <DataTable
            headers={[
              "Время",
              "Клиент и автомобиль",
              "Услуга",
              "Мастер",
              "Статус",
            ]}
            rows={appointments.map((a, i) => [
              <b key={`time-${i}`}>{a.time}</b>,
              <div key={`client-car-${i}`} className="two-line">
                <b>{a.client}</b>
                <span>{a.car}</span>
              </div>,
              a.service,
              a.master,
              a.status,
            ])}
          />
        </Card>

        <Card className="attention-card">
          <div className="card-header">
            <div>
              <h2>Требует внимания</h2>
              <p>3 актуальные задачи</p>
            </div>
          </div>
          <div className="attention-list">
            <div className="attention-item orange">
              <span className="attention-icon">
                <Icon name="clock" />
              </span>
              <div>
                <b>Ожидает согласования</b>
                <p>Заказ ЗН-2480 · Kia Rio</p>
                <small>уже 1 ч 20 мин</small>
              </div>
            </div>

            <div className="attention-item red">
              <span className="attention-icon">
                <Icon name="parts" />
              </span>
              <div>
                <b>Задержка поставки</b>
                <p>Заказ ЗН-2479 · Skoda Kodiaq</p>
                <small>поставка задержана на 1 день</small>
              </div>
            </div>

            <div className="attention-item blue">
              <span className="attention-icon">
                <Icon name="car" />
              </span>
              <div>
                <b>Автомобиль готов</b>
                <p>Заказ ЗН-2478 · Toyota Camry</p>
                <small>клиент ещё не уведомлён</small>
              </div>
            </div>
          </div>
          <Button variant="secondary">Открыть задачи</Button>
        </Card>
      </div>
    </>
  )
}

export default Dashboard
