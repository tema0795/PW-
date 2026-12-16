import { useState, useEffect } from "react"
import { Card } from "../components/common/Card"
import { PageHeader } from "../components/common/PageHeader"
import { getSettings, updateSettings } from "../api"

export function Settings() {
  const [form, setForm] = useState({
    companyName: "АвтоПрофи Сервис",
    phone: "+7 (495) 120-45-60",
    address: "Москва, ул. Автозаводская, 18",
    scheduleWeekday: "08:00 — 20:00",
    scheduleWeekend: "09:00 — 18:00",
  })
  const [savedMessage, setSavedMessage] = useState("")

  useEffect(() => {
    getSettings()
      .then((data) => {
        if (data) {
          setForm({
            companyName: data.companyName || "АвтоПрофи Сервис",
            phone: data.phone || "+7 (495) 120-45-60",
            address: data.address || "Москва, ул. Автозаводская, 18",
            scheduleWeekday: data.scheduleWeekday || "08:00 — 20:00",
            scheduleWeekend: data.scheduleWeekend || "09:00 — 18:00",
          })
        }
      })
      .catch(() => {})
  }, [])

  const handleSave = async () => {
    try {
      await updateSettings(form)
      setSavedMessage("Настройки успешно сохранены!")
      setTimeout(() => setSavedMessage(""), 3000)
    } catch (err: any) {
      alert("Ошибка сохранения настроек: " + err.message)
    }
  }

  return (
    <>
      <PageHeader
        title="Настройки"
        subtitle="Управление сервисом и сотрудниками"
        action="Сохранить"
        onAction={handleSave}
      />

      {savedMessage && (
        <div
          style={{
            padding: "12px 16px",
            background: "#ecfdf5",
            color: "#065f46",
            borderRadius: "8px",
            marginBottom: "1rem",
            fontWeight: 500,
            border: "1px solid #a7f3d0",
          }}
        >
          ✓ {savedMessage}
        </div>
      )}

      <div className="settings-grid">
        <Card>
          <div className="card-header">
            <div>
              <h2>Информация о сервисе</h2>
              <p>Основные данные компании</p>
            </div>
          </div>
          <div className="form-grid">
            <label>
              <span>Название</span>
              <input
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              />
            </label>
            <label>
              <span>Телефон</span>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label className="wide">
              <span>Адрес</span>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </label>
          </div>
        </Card>

        <Card>
          <div className="card-header">
            <div>
              <h2>Рабочее время</h2>
              <p>График приёма клиентов</p>
            </div>
          </div>
          <div className="schedule">
            <span>Понедельник — пятница</span>
            <b>{form.scheduleWeekday}</b>
            <span>Суббота — воскресенье</span>
            <b>{form.scheduleWeekend}</b>
          </div>
        </Card>
      </div>
    </>
  )
}

export default Settings
