import { Outlet } from 'react-router'
import { TabBar } from '../ui/TabBar'
import '../ui/ui.css'

export function TabLayout() {
  return (
    <div className="layout">
      <main className="layout-content">
        <Outlet />
      </main>
      <TabBar />
    </div>
  )
}

export function PushedLayout() {
  return (
    <div className="layout">
      <main className="layout-content">
        <Outlet />
      </main>
    </div>
  )
}
