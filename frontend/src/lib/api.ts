import axios from 'axios'

const API_BASE = 'http://localhost:1000/api'

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to automatically add JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export interface MajorTopic {
  id: string
  name: string
  color?: string
  created_at: string
}

export interface Topic {
  id: string
  name: string
  difficulty: string | null
  major_id: string | null
  major_name: string | null
  color: string | null
  created_at: string
}

export interface Resource {
  id: string
  topic_id: string
  type: string
  description: string
  path_or_url: string
  original_filename: string | null
  youtube_video_id: string | null
  thumbnail_path: string | null
}

// Chat Types
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface ChatConversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
}

export interface ModelInfo {
  id: string
  name: string
  description: string
}

export interface ChatSettings {
  groq_api_key_configured: boolean
  available_models: ModelInfo[]
}

export interface ChatRequest {
  message: string
  api_key?: string
  model?: string
}

export interface ChatResponse {
  response: string
  error: string | null
}

export const majorTopicsApi = {
  getAll: () => api.get<MajorTopic[]>('/major-topics'),
  create: (data: { name: string }) => api.post<MajorTopic>('/major-topics', data),
  delete: (id: string) => api.delete(`/major-topics/${id}`),
}

export const topicsApi = {
  getAll: (params?: { major_id?: string; difficulty?: string }) =>
    api.get<Topic[]>('/topics', { params }),
  getById: (id: string) => api.get<Topic>(`/topics/${id}`),
  create: (data: { name: string; difficulty?: string; major_id?: string }) =>
    api.post<Topic>('/topics', data),
  delete: (id: string) => api.delete(`/topics/${id}`),
}

export const resourcesApi = {
  getByTopic: (topicId: string) =>
    api.get<Resource[]>(`/topics/${topicId}/resources`),
  create: (topicId: string, formData: FormData) =>
    api.post<Resource>(`/topics/${topicId}/resources`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (id: string) => api.delete(`/resources/${id}`),
}

// Chat API
export const chatApi = {
  sendMessage: (data: ChatRequest) => api.post<ChatResponse>('/chat/message', data),
  getSettings: () => api.get<ChatSettings>('/chat/settings'),
  validateKey: (apiKey: string) => api.post<{ valid: boolean; error?: string }>('/chat/validate-key', { api_key: apiKey }),
  streamMessage: (data: ChatRequest): string => {
    const params = new URLSearchParams({
      message: data.message,
      ...(data.api_key && { api_key: data.api_key }),
      ...(data.model && { model: data.model }),
    })
    return `${API_BASE}/chat/message/stream?${params.toString()}`
  },
}

export const UPLOAD_BASE = 'http://localhost:1000/api/uploads'

export default api
