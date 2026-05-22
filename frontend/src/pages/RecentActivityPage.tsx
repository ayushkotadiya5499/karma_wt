import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, Eye, Star, Sparkles, Plus, FileText, Trash2, ChevronRight } from 'lucide-react'
import { useRecentActivity } from '@/hooks/useRecentActivity'
import { useFavorites } from '@/hooks/useFavorites'

const activityConfig: Record<string, { icon: typeof Eye; color: string; bg: string; label: string }> = {
  topic_view: { icon: Eye, color: '#3b82f6', bg: 'bg-blue-500/10', label: 'Viewed' },
  resource_view: { icon: FileText, color: '#22c55e', bg: 'bg-green-500/10', label: 'Opened' },
  favorite: { icon: Star, color: '#FBBF24', bg: 'bg-yellow-500/10', label: 'Favorited' },
  ai_chat: { icon: Sparkles, color: '#a855f7', bg: 'bg-purple-500/10', label: 'AI Chat' },
  topic_create: { icon: Plus, color: '#f97316', bg: 'bg-orange-500/10', label: 'Created' },
  resource_add: { icon: FileText, color: '#14b8a6', bg: 'bg-teal-500/10', label: 'Added' },
}

export function RecentActivityPage() {
  const { activities, loading, formatRelativeTime, clearActivities, getRecent } = useRecentActivity()
  const { isFavorite, toggleFavorite } = useFavorites()
  const [activeFilter, setActiveFilter] = useState<string>('all')

  const filteredActivities = activities.filter(activity => {
    if (activeFilter === 'all') return true
    return activity.type === activeFilter
  })

  const groupedActivities = useMemo(() => {
    const groups: Record<string, typeof activities> = {}
    filteredActivities.forEach(activity => {
      const date = new Date(activity.timestamp)
      const today = new Date()
      const yesterday = new Date(today)
      yesterday.setDate(yesterday.getDate() - 1)

      let dateKey: string
      if (date.toDateString() === today.toDateString()) {
        dateKey = 'Today'
      } else if (date.toDateString() === yesterday.toDateString()) {
        dateKey = 'Yesterday'
      } else {
        dateKey = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      }

      if (!groups[dateKey]) {
        groups[dateKey] = []
      }
      groups[dateKey].push(activity)
    })
    return groups
  }, [filteredActivities])

  const handleClearAll = () => {
    if (confirm('Clear all recent activity?')) {
      clearActivities()
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading activity...</p>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'all', label: 'All', count: activities.length },
    { id: 'topic_view', label: 'Viewed', count: activities.filter(a => a.type === 'topic_view').length },
    { id: 'favorite', label: 'Starred', count: activities.filter(a => a.type === 'favorite').length },
    { id: 'ai_chat', label: 'AI', count: activities.filter(a => a.type === 'ai_chat').length },
  ].filter(tab => tab.id === 'all' || tab.count > 0)

  return (
    <div className="min-h-screen">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-1/2 -left-1/4 w-1/2 h-1/2 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-xl" style={{ background: 'rgba(59, 130, 246, 0.15)' }}>
                  <Clock size={24} style={{ color: '#3b82f6' }} />
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold tracking-tight">Recent Activity</h1>
              </div>
              <p className="text-muted-foreground">Track your learning journey</p>
            </div>

            {activities.length > 0 && (
              <button
                onClick={handleClearAll}
                className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2"
                style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444' }}
              >
                <Trash2 className="w-4 h-4" />
                Clear All
              </button>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <div
            className="inline-flex p-1.5 rounded-2xl"
            style={{ background: '#161B22', border: '1px solid #21262D' }}
          >
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap"
                style={{
                  background: activeFilter === tab.id ? 'linear-gradient(135deg, #3b82f6, #60a5fa)' : 'transparent',
                  color: activeFilter === tab.id ? '#fff' : '#8b949e',
                }}
              >
                {tab.label}
                <span
                  className="px-2 py-0.5 rounded-full text-xs"
                  style={{
                    background: activeFilter === tab.id ? 'rgba(255,255,255,0.2)' : '#21262D',
                    color: activeFilter === tab.id ? '#fff' : '#6e7681',
                  }}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {filteredActivities.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 rounded-2xl"
            style={{ background: '#161B22', border: '1px dashed #21262D' }}
          >
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
              <Clock size={40} style={{ color: '#3b82f6', opacity: 0.6 }} />
            </div>
            <h3 className="text-xl font-semibold mb-2">No activity yet</h3>
            <p className="text-sm text-center max-w-md mb-6 text-muted-foreground">
              Start exploring topics to see your activity here.
            </p>
            <Link to="/topics" className="px-6 py-3 rounded-xl font-semibold text-sm" style={{ background: 'linear-gradient(135deg, #3b82f6, #60a5fa)', color: '#fff' }}>
              Browse Topics
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedActivities).map(([date, dateActivities]) => (
              <div key={date}>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: '#6e7681' }}>
                  {date}
                </h3>
                <div className="space-y-3">
                  <AnimatePresence>
                    {dateActivities.map((activity, index) => {
                      const config = activityConfig[activity.type] || activityConfig.topic_view
                      const Icon = config.icon

                      return (
                        <motion.div
                          key={activity.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          transition={{ duration: 0.3, delay: index * 0.03 }}
                        >
                          <div
                            className="group flex items-center gap-4 p-4 rounded-2xl transition-all duration-300"
                            style={{ background: '#161B22', border: '1px solid #21262D' }}
                          >
                            <div
                              className="h-3 w-3 rounded-full flex-shrink-0"
                              style={{ background: config.color }}
                            />
                            <div
                              className="h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0"
                              style={{ background: config.bg }}
                            >
                              <Icon className="w-5 h-5" style={{ color: config.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: config.color }}>
                                {config.label}
                              </span>
                              <h4 className="font-semibold truncate">{activity.name}</h4>
                              {activity.description && (
                                <p className="text-xs truncate mt-1" style={{ color: '#6e7681' }}>
                                  {activity.description}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs whitespace-nowrap" style={{ color: '#6e7681' }}>
                                {formatRelativeTime(activity.timestamp)}
                              </span>
                              <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: config.color }} />
                            </div>
                          </div>
                        </motion.div>
                      )
                    })}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}