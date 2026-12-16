# АвтоПрофи (Final — оптимизированная версия с тестами)

Информационная система управления автосервисом **«АвтоПрофи»**:
- **Клиент (Frontend):** React 19 + TypeScript + Vite 8 + оптимизированный CSS (`client/`)
- **Сервер (Backend):** Node.js + Express.js + REST API + Compression + CORS + Morgan (`server/`)
- **База данных:** MongoDB 7 + Mongoose (ODM) с индексами и агрегациями
- **Тестирование:** Node.js Test Runner + Supertest (`server/tests/`), Vitest + React Testing Library (`client/src/__tests__/`)
- **Документация:** OpenAPI 3.0 + интерактивный Swagger UI

---

## ⚡ Выполненные оптимизации и исправления

### Backend (`server/`)
- **Параллельные запросы и агрегации MongoDB:** `orderController` (6 последовательных запросов заменены на 1 `find` + 1 `$group`-агрегацию в `Promise.all`), `paymentController` (подсчёт финансов перенесён из JS-памяти в MongoDB `$group`), `dashboardController` и `partController` переведены на `Promise.all` + `.lean()`.
- **Индексы Mongoose:** добавлены индексы по часто запрашиваемым/сортируемым полям в моделях `Appointment`, `Order`, `Client`, `Vehicle`, `Service`, `Part`, `Payment`.
- **Безопасность и валидация:** добавлена экранизация RegExp-спецсимволов (`escapeRegex` / `buildSearchFilter`), whitelist разрешённых полей (`pickFields`), защита от коллизий номеров заказов при удалении записей, автоматический пересчёт статуса запчасти в `Part.findOneAndUpdate` и безопасная обработка некорректного JSON / пагинации.
- **Производительность HTTP:** подключён `compression` (gzip), ограничение размера тела запроса (`1mb`) и заголовки безопасности (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).

### Frontend (`client/`)
- **Оптимизация бандла и CSS:** удалён неиспользуемый Tailwind CSS и dev-плагины Figma из `vite.config.ts`; CSS уменьшился с `18.23 kB` до `13.91 kB`, добавлен `React.lazy` + `Suspense` для ленивой загрузки страниц и разделение `react-vendor` чанка (главный entry-скрипт `12.40 kB`).
- **Дебаунс и отмена запросов:** добавлен хук `useDebouncedValue` (250 мс) и `AbortController` на всех страницах с поиском/фильтрацией для устранения лишних запросов и race conditions.
- **Исправление багов и UX:** исправлена пагинация клиентов, выбор периода («За год» / «За квартал») и UTF-8 BOM экспорт CSV в отчётах, редактирование графика работы в настройках, быстрый поиск по `Ctrl+K` / `⌘K`, закрытие модальных окон по `Escape` и замена `alert()` на встроенные баннеры ошибок.
- **Nginx:** добавлены `gzip` и долгосрочное кеширование статических ресурсов `/assets/`.

---

## 🧪 Запуск тестов и проверок

- **Одной командой из `final/`:**
  ```bash
  ./start.sh --test
  ```
- **Backend (Node Test Runner + Supertest):**
  ```bash
  cd final/server
  npm test
  ```
- **Frontend (TypeScript + Vitest + React Testing Library + Vite build):**
  ```bash
  cd final/client
  npm run typecheck
  npm test
  npm run build
  ```

---

## 📁 Структура проекта в директории `7-8`

```
7-8/
├── client/              # Клиентская часть (React SPA)
│   ├── src/
│   │   ├── api/         # Клиентский слой обращения к REST API Express
│   │   ├── components/  # UI-компоненты (в т.ч. модальные окна создания записей)
│   │   ├── pages/       # Страницы системы (Dashboard, Заказы, Клиенты, Автомобили, ...)
│   │   └── ...
│   ├── package.json
│   └── vite.config.ts
├── server/              # Серверная часть (Express + MongoDB)
│   ├── src/
│   │   ├── config/      # Подключение к MongoDB (Mongoose)
│   │   ├── controllers/ # Контроллеры бизнес-логики (CRUD, фильтрация, агрегация)
│   │   ├── docs/        # OpenAPI 3.0 спецификация (openapi.json)
│   │   ├── models/      # Mongoose-схемы (Appointment, Order, Client, Vehicle, Service, Part, Payment, Settings)
│   │   ├── routes/      # REST API маршруты
│   │   ├── middleware/  # Обработка ошибок (errorHandler) и логирование
│   │   ├── seed/        # Автоматическое наполнение базы демонстрационными данными
│   │   ├── app.js       # Конфигурация Express-приложения и Swagger UI
│   │   └── server.js    # Точка входа сервера
│   ├── package.json
│   └── .env
├── 5-6 -> client/       # Симлинк для удобства (по требованию задания)
├── 7-8 -> server/       # Симлинк для удобства (по требованию задания)
├── docker-compose.yml   # Полная оркестрация (MongoDB + Backend + Frontend)
├── start.sh             # Скрипт быстрого запуска
└── README.md
```

---

## 🚀 Быстрый запуск

### Вариант 1. Локальный запуск (Node.js + MongoDB в Docker)

1. **Запуск MongoDB:**
   ```bash
   docker run -d --name autoprofi-mongodb -p 27017:27017 -v autoprofi_data:/data/db mongo:7
   ```
2. **Запуск сервера (Express.js):**
   ```bash
   cd 7-8/server
   npm install
   npm run dev
   ```
   *При первом запуске сервер автоматически заполнит коллекции MongoDB стартовыми данными.*
3. **Запуск клиента (React + Vite):**
   ```bash
   cd 7-8/client
   npm install
   npm run dev
   ```

*Либо одной командой через готовый скрипт:*
```bash
./start.sh
```

---

### Вариант 2. Запуск всего стека в Docker Compose

```bash
cd 7-8
docker compose up -d --build
```

---

## 🌐 Доступные интерфейсы и ссылки

- **Интерактивный Swagger UI (OpenAPI 3.0):** [http://localhost:5000/api/docs](http://localhost:5000/api/docs)
- **Спецификация OpenAPI в JSON:** [http://localhost:5000/api/docs.json](http://localhost:5000/api/docs.json)
- **Клиент (Frontend):** [http://localhost:3000](http://localhost:3000) (Docker) или `http://localhost:8443` (Vite)
- **API сервера (Backend):** [http://localhost:5000/api](http://localhost:5000/api)
- **Проверка здоровья (Healthcheck):** [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **MongoDB:** `localhost:27017`

---

## 📡 Реализованные REST API эндпоинты

| Метод | Маршрут | Описание |
|---|---|---|
| `GET` | `/api/docs` | Интерактивная документация Swagger UI |
| `GET` | `/api/docs.json` | OpenAPI 3.0 JSON-спецификация |
| `GET` | `/api/health` | Проверка статуса сервера |
| `GET` | `/api/dashboard/stats` | Сводная аналитика и ключевые показатели дашборда |
| `GET` | `/api/dashboard/reports` | Аналитика выручки по месяцам и загрузка сервиса |
| `GET, POST` | `/api/appointments` | Получение списка и создание записей на ТО |
| `GET, PUT, DELETE` | `/api/appointments/:id` | Просмотр, редактирование и удаление записи |
| `GET, POST` | `/api/orders` | Получение заказов-нарядов (с фильтрами и табами) и создание |
| `GET, PUT, DELETE` | `/api/orders/:id` | Просмотр, обновление статуса и удаление заказа |
| `GET, POST` | `/api/clients` | Реестр клиентов (с поиском и пагинацией) и создание |
| `GET, PUT, DELETE` | `/api/clients/:id` | Просмотр, редактирование и удаление клиента |
| `GET, POST` | `/api/vehicles` | Учёт автомобилей (поиск по госномеру/владельцу) и добавление |
| `GET, PUT, DELETE` | `/api/vehicles/:id` | Просмотр, редактирование и удаление автомобиля |
| `GET, POST` | `/api/services` | Каталог услуг и нормо-часов |
| `GET, PUT, DELETE` | `/api/services/:id` | Редактирование и удаление услуг |
| `GET, POST` | `/api/parts` | Складской учёт автозапчастей и остатков |
| `GET, PUT, DELETE` | `/api/parts/:id` | Редактирование и списание запчастей |
| `GET, POST` | `/api/payments` | Финансовый учёт оплат и кассовые операции |
| `GET, PUT, DELETE` | `/api/payments/:id` | Просмотр, корректировка и удаление оплат |
| `GET, PUT` | `/api/settings` | Настройки организации, контактов и графика работы |

---

## 🎓 Обоснование выбора СУБД (к защите работы № 8)

Для системы управления автосервисом выбрана документоориентированная СУБД **MongoDB** по следующим причинам:

1. **Гибкость структуры документов (Schema Flexibility):**
   Заказы-наряды автосервиса содержат динамические перечни выполненных работ и установленных запчастей с плавающими характеристиками. В документе MongoDB заказ хранится в виде естественного JSON-подобного документа (BSON), объединяющего данные клиента, автомобиля и калькуляции.
2. **Нативная интеграция со стеком JavaScript/TypeScript (MERN):**
   MongoDB оперирует форматом JSON/BSON, что исключает накладные расходы на объектно-реляционное преобразование данных между сервером на Express.js и базой данных.
3. **Высокая скорость операций чтения и записи:**
   Большинство запросов автосервиса (быстрый поиск по госномеру, номеру наряда, телефону клиента) оптимизированы за счёт встроенных B-tree индексов MongoDB и поиска по регулярным выражениям.
4. **Горизонтальная масштабируемость и отказоустойчивость:**
   MongoDB поддерживает встроенную репликацию (Replica Sets) и шардинг, что позволяет бесшовно масштабировать систему при росте сети автосервисов.
