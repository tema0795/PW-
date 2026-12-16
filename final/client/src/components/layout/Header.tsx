import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Icon } from "../common/Icon"
import { Search } from "../common/Search"

interface HeaderProps {
  onToggleMobileMenu: () => void
}

export function Header({ onToggleMobileMenu }: HeaderProps) {
  const navigate = useNavigate()
  const [quickQuery, setQuickQuery] = useState("")
  const searchWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        const input = searchWrapRef.current?.querySelector("input")
        input?.focus()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = quickQuery.trim()
    if (!q) return
    navigate(`/orders?search=${encodeURIComponent(q)}`)
    setQuickQuery("")
  }

  const todayFormatted = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date())

  return (
    <header className="topbar">
      <button
        type="button"
        className="mobile-menu"
        onClick={onToggleMobileMenu}
        aria-label="Открыть меню"
      >
        <span />
        <span />
        <span />
      </button>

      <form className="top-search" ref={searchWrapRef as any} onSubmit={handleQuickSubmit}>
        <Search
          placeholder="Быстрый поиск по заказам"
          value={quickQuery}
          onChange={(e) => setQuickQuery(e.target.value)}
        />
        <kbd>⌘ K</kbd>
      </form>

      <div className="top-actions">
        <button
          type="button"
          className="icon-button"
          aria-label="Уведомления"
          onClick={() => navigate("/")}
        >
          <Icon name="bell" />
          <span className="notification" />
        </button>
        <span className="top-date">{todayFormatted}</span>
      </div>
    </header>
  )
}

export default Header
