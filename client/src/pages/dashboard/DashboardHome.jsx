import { useAuth } from '../../hooks/useAuth.js';
import AdminDashboard from './AdminDashboard.jsx';
import StudentDashboard from './StudentDashboard.jsx';

export default function DashboardHome() {
  const { user } = useAuth();
  if (user?.role === 'admin') return <AdminDashboard />;
  return <StudentDashboard />;
}
