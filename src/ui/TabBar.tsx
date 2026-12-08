import { NavLink } from 'react-router'
import { IconExercises, IconPlan, IconProgress, IconToday } from './icons'

const TABS = [
  { to: '/', label: "Aujourd'hui", icon: <IconToday /> },
  { to: '/plan', label: 'Plan', icon: <IconPlan /> },
  { to: '/exercices', label: 'Exercices', icon: <IconExercises /> },
  { to: '/progres', label: 'Progrès', icon: <IconProgress /> },
]

export function TabBar() {
  return (
    <nav className="tabbar" aria-label="Onglets">
      {TABS.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.to === '/'} className="tab">
          <span className="tab-pill">{t.icon}</span>
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}
