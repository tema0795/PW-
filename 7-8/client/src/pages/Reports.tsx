import { useState, useEffect } from "react"
import { Card } from "../components/common/Card"
import { PageHeader } from "../components/common/PageHeader"
import { Select } from "../components/common/Select"
import { monthlyRevenueBars as initialRevenueBars, monthLabels as initialMonthLabels } from "../data/mockData"
import { getReportsData } from "../api"

export function Reports() {
  const [summary, setSummary] = useState({
    revenueMonth: "1,1 млн ₽",
    revenueGrowth: "↑ 14,8% к маю",
    averageBill: "24 680 ₽",
    averageBillGrowth: "↑ 3,2% к маю",
    occupancyRate: "82%",
    occupancyTarget: "Цель — 85%",
  })
  const [bars, setBars] = useState<number[]>(initialRevenueBars)
  const [months, setMonths] = useState<string[]>(initialMonthLabels)

  useEffect(() => {
    getReportsData()
      .then((data) => {
        if (data.summary) setSummary(data.summary)
        if (data.monthlyRevenueBars) setBars(data.monthlyRevenueBars)
        if (data.monthLabels) setMonths(data.monthLabels)
      })
      .catch(() => {})
  }, [])

  const handleDownloadReport = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Месяц,Выручка (тыс. руб)\n" +
      months.map((m, i) => `${m},${bars[i] * 10}`).join("\n")
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "autoprofi_report.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <>
      <PageHeader
        title="Отчёты"
        subtitle="Ключевые показатели работы сервиса"
        action="Скачать отчёт"
        onAction={handleDownloadReport}
      />

      <div className="stats-grid three">
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Выручка за июнь</p>
            <strong>{summary.revenueMonth}</strong>
            <span className="positive">{summary.revenueGrowth}</span>
          </div>
        </Card>
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Средний чек</p>
            <strong>{summary.averageBill}</strong>
            <span className="positive">{summary.averageBillGrowth}</span>
          </div>
        </Card>
        <Card className="stat-card">
          <div className="stat-copy">
            <p>Загрузка сервиса</p>
            <strong>{summary.occupancyRate}</strong>
            <span>{summary.occupancyTarget}</span>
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
            {bars.map((h, i) => (
              <div className="bar-column" key={i}>
                <div className="bar" style={{ height: `${h * 1.65}px` }} />
                <span>{months[i]}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </>
  )
}

export default Reports
