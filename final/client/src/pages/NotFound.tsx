import { useNavigate } from "react-router-dom"
import { Button } from "../components/common/Button"
import { Card } from "../components/common/Card"

export function NotFound() {
  const navigate = useNavigate()

  return (
    <Card
      className="not-found-card"
      style={{ padding: "40px 20px", textAlign: "center" }}
    >
      <h1 style={{ marginBottom: "12px" }}>404</h1>
      <p style={{ marginBottom: "24px", color: "var(--muted)" }}>
        Страница не найдена
      </p>
      <Button variant="primary" onClick={() => navigate("/")}>
        На главную
      </Button>
    </Card>
  )
}

export default NotFound
