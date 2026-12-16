import { Icon } from "../common/Icon"
import { Search } from "../common/Search"

interface HeaderProps {
  onToggleMobileMenu: () => void
}

export function Header({ onToggleMobileMenu }: HeaderProps) {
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

      <div className="top-search">
        <Search placeholder="Быстрый поиск по системе" />
        <kbd>⌘ K</kbd>
      </div>

      <div className="top-actions">
        <button type="button" className="icon-button" aria-label="Уведомления">
          <Icon name="bell" />
          <span className="notification" />
        </button>
        <span className="top-date">18 июня 2024</span>
      </div>
    </header>
  )
}

export default Header
