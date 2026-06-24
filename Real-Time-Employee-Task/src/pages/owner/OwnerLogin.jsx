import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sendOwnerOTP, verifyOwnerOTP } from '../../services/ownerApi'
import { setOwnerAccessToken } from '../../services/axiosClient'
export default function OwnerLogin() {
  const [step, setStep] = useState(1)
  const [phoneNumber, setPhoneNumber] = useState('+84')
  const [accessCode, setAccessCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const handleSendOTP = async () => {
    if (!phoneNumber) return setError('Please enter your phone number')
    setLoading(true)
    setError('')
    try {
      await sendOwnerOTP(phoneNumber)
      setStep(2)
    } catch {
      setError('Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  const handleVerify = async () => {
    if (!accessCode) return setError('Please enter the OTP')
    setLoading(true)
    setError('')
    try {
      const { data } = await verifyOwnerOTP(phoneNumber, accessCode)
      setOwnerAccessToken(data.accessToken)
      localStorage.setItem('owner_phone', phoneNumber)
      navigate('/owner/dashboard')
    } catch {
      setError('Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOnChangeNumber = (e) => {
    if(!e.target.value.startsWith('+84')) return
    setPhoneNumber(e.target.value)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">S</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Owner Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to manage your team</p>
        </div>
        {step === 1 ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              placeholder="+84xxxxxxxxx"
              value={phoneNumber}
              onChange={handleOnChangeNumber}
              onKeyDown={(e) => e.key === 'Enter' && handleSendOTP()}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"
            />
            <button
              onClick={handleSendOTP}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-500 mb-4 text-center">
              OTP sent to <span className="font-medium text-gray-800">{phoneNumber}</span>
            </p>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Access Code
            </label>
            <input
              type="text"
              placeholder="Enter 6-digit code"
              maxLength={6}
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4 tracking-widest text-center text-lg"
            />
            <button
              onClick={handleVerify}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition disabled:opacity-50 mb-3"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
            <button
              onClick={() => { setStep(1); setAccessCode(''); setError('') }}
              className="w-full text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Change phone number
            </button>
          </div>
        )}

        {error && (
          <p className="text-red-500 text-sm mt-4 text-center">{error}</p>
        )}
        <div className="mt-8 pt-6 border-t text-center">
          <p className="text-sm text-gray-500">
            Are you an employee?{' '}
            <a href="/employee/login" className="text-indigo-600 hover:underline font-medium">
              Sign in here
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}