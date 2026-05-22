import React, { useState, useRef, KeyboardEvent } from 'react'
import { Send, Loader2, Sparkles } from 'lucide-react'
import { clsx } from 'clsx'

interface ChatInputProps {
  onSend: (message: string) => void
  isLoading: boolean
  disabled?: boolean
}

export function ChatInput({ onSend, isLoading, disabled = false }: ChatInputProps) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    if (message.trim() && !isLoading) {
      onSend(message.trim())
      setMessage('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value)
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`
    }
  }

  return (
    <div className="relative">
      <div className="relative premium-card p-3">
        {/* Decorative glow */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-32 h-16 bg-primary/20 blur-2xl opacity-50 pointer-events-none" />

        <div className="relative flex items-end gap-3">
          {/* Input area */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your topics, resources, or anything..."
              disabled={disabled || isLoading}
              rows={1}
              className={clsx(
                'w-full bg-transparent border-0 outline-none resize-none',
                'text-foreground placeholder:text-muted-foreground',
                'min-h-[44px] max-h-[150px]',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'leading-relaxed'
              )}
              style={{ height: 'auto' }}
            />
          </div>

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={!message.trim() || isLoading || disabled}
            className={clsx(
              'flex-shrink-0 p-3 rounded-xl transition-all duration-300',
              'bg-primary hover:bg-primary/90 disabled:bg-muted',
              'text-primary-foreground disabled:text-muted-foreground',
              'disabled:cursor-not-allowed',
              'gold-glow-hover hover:gold-glow',
              'flex items-center justify-center'
            )}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Helper text */}
        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Sparkles className="w-3 h-3 text-primary" />
          <span>Press Enter to send, Shift + Enter for new line</span>
        </div>
      </div>
    </div>
  )
}