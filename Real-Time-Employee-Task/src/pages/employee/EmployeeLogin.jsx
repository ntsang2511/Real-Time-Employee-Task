import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  loginWithPassword,
  sendEmployeeOTP,
  verifyEmployeeOTP,
} from "../../services/employeeApi";
import { setEmployeeAccessToken } from "../../services/axiosClient";

export default function EmployeeLogin() {
  const [method, setMethod] = useState("otp");
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const wasDeleted = searchParams.get("reason") === "deleted";
  const handleSendOTP = async () => {
    if (!email) return setError("Please enter your email");
    setLoading(true);
    setError("");
    try {
      await sendEmployeeOTP(email);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!accessCode) return setError("Please enter the OTP");
    setLoading(true);
    setError("");
    try {
      const { data } = await verifyEmployeeOTP(email, accessCode);
      setEmployeeAccessToken(data.accessToken);
      navigate("/employee/dashboard");
    } catch (err) {
      setError(err.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async () => {
    if (!email || !password) return setError("Please enter email and password");
    setLoading(true);
    setError("");
    try {
      const { data } = await loginWithPassword(email, password);
      setEmployeeAccessToken(data.accessToken)
      navigate('/employee/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const switchMethod = (newMethod) => {
    setMethod(newMethod);
    setStep(1);
    setError("");
    setPassword("");
    setAccessCode("");
  };

  return (
    <div>
      {wasDeleted && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl text-center">
          Your account has been removed. Please contact your manager.
        </div>
      )}
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              Employee Portal
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Sign in to access your workspace
            </p>
          </div>

          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
            <button
              onClick={() => switchMethod("otp")}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition
              ${method === "otp" ? "bg-white shadow text-indigo-600" : "text-gray-500 hover:text-gray-700"}`}
            >
              OTP Login
            </button>
            <button
              onClick={() => switchMethod("password")}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition
              ${method === "password" ? "bg-white shadow text-indigo-600" : "text-gray-500 hover:text-gray-700"}`}
            >
              Password Login
            </button>
          </div>

          {method === "otp" &&
            (step === 1 ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendOTP()}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
                />
                <button
                  onClick={handleSendOTP}
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-500 mb-4 text-center">
                  OTP sent to{" "}
                  <span className="font-medium text-gray-800">{email}</span>
                </p>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={accessCode}
                  onChange={(e) =>
                    setAccessCode(e.target.value.replace(/\D/g, ""))
                  }
                  onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4 text-center tracking-widest"
                />
                <button
                  onClick={handleVerify}
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition disabled:opacity-50 mb-3"
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
                <button
                  onClick={() => {
                    setStep(1);
                    setAccessCode("");
                    setError("");
                  }}
                  className="w-full text-sm text-gray-500 hover:text-gray-700 underline"
                >
                  Change email
                </button>
              </div>
            ))}

          {method === "password" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
              />
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handlePasswordLogin()}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
              />
              <button
                onClick={handlePasswordLogin}
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </div>
          )}
          {error && (
            <p className="text-red-500 text-sm mt-4 text-center">{error}</p>
          )}
          <div className="mt-8 pt-6 border-t text-center">
            <p className="text-sm text-gray-500">
              Are you a manager?{" "}
              <a
                href="/owner/login"
                className="text-indigo-600 hover:underline font-medium"
              >
                Sign in here
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
