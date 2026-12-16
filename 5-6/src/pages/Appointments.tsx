import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { appointmentsPageData } from "../data/mockData"

export function Appointments() {
  const { title, subtitle, action, headers, rows } = appointmentsPageData

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} action={action} />
      <Card>
        <Toolbar
          placeholder={`Поиск в разделе «${title}»`}
          filter="Все категории"
        />
        <DataTable headers={headers} rows={rows} />
      </Card>
    </>
  )
}

export default Appointments
