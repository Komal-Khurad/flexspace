import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from '../components/layouts/DashboardLayout';
import Dashboard from '../pages/Dashboard';
import AssetApprovals from '../pages/AssetApprovals';
import Invoices from '../pages/Invoices';
import Projects from '../pages/Projects';


import Login from '../pages/Login';
import Register from '../pages/Register';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected & Authenticated Routes under DashboardLayout */}
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="asset-approvals" element={<AssetApprovals />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="projects" element={<Projects />} />
      </Route>

      {/* Fallback Route: Catch-all redirecting to dashboard */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}






