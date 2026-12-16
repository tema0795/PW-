import { Card } from "../components/common/Card"
import { PageHeader } from "../components/common/PageHeader"
import { Select } from "../components/common/Select"
import { monthlyRevenueBars, monthLabels } from "../data/mockData"

export function Reports() {
  return (
    <>
      <PageHeader
        title="Отчёты"
        subtitle="Ключевые показатели работы сервиса"
        action="Скачать отчёт"
      />

      <div className="stats-grid three">
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Выручка за июнь</p>
            <strong>1,1 млн ₽</strong>
            <span className="positive">↑ 14,8% к маю</span>
          </div>
        </Card>
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Средний чек</p>
            <strong>24 680 ₽</strong>
            <span className="positive">↑ 3,2% к маю</span>
          </div>
        </Card>
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Загрузка сервиса</p>
            <strong>82%</strong>
            <span>Цель — 85%</span>
          </div>
        </Card>
      </div>

      <Card className="chart-card">
        <div className="card-header">
          <div>
            <h2>Динамика выручки</h2>
            <p>Последние 12 месяцев, тыс. ₽</p>
          </div>
          <Select>
            <option>За год</option>
            <option>За квартал</option>
          </Select>
        </div>
        <div className="chart">
          <div className="chart-grid">
            <span>1 200</span>
            <span>900</span>
            <span>600</span>
            <span>300</span>
          </div>
          <div className="bars">
            {monthlyRevenueBars.map((h, i) => (
              <div className="bar-column" key={i}>
                <div className="bar" style={{ height: `${h * 1.65}px` }} />
                <span>{monthLabels[i]}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </>
  )
}

export default Reports
