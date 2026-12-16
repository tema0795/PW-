import { Card } from "../components/common/Card"
import { DataTable } from "../components/common/DataTable"
import { PageHeader } from "../components/common/PageHeader"
import { Toolbar } from "../components/common/Toolbar"
import { partsData } from "../data/mockData"

export function Parts() {
  const { title, subtitle, action, headers, rows } = partsData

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

export default Parts
