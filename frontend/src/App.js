import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import EvidenceList from "./pages/EvidenceList";
import EvidenceDetail from "./pages/EvidenceDetail";
import Transfers from "./pages/Transfers";
import Admin from "./pages/Admin";

import "./index.css";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />
            <Route path="/evidence" element={
              <ProtectedRoute><EvidenceList /></ProtectedRoute>
            } />
            <Route path="/evidence/:id" element={
              <ProtectedRoute><EvidenceDetail /></ProtectedRoute>
            } />
            <Route path="/transfers" element={
              <ProtectedRoute><Transfers /></ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute roles={["admin"]}><Admin /></ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}