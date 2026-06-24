import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { checkSetupToken, setupAccount } from '../../services/employeeApi'

export default function EmployeeSetup() {
  const [searchParams] = useSearchParams()
  const employeeId = searchParams.get('token')
  const navigate = useNavigate()
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const handleSubmit = async () => {
    if (!form.password || !form.confirmPassword) return setError('Please fill in all fields')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    if (form.password !== form.confirmPassword) return setError('Passwords do not match')
    setLoading(true)
    setError('')
    try {
      await setupAccount(employeeId, form.password)
      navigate('/employee/login')
    } catch {
      setError('Failed to set up account. Link may be expired.')
    } finally {
      setLoading(false)
    }
  }
   useEffect(() => {
    if (!employeeId) return
    const checkSetupValid = async () => {
    try {
      await checkSetupToken(employeeId)
    } catch (err) {
      if (err.response?.status === 410 || err.response?.status === 400) {
        navigate('/employee/login')
      }
    }
  }
  checkSetupValid()
  })
  if (!employeeId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 font-medium">Invalid or expired setup link.</p>
          <a href="/employee/login" className="text-indigo-600 text-sm underline mt-2 block">
            Go to login
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Set Up Your Account</h1>
          <p className="text-gray-500 text-sm mt-1">Create a password to get started</p>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-12"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((level) => (
              <div
                key={level}
                className={`h-1 flex-1 rounded-full transition-all ${
                  form.password.length === 0 ? 'bg-gray-200'
                  : form.password.length < 6 && level <= 1 ? 'bg-red-400'
                  : form.password.length < 8 && level <= 2 ? 'bg-yellow-400'
                  : form.password.length < 10 && level <= 3 ? 'bg-blue-400'
                  : level <= 4 ? 'bg-green-400'
                  : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-gray-400">
            {form.password.length === 0 ? 'Enter a password'
              : form.password.length < 6 ? 'Too short'
              : form.password.length < 8 ? 'Fair'
              : form.password.length < 10 ? 'Good'
              : 'Strong'}
          </p>
        </div>

        {error && (
          <p className="text-red-500 text-sm mt-4 text-center">{error}</p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition disabled:opacity-50"
        >
          {loading ? 'Setting up...' : 'Create Account'}
        </button>
        {form.confirmPassword && (
          <p className={`text-xs text-center mt-3 ${
            form.password === form.confirmPassword ? 'text-green-500' : 'text-red-400'
          }`}>
            {form.password === form.confirmPassword ? 'Passwords match' : 'Passwords do not match'}
          </p>
        )}
      </div>
    </div>
  )
}