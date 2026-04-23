import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import { ProtectedRoute } from './components/layout/ProtectedRoute.jsx';
import { AdminRoute } from './components/layout/AdminRoute.jsx';
import { MainLayout } from './components/layout/MainLayout.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import ForgotPassword from './pages/auth/ForgotPassword.jsx';
import ResetPassword from './pages/auth/ResetPassword.jsx';
import DashboardHome from './pages/dashboard/DashboardHome.jsx';
import OpportunityList from './pages/opportunities/OpportunityList.jsx';
import OpportunityDetail from './pages/opportunities/OpportunityDetail.jsx';
import DeadlineTracker from './pages/deadlines/DeadlineTracker.jsx';
import EventList from './pages/events/EventList.jsx';
import EventDetail from './pages/events/EventDetail.jsx';
import MessageInbox from './pages/messages/MessageInbox.jsx';
import MessageThread from './pages/messages/MessageThread.jsx';
import UserProfile from './pages/profile/UserProfile.jsx';
import AdminPanel from './pages/admin/AdminPanel.jsx';
import PendingContent from './pages/admin/PendingContent.jsx';
import ManageUsers from './pages/admin/ManageUsers.jsx';
import UploadNotice from './pages/admin/UploadNotice.jsx';

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <SocketProvider>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<DashboardHome />} />
                <Route path="/opportunities" element={<OpportunityList />} />
                <Route path="/opportunities/:id" element={<OpportunityDetail />} />
                <Route path="/deadlines" element={<DeadlineTracker />} />
                <Route path="/events" element={<EventList />} />
                <Route path="/events/:id" element={<EventDetail />} />
                <Route path="/messages" element={<MessageInbox />}>
                  <Route path=":userId" element={<MessageThread />} />
                </Route>
                <Route path="/profile" element={<UserProfile />} />
                <Route path="/profile/:id" element={<UserProfile />} />

                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<AdminPanel />}>
                    <Route index element={<Navigate to="pending" replace />} />
                    <Route path="pending" element={<PendingContent />} />
                    <Route path="users" element={<ManageUsers />} />
                    <Route path="notices" element={<UploadNotice />} />
                  </Route>
                </Route>
              </Route>
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
