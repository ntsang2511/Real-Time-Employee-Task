import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import OwnerLogin from "./pages/owner/OwnerLogin";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import EmployeeSetup from "./pages/employee/EmployeeSetup";
import EmployeeLogin from "./pages/employee/EmployeeLogin";
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import { useEffect, useState } from "react";
import {
  setEmployeeAccessToken,
  setOwnerAccessToken,
} from "./services/axiosClient";
import axios from "axios";

const PrivateRoute = ({ children, role }) => {
  const [status, setStatus] = useState("checking");
  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await axios.post(
          `http://localhost:5000/api/${role}/refresh-token`,
          {},
          { withCredentials: true },
        );
        if (role === "owner") {
          setOwnerAccessToken(data.accessToken);
        } else {
          setEmployeeAccessToken(data.accessToken);
        }
        setStatus("ok");
      } catch {
        setStatus("fail");
      }
    };
    verify();
  }, [role]);
  if (status === 'checking') return (
    <div className="min-h-screen flex items-center justify-center text-gray-400">
      Loading...
    </div>
  )
  return status === 'ok' ? children : <Navigate to={`/${role}/login`} />
};

const PublicRoute = ({ children, role }) => {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    let cancelled = false

    const verify = async () => {
      try {
        await axios.post(
          `http://localhost:5000/api/${role}/refresh-token`,
          {},
          { withCredentials: true }
        )
        if (!cancelled) setStatus('loggedIn')
      } catch {
        if (!cancelled) setStatus('notLoggedIn')
      }
    }

    verify()
    return () => { cancelled = true }
  }, [role])

  if (status === 'checking') return (
    <div className="min-h-screen flex items-center justify-center text-gray-400">
      Loading...
    </div>
  )

  return status === 'notLoggedIn' ? children : <Navigate to={`/${role}/dashboard`} replace />
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/owner/login" />} />

        <Route
          path="/owner/login"
          element={
            <PublicRoute role="owner">
              <OwnerLogin />
            </PublicRoute>
          }
        />
        <Route
          path="/owner/dashboard"
          element={
            <PrivateRoute role="owner">
              <OwnerDashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/employee/login"
          element={
            <PublicRoute role="employee">
              <EmployeeLogin />
            </PublicRoute>
          }
        />
        <Route path="/employee/setup" element={<EmployeeSetup />} />
        <Route
          path="/employee/dashboard"
          element={
            <PrivateRoute role="employee">
              <EmployeeDashboard />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
