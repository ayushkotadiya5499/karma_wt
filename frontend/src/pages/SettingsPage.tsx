import { useState } from 'react'
import { useTheme } from '@/components/providers/ThemeProvider'
import { motion } from 'framer-motion'
import { Check, AlertCircle } from 'lucide-react'

export function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [groqApiKey, setGroqApiKey] = useState(localStorage.getItem('groq_api_key') || '')
  const [groqModel, setGroqModel] = useState(localStorage.getItem('groq_model') || 'llama-3.3-70b-versatile')
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const models = [
    { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B Versatile', description: 'Most capable model for complex tasks' },
    { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant', description: 'Fast and efficient for simple tasks' },
  ]

  const themeOptions: { value: 'dark' | 'light' | 'system', label: string, icon: string }[] = [
    { value: 'dark', label: 'Dark', icon: 'D' },
    { value: 'light', label: 'Light', icon: 'L' },
    { value: 'system', label: 'System', icon: 'S' },
  ]

  const handleSaveGroq = () => {
    try {
      localStorage.setItem('groq_api_key', groqApiKey)
      localStorage.setItem('groq_model', groqModel)
      setSaveStatus('success')
      setTimeout(() => setSaveStatus('idle'), 3000)
    } catch {
      setSaveStatus('error')
      setTimeout(() => setSaveStatus('idle'), 3000)
    }
  }

  return (
    <div className="relative min-h-screen">
      {/* Ambient Glow */}
      <div className="ambient-glow" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-2xl space-y-10"
      >
        {/* Page Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight">Settings</h1>
          <p className="text-muted-foreground text-lg">Customize your KARMA experience</p>
        </div>

        {/* Theme Section */}
        <section className="premium-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <svg className="h-5 w-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold">Appearance</h2>
              <p className="text-sm text-muted-foreground">Choose your preferred theme</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {themeOptions.map((t) => (
              <button
                key={t.value}
                onClick={() => setTheme(t.value)}
                className={`
                  relative flex flex-col items-center justify-center gap-2 p-4 rounded-xl font-medium transition-all duration-300
                  ${theme === t.value
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                    : 'bg-card border border-border hover:border-primary/50 hover:bg-accent/50'
                  }
                `}
              >
                {theme === t.value && (
                  <motion.div
                    layoutId="themeActiveIndicator"
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary flex items-center justify-center"
                    transition={{ type: 'spring', bounce: 0.2 }}
                  >
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </motion.div>
                )}
                <span className="text-lg font-bold">{t.icon}</span>
                <span className="text-xs font-semibold uppercase tracking-wider">{t.label}</span>
              </button>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            {theme === 'system'
              ? 'Theme follows your operating system preferences'
              : `Currently using ${theme} mode`
            }
          </p>
        </section>

        {/* Groq AI Section */}
        <section className="premium-card p-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-500/10">
              <svg className="h-5 w-5 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold">AI Configuration</h2>
              <p className="text-sm text-muted-foreground">Configure Groq API for AI insights</p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-semibold" style={{ color: 'var(--muted-foreground)' }}>
                API Key
              </label>
              <div className="relative">
                <input
                  type={groqApiKey ? 'password' : 'text'}
                  value={groqApiKey}
                  onChange={(e) => setGroqApiKey(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full h-12 px-4 pr-12 rounded-xl bg-card border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none text-foreground placeholder:text-muted-foreground/50"
                />
              </div>
              <p className="text-xs text-muted-foreground">Get your API key from console.groq.com</p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold" style={{ color: 'var(--muted-foreground)' }}>
                Model
              </label>
              <select
                value={groqModel}
                onChange={(e) => setGroqModel(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-card border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none text-foreground cursor-pointer appearance-none"
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} - {m.description}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={handleSaveGroq}
                className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:shadow-primary/30"
              >
                Save Configuration
              </button>

              {saveStatus === 'success' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 text-sm font-medium text-green-400"
                >
                  <Check className="h-4 w-4" />
                  <span>Saved successfully</span>
                </motion.div>
              )}

              {saveStatus === 'error' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 text-sm font-medium text-red-400"
                >
                  <AlertCircle className="h-4 w-4" />
                  <span>Failed to save</span>
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="premium-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/10">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold">About KARMA</h2>
              <p className="text-sm text-muted-foreground">Your AI-powered knowledge workspace</p>
            </div>
          </div>

          <div className="pt-2 space-y-2 text-sm text-muted-foreground">
            <p>Version 1.0.0</p>
            <p>Built with React, TypeScript, and Tailwind CSS</p>
          </div>
        </section>
      </motion.div>
    </div>
  )
}