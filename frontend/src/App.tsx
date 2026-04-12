import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, AuthPage } from "./auth";
import { Dashboard } from "./dashboard";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
