import { useState, useEffect } from "react"
import { Card } from "../components/common/Card"
import { PageHeader } from "../components/common/PageHeader"
import { Select } from "../components/common/Select"
import { monthlyRevenueBars as initialRevenueBars, monthLabels as initialMonthLabels } from "../data/mockData"
import { getReportsData, isAbortError } from "../api"

export function Reports() {
  const [period, setPeriod] = useState<"year" | "quarter">("year")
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
    const controller = new AbortController()
    getReportsData(period, controller.signal)
      .then((data) => {
        if (data.summary) setSummary(data.summary)
        if (data.monthlyRevenueBars) setBars(data.monthlyRevenueBars)
        if (data.monthLabels) setMonths(data.monthLabels)
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          setBars(period === "quarter" ? initialRevenueBars.slice(-3) : initialRevenueBars)
          setMonths(period === "quarter" ? initialMonthLabels.slice(-3) : initialMonthLabels)
        }
      })
    return () => controller.abort()
  }, [period])

  const handleDownloadReport = () => {
    // Include UTF-8 BOM so Excel opens Cyrillic columns properly
    const csvRows = [
      "Месяц,Выручка (тыс. руб)",
      ...months.map((m, i) => `"${m.replace(/"/g, '""')}",${(bars[i] ?? 0) * 10}`),
    ]
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + csvRows.join("\n")
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `autoprofi_report_${period}.csv`)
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
            <p>{period === "quarter" ? "Последние 3 месяца, тыс. ₽" : "Последние 12 месяцев, тыс. ₽"}</p>
          </div>
          <Select
            aria-label="Период отчёта"
            value={period}
            onChange={(e) => setPeriod(e.target.value === "quarter" ? "quarter" : "year")}
          >
            <option value="year">За год</option>
            <option value="quarter">За квартал</option>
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
              <div className="bar-column" key={months[i] || i}>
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
