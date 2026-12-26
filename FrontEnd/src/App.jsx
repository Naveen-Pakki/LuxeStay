import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/Toast';
import { LoadingSpinner } from './components/common/LoadingSpinner';

// Route-level code splitting for faster initial load
const HomePage = lazy(() => import('./pages/customer/HomePage').then((m) => ({ default: m.HomePage })));
const RoomsPage = lazy(() => import('./pages/customer/RoomsPage').then((m) => ({ default: m.RoomsPage })));
const RoomDetailPage = lazy(() => import('./pages/customer/RoomDetailPage').then((m) => ({ default: m.RoomDetailPage })));
const BookingPage = lazy(() => import('./pages/customer/BookingPage').then((m) => ({ default: m.BookingPage })));
const PaymentPage = lazy(() => import('./pages/customer/PaymentPage').then((m) => ({ default: m.PaymentPage })));
const BookingConfirmationPage = lazy(() =>
  import('./pages/customer/BookingConfirmationPage').then((m) => ({ default: m.BookingConfirmationPage }))
);
const MyBookingsPage = lazy(() => import('./pages/customer/MyBookingsPage').then((m) => ({ default: m.MyBookingsPage })));
const ProfilePage = lazy(() => import('./pages/customer/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const LoginPage = lazy(() => import('./pages/customer/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/customer/RegisterPage').then((m) => ({ default: m.RegisterPage })));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminRoomsPage = lazy(() => import('./pages/admin/AdminRoomsPage').then((m) => ({ default: m.AdminRoomsPage })));
const AdminReservationsPage = lazy(() =>
  import('./pages/admin/AdminReservationsPage').then((m) => ({ default: m.AdminReservationsPage }))
);
const AdminCustomersPage = lazy(() =>
  import('./pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminPaymentsPage = lazy(() =>
  import('./pages/admin/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function CustomerLayout({ children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Suspense fallback={<LoadingSpinner label="Loading page..." />}>{children}</Suspense>
      </main>
      <Footer />
    </div>
  );
}

function RequireCustomer({ children }) {
  const { currentUser, authLoading } = useApp();
  const location = useLocation();
  if (authLoading) {
    return (
      <CustomerLayout>
        <LoadingSpinner label="Checking session..." />
      </CustomerLayout>
    );
  }
  if (!currentUser) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }
  return children;
}

function RequireAdmin({ children }) {
  const { isAdminAuthenticated, authLoading } = useApp();
  if (authLoading) {
    return <LoadingSpinner label="Checking admin session..." />;
  }
  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return <Suspense fallback={<LoadingSpinner label="Loading admin page..." />}>{children}</Suspense>;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Customer Portal */}
          <Route path="/" element={<CustomerLayout><HomePage /></CustomerLayout>} />
          <Route path="/rooms" element={<CustomerLayout><RoomsPage /></CustomerLayout>} />
          <Route path="/rooms/:id" element={<CustomerLayout><RoomDetailPage /></CustomerLayout>} />
          <Route path="/login" element={<CustomerLayout><LoginPage /></CustomerLayout>} />
          <Route path="/register" element={<CustomerLayout><RegisterPage /></CustomerLayout>} />

          <Route path="/booking/:roomId" element={<RequireCustomer><CustomerLayout><BookingPage /></CustomerLayout></RequireCustomer>} />
          <Route path="/payment/:bookingId" element={<RequireCustomer><CustomerLayout><PaymentPage /></CustomerLayout></RequireCustomer>} />
          <Route path="/booking-confirmation/:bookingId" element={<RequireCustomer><CustomerLayout><BookingConfirmationPage /></CustomerLayout></RequireCustomer>} />
          <Route path="/my-bookings" element={<RequireCustomer><CustomerLayout><MyBookingsPage /></CustomerLayout></RequireCustomer>} />
          <Route path="/profile" element={<RequireCustomer><CustomerLayout><ProfilePage /></CustomerLayout></RequireCustomer>} />

          {/* Admin Portal */}
          <Route
            path="/admin/login"
            element={
              <Suspense fallback={<LoadingSpinner label="Loading..." />}>
                <AdminLoginPage />
              </Suspense>
            }
          />
          <Route path="/admin/dashboard" element={<RequireAdmin><AdminDashboardPage /></RequireAdmin>} />
          <Route path="/admin/rooms" element={<RequireAdmin><AdminRoomsPage /></RequireAdmin>} />
          <Route path="/admin/bookings" element={<RequireAdmin><AdminReservationsPage /></RequireAdmin>} />
          <Route path="/admin/customers" element={<RequireAdmin><AdminCustomersPage /></RequireAdmin>} />
          <Route path="/admin/payments" element={<RequireAdmin><AdminPaymentsPage /></RequireAdmin>} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
