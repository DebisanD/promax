import AdminDashboard from './AdminDashboard'
import Portfolio from './Portfolio'

export default function App() {
  return window.location.pathname === '/admin' ? <AdminDashboard /> : <Portfolio />
}
