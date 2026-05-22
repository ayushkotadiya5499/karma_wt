import React, { useState } from 'react'
import { Settings, X, Key, Cpu, Eye, EyeOff, Check, AlertCircle } from 'lucide-react'
import { clsx } from 'clsx'
import { ModelInfo } from '@/lib/api'
import { chatApi } from '@/lib/api'

interface ChatSettingsPanelProps {
  isOpen: boolean
  onClose: () => void
  apiKey: string
  onApiKeyChange: (key: string) => void
  model: string
  onModelChange: (model: string) => void
  models: ModelInfo[]
  groqConfigured: boolean
}

export function ChatSettingsPanel({
  isOpen,
  onClose,
  apiKey,
  onApiKeyChange,
  model,
  onModelChange,
  models,
  groqConfigured,
}: ChatSettingsPanelProps) {
  const [showApiKey, setShowApiKey] = useState(false)
  const [validating, setValidating] = useState(false)
  const [validationResult, setValidationResult] = useState<{
    valid: boolean
    error?: string
  } | null>(null)

  const handleValidateKey = async () => {
    if (!apiKey.trim()) return

    setValidating(true)
    setValidationResult(null)

    try {
      const result = await chatApi.validateKey(apiKey)
      setValidationResult({ valid: result.data.valid, error: result.data.error })
    } catch {
      setValidationResult({ valid: false, error: 'Failed to validate API key' })
    } finally {
      setValidating(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md premium-card p-6 animate-scaleIn">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold">AI Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* API Key */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <Key className="w-4 h-4 text-primary" />
              Groq API Key
            </label>

            {groqConfigured && !apiKey && (
              <div className="flex items-center gap-2 text-xs text-green-500 bg-green-500/10 px-3 py-2 rounded-lg">
                <Check className="w-4 h-4" />
                <span>API key configured in environment</span>
              </div>
            )}

            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                placeholder="gsk_xxxxxxxxxxxx"
                className={clsx(
                  'w-full px-4 py-3 pr-12 rounded-xl',
                  'bg-background border border-border',
                  'placeholder:text-muted-foreground',
                  'focus:border-primary/50 focus:ring-2 focus:ring-primary/20',
                  'transition-all duration-200'
                )}
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showApiKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <button
              onClick={handleValidateKey}
              disabled={!apiKey.trim() || validating}
              className={clsx(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
                'bg-primary/10 hover:bg-primary/20 text-primary',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'transition-colors'
              )}
            >
              {validating ? 'Validating...' : 'Validate Key'}
            </button>

            {validationResult && (
              <div
                className={clsx(
                  'flex items-center gap-2 text-sm px-3 py-2 rounded-lg',
                  validationResult.valid
                    ? 'text-green-500 bg-green-500/10'
                    : 'text-destructive bg-destructive/10'
                )}
              >
                {validationResult.valid ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <span>
                  {validationResult.valid
                    ? 'API key is working'
                    : validationResult.error || 'Invalid API key'}
                </span>
              </div>
            )}
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              <Cpu className="w-4 h-4 text-primary" />
              Model
            </label>

            <div className="grid grid-cols-1 gap-2">
              {models.map((m) => (
                <button
                  key={m.id}
                  onClick={() => onModelChange(m.id)}
                  className={clsx(
                    'text-left p-3 rounded-xl transition-all duration-200',
                    'border',
                    model === m.id
                      ? 'bg-primary/10 border-primary/30 text-primary'
                      : 'bg-background border-border hover:border-primary/20'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{m.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {m.description}
                      </p>
                    </div>
                    {model === m.id && <Check className="w-5 h-5" />}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}