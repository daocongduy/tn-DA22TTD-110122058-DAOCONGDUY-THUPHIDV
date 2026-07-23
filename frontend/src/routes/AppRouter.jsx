import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '../controllers/AuthProvider'
import AppLayout from '../components/AppLayout'
import SchoolLayout from '../components/SchoolLayout'
import StaffLayout from '../components/StaffLayout'
import ProtectedRoute from '../components/ProtectedRoute'
import RoleRoute from '../components/RoleRoute'
import LandingView from '../views/LandingView'
import LoginView from '../views/LoginView'
import AboutView from '../views/AboutView'
import FeaturesView from '../views/FeaturesView'
import GuideView from '../views/GuideView'
import ContactView from '../views/ContactView'
import UsersView from '../views/UsersView'
import RolesView from '../views/RolesView'
import LogsView from '../views/LogsView'
import SettingsView from '../views/SettingsView'
import ProfileView from '../views/ProfileView'
import AdminSystemDashboard from '../views/AdminSystemDashboard'
import ReportsView from '../views/ReportsView'
import SchoolsView from '../views/SchoolsView'
// School views (green theme)
import SchoolDashboard from '../views/school/SchoolDashboard'
import SchoolStudentsView from '../views/school/SchoolStudentsView'
import SchoolClassesView from '../views/school/SchoolClassesView'
import SchoolStaffView from '../views/school/SchoolStaffView'
import SchoolFeesView from '../views/school/SchoolFeesView'
import SchoolPaymentsView from '../views/school/SchoolPaymentsView'
import SchoolReportsView from '../views/school/SchoolReportsView'
import SchoolNotificationsView from '../views/school/SchoolNotificationsView'
import SchoolSettingsView from '../views/school/SchoolSettingsView'
import SchoolContactView from '../views/school/SchoolContactView'
// Staff views (orange theme)
import StaffDashboardView from '../views/staff/StaffDashboardView'
import StaffStudentsView from '../views/staff/StaffStudentsView'
import StaffFeesView from '../views/staff/StaffFeesView'
import StaffPaymentsView from '../views/staff/StaffPaymentsView'
import StaffNotificationsView from '../views/staff/StaffNotificationsView'
import StaffReportsView from '../views/staff/StaffReportsView'
import StaffSettingsView from '../views/staff/StaffSettingsView'
import StaffLogsView from '../views/staff/StaffLogsView'
import StaffContactView from '../views/staff/StaffContactView'
// Parent views (blue theme)
import ParentLayout from '../components/ParentLayout'
import ParentDashboardView from '../views/parent/ParentDashboardView'
import ParentFeesView from '../views/parent/ParentFeesView'
import ParentCatalogView from '../views/parent/ParentCatalogView'
import ParentPaymentView from '../views/parent/ParentPaymentView'
import ParentHistoryView from '../views/parent/ParentHistoryView'
import ParentNotificationsView from '../views/parent/ParentNotificationsView'
import ParentChildrenView from '../views/parent/ParentChildrenView'
import ParentScheduleView from '../views/parent/ParentScheduleView'
import ParentContactView from '../views/parent/ParentContactView'
import ParentSettingsView from '../views/parent/ParentSettingsView'
import { ROLES } from '../models/roles'

function RedirectByRole() {
  const { isAuthenticated, homePathByRole } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return <Navigate to={homePathByRole()} replace />
}

function LoginRedirect() {
  const { isAuthenticated, homePathByRole } = useAuth()
  return isAuthenticated ? <Navigate to={homePathByRole()} replace /> : <LoginView />
}

function AppRouter() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingView />} />
          <Route path="/about" element={<AboutView />} />
          <Route path="/features" element={<FeaturesView />} />
          <Route path="/guide" element={<GuideView />} />
          <Route path="/contact" element={<ContactView />} />
          <Route path="/login" element={<LoginRedirect />} />

          <Route element={<ProtectedRoute />}>
            {/* School routes — own green theme layout */}
            <Route element={<RoleRoute allow={[ROLES.ADMIN_SCHOOL]}><SchoolLayout /></RoleRoute>}>
              <Route path="/school" element={<SchoolDashboard />} />
              <Route path="/school/students" element={<SchoolStudentsView />} />
              <Route path="/school/classes" element={<SchoolClassesView />} />
              <Route path="/school/staff" element={<SchoolStaffView />} />
              <Route path="/school/fees" element={<SchoolFeesView />} />
              <Route path="/school/payments" element={<SchoolPaymentsView />} />
              <Route path="/school/reports" element={<SchoolReportsView />} />
              <Route path="/school/notifications" element={<SchoolNotificationsView />} />
              <Route path="/school/settings" element={<SchoolSettingsView />} />
              <Route path="/school/contact" element={<SchoolContactView />} />
            </Route>

            {/* Staff routes — orange theme layout */}
            <Route element={<RoleRoute allow={[ROLES.STAFF]}><StaffLayout /></RoleRoute>}>
              <Route path="/staff" element={<StaffDashboardView />} />
              <Route path="/staff/students" element={<StaffStudentsView />} />
              <Route path="/staff/fees" element={<StaffFeesView />} />
              <Route path="/staff/payments" element={<StaffPaymentsView />} />
              <Route path="/staff/notifications" element={<StaffNotificationsView />} />
              <Route path="/staff/reports" element={<StaffReportsView />} />
              <Route path="/staff/settings" element={<StaffSettingsView />} />
              <Route path="/staff/logs" element={<StaffLogsView />} />
              <Route path="/staff/contact" element={<StaffContactView />} />
            </Route>

            <Route element={<AppLayout />}>
              <Route
                path="/admin"
                element={
                  <RoleRoute allow={[ROLES.ADMIN_SYSTEM]}>
                    <AdminSystemDashboard />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/schools"
                element={
                  <RoleRoute allow={[ROLES.ADMIN_SYSTEM]}>
                    <SchoolsView />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <RoleRoute allow={[ROLES.ADMIN_SYSTEM]}>
                    <UsersView />
                  </RoleRoute>
                }
              />
              <Route
                path="/admin/roles"
                element={<RoleRoute allow={[ROLES.ADMIN_SYSTEM]}><RolesView /></RoleRoute>}
              />
              <Route
                path="/admin/revenue"
                element={<RoleRoute allow={[ROLES.ADMIN_SYSTEM]}><ReportsView /></RoleRoute>}
              />
              <Route
                path="/admin/logs"
                element={<RoleRoute allow={[ROLES.ADMIN_SYSTEM]}><LogsView /></RoleRoute>}
              />
              <Route
                path="/admin/settings"
                element={<RoleRoute allow={[ROLES.ADMIN_SYSTEM]}><SettingsView /></RoleRoute>}
              />
              <Route
                path="/admin/profile"
                element={<RoleRoute allow={[ROLES.ADMIN_SYSTEM]}><ProfileView /></RoleRoute>}
              />
            </Route>

            {/* Parent routes — blue theme layout */}
            <Route element={<RoleRoute allow={[ROLES.PARENT]}><ParentLayout /></RoleRoute>}>
              <Route path="/parent" element={<ParentDashboardView />} />
              <Route path="/parent/fees" element={<ParentFeesView />} />
              <Route path="/parent/catalog" element={<ParentCatalogView />} />
              <Route path="/parent/payment" element={<ParentPaymentView />} />
              <Route path="/parent/history" element={<ParentHistoryView />} />
              <Route path="/parent/notifications" element={<ParentNotificationsView />} />
              <Route path="/parent/children" element={<ParentChildrenView />} />
              <Route path="/parent/schedule" element={<ParentScheduleView />} />
              <Route path="/parent/contact" element={<ParentContactView />} />
              <Route path="/parent/settings" element={<ParentSettingsView />} />
            </Route>
          </Route>

          <Route path="*" element={<RedirectByRole />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default AppRouter
