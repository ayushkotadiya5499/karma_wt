import React, { useState } from 'react'
import { Copy, Check, Bot, User } from 'lucide-react'
import { ChatMessage as ChatMessageType } from '@/lib/api'
import { clsx } from 'clsx'

interface ChatMessageProps {
  message: ChatMessageType
  isStreaming?: boolean
}

export function ChatMessage({ message, isStreaming = false }: ChatMessageProps) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Simple markdown-like rendering
  const renderContent = (content: string) => {
    // Handle code blocks
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g
    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`} className="whitespace-pre-wrap">
            {content.slice(lastIndex, match.index)}
          </span>
        )
      }

      // Add code block
      const language = match[1] || 'text'
      const code = match[2].trim()
      parts.push(
        <div key={`code-${match.index}`} className="relative group my-4">
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => {
                navigator.clipboard.writeText(code)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
              className="p-2 rounded-lg bg-accent hover:bg-accent/80 text-muted-foreground transition-colors"
              title="Copy code"
            >
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <pre className="bg-[#1e1e1e] text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
            <code className={`language-${language}`}>{code}</code>
          </pre>
        </div>
      )

      lastIndex = match.index + match[0].length
    }

    // Add remaining text
    if (lastIndex < content.length) {
      let remainingText = content.slice(lastIndex)

      // Simple inline formatting
      remainingText = remainingText
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-accent text-sm font-mono text-primary">$1</code>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">$1</a>')
        .replace(/\n/g, '<br/>')

      parts.push(
        <span
          key={`text-${lastIndex}`}
          className="whitespace-pre-wrap leading-relaxed"
          dangerouslySetInnerHTML={{ __html: remainingText }}
        />
      )
    }

    return parts.length > 0 ? parts : <span className="whitespace-pre-wrap leading-relaxed">{content}</span>
  }

  return (
    <div
      className={clsx(
        'flex gap-4 p-4 rounded-xl animate-fadeIn',
        isUser
          ? 'bg-primary/5 border border-primary/10'
          : 'bg-card border border-border'
      )}
    >
      {/* Avatar */}
      <div
        className={clsx(
          'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center',
          isUser
            ? 'bg-primary/20 text-primary'
            : 'bg-accent text-muted-foreground'
        )}
      >
        {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <span className={clsx(
            'text-sm font-medium',
            isUser ? 'text-primary' : 'text-muted-foreground'
          )}>
            {isUser ? 'You' : 'AI Assistant'}
          </span>
          {isStreaming && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Generating...
            </span>
          )}
        </div>

        <div className="prose prose-invert prose-sm max-w-none">
          <div className="text-foreground/90">
            {renderContent(message.content)}
          </div>
        </div>
      </div>
    </div>
  )
}