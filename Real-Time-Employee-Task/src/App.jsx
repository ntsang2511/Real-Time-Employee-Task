import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import OwnerLogin from "./pages/owner/OwnerLogin";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import EmployeeSetup from "./pages/employee/EmployeeSetup";
import EmployeeLogin from "./pages/employee/EmployeeLogin";
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";

const PrivateRoute = ({ children, role }) => {
  const token = localStorage.getItem(`${role}_token`);
  return token ? children : <Navigate to={`/${role}/login`} />;
};

const PublicRoute = ({ children, role }) => {
  const token = localStorage.getItem(`${role}_token`)
  return token ? <Navigate to={`/${role}/dashboard`} /> : children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/owner/login" />} />

        <Route path="/owner/login" element={
          <PublicRoute role="owner"><OwnerLogin /></PublicRoute>
        } />
        <Route path="/owner/dashboard" element={
          <PrivateRoute role="owner"><OwnerDashboard /></PrivateRoute>
        } />

        <Route path="/employee/login" element={
          <PublicRoute role="employee"><EmployeeLogin /></PublicRoute>
        } />
        <Route path="/employee/setup" element={<EmployeeSetup />} />
        <Route path="/employee/dashboard" element={
          <PrivateRoute role="employee"><EmployeeDashboard /></PrivateRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
