import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { vehicleRows } from "../data/mockData"

export function Vehicles() {
  return (
    <>
      <PageHeader
        title="Автомобили"
        subtitle="936 автомобилей на обслуживании"
        action="Добавить автомобиль"
      />
      <Card>
        <Toolbar
          placeholder="Марка, модель, номер или владелец"
          filter="Все автомобили"
        />
        <DataTable
          headers={[
            "Автомобиль",
            "Госномер",
            "Владелец",
            "Последний визит",
            "История",
            "Статус",
          ]}
          rows={vehicleRows}
        />
      </Card>
    </>
  )
}

export default Vehicles
