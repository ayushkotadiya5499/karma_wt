import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Eye, EyeOff, Lock, User, Sparkles } from 'lucide-react'
import logoImg from '../components/layout/logo.png'
import { motion } from 'framer-motion'
import { toast } from 'sonner'

export function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname || '/'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      toast.error('Please enter both username and password')
      return
    }

    setSubmitting(true)
    const result = await login(username, password)
    setSubmitting(false)

    if (result.success) {
      toast.success('Successfully logged in!')
      navigate(from, { replace: true })
    } else {
      toast.error(result.error || 'Invalid credentials')
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#0D1117] px-4 overflow-hidden select-none">
      {/* Ambient background glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#FFB000]/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-[#FF8C00]/10 blur-[120px] pointer-events-none" />

      <div className="absolute inset-0 bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo and title */}
        <div className="flex flex-col items-center mb-8">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl overflow-hidden shadow-2xl shadow-primary/20 bg-black/40 border border-white/10 p-1 mb-4"
          >
            <img src={logoImg} alt="Karma Logo" className="h-full w-full object-cover" />
          </motion.div>
          
          <h1 className="text-3xl font-extrabold text-[#E2E8F0] tracking-tight flex items-center gap-2">
            KARMA <span className="text-[#FFB000] text-sm px-2.5 py-0.5 rounded-full bg-[#FFB000]/10 border border-[#FFB000]/20 uppercase tracking-widest font-semibold font-mono">365</span>
          </h1>
          <p className="text-[#94A3B8] text-xs uppercase tracking-widest mt-1.5 font-medium">
            Knowledge & Topic Manager
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-[#161B22]/85 backdrop-blur-xl border border-[#21262D] rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-bold text-[#F0F6FC] mb-6 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#FFB000]" /> Sign In to continue
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider block">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#484F58]">
                  <User className="h-5 w-5" />
                </span>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#0D1117] text-[#C9D1D9] pl-10 pr-4 py-3 rounded-xl border border-[#30363D] placeholder-[#484F58] focus:border-[#FFB000] focus:ring-1 focus:ring-[#FFB000] outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider block">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#484F58]">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0D1117] text-[#C9D1D9] pl-10 pr-12 py-3 rounded-xl border border-[#30363D] placeholder-[#484F58] focus:border-[#FFB000] focus:ring-1 focus:ring-[#FFB000] outline-none transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#484F58] hover:text-[#94A3B8] transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={submitting}
              className="w-full mt-2 bg-gradient-to-r from-[#FFB000] to-[#FF8C00] text-black font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </motion.button>
          </form>

          {/* Hardcoded Hint Box */}
          <div className="mt-6 pt-5 border-t border-[#21262D] text-center">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono bg-black/20 border border-[#21262D] px-3 py-1.5 rounded-lg inline-block">
              Demo Credentials: <span className="text-[#FFB000]">karma</span> / <span className="text-[#FFB000]">karma123</span>
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
