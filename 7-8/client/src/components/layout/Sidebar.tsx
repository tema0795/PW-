import { NavLink } from "react-router-dom"
import { Icon } from "../common/Icon"
import { navigationItems } from "../../data/navigation"

interface SidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <aside className={mobileOpen ? "sidebar open" : "sidebar"}>
      <div className="brand">
        <span className="brand-mark">
          <Icon name="car" size={21} />
        </span>
        <div>
          <b>АВТОПРОФИ</b>
          <span>управление сервисом</span>
        </div>
      </div>

      <nav>
        {navigationItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
            onClick={onCloseMobile}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
            {item.badge !== undefined && <em>{item.badge}</em>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user">
          <span className="avatar">АК</span>
          <div>
            <b>Александр К.</b>
            <span>Администратор</span>
          </div>
          <Icon name="more" />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
