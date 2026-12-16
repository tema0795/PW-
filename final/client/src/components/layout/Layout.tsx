import { useState } from "react"
import { Outlet } from "react-router-dom"
import { Sidebar } from "./Sidebar"
import { Header } from "./Header"

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleCloseMobile = () => setMobileOpen(false)
  const handleToggleMobile = () => setMobileOpen((prev) => !prev)

  return (
    <div className="app-shell">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={handleCloseMobile} />

      <main>
        <Header onToggleMobileMenu={handleToggleMobile} />
        <div className="content">
          <Outlet />
        </div>
      </main>

      {mobileOpen && (
        <button
          type="button"
          className="overlay"
          onClick={handleCloseMobile}
          aria-label="Закрыть меню"
        />
      )}
    </div>
  )
}

export default Layout
