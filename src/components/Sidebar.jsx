import { Link, NavLink, useLocation } from 'react-router-dom'
import Icon from './icons/Icon'
import { PROFILE_CONTACTS, PROFILE_NAME, PROFILE_ROLE } from '../lib/profile'
import './Sidebar.css'

const NAV_ITEMS = [
  { to: '/', label: '首頁', icon: 'home', end: true },
  { to: '/projects', label: '專案', icon: 'projects' },
  { to: '/posts', label: '文章', icon: 'posts', activeOnPost: true },
  { to: '/about', label: '關於', icon: 'about' },
  { to: '/contact', label: '聯絡', icon: 'contact' },
]

export default function Sidebar() {
  const { pathname } = useLocation()

  return (
    <header className="sidebar">
      <div>
        <Link to="/" className="sidebar__name">{PROFILE_NAME}</Link>
        <p className="sidebar__role">{PROFILE_ROLE}</p>
      </div>
      <nav className="sidebar__nav">
        {NAV_ITEMS.map(({ to, label, icon, end, activeOnPost }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => (isActive || (activeOnPost && pathname.startsWith('/post/')) ? 'active' : '')}
          >
            <Icon name={icon} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__contacts">
        {PROFILE_CONTACTS.map(({ label, href }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
        ))}
      </div>
    </header>
  )
}
