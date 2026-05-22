import React from 'react'
import { Clock, MessageSquare, Trash2, Plus } from 'lucide-react'
import { ChatConversation } from '@/lib/api'
import { clsx } from 'clsx'

interface ChatHistoryProps {
  conversations: ChatConversation[]
  currentConversationId: string | null
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onNew: () => void
}

export function ChatHistory({
  conversations,
  currentConversationId,
  onSelect,
  onDelete,
  onNew,
}: ChatHistoryProps) {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    return date.toLocaleDateString()
  }

  const truncate = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text
    return text.slice(0, maxLength) + '...'
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <button
          onClick={onNew}
          className={clsx(
            'w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl',
            'bg-primary/10 hover:bg-primary/20 text-primary',
            'font-medium transition-all duration-200',
            'border border-primary/20 hover:border-primary/30'
          )}
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.length === 0 ? (
          <div className="text-center py-8 px-4">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No conversations yet</p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              Start chatting to see your history here
            </p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === currentConversationId
            const lastMessage = conv.messages[conv.messages.length - 1]
            const preview = lastMessage
              ? truncate(lastMessage.content, 50)
              : 'New conversation'

            return (
              <div
                key={conv.id}
                className={clsx(
                  'group relative rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-primary/10 border border-primary/20'
                    : 'hover:bg-accent border border-transparent'
                )}
              >
                <button
                  onClick={() => onSelect(conv.id)}
                  className="w-full text-left p-3 pr-10"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {formatDate(conv.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm font-medium line-clamp-1">{conv.title}</p>
                  <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
                    {preview}
                  </p>
                </button>

                {/* Delete button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(conv.id)
                  }}
                  className={clsx(
                    'absolute top-1/2 -translate-y-1/2 right-2 p-2 rounded-lg',
                    'opacity-0 group-hover:opacity-100 transition-opacity',
                    'hover:bg-destructive/20 text-muted-foreground hover:text-destructive'
                  )}
                  title="Delete conversation"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}