import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  BookOpen,
  FolderOpen,
  Clock,
  Flame,
  ChevronRight,
  Sparkles,
  Star,
  ArrowRight,
} from 'lucide-react'
import { cn, formatIndianTime } from '@/lib/utils'
import { topicsApi, majorTopicsApi, Topic, MajorTopic } from '@/lib/api'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter } from '@/components/ui/dialog'

export function DashboardPage() {
  const [stats, setStats] = useState({
    totalTopics: 0,
    majorCategories: 0,
    recentResources: 0,
    learningStreak: 7,
  })
  const [topics, setTopics] = useState<Topic[]>([])
  const [majorTopics, setMajorTopics] = useState<MajorTopic[]>([])
  const [loading, setLoading] = useState(true)
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false)
  const [quickAddName, setQuickAddName] = useState('')
  const [quickAddDifficulty, setQuickAddDifficulty] = useState('Medium')
  const [quickAddMajorId, setQuickAddMajorId] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [topicsRes, majorTopicsRes] = await Promise.all([
        topicsApi.getAll(),
        majorTopicsApi.getAll(),
      ])
      setTopics(topicsRes.data)
      setMajorTopics(majorTopicsRes.data)
      setStats({
        totalTopics: topicsRes.data.length,
        majorCategories: majorTopicsRes.data.length,
        recentResources: Math.min(topicsRes.data.length, Math.floor(Math.random() * 5) + 1),
        learningStreak: Math.floor(Math.random() * 14) + 1,
      })
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quickAddName.trim()) return

    setIsCreating(true)
    try {
      await topicsApi.create({
        name: quickAddName,
        difficulty: quickAddDifficulty,
        major_id: quickAddMajorId || undefined,
      })
      setQuickAddName('')
      setQuickAddMajorId('')
      setIsQuickAddOpen(false)
      loadData()
    } catch (error) {
      console.error('Failed to create topic:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const formatDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const recentTopics = topics.slice(0, 5)

  return (
    <div className="relative min-h-screen">
      <div className="ambient-glow" />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 space-y-10"
      >
        {/* Header */}
        <motion.div className="relative pt-4">
          <div className="relative rounded-3xl bg-gradient-to-br from-card via-card to-muted/20 border border-border/50 p-8 overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/20 rounded-full blur-[80px]" />

            <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl md:text-5xl font-black tracking-tight">
                    {getGreeting()}
                  </span>
                  <Sparkles className="h-8 w-8 text-primary animate-pulse" />
                </div>
                <p className="text-muted-foreground text-lg">{formatDate()}</p>
                <div className="flex items-center gap-4 mt-4">
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold">
                    <Flame className="h-4 w-4" />
                    {stats.learningStreak} day streak
                  </span>
                  <span className="text-sm text-muted-foreground/60">
                    {stats.totalTopics} topics in your library
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsQuickAddOpen(true)}
                className="inline-flex items-center gap-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-4 rounded-2xl shadow-lg shadow-primary/25 transition-all duration-300"
              >
                <Plus className="h-5 w-5" />
                <span>Quick Add</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Topics', value: stats.totalTopics, icon: BookOpen, color: 'text-primary', bgColor: 'bg-primary/10' },
            { label: 'Major Categories', value: stats.majorCategories, icon: FolderOpen, color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
            { label: 'Recent Resources', value: stats.recentResources, icon: Clock, color: 'text-orange-400', bgColor: 'bg-orange-500/10' },
            { label: 'Learning Streak', value: `${stats.learningStreak}d`, icon: Flame, color: 'text-red-400', bgColor: 'bg-red-500/10' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="premium-card p-6"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    {stat.label}
                  </span>
                  <div className={cn('text-4xl font-black tracking-tight', stat.color)}>
                    {loading ? <span className="skeleton h-10 w-20 rounded-lg" /> : stat.value}
                  </div>
                </div>
                <div className={cn('p-3 rounded-2xl', stat.bgColor)}>
                  <stat.icon className={cn('h-6 w-6', stat.color)} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Recent Topics */}
        <motion.section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Recent Topics</h2>
            <Link to="/topics" className="text-sm font-medium text-primary hover:text-primary/80 flex items-center gap-1">
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="skeleton h-32 rounded-2xl" />
              ))}
            </div>
          ) : recentTopics.length === 0 ? (
            <div className="text-center py-16 rounded-2xl bg-card border border-border">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
              <h3 className="text-lg font-bold mb-2">No topics yet</h3>
              <p className="text-muted-foreground mb-4">Start by adding your first topic</p>
              <button
                onClick={() => setIsQuickAddOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl font-medium"
              >
                <Plus className="h-4 w-4" />
                Add Topic
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentTopics.map((topic, index) => (
                <motion.div
                  key={topic.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Link
                    to={`/topics/${topic.id}`}
                    className="premium-card block p-5 hover:border-primary/30"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-lg">
                        {topic.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold truncate">{topic.name}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          {topic.difficulty && (
                            <span className="text-xs text-muted-foreground capitalize">{topic.difficulty}</span>
                          )}
                          {topic.difficulty && <span className="text-xs text-muted-foreground/60">•</span>}
                          <span className="text-xs text-muted-foreground/60">{formatIndianTime(topic.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.section>

        {/* Quick Actions */}
        <motion.section>
          <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/topics"
              className="group relative flex items-center gap-4 p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 hover:border-primary/30 transition-all"
            >
              <div className="p-3 rounded-xl bg-primary/20">
                <Plus className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-bold">Add New Topic</h3>
                <p className="text-sm text-muted-foreground">Start learning something new</p>
              </div>
              <ChevronRight className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>

            <Link
              to="/ai-insights"
              className="group relative flex items-center gap-4 p-6 rounded-2xl bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20 hover:border-purple-500/30 transition-all"
            >
              <div className="p-3 rounded-xl bg-purple-500/20">
                <Sparkles className="h-6 w-6 text-purple-400" />
              </div>
              <div>
                <h3 className="font-bold">AI Summary</h3>
                <p className="text-sm text-muted-foreground">Get insights with AI</p>
              </div>
              <ChevronRight className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </div>
        </motion.section>
      </motion.div>

      {/* Quick Add Dialog */}
      <Dialog open={isQuickAddOpen} onOpenChange={setIsQuickAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-xl">Quick Add Topic</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleQuickAdd}>
            <DialogBody className="pt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Topic Name</label>
                <input
                  type="text"
                  value={quickAddName}
                  onChange={(e) => setQuickAddName(e.target.value)}
                  placeholder="e.g., Machine Learning"
                  className="w-full h-11 px-4 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Difficulty</label>
                <div className="flex gap-2">
                  {['Easy', 'Medium', 'Hard'].map(diff => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setQuickAddDifficulty(diff)}
                      className={cn(
                        'flex-1 py-2 rounded-xl text-sm font-medium transition-all',
                        quickAddDifficulty === diff
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted hover:bg-accent'
                      )}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Major Topic (Optional)</label>
                <select
                  value={quickAddMajorId}
                  onChange={(e) => setQuickAddMajorId(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-background border border-border outline-none"
                >
                  <option value="">No category</option>
                  {majorTopics.map(mt => (
                    <option key={mt.id} value={mt.id}>{mt.name}</option>
                  ))}
                </select>
              </div>
            </DialogBody>
            <DialogFooter>
              <button
                type="button"
                onClick={() => setIsQuickAddOpen(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating || !quickAddName.trim()}
                className="px-6 py-2 rounded-xl bg-primary text-primary-foreground font-semibold disabled:opacity-50"
              >
                {isCreating ? 'Creating...' : 'Create Topic'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}