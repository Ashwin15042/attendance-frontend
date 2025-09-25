import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AttendanceProvider } from './components/Context/AttendanceContext';
import Layout from './components/Layout/layout';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employee';
import Analytics from './pages/Analytics';
import Leave from './pages/Leave';

function App() {
  return (
    <AttendanceProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/leave" element={<Leave />} />
        </Routes>
      </Layout>
    </AttendanceProvider>
  );
}

export default App;
