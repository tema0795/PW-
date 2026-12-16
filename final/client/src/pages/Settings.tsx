import { useState, useEffect } from "react"
import { Card } from "../components/common/Card"
import { PageHeader } from "../components/common/PageHeader"
import { getSettings, updateSettings, isAbortError } from "../api"

export function Settings() {
  const [form, setForm] = useState({
    companyName: "АвтоПрофи Сервис",
    phone: "+7 (495) 120-45-60",
    address: "Москва, ул. Автозаводская, 18",
    scheduleWeekday: "08:00 — 20:00",
    scheduleWeekend: "09:00 — 18:00",
  })
  const [savedMessage, setSavedMessage] = useState("")
  const [errorMsg, setErrorMsg] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    getSettings(controller.signal)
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
      .catch((err) => {
        if (!isAbortError(err)) {
          // Use initial defaults if backend is offline
        }
      })
    return () => controller.abort()
  }, [])

  const handleSave = async () => {
    setErrorMsg("")
    setSavedMessage("")
    try {
      await updateSettings(form)
      setSavedMessage("Настройки успешно сохранены!")
      setTimeout(() => setSavedMessage(""), 3000)
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка сохранения настроек")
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

      {savedMessage && <div className="alert-banner success">✓ {savedMessage}</div>}
      {errorMsg && <div className="alert-banner error">{errorMsg}</div>}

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
          <div className="form-grid">
            <label className="wide">
              <span>Понедельник — пятница</span>
              <input
                value={form.scheduleWeekday}
                onChange={(e) => setForm({ ...form, scheduleWeekday: e.target.value })}
              />
            </label>
            <label className="wide">
              <span>Суббота — воскресенье</span>
              <input
                value={form.scheduleWeekend}
                onChange={(e) => setForm({ ...form, scheduleWeekend: e.target.value })}
              />
            </label>
          </div>
        </Card>
      </div>
    </>
  )
}

export default Settings
