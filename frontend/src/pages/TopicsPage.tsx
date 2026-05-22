import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus,
  Search,
  ChevronDown,
  X,
  Layers,
  Clock,
  FileText,
  Sparkles,
  BookOpen,
  Trophy,
  Target,
  Zap,
  Star,
  Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { topicsApi, majorTopicsApi, resourcesApi, MajorTopic, Topic } from '@/lib/api'
import { useFavorites } from '@/hooks/useFavorites'
import { useRecentActivity } from '@/hooks/useRecentActivity'

// Design system colors
const colors = {
  background: '#0D1117',
  cardBg: '#161B22',
  border: '#21262D',
  gold: '#FFB000',
  goldLight: '#FFD54F',
  easy: '#22c55e',
  medium: '#eab308',
  hard: '#ef4444',
  textPrimary: '#f0f6fc',
  textSecondary: '#8b949e',
  textMuted: '#6e7681',
}

// Difficulty config
const difficultyConfig = {
  Easy: { color: colors.easy, bg: 'rgba(34, 197, 94, 0.15)', label: 'Easy' },
  Medium: { color: colors.medium, bg: 'rgba(234, 179, 8, 0.15)', label: 'Medium' },
  Hard: { color: colors.hard, bg: 'rgba(239, 68, 68, 0.15)', label: 'Hard' },
}

// Relative time formatter
function formatRelativeTime(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`
  return date.toLocaleDateString()
}

// Skeleton loader for cards
function TopicCardSkeleton() {
  return (
    <div
      className="rounded-2xl p-5 animate-pulse"
      style={{
        background: colors.cardBg,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="h-6 w-32 rounded-md" style={{ background: colors.border }} />
        <div className="h-5 w-16 rounded-full" style={{ background: colors.border }} />
      </div>
      <div className="h-4 w-24 rounded-md mb-3" style={{ background: colors.border }} />
      <div className="flex items-center justify-between">
        <div className="h-4 w-20 rounded-md" style={{ background: colors.border }} />
        <div className="h-4 w-16 rounded-md" style={{ background: colors.border }} />
      </div>
    </div>
  )
}

export function TopicsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [topics, setTopics] = useState<Topic[]>([])
  const [majorTopics, setMajorTopics] = useState<MajorTopic[]>([])
  const [resourceCounts, setResourceCounts] = useState<Record<string, number>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMajor, setSelectedMajor] = useState(searchParams.get('major') || '')
  const [selectedDifficulty, setSelectedDifficulty] = useState('')
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [newTopicName, setNewTopicName] = useState('')
  const [newTopicDifficulty, setNewTopicDifficulty] = useState('Medium')
  const [newTopicMajor, setNewTopicMajor] = useState('')
  const [newTopicColor, setNewTopicColor] = useState(colors.gold)
  const [isCreating, setIsCreating] = useState(false)

  // Favorites and activity tracking
  const { isFavorite, toggleFavorite } = useFavorites()
  const { addActivity } = useRecentActivity()

  // Load data
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [topicsRes, majorTopicsRes] = await Promise.all([
        topicsApi.getAll(),
        majorTopicsApi.getAll(),
      ])
      setTopics(topicsRes.data)
      setMajorTopics(majorTopicsRes.data)

      // Load resource counts for each topic
      const counts: Record<string, number> = {}
      await Promise.all(
        topicsRes.data.map(async (topic) => {
          try {
            const res = await resourcesApi.getByTopic(topic.id)
            counts[topic.id] = res.data.length
          } catch {
            counts[topic.id] = 0
          }
        })
      )
      setResourceCounts(counts)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Filter topics
  const filteredTopics = useMemo(() => {
    return topics.filter((topic) => {
      const matchesSearch =
        !searchQuery ||
        topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        topic.major_name?.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesMajor = !selectedMajor || topic.major_id === selectedMajor
      const matchesDifficulty = !selectedDifficulty || topic.difficulty === selectedDifficulty
      return matchesSearch && matchesMajor && matchesDifficulty
    })
  }, [topics, searchQuery, selectedMajor, selectedDifficulty])

  // Stats
  const stats = useMemo(() => ({
    total: topics.length,
    easy: topics.filter((t) => t.difficulty === 'Easy').length,
    medium: topics.filter((t) => t.difficulty === 'Medium').length,
    hard: topics.filter((t) => t.difficulty === 'Hard').length,
  }), [topics])

  // Active filters count
  const activeFiltersCount = [selectedMajor, selectedDifficulty].filter(Boolean).length

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('')
    setSelectedMajor('')
    setSelectedDifficulty('')
  }

  // Handle create topic
  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTopicName.trim()) return

    setIsCreating(true)
    try {
      await topicsApi.create({
        name: newTopicName,
        difficulty: newTopicDifficulty || undefined,
        major_id: newTopicMajor || undefined,
        color: newTopicColor || undefined,
      })
      setNewTopicName('')
      setNewTopicDifficulty('Medium')
      setNewTopicMajor('')
      setNewTopicColor(colors.gold)
      setShowQuickAdd(false)
      loadData()
    } catch (error) {
      console.error('Failed to create topic:', error)
    } finally {
      setIsCreating(false)
    }
  }
  // Handle delete topic
  const handleDeleteTopic = async (topicId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this topic and all its contents? This cannot be undone.')) return

    try {
      await topicsApi.delete(topicId)
      if (isFavorite(topicId)) {
        toggleFavorite('topic', topicId)
      }
      loadData()
    } catch (error) {
      console.error('Failed to delete topic:', error)
      alert('Failed to delete topic')
    }
  }

  return (
    <div className="min-h-screen" style={{ background: colors.background }}>
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-1/2 -left-1/4 w-1/2 h-1/2 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(255, 176, 0, 0.08) 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            {/* Title & Subtitle */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="p-2 rounded-xl"
                  style={{ background: 'rgba(255, 176, 0, 0.15)' }}
                >
                  <BookOpen size={24} style={{ color: colors.gold }} />
                </div>
                <h1
                  className="text-4xl lg:text-5xl font-bold tracking-tight"
                  style={{ color: colors.textPrimary }}
                >
                  Your Topics
                </h1>
              </div>
              <p style={{ color: colors.textSecondary }}>
                Track and organize your learning journey
              </p>
            </div>

            {/* Quick Stats */}
            <div className="flex flex-wrap gap-3">
              <StatCard label="Total" value={stats.total} icon={<Layers size={16} />} />
              <StatCard
                label="Easy"
                value={stats.easy}
                icon={<Zap size={16} />}
                color={colors.easy}
              />
              <StatCard
                label="Medium"
                value={stats.medium}
                icon={<Target size={16} />}
                color={colors.medium}
              />
              <StatCard
                label="Hard"
                value={stats.hard}
                icon={<Trophy size={16} />}
                color={colors.hard}
              />
            </div>
          </div>
        </motion.div>

        {/* Add Topic Button (Always Visible) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6"
        >
          <Button
            onClick={() => setShowQuickAdd(!showQuickAdd)}
            className="font-semibold"
            style={{
              background: `linear-gradient(135deg, ${colors.gold}, ${colors.goldLight})`,
              color: colors.background,
            }}
          >
            <Plus size={18} className="mr-2" />
            {showQuickAdd ? 'Cancel' : 'Add Topic'}
          </Button>
        </motion.div>

        {/* Quick Add Form */}
        <AnimatePresence>
          {showQuickAdd && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div
                className="rounded-2xl p-6"
                style={{
                  background: colors.cardBg,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <h3
                  className="text-lg font-semibold mb-5"
                  style={{ color: colors.textPrimary }}
                >
                  Quick Add Topic
                </h3>
                <form onSubmit={handleCreateTopic}>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                    {/* Topic Name */}
                    <div className="lg:col-span-1">
                      <label
                        className="block text-sm font-medium mb-2 uppercase tracking-wider"
                        style={{ color: colors.textSecondary }}
                      >
                        Topic Name
                      </label>
                      <input
                        type="text"
                        value={newTopicName}
                        onChange={(e) => setNewTopicName(e.target.value)}
                        placeholder="e.g. Quantum Computing"
                        className="w-full h-11 px-4 rounded-xl text-sm transition-all outline-none"
                        style={{
                          background: colors.background,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary,
                        }}
                        required
                      />
                    </div>

                    {/* Major Topic */}
                    <div className="lg:col-span-1">
                      <label
                        className="block text-sm font-medium mb-2 uppercase tracking-wider"
                        style={{ color: colors.textSecondary }}
                      >
                        Major Topic
                      </label>
                      <div className="relative">
                        <select
                          value={newTopicMajor}
                          onChange={(e) => setNewTopicMajor(e.target.value)}
                          className="w-full h-11 px-4 rounded-xl text-sm appearance-none cursor-pointer transition-all outline-none"
                          style={{
                            background: colors.background,
                            border: `1px solid ${colors.border}`,
                            color: newTopicMajor ? colors.textPrimary : colors.textMuted,
                          }}
                        >
                          <option value="">Select Category</option>
                          {majorTopics.map((mt) => (
                            <option key={mt.id} value={mt.id}>
                              {mt.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          style={{ color: colors.textMuted }}
                        />
                      </div>
                    </div>

                    {/* Difficulty */}
                    <div className="lg:col-span-1">
                      <label
                        className="block text-sm font-medium mb-2 uppercase tracking-wider"
                        style={{ color: colors.textSecondary }}
                      >
                        Difficulty
                      </label>
                      <div className="relative">
                        <select
                          value={newTopicDifficulty}
                          onChange={(e) => setNewTopicDifficulty(e.target.value)}
                          className="w-full h-11 px-4 rounded-xl text-sm appearance-none cursor-pointer transition-all outline-none"
                          style={{
                            background: colors.background,
                            border: `1px solid ${colors.border}`,
                            color: colors.textPrimary,
                          }}
                        >
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                        <ChevronDown
                          size={16}
                          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          style={{ color: colors.textMuted }}
                        />
                      </div>
                    </div>

                    {/* Color */}
                    <div className="lg:col-span-1">
                      <label
                        className="block text-sm font-medium mb-2 uppercase tracking-wider"
                        style={{ color: colors.textSecondary }}
                      >
                        Color
                      </label>
                      <input
                        type="color"
                        value={newTopicColor}
                        onChange={(e) => setNewTopicColor(e.target.value)}
                        className="w-full h-11 px-2 rounded-xl text-sm transition-all outline-none cursor-pointer"
                        style={{
                          background: colors.background,
                          border: `1px solid ${colors.border}`,
                        }}
                      />
                    </div>

                    {/* Submit Button */}
                    <div className="lg:col-span-1">
                      <button
                        type="submit"
                        disabled={isCreating}
                        className="w-full h-11 rounded-xl font-semibold text-sm transition-all flex items-center justify-center"
                        style={{
                          background: `linear-gradient(135deg, ${colors.gold}, ${colors.goldLight})`,
                          color: colors.background,
                          opacity: isCreating ? 0.7 : 1,
                        }}
                      >
                        {isCreating ? (
                          <svg
                            className="animate-spin h-5 w-5"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                            />
                          </svg>
                        ) : (
                          <>
                            <Plus size={18} className="mr-2" />
                            Create Topic
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search & Filter Toolbar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2"
                style={{ color: colors.textMuted }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics..."
                className="w-full h-11 pl-11 pr-4 rounded-xl text-sm transition-all outline-none"
                style={{
                  background: colors.cardBg,
                  border: `1px solid ${colors.border}`,
                  color: colors.textPrimary,
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full transition-colors hover:bg-white/10"
                  style={{ color: colors.textMuted }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Major Topic Filter */}
            <div className="relative min-w-[180px]">
              <select
                value={selectedMajor}
                onChange={(e) => setSelectedMajor(e.target.value)}
                className="w-full h-11 px-4 rounded-xl text-sm appearance-none cursor-pointer transition-all outline-none"
                style={{
                  background: colors.cardBg,
                  border: `1px solid ${selectedMajor ? colors.gold + '40' : colors.border}`,
                  color: colors.textPrimary,
                }}
              >
                <option value="">All Categories</option>
                {majorTopics.map((mt) => (
                  <option key={mt.id} value={mt.id}>
                    {mt.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: colors.textMuted }}
              />
            </div>

            {/* Clear Filters */}
            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="h-11 px-4 rounded-xl text-sm font-medium transition-all flex items-center gap-2"
                style={{
                  background: 'rgba(255, 176, 0, 0.1)',
                  border: `1px solid ${colors.gold}30`,
                  color: colors.gold,
                }}
              >
                <X size={14} />
                Clear ({activeFiltersCount})
              </button>
            )}
          </div>

          {/* Difficulty Chips */}
          <div className="flex flex-wrap gap-2 mt-4">
            {['Easy', 'Medium', 'Hard'].map((diff) => {
              const config = difficultyConfig[diff as keyof typeof difficultyConfig]
              const isActive = selectedDifficulty === diff
              return (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(isActive ? '' : diff)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                  style={{
                    background: isActive ? config.bg : 'transparent',
                    border: `1px solid ${isActive ? config.color + '60' : colors.border}`,
                    color: isActive ? config.color : colors.textSecondary,
                  }}
                >
                  <span
                    className="inline-block w-2 h-2 rounded-full mr-2"
                    style={{ background: config.color }}
                  />
                  {diff}
                </button>
              )
            })}
          </div>
        </motion.div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            Showing{' '}
            <span className="font-semibold" style={{ color: colors.textPrimary }}>
              {filteredTopics.length}
            </span>{' '}
            {filteredTopics.length === 1 ? 'topic' : 'topics'}
          </p>
        </div>

        {/* Topics Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <TopicCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredTopics.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 rounded-2xl"
            style={{
              background: colors.cardBg,
              border: `1px dashed ${colors.border}`,
            }}
          >
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
              style={{ background: 'rgba(255, 176, 0, 0.1)' }}
            >
              <Sparkles size={40} style={{ color: colors.gold, opacity: 0.6 }} />
            </div>
            <h3
              className="text-xl font-semibold mb-2"
              style={{ color: colors.textPrimary }}
            >
              {topics.length === 0
                ? 'No topics yet'
                : 'No matching topics'}
            </h3>
            <p
              className="text-sm text-center max-w-md mb-6"
              style={{ color: colors.textSecondary }}
            >
              {topics.length === 0
                ? 'Start building your knowledge library by adding your first topic.'
                : 'Try adjusting your search or filters to find what you\'re looking for.'}
            </p>
            {topics.length === 0 && (
              <button
                onClick={() => setShowQuickAdd(true)}
                className="px-6 py-3 rounded-xl font-semibold text-sm transition-all flex items-center gap-2"
                style={{
                  background: `linear-gradient(135deg, ${colors.gold}, ${colors.goldLight})`,
                  color: colors.background,
                }}
              >
                <Plus size={18} />
                Add Your First Topic
              </button>
            )}
            {topics.length > 0 && activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="px-6 py-3 rounded-xl font-semibold text-sm transition-all"
                style={{
                  background: 'rgba(255, 176, 0, 0.1)',
                  border: `1px solid ${colors.gold}40`,
                  color: colors.gold,
                }}
              >
                Clear Filters
              </button>
            )}
          </motion.div>
        ) : (
          /* Topics Grid */
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredTopics.map((topic, index) => (
                <motion.div
                  key={topic.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  onClick={() => navigate(`/topics/${topic.id}`)}
                  className="group cursor-pointer rounded-2xl p-5 transition-all duration-300 flex flex-col h-[220px]"
                  style={{
                    background: colors.cardBg,
                    border: `1px solid ${topic.color || colors.border}`,
                  }}
                  whileHover={{
                    y: -4,
                    borderColor: topic.color ? `${topic.color}80` : `${colors.gold}50`,
                    boxShadow: `0 8px 32px -8px ${topic.color ? topic.color + '40' : colors.gold + '20'}`,
                  }}
                >
                  {/* Topic Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3
                      className="text-base font-semibold leading-tight line-clamp-2 flex-1 min-w-0"
                      style={{ color: colors.textPrimary }}
                    >
                      {topic.name}
                    </h3>
                    {topic.difficulty && (
                      <span
                        className="shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold"
                        style={{
                          background: difficultyConfig[topic.difficulty as keyof typeof difficultyConfig].bg,
                          color: difficultyConfig[topic.difficulty as keyof typeof difficultyConfig].color,
                        }}
                      >
                        {topic.difficulty}
                      </span>
                    )}
                  </div>

                  {/* Major Topic */}
                  {topic.major_name && (
                    <div className="mb-3">
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg"
                        style={{
                          background: 'rgba(255, 176, 0, 0.1)',
                          color: colors.gold,
                        }}
                      >
                        <Layers size={12} />
                        {topic.major_name}
                      </span>
                    </div>
                  )}

                  {/* Spacer to push footer to bottom */}
                  <div className="flex-1" />

                  {/* Divider */}
                  <div
                    className="h-px w-full mb-3 mt-auto"
                    style={{ background: colors.border }}
                  />

                  {/* Footer Stats */}
                  <div className="flex items-center justify-between">
                    <div
                      className="flex items-center gap-1.5 text-xs"
                      style={{ color: colors.textSecondary }}
                    >
                      <FileText size={14} />
                      <span
                        className="font-mono font-medium"
                        style={{ color: colors.textPrimary }}
                      >
                        {resourceCounts[topic.id] || 0}
                      </span>
                      resources
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className="flex items-center gap-1.5 text-xs"
                        style={{ color: colors.textMuted }}
                      >
                        <Clock size={12} />
                        <span className="font-mono">{formatRelativeTime(topic.created_at)}</span>
                      </div>
                      {/* Star/Favorite Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleFavorite('topic', topic.id, topic.name)
                          addActivity({
                            type: 'favorite',
                            name: topic.name,
                            itemId: topic.id
                          })
                        }}
                        className="p-1.5 rounded-lg transition-all"
                        style={{
                          color: isFavorite(topic.id) ? colors.gold : colors.textMuted,
                          background: isFavorite(topic.id) ? 'rgba(255, 176, 0, 0.1)' : 'transparent'
                        }}
                        title={isFavorite(topic.id) ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <Star className="w-4 h-4" size={16} fill={isFavorite(topic.id) ? colors.gold : 'none'} />
                      </button>
                      {/* Delete Button */}
                      <button
                        onClick={(e) => handleDeleteTopic(topic.id, e)}
                        className="p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 hover:bg-destructive/10"
                        style={{ color: colors.hard }}
                        title="Delete topic"
                      >
                        <Trash2 className="w-4 h-4" size={16} />
                      </button>
                      {/* Arrow in footer, right-aligned */}
                      <div
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ color: colors.gold }}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M3 8H13M13 8L9 4M13 8L9 12"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  )
}

// Stat Card Component
function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string
  value: number
  icon: React.ReactNode
  color?: string
}) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl min-w-[100px]"
      style={{
        background: colors.cardBg,
        border: `1px solid ${colors.border}`,
      }}
    >
      <div style={{ color: color || colors.gold }}>{icon}</div>
      <div>
        <div
          className="text-xs font-medium uppercase tracking-wider"
          style={{ color: colors.textMuted }}
        >
          {label}
        </div>
        <div
          className="text-xl font-bold font-mono"
          style={{ color: color || colors.textPrimary }}
        >
          {value}
        </div>
      </div>
    </div>
  )
}

export default TopicsPage