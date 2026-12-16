import { Button } from "./Button"

interface PageHeaderProps {
  title: string
  subtitle: string
  action?: string
  onAction?: () => void
}

export function PageHeader({
  title,
  subtitle,
  action = "Добавить",
  onAction,
}: PageHeaderProps) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <Button icon="plus" onClick={onAction}>
        {action}
      </Button>
    </div>
  )
}

export default PageHeader
