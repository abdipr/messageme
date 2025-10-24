
import React from 'react';
import AdminLogin from '../components/AdminLogin';
import AdminDashboard from '../components/AdminDashboard';
import { useAuth } from '../hooks/useAuth';
import Spinner from '../components/ui/Spinner';

const AdminPage: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-100">
        <Spinner size="lg" />
      </div>
    );
  }

  const containerClasses = isAuthenticated
    ? 'min-h-screen bg-zinc-100'
    : 'min-h-screen bg-zinc-100 flex items-center justify-center p-4';

  return (
    <div className={containerClasses}>
      {isAuthenticated ? <AdminDashboard /> : <AdminLogin />}
    </div>
  );
};

export default AdminPage;