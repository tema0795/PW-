import { Status } from "../components/common/Status"
import { Icon } from "../components/common/Icon"
import type { TablePageData } from "../types"

export const appointments = [
  {
    time: "09:00",
    client: "Алексей Морозов",
    car: "BMW X3 · А777МР",
    service: "Плановое ТО",
    master: "М. Соколов",
    status: <Status type="blue">В работе</Status>,
  },
  {
    time: "10:30",
    client: "Елена Волкова",
    car: "Kia Rio · К812РА",
    service: "Диагностика",
    master: "А. Климов",
    status: <Status type="orange">Ожидает</Status>,
  },
  {
    time: "12:00",
    client: "Дмитрий Орлов",
    car: "Audi A6 · Т091ХА",
    service: "Замена колодок",
    master: "М. Соколов",
    status: <Status type="gray">Запланирован</Status>,
  },
  {
    time: "14:30",
    client: "Мария Лебедева",
    car: "Volvo XC60 · О437ВС",
    service: "Ремонт подвески",
    master: "И. Белов",
    status: <Status type="gray">Запланирован</Status>,
  },
]

export const orderRows = [
  [
    "ЗН-2481",
    "Алексей Морозов",
    "BMW X3 · А777МР",
    "Плановое ТО",
    "28 400 ₽",
    <Status key="status-1" type="blue">
      В работе
    </Status>,
  ],
  [
    "ЗН-2480",
    "Елена Волкова",
    "Kia Rio · К812РА",
    "Диагностика",
    "3 500 ₽",
    <Status key="status-2" type="orange">
      Согласование
    </Status>,
  ],
  [
    "ЗН-2479",
    "Николай Петров",
    "Skoda Kodiaq · Е330КК",
    "Ремонт двигателя",
    "74 900 ₽",
    <Status key="status-3" type="orange">
      Ожидает запчасть
    </Status>,
  ],
  [
    "ЗН-2478",
    "Ирина Соколова",
    "Toyota Camry · М008АС",
    "Замена масла",
    "9 800 ₽",
    <Status key="status-4" type="green">
      Готов
    </Status>,
  ],
  [
    "ЗН-2477",
    "Антон Жуков",
    "Ford Focus · С441РН",
    "Диагностика",
    "2 500 ₽",
    <Status key="status-5" type="gray">
      Архив
    </Status>,
  ],
]

export const clientRows = [
  [
    "АМ",
    <div key="c-1" className="two-line">
      <b>Алексей Морозов</b>
      <span>Клиент с 2021 года</span>
    </div>,
    "+7 999 123-45-67",
    "BMW X3 · А777МР",
    "8 визитов",
    "18 июня 2024",
    <Icon key="i-1" name="more" />,
  ],
  [
    "ЕВ",
    <div key="c-2" className="two-line">
      <b>Елена Волкова</b>
      <span>Клиент с 2023 года</span>
    </div>,
    "+7 916 842-10-04",
    "Kia Rio · К812РА",
    "3 визита",
    "18 июня 2024",
    <Icon key="i-2" name="more" />,
  ],
  [
    "НП",
    <div key="c-3" className="two-line">
      <b>Николай Петров</b>
      <span>Клиент с 2020 года</span>
    </div>,
    "+7 903 336-71-82",
    "Skoda Kodiaq · Е330КК",
    "12 визитов",
    "17 июня 2024",
    <Icon key="i-3" name="more" />,
  ],
  [
    "ИС",
    <div key="c-4" className="two-line">
      <b>Ирина Соколова</b>
      <span>Клиент с 2022 года</span>
    </div>,
    "+7 985 417-29-11",
    "Toyota Camry · М008АС",
    "6 визитов",
    "17 июня 2024",
    <Icon key="i-4" name="more" />,
  ],
]

export const vehicleRows = [
  [
    <div key="v-1" className="vehicle-cell">
      <span className="car-icon">
        <Icon name="car" />
      </span>
      <div className="two-line">
        <b>BMW X3 xDrive20d</b>
        <span>2020 · Дизель · 84 200 км</span>
      </div>
    </div>,
    "А777МР 77",
    "Алексей Морозов",
    "18.06.2024",
    "8 ремонтов",
    <Status key="vs-1" type="blue">
      В сервисе
    </Status>,
  ],
  [
    <div key="v-2" className="vehicle-cell">
      <span className="car-icon">
        <Icon name="car" />
      </span>
      <div className="two-line">
        <b>Kia Rio</b>
        <span>2019 · Бензин · 112 480 км</span>
      </div>
    </div>,
    "К812РА 799",
    "Елена Волкова",
    "18.06.2024",
    "3 ремонта",
    <Status key="vs-2" type="blue">
      В сервисе
    </Status>,
  ],
  [
    <div key="v-3" className="vehicle-cell">
      <span className="car-icon">
        <Icon name="car" />
      </span>
      <div className="two-line">
        <b>Skoda Kodiaq</b>
        <span>2021 · Бензин · 56 100 км</span>
      </div>
    </div>,
    "Е330КК 77",
    "Николай Петров",
    "17.06.2024",
    "12 ремонтов",
    <Status key="vs-3" type="orange">
      Ожидает
    </Status>,
  ],
  [
    <div key="v-4" className="vehicle-cell">
      <span className="car-icon">
        <Icon name="car" />
      </span>
      <div className="two-line">
        <b>Toyota Camry</b>
        <span>2018 · Бензин · 138 700 км</span>
      </div>
    </div>,
    "М008АС 99",
    "Ирина Соколова",
    "17.06.2024",
    "6 ремонтов",
    <Status key="vs-4" type="green">
      Готов
    </Status>,
  ],
]

export const servicesData: TablePageData = {
  title: "Работы",
  subtitle: "Каталог услуг и нормо-часов",
  action: "Добавить работу",
  headers: ["Наименование", "Категория", "Нормо-часы", "Цена", "Статус"],
  rows: [
    [
      "Замена моторного масла",
      "ТО",
      "0,7 ч",
      "2 500 ₽",
      <Status key="srv-1" type="green">
        Активна
      </Status>,
    ],
    [
      "Диагностика ходовой",
      "Диагностика",
      "1,0 ч",
      "3 500 ₽",
      <Status key="srv-2" type="green">
        Активна
      </Status>,
    ],
    [
      "Замена тормозных колодок",
      "Тормозная система",
      "1,5 ч",
      "5 900 ₽",
      <Status key="srv-3" type="green">
        Активна
      </Status>,
    ],
    [
      "Ремонт рулевой рейки",
      "Рулевое управление",
      "5,0 ч",
      "18 000 ₽",
      <Status key="srv-4" type="gray">
        Архив
      </Status>,
    ],
  ],
}

export const partsData: TablePageData = {
  title: "Запчасти",
  subtitle: "2 840 позиций · 14 позиций заканчиваются",
  action: "Добавить запчасть",
  headers: ["Артикул", "Наименование", "Бренд", "Остаток", "Цена", "Статус"],
  rows: [
    [
      "OF-2018",
      "Фильтр масляный",
      "MANN",
      "24 шт.",
      "1 250 ₽",
      <Status key="part-1" type="green">
        В наличии
      </Status>,
    ],
    [
      "BP-4471",
      "Колодки тормозные передние",
      "Brembo",
      "3 компл.",
      "8 900 ₽",
      <Status key="part-2" type="orange">
        Заканчивается
      </Status>,
    ],
    [
      "OL-5W30-4",
      "Масло моторное 5W-30, 4 л",
      "Castrol",
      "18 шт.",
      "5 400 ₽",
      <Status key="part-3" type="green">
        В наличии
      </Status>,
    ],
    [
      "SR-0182",
      "Рулевая тяга",
      "Lemförder",
      "0 шт.",
      "4 800 ₽",
      <Status key="part-4" type="red">
        Нет в наличии
      </Status>,
    ],
  ],
}

export const appointmentsPageData: TablePageData = {
  title: "Запись клиентов",
  subtitle: "Расписание сервиса и загрузка мастеров",
  action: "Новая запись",
  headers: ["Время", "Клиент", "Автомобиль", "Услуга", "Мастер", "Статус"],
  rows: appointments.map((a, i) => [
    <b key={`time-${i}`}>{a.time}</b>,
    a.client,
    a.car,
    a.service,
    a.master,
    a.status,
  ]),
}

export const monthlyRevenueBars = [
  42, 58, 49, 71, 65, 88, 78, 92, 83, 105, 96, 118,
]

export const monthLabels = [
  "Июл",
  "Авг",
  "Сен",
  "Окт",
  "Ноя",
  "Дек",
  "Янв",
  "Фев",
  "Мар",
  "Апр",
  "Май",
  "Июн",
]
