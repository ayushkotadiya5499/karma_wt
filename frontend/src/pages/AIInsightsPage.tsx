import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Bot,
  MessageSquare,
  Settings,
  Menu,
  X,
  Trash2,
  ChevronLeft,
} from 'lucide-react'
import { clsx } from 'clsx'
import {
  ChatMessage,
  ChatInput,
  ChatHistory,
} from '@/components/chat'
import { chatApi, ChatConversation, ChatMessage as ChatMessageType, ModelInfo } from '@/lib/api'

const STORAGE_KEY = 'topic-manager-chat-conversations'
const MAX_CONVERSATIONS = 50

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

function createNewConversation(): ChatConversation {
  return {
    id: generateId(),
    title: 'New Chat',
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
}

export function AIInsightsPage() {
  // State
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [apiKey] = useState(() => localStorage.getItem('groq_api_key') || '')
  const [model] = useState(() => {
    const savedModel = localStorage.getItem('groq_model')
    // Automatically migrate users away from decommissioned models
    if (savedModel === 'mixtral-8x7b-32768' || savedModel === 'llama3-70b-8192' || savedModel === 'llama3-8b-8192' || savedModel === 'deepseek-r1-distill-llama-70b') {
      localStorage.setItem('groq_model', 'llama-3.3-70b-versatile')
      return 'llama-3.3-70b-versatile'
    }
    return savedModel || 'llama-3.3-70b-versatile'
  })
  const [models, setModels] = useState<ModelInfo[]>([])
  const [groqConfigured, setGroqConfigured] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const eventSourceRef = useRef<EventSource | null>(null)

  // Load conversations from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setConversations(JSON.parse(stored))
      } catch {
        console.error('Failed to parse stored conversations')
      }
    }
  }, [])

  // Save conversations to localStorage
  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
    }
  }, [conversations])

  // Fetch chat settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await chatApi.getSettings()
        setGroqConfigured(response.data.groq_api_key_configured)
        setModels(response.data.available_models)
      } catch (err) {
        console.error('Failed to fetch chat settings:', err)
      }
    }
    fetchSettings()
  }, [])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversations, currentConversationId])

  // Get current conversation
  const currentConversation = conversations.find(
    (c) => c.id === currentConversationId
  )

  // Handle creating new conversation
  const handleNewConversation = () => {
    const newConv = createNewConversation()
    setConversations((prev) => [newConv, ...prev])
    setCurrentConversationId(newConv.id)
    setError(null)
  }

  // Handle selecting a conversation
  const handleSelectConversation = (id: string) => {
    setCurrentConversationId(id)
    setError(null)
  }

  // Handle deleting a conversation
  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const updated = prev.filter((c) => c.id !== id)
      // Clean up storage if empty
      if (updated.length === 0) {
        localStorage.removeItem(STORAGE_KEY)
      }
      return updated
    })
    if (currentConversationId === id) {
      setCurrentConversationId(null)
    }
  }

  // Handle sending a message
  const handleSendMessage = useCallback(async (message: string) => {
    let convId = currentConversationId
    let isNew = false
    let newConv: ChatConversation | null = null

    if (!convId) {
      newConv = createNewConversation()
      convId = newConv.id
      isNew = true
    }

    // Add user message
    const userMessage: ChatMessageType = {
      id: generateId(),
      role: 'user',
      content: message,
      timestamp: Date.now(),
    }

    setConversations((prev) => {
      if (isNew && newConv) {
        const updatedNewConv = {
          ...newConv,
          title: message.slice(0, 30),
          messages: [userMessage],
          updatedAt: Date.now(),
        }
        return [updatedNewConv, ...prev]
      } else {
        return prev.map((conv) =>
          conv.id === convId
            ? {
                ...conv,
                title: conv.messages.length === 0 ? message.slice(0, 30) : conv.title,
                messages: [...conv.messages, userMessage],
                updatedAt: Date.now(),
              }
            : conv
        )
      }
    })

    if (isNew && newConv) {
      setCurrentConversationId(newConv.id)
    }

    setIsLoading(true)
    setError(null)

    // Prepare assistant message
    let assistantResponse = ''

    try {
      // Close existing EventSource
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }

      // Create streaming request
      const url = chatApi.streamMessage({ message, api_key: apiKey || undefined, model })

      // For now, use non-streaming to avoid complexity
      const response = await chatApi.sendMessage({ message, api_key: apiKey || undefined, model })

      if (response.data.error) {
        throw new Error(response.data.error)
      }

      assistantResponse = response.data.response

    } catch (err) {
      console.error('Chat error:', err)
      assistantResponse = `I apologize, but I encountered an error processing your request: ${err instanceof Error ? err.message : 'Unknown error'}. Please make sure your Groq API key is valid and try again.`
    }

    // Add assistant message
    const assistantMessage: ChatMessageType = {
      id: generateId(),
      role: 'assistant',
      content: assistantResponse,
      timestamp: Date.now(),
    }

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === convId
          ? {
              ...conv,
              messages: [...conv.messages, assistantMessage],
              updatedAt: Date.now(),
            }
          : conv
      )
    )

    setIsLoading(false)
  }, [apiKey, currentConversationId, model])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
    }
  }, [])

  return (
    <div className="h-[calc(100vh-80px)] flex gap-6">
      {/* Sidebar Toggle Button (Mobile) */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-24 left-4 z-40 p-3 rounded-xl bg-card border border-border shadow-lg hover:border-primary/30 transition-colors"
      >
        {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <aside
        className={clsx(
          'w-72 flex-shrink-0 h-full',
          'fixed lg:relative inset-y-0 left-0 z-30',
          'bg-card border-r border-border',
          'transform transition-transform duration-300 ease-in-out',
          'lg:transform-none',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <ChatHistory
          conversations={conversations}
          currentConversationId={currentConversationId}
          onSelect={(id) => {
            handleSelectConversation(id)
            setIsSidebarOpen(false)
          }}
          onDelete={handleDeleteConversation}
          onNew={handleNewConversation}
        />
      </aside>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
              <Bot className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold gradient-text">AI Insights</h1>
              <p className="text-sm text-muted-foreground">
                Chat with your topic data
              </p>
            </div>
          </div>
        </div>

        {/* Chat Container */}
        <div className="flex-1 min-h-0 premium-card overflow-hidden flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {!currentConversation ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <MessageSquare className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">Start a conversation</h2>
                <p className="text-muted-foreground max-w-md mb-6">
                  Ask questions about your topics, resources, or anything related to your learning data.
                  I can help you analyze and organize your knowledge.
                </p>
              </div>
            ) : (
              <>
                {currentConversation.messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    message={msg}
                    isStreaming={isLoading && msg.id === currentConversation.messages[currentConversation.messages.length - 1].id}
                  />
                ))}

                {isLoading && (
                  <ChatMessage
                    message={{
                      id: 'loading',
                      role: 'assistant',
                      content: 'Thinking...',
                      timestamp: Date.now(),
                    }}
                    isStreaming
                  />
                )}

                {error && (
                  <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border">
            <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
          </div>
        </div>
      </main>
    </div>
  )
}