import { Routes, Route, Navigate } from "react-router-dom";
import { AdminAuthProvider, useAdminAuth } from "../hooks/useAdminAuth";
import AdminLogin from "../components/admin/AdminLogin";
import AdminLayout from "../components/admin/AdminLayout";
import Overview from "../components/admin/pages/Overview";
import AppointmentsPage from "../components/admin/pages/AppointmentsPage";
import ServicesPage from "../components/admin/pages/ServicesPage";
import BusinessHoursPage from "../components/admin/pages/BusinessHoursPage";
import BlockedDatesPage from "../components/admin/pages/BlockedDatesPage";
import BusinessSettingsPage from "../components/admin/pages/BusinessSettingsPage";
import { Loader2 } from "lucide-react";

export default function AdminRoot() {
  return (
    <AdminAuthProvider>
      <AdminGate />
    </AdminAuthProvider>
  );
}

function AdminGate() {
  const { loading, verifyingAdmin, session, isAdmin, user, signOut } =
    useAdminAuth();

  if (loading) {
    return <FullscreenLoader label="Loading admin..." />;
  }

  if (!session) {
    return <AdminLogin />;
  }

  if (verifyingAdmin) {
    return <FullscreenLoader label="Verifying access..." />;
  }

  if (!isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink-50 px-6">
        <div className="card max-w-md p-8 text-center">
          <p className="font-display text-2xl font-semibold text-ink-950">
            Not authorized
          </p>
          <p className="mt-2 text-sm text-ink-600">
            You are signed in
            {user?.email ? <> as <b>{user.email}</b></> : null}, but you are not
            authorized as an admin. Ask the studio owner to add your account to
            the admin list.
          </p>
          <button onClick={signOut} className="btn-dark mt-6">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Overview />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="hours" element={<BusinessHoursPage />} />
        <Route path="blocked" element={<BlockedDatesPage />} />
        <Route path="settings" element={<BusinessSettingsPage />} />
        <Route path="*" element={<Navigate to="." replace />} />
      </Route>
    </Routes>
  );
}

function FullscreenLoader({ label }: { label: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-50 text-ink-700">
      <div className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white px-6 py-4 shadow-card">
        <Loader2 size={18} className="animate-spin" />
        <span className="text-sm font-semibold">{label}</span>
      </div>
    </div>
  );
}
