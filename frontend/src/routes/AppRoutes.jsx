import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';

const DashboardLayout = lazy(() => import('../components/layouts/DashboardLayout'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const AssetApprovals = lazy(() => import('../pages/AssetApprovals'));
const Invoices = lazy(() => import('../pages/Invoices'));
const Projects = lazy(() => import('../pages/Projects'));
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div
        role="status"
        aria-label="Loading page"
        className="size-8 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400"
      />
    </div>
  );
}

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
    <Suspense fallback={<RouteLoadingFallback />}>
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
    </Suspense>
  );
}






