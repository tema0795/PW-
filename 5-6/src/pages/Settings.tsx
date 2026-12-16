import { Card } from "../components/common/Card"
import { PageHeader } from "../components/common/PageHeader"

export function Settings() {
  return (
    <>
      <PageHeader
        title="Настройки"
        subtitle="Управление сервисом и сотрудниками"
        action="Сохранить"
      />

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
              <input defaultValue="АвтоПрофи Сервис" />
            </label>
            <label>
              <span>Телефон</span>
              <input defaultValue="+7 (495) 120-45-60" />
            </label>
            <label className="wide">
              <span>Адрес</span>
              <input defaultValue="Москва, ул. Автозаводская, 18" />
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
            <b>08:00 — 20:00</b>
            <span>Суббота — воскресенье</span>
            <b>09:00 — 18:00</b>
          </div>
        </Card>
      </div>
    </>
  )
}

export default Settings
