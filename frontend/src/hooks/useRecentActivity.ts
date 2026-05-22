import { useState, useEffect, useCallback } from 'react'

interface Activity {
  id: string
  type: 'topic_view' | 'resource_view' | 'favorite' | 'ai_chat' | 'topic_create' | 'resource_add'
  name: string
  description?: string
  itemId?: string
  timestamp: string
}

export function useRecentActivity() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('topicos_recent_activity')
    if (stored) {
      setActivities(JSON.parse(stored))
    }
    setLoading(false)
  }, [])

  // Add activity
  const addActivity = useCallback((activity: Omit<Activity, 'id' | 'timestamp'>) => {
    const newActivity: Activity = {
      ...activity,
      id: `${activity.type}-${activity.itemId || Date.now()}`,
      timestamp: new Date().toISOString()
    }

    setActivities(prev => {
      // Remove duplicates for same item
      const filtered = prev.filter(a => a.itemId !== activity.itemId || a.type !== activity.type)
      // Add new activity at the beginning
      const updated = [newActivity, ...filtered].slice(0, 50) // Keep last 50
      localStorage.setItem('topicos_recent_activity', JSON.stringify(updated))
      return updated
    })
  }, [])

  // Get latest N activities
  const getRecent = useCallback((count: number = 5) => {
    return activities.slice(0, count)
  }, [activities])

  // Format relative time
  const formatRelativeTime = useCallback((timestamp: string): string => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffSecs = Math.floor(diffMs / 1000)
    const diffMins = Math.floor(diffSecs / 60)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffSecs < 60) return 'Just now'
    if (diffMins < 60) return `${diffMins} min ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }, [])

  // Get activities by type
  const getActivitiesByType = useCallback((type: Activity['type']) => {
    return activities.filter(a => a.type === type)
  }, [activities])

  // Clear all activities
  const clearActivities = useCallback(() => {
    localStorage.removeItem('topicos_recent_activity')
    setActivities([])
  }, [])

  return {
    activities,
    loading,
    addActivity,
    getRecent,
    formatRelativeTime,
    getActivitiesByType,
    clearActivities
  }
}