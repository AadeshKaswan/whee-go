import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/hooks/useAuth';
import { ThemeProvider } from '@/hooks/useTheme';
import { ToastProvider } from '@/hooks/useToast';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';
import { DemoBanner } from '@/components/layout/DemoBanner';
import { AppShell } from '@/components/layout/AppShell';
import { AdminGuard, ProtectedRoute } from '@/components/auth/Guards';
import { DriftAssistant } from '@/components/assistant/DriftAssistant';
import { ScrollTopButton } from '@/components/ui/ScrollTopButton';

import { LandingPage } from '@/pages/public/LandingPage';
import { HowItWorksPage } from '@/pages/public/HowItWorksPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { LoginPage } from '@/pages/public/LoginPage';
import { RegisterPage } from '@/pages/public/RegisterPage';
import { ForgotPasswordPage, ResetPasswordPage } from '@/pages/public/ForgotPasswordPage';
import { VerificationStatusPage } from '@/pages/public/VerificationStatusPage';

import { DashboardPage } from '@/pages/app/DashboardPage';
import { ExploreRidesPage } from '@/pages/app/ExploreRidesPage';
import { PostRidePage } from '@/pages/app/PostRidePage';
import { RideDetailPage } from '@/pages/app/RideDetailPage';
import { MyJourneysPage } from '@/pages/app/MyJourneysPage';
import { MessagesPage } from '@/pages/app/MessagesPage';
import { NotificationsPage } from '@/pages/app/NotificationsPage';
import { ProfilePage } from '@/pages/app/ProfilePage';
import { SettingsPage } from '@/pages/app/SettingsPage';
import { HelpSupportPage } from '@/pages/app/HelpSupportPage';
import { VerificationPage } from '@/pages/app/VerificationPage';

import { AdminLayout } from '@/pages/admin/AdminLayout';
import { AdminConsolePage } from '@/pages/admin/AdminConsolePage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      retry: 1,
    },
  },
});

function AuthenticatedPage({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  );
}

function AdminPage({ section }: { section: Parameters<typeof AdminConsolePage>[0]['section'] }) {
  return (
    <AdminGuard>
      <AdminLayout>
        <AdminConsolePage section={section} />
      </AdminLayout>
    </AdminGuard>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <AuthProvider>
              <BrowserRouter>
                <DemoBanner />
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/verification-status" element={<VerificationStatusPage />} />

                  {/* Authenticated Member Routes */}
                  <Route path="/dashboard" element={<AuthenticatedPage><DashboardPage /></AuthenticatedPage>} />
                  <Route path="/explore" element={<AuthenticatedPage><ExploreRidesPage /></AuthenticatedPage>} />
                  <Route path="/post-ride" element={<AuthenticatedPage><PostRidePage /></AuthenticatedPage>} />
                  <Route path="/rides/:rideId" element={<AuthenticatedPage><RideDetailPage /></AuthenticatedPage>} />
                  <Route path="/my-journeys" element={<AuthenticatedPage><MyJourneysPage /></AuthenticatedPage>} />
                  <Route path="/messages" element={<AuthenticatedPage><MessagesPage /></AuthenticatedPage>} />
                  <Route path="/notifications" element={<AuthenticatedPage><NotificationsPage /></AuthenticatedPage>} />
                  <Route path="/profile" element={<AuthenticatedPage><ProfilePage /></AuthenticatedPage>} />
                  <Route path="/settings" element={<AuthenticatedPage><SettingsPage /></AuthenticatedPage>} />
                  <Route path="/help" element={<AuthenticatedPage><HelpSupportPage /></AuthenticatedPage>} />
                  <Route path="/verification" element={<AuthenticatedPage><VerificationPage /></AuthenticatedPage>} />

                  {/* Separated Administrator Console */}
                  <Route path="/admin" element={<AdminPage section="overview" />} />
                  <Route path="/admin/verifications" element={<AdminPage section="verifications" />} />
                  <Route path="/admin/members" element={<AdminPage section="members" />} />
                  <Route path="/admin/rides" element={<AdminPage section="rides" />} />
                  <Route path="/admin/reports" element={<AdminPage section="reports" />} />
                  <Route path="/admin/feedback" element={<AdminPage section="feedback" />} />
                  <Route path="/admin/analytics" element={<AdminPage section="analytics" />} />
                  <Route path="/admin/settings" element={<AdminPage section="settings" />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                <ScrollTopButton />
                <DriftAssistant />
              </BrowserRouter>
            </AuthProvider>
          </ToastProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
