import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AttendanceTable from "./components/AttendanceTable";

import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employee";
import Analytics from "./pages/Analytics";
import Leave from "./pages/Leave";
import LoginPage from "./pages/loginpage";
import Summary from "./pages/Summary";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/dashboard/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="employees" element={<Employees />} />
                <Route path="attendance" element={<AttendanceTable />} />{" "}
                {/* ✅ Added here */}
                <Route path="Summary" element={<Summary />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="leave" element={<Leave />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
