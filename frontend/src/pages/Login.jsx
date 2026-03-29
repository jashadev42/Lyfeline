import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [phone, setPhone]       = useState('')
  const [otp, setOtp]           = useState('')
  const [step, setStep]         = useState('phone') // 'phone' | 'otp'
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  async function handleSendOtp(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithOtp({ phone })
    if (error) {
      setError(error.message)
    } else {
      setStep('otp')
    }
    setLoading(false)
  }

  async function handleVerifyOtp(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.verifyOtp({
      phone,
      token: otp,
      type: 'sms',
    })
    if (error) setError(error.message)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-6">

      {/* Logo */}
      <div className="text-center mb-10">
        <div className="text-6xl mb-4">🆘</div>
        <h1 className="text-3xl font-bold text-white">Lyfeline</h1>
        <p className="text-gray-400 text-sm mt-2">Emergency response, one tap away</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-gray-900 rounded-2xl p-6 border border-gray-800">
        {step === 'phone' ? (
          <form onSubmit={handleSendOtp}>
            <h2 className="text-lg font-semibold text-white mb-1">Enter your phone number</h2>
            <p className="text-gray-400 text-sm mb-5">We'll send you a one-time code to sign in.</p>

            <input
              type="tel"
              placeholder="+1 (555) 000-0000"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-red-500 mb-4"
            />

            {error && <p className="text-red-400 text-xs mb-3">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm transition"
            >
              {loading ? 'Sending...' : 'Send Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <h2 className="text-lg font-semibold text-white mb-1">Enter your code</h2>
            <p className="text-gray-400 text-sm mb-5">
              We sent a 6-digit code to <span className="text-white">{phone}</span>
            </p>

            <input
              type="text"
              placeholder="123456"
              value={otp}
              onChange={e => setOtp(e.target.value)}
              maxLength={6}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-red-500 mb-4 text-center text-xl tracking-widest"
            />

            {error && <p className="text-red-400 text-xs mb-3">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm transition mb-3"
            >
              {loading ? 'Verifying...' : 'Verify Code'}
            </button>

            <button
              type="button"
              onClick={() => { setStep('phone'); setError('') }}
              className="w-full text-gray-500 text-sm hover:text-gray-300 transition"
            >
              ← Use a different number
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
