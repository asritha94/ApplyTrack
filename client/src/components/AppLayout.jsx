import {
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  UsersRound,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'My Applications', icon: BriefcaseBusiness },
  { to: '/interviews', label: 'Interviews', icon: UsersRound },
]

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export default function AppLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [today] = useState(() => new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date()))
  const current = navItems.find(
    (item) => item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  )

  function logout() {
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      {menuOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside className={`sidebar${menuOpen ? ' sidebar--open' : ''}`}>
        <div className="brand">
          <span className="brand__mark"><BriefcaseBusiness size={19} /></span>
          <span>apply<span className="brand__accent">track</span></span>
          <button
            type="button"
            className="icon-button sidebar__close"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            <X size={19} />
          </button>
        </div>
        <div className="sidebar__section-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `side-nav__link${isActive ? ' side-nav__link--active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__bottom">
          <div className="sidebar-tip">
            <div className="sidebar-tip__icon"><Bell size={17} /></div>
            <strong>Stay on top of it</strong>
            <p>Keep your job search organized, one step at a time.</p>
            <NavLink to="/applications/new" onClick={() => setMenuOpen(false)}>
              Add an application <span>→</span>
            </NavLink>
          </div>
          <div className="sidebar-profile">
            <div className="avatar">{initials(user?.name)}</div>
            <div className="sidebar-profile__info">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
            <button type="button" className="icon-button" aria-label="Sign out" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <button
            type="button"
            className="icon-button topbar__menu"
            aria-label="Open navigation"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={21} />
          </button>
          <div className="breadcrumbs">
            <span>Workspace</span><span className="breadcrumbs__slash">/</span>
            <strong>{current?.label || 'ApplyTrack'}</strong>
          </div>
          <div className="topbar__actions">
            <span className="topbar__date">
              {today}
            </span>
            <button
              type="button"
              className="button button--primary button--small"
              onClick={() => navigate('/applications/new')}
            >
              <Plus size={16} /> <span>New application</span>
            </button>
            <div className="topbar__user">
              <div className="avatar avatar--small">{initials(user?.name)}</div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>
        <main className="main-content"><Outlet /></main>
      </section>
    </div>
  )
}
