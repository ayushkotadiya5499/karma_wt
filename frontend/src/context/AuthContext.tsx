import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

interface User {
  username: string
  role: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('auth_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('auth_token')
      if (savedToken) {
        try {
          const res = await axios.get('http://localhost:1000/api/auth/me', {
            headers: { Authorization: `Bearer ${savedToken}` },
          })
          setUser(res.data)
          setToken(savedToken)
        } catch (err) {
          console.error('Invalid token or session expired', err)
          localStorage.removeItem('auth_token')
          setToken(null)
          setUser(null)
        }
      }
      setLoading(false)
    }

    initAuth()
  }, [])

  const login = async (username: string, password: string) => {
    try {
      const res = await axios.post('http://localhost:1000/api/auth/login', {
        username,
        password,
      })
      const { access_token, username: resUsername } = res.data
      localStorage.setItem('auth_token', access_token)
      setToken(access_token)
      setUser({ username: resUsername, role: 'admin' })
      return { success: true }
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || 'Invalid username or password'
      return { success: false, error: errMsg }
    }
  }

  const logout = () => {
    localStorage.removeItem('auth_token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
