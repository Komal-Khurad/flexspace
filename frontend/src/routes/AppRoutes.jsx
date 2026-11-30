import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import DashboardLayout from '../components/layouts/DashboardLayout';
import Dashboard from '../pages/Dashboard';
import AssetApprovals from '../pages/AssetApprovals';
import Invoices from '../pages/Invoices';
import Projects from '../pages/Projects';


import Login from '../pages/Login';
import Register from '../pages/Register';

function hasActiveSession() {
  const token = localStorage.getItem('flexspace_token');
  const storedUser = localStorage.getItem('flexspace_user');

  if (!token || !storedUser) {
    return false;
  }

  try {
    const user = JSON.parse(storedUser);
    return Boolean(user?.id && user?.email);
  } catch {
    return false;
  }
}

function ProtectedRoute() {
  return hasActiveSession() ? <Outlet /> : <Navigate to="/login" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="asset-approvals" element={<AssetApprovals />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="projects" element={<Projects />} />
        </Route>
      </Route>

      {/* Unknown paths follow the same root authentication redirect. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}






