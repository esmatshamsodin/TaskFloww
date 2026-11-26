
import { useState } from 'react'
import { Search, Bell, Menu } from 'lucide-react'

export default function Navbar({ onMenuClick }) {
  const [query, setQuery] = useState('')

  function handleSearchSubmit(e) {
    e.preventDefault()

    // Search will be connected to Tasks later.
    console.log('Search:', query)
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <form className="topbar-search" onSubmit={handleSearchSubmit}>
          <Search size={16} />

          <input
            type="text"
            placeholder="Search tasks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search tasks"
          />
        </form>
      </div>

      <div className="topbar-actions">
        <button className="topbar-icon-btn" aria-label="Notifications">
          <Bell size={18} />
        </button>

        <div className="topbar-user">
          <div className="avatar">U</div>
        </div>
      </div>
    </header>
  )
}
