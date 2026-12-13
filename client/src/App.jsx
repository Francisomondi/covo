
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import PublicMenuPage from "./pages/PublicMenuPage";

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public customer menu */}
          <Route
            path="/menu"
            element={<PublicMenuPage />}
          />

          {/* Default route */}
          <Route
            path="/"
            element={<Navigate to="/menu" replace />}
          />

          {/* Admin login */}
          <Route
            path="/admin/login"
            element={<AdminLoginPage />}
          />

          {/* Protected admin dashboard */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />
          </Route>

          {/* Unknown routes */}
          <Route
            path="*"
            element={<Navigate to="/menu" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
