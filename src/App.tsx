import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout from './layouts/DashboardLayout'
import Welcome from './pages/Welcome'
import Dashboard from './pages/Dashboard'
import ComponentsDemo from './pages/ComponentsDemo'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />

      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/components-demo" element={<ComponentsDemo />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
