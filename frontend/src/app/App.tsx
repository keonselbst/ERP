import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { DashboardPage } from "../pages/DashboardPage";
import { EmployeesPage } from "../pages/EmployeesPage";
import { DepartmentsPage } from "../pages/DepartmentsPage";
import { DocsPage } from "../pages/DocsPage";
import { Models3DPage } from "../pages/Models3DPage";
import { FinancePage } from "../pages/FinancePage";
import { WarehousePage } from "../pages/WarehousePage";
import { AppShell } from "./AppShell";
import { LoginPage } from "../pages/LoginPage";

export default function App() {
  const location = useLocation();
  const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch(`${API_BASE}/api/v1/employees/me/`, { credentials: "include" });
        setAuthed(res.ok);
      } catch {
        setAuthed(false);
      } finally {
        setChecking(false);
      }
    }
    void checkAuth();
  }, [API_BASE]);

  if (checking) {
    return <div className="h-full min-h-screen bg-discord-bg p-6 text-neutral-200">Загрузка...</div>;
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        <Route path="/login" element={authed ? <Navigate to="/dashboard" replace /> : <LoginPage />} />

        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/employees" element={authed ? <EmployeesPage /> : <Navigate to="/login" replace />} />
        <Route path="/departments" element={authed ? <DepartmentsPage /> : <Navigate to="/login" replace />} />
        <Route path="/docs" element={authed ? <DocsPage /> : <Navigate to="/login" replace />} />
        <Route path="/models3d" element={authed ? <Models3DPage /> : <Navigate to="/login" replace />} />
        <Route path="/finance" element={authed ? <FinancePage /> : <Navigate to="/login" replace />} />
        <Route path="/warehouse" element={authed ? <WarehousePage /> : <Navigate to="/login" replace />} />

        {location.pathname !== "/login" && !authed && <Route path="*" element={<Navigate to="/login" replace />} />}
      </Routes>
    </AppShell>
  );
}

