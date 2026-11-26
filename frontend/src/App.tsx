import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/common/Toast'
import { ProtectedRoute } from './components/guards/ProtectedRoute'
import { RoleGuard } from './components/guards/RoleGuard'

import { PublicLayout } from './layouts/PublicLayout'
import { DashboardLayout } from './layouts/DashboardLayout'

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

import { DashboardView } from './views/dashboard/DashboardView'
import { MyTicketsView } from './views/dashboard/MyTicketsView'
import { CmsSettingsView } from './views/admin/cms/CmsSettingsView'
import { PartnersManagementView } from './views/admin/cms/PartnersManagementView'
import { ContactMessagesView } from './views/admin/cms/ContactMessagesView'
import { AdminEventsListView } from './views/admin/events/AdminEventsListView'
import { AdminEventFormView } from './views/admin/events/AdminEventFormView'
import { AdminBookingsListView } from './views/admin/bookings/AdminBookingsListView'
import { AdminPaymentsListView } from './views/admin/payments/AdminPaymentsListView'
import { AdminTeamListView } from './views/admin/team/AdminTeamListView'
import { AdminTasksListView } from './views/admin/tasks/AdminTasksListView'

import { TeamTasksView } from './views/team/TeamTasksView'

import { CheckoutSuccessView } from './views/checkout/CheckoutSuccessView'
import { CheckoutCancelView } from './views/checkout/CheckoutCancelView'
import { MockStripeCheckoutView } from './views/checkout/MockStripeCheckoutView'

import { ScannerView } from './views/gate/ScannerView'

import { DonateView } from './views/donations/DonateView'
import { DonationSuccessView } from './views/donations/DonationSuccessView'
import { DonationCancelView } from './views/donations/DonationCancelView'
import { AdminDonationsListView } from './views/admin/donations/AdminDonationsListView'

import { JoinTeamView } from './views/recruitment/JoinTeamView'
import { AdminRecruitmentView } from './views/admin/recruitment/AdminRecruitmentView'

import { AdminReportsView } from './views/admin/reports/AdminReportsView'

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>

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
                {import.meta.env.DEV && (
                  <Route path="/checkout/mock-stripe" element={<MockStripeCheckoutView />} />
                )}
                <Route path="/donate" element={<DonateView />} />
                <Route path="/donate/success" element={<DonationSuccessView />} />
                <Route path="/donate/cancel" element={<DonationCancelView />} />
                <Route path="/join" element={<JoinTeamView />} />
                <Route path="/login" element={<LoginView />} />
                <Route path="/register" element={<RegisterView />} />
                <Route path="/forgot-password" element={<ForgotPasswordView />} />
                <Route path="/reset-password" element={<ResetPasswordView />} />
              </Route>

              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardView />} />
                <Route path="/my-tickets" element={<MyTicketsView />} />

                <Route
                  path="/admin/reports"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminReportsView />
                    </RoleGuard>
                  }
                />

                <Route
                  path="/admin/events"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminEventsListView />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/admin/events/create"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminEventFormView />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/admin/events/:id/edit"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminEventFormView />
                    </RoleGuard>
                  }
                />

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

                <Route
                  path="/admin/payments"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminPaymentsListView />
                    </RoleGuard>
                  }
                />

                <Route
                  path="/admin/donations"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminDonationsListView />
                    </RoleGuard>
                  }
                />

                <Route
                  path="/admin/team"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminTeamListView />
                    </RoleGuard>
                  }
                />
                <Route
                  path="/admin/recruitment"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminRecruitmentView />
                    </RoleGuard>
                  }
                />

                <Route
                  path="/admin/tasks"
                  element={
                    <RoleGuard allowedRoles="admin">
                      <AdminTasksListView />
                    </RoleGuard>
                  }
                />

                <Route
                  path="/team/tasks"
                  element={
                    <RoleGuard allowedRoles={['admin', 'team_member']}>
                      <TeamTasksView />
                    </RoleGuard>
                  }
                />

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

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}
