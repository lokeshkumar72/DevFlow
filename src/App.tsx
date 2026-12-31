import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/common/ProtectedRoute'
import Welcome from './pages/Welcome'
import Dashboard from './pages/Dashboard'
import ComponentsDemo from './pages/ComponentsDemo'
import Tasks from './pages/Tasks'
import TaskDetails from './pages/TaskDetails'
import CalendarPage from './pages/Calendar'
import Settings from './pages/Settings'
import AccountSettings from './pages/AccountSettings'
import AccountSecurity from './pages/AccountSecurity'
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import TodosApi from './pages/TodosApi'
import HelpSupport from './pages/HelpSupport'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/tasks/:id" element={<TaskDetails />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/account" element={<AccountSettings />} />
          <Route path="/security" element={<AccountSecurity />} />
          <Route path="/components-demo" element={<ComponentsDemo />} />
          <Route path="/todos-api" element={<TodosApi />} />
          <Route path="/help-support" element={<HelpSupport />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App


