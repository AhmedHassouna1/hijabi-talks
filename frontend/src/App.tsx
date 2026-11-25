import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/common/Toast'
import { ProtectedRoute } from './components/guards/ProtectedRoute'
import { RoleGuard } from './components/guards/RoleGuard'

// Layouts
import { PublicLayout } from './layouts/PublicLayout'
import { DashboardLayout } from './layouts/DashboardLayout'

// Public Views
import { HomeView } from './views/home/HomeView'
import { AboutView } from './views/about/AboutView'
import { ContactView } from './views/contact/ContactView'
import { EventsListView } from './views/events/EventsListView'
import { EventDetailsView } from './views/events/EventDetailsView'
import { EventsArchiveView } from './views/events/EventsArchiveView'
import { BookingSummaryView } from './views/events/BookingSummaryView'
import { LoginView } from './views/auth/LoginView'
import { RegisterView } from './views/auth/RegisterView'
import { ForgotPasswordView } from './views/auth/ForgotPasswordView'
import { ResetPasswordView } from './views/auth/ResetPasswordView'
import { DesignSystemView } from './views/showcase/DesignSystemView'

// Dashboard & Admin Views
import { DashboardView } from './views/dashboard/DashboardView'
import { CmsSettingsView } from './views/admin/cms/CmsSettingsView'
import { PartnersManagementView } from './views/admin/cms/PartnersManagementView'
import { ContactMessagesView } from './views/admin/cms/ContactMessagesView'
import { AdminEventsListView } from './views/admin/events/AdminEventsListView'
import { AdminBookingsListView } from './views/admin/bookings/AdminBookingsListView'
import { AdminPaymentsListView } from './views/admin/payments/AdminPaymentsListView'
import { AdminTeamListView } from './views/admin/team/AdminTeamListView'
import { AdminTasksListView } from './views/admin/tasks/AdminTasksListView'

// Team Workspace Views
import { TeamTasksView } from './views/team/TeamTasksView'

// Checkout Views
import { CheckoutSuccessView } from './views/checkout/CheckoutSuccessView'
import { CheckoutCancelView } from './views/checkout/CheckoutCancelView'
import { MockStripeCheckoutView } from './views/checkout/MockStripeCheckoutView'

// Gate Scanner Views
import { ScannerView } from './views/gate/ScannerView'

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              {/* Public Layout Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomeView />} />
                <Route path="/about" element={<AboutView />} />
                <Route path="/contact" element={<ContactView />} />
                <Route path="/events" element={<EventsListView />} />
                <Route path="/events/:slug" element={<EventDetailsView />} />
                <Route path="/events-archive" element={<EventsArchiveView />} />
                <Route path="/bookings/:bookingNumber" element={<BookingSummaryView />} />
                <Route path="/checkout/success" element={<CheckoutSuccessView />} />
                <Route path="/checkout/cancel" element={<CheckoutCancelView />} />
                <Route path="/checkout/mock-stripe" element={<MockStripeCheckoutView />} />
                <Route path="/design-system" element={<DesignSystemView />} />
                <Route path="/login" element={<LoginView />} />
                <Route path="/register" element={<RegisterView />} />
                <Route path="/forgot-password" element={<ForgotPasswordView />} />
                <Route path="/reset-password" element={<ResetPasswordView />} />
              </Route>

              {/* Protected Dashboard Layout Routes */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardView />} />

                {/* Admin Events Management */}
                <Route
                  path="/admin/events"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminEventsListView />
                    </RoleGuard>
                  }
                />

                {/* Admin Bookings & Tickets Management */}
                <Route
                  path="/admin/bookings"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminBookingsListView />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/admin/tickets"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminBookingsListView />
                    </RoleGuard>
                  }
                />

                {/* Admin Payments & Transactions Ledger */}
                <Route
                  path="/admin/payments"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminPaymentsListView />
                    </RoleGuard>
                  }
                />

                {/* Admin Team & Staff Management */}
                <Route
                  path="/admin/team"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminTeamListView />
                    </RoleGuard>
                  }
                />

                {/* Admin Tasks Management */}
                <Route
                  path="/admin/tasks"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminTasksListView />
                    </RoleGuard>
                  }
                />

                {/* Team Workspace Tasks */}
                <Route
                  path="/team/tasks"
                  element={
                    <RoleGuard allowedRoles={['admin', 'team_member']}>
                      <TeamTasksView />
                    </RoleGuard>
                  }
                />

                {/* Gate QR Ticket Check-in & Scanner */}
                <Route
                  path="/admin/scanner"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <ScannerView />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/team/scanner"
                  element={
                    <RoleGuard allowedRoles={['admin', 'team_member']}>
                      <ScannerView />
                    </RoleGuard>
                  }
                />

                {/* Admin CMS Management Routes */}
                <Route
                  path="/admin/cms/settings"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <CmsSettingsView />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/admin/cms/partners"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <PartnersManagementView />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/admin/cms/messages"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <ContactMessagesView />
                    </RoleGuard>
                  }
                />
              </Route>

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}
