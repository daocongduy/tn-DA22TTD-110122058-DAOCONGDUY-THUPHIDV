import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

function AppLayout() {
  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <main style={{ paddingLeft: 240 }} className="app-main">
        <div style={{ maxWidth: 1400, margin: '0 auto', padding: '28px' }}>
          <Outlet />
        </div>
      </main>
      <style>{`
        @media (max-width: 1023px) {
          .app-main { padding-left: 0 !important; }
        }
      `}</style>
    </div>
  )
}

export default AppLayout
