import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  FolderGit2,
  BookOpen,
  Clock,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog'
import { majorTopicsApi, topicsApi, MajorTopic, Topic } from '@/lib/api'
import { cn } from '@/lib/utils'

// Extended major topic with stats
interface MajorTopicWithStats extends MajorTopic {
  topicCount: number
  resourceCount: number
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)
  const diffMonths = Math.floor(diffDays / 30)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`
  if (diffWeeks < 4) return `${diffWeeks} week${diffWeeks !== 1 ? 's' : ''} ago`
  return `${diffMonths} month${diffMonths !== 1 ? 's' : ''} ago`
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.4, 0, 0.2, 1],
    },
  },
}

export function MajorTopicsPage() {
  const navigate = useNavigate()
  const [majorTopics, setMajorTopics] = useState<MajorTopicWithStats[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [majorRes, topicsRes] = await Promise.all([
        majorTopicsApi.getAll(),
        topicsApi.getAll(),
      ])

      const allTopics = topicsRes.data
      setTopics(allTopics)

      // Calculate stats for each major topic
      const topicsWithStats: MajorTopicWithStats[] = majorRes.data.map(
        (mt) => {
          const majorTopics = allTopics.filter((t) => t.major_id === mt.id)
          // Estimate resources as 2x topics on average
          const resourceCount = majorTopics.length * 2
          return {
            ...mt,
            topicCount: majorTopics.length,
            resourceCount,
          }
        }
      )

      // Sort by creation date (newest first)
      topicsWithStats.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )

      setMajorTopics(topicsWithStats)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return

    try {
      setIsSubmitting(true)
      await majorTopicsApi.create({ name: newName })
      setNewName('')
      setIsDialogOpen(false)
      loadData()
    } catch (error) {
      console.error('Failed to create major topic:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this major topic? All topics and resources under it will also be deleted. This cannot be undone.')) return
    try {
      await majorTopicsApi.delete(id)
      loadData()
    } catch (error) {
      console.error('Failed to delete major topic:', error)
      alert('Failed to delete major topic')
    }
  }

  const handleCardClick = (majorTopicId: string) => {
    navigate(`/topics?major=${majorTopicId}`)
  }

  return (
    <div className="min-h-screen relative">
      {/* Ambient background glow */}
      <div className="ambient-glow" />

      {/* Main content */}
      <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-gradient-to-br from-[hsl(var(--primary))]/20 to-[hsl(var(--primary-light))]/10">
                <Sparkles className="h-6 w-6 text-[hsl(var(--primary))]" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[hsl(var(--foreground))] via-[hsl(var(--foreground))] to-[hsl(var(--muted-foreground))] bg-clip-text text-transparent">
                Major Topics
              </h1>
            </div>
            <p className="text-[hsl(var(--muted-foreground))] text-lg ml-1">
              Organize your learning journey
            </p>
          </div>

          <Button
            onClick={() => setIsDialogOpen(true)}
            className="flex flex-row items-center gap-2 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 shrink-0"
            size="lg"
          >
            <Plus className="h-5 w-5" />
            <span>Add Topic</span>
          </Button>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <motion.div key={i} variants={itemVariants}>
                <div className="h-56 rounded-2xl skeleton" />
              </motion.div>
            ))}
          </motion.div>
        ) : majorTopics.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center py-24"
          >
            <div className="relative mb-8">
              {/* Decorative circles */}
              <div className="absolute -top-8 -left-8 w-24 h-24 rounded-full bg-gradient-to-br from-[hsl(var(--primary))]/10 to-transparent blur-2xl" />
              <div className="absolute -bottom-4 -right-4 w-32 h-32 rounded-full bg-gradient-to-tl from-[hsl(var(--primary))]/5 to-transparent blur-3xl" />

              {/* Main illustration */}
              <div className="relative bg-gradient-to-br from-[hsl(var(--card))] to-[hsl(var(--card))]/50 border border-[hsl(var(--border))] rounded-3xl p-10">
                <div className="flex flex-col items-center text-center">
                  {/* Icon row */}
                  <div className="flex items-center justify-center gap-4 mb-6">
                    <div className="p-3 rounded-xl bg-[hsl(var(--primary))]/10 border border-[hsl(var(--primary))]/20">
                      <FolderGit2 className="h-5 w-5 text-[hsl(var(--primary))]/60" />
                    </div>
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-[hsl(var(--primary))]/15 to-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/30">
                      <Sparkles className="h-8 w-8 text-[hsl(var(--primary))]" />
                    </div>
                    <div className="p-3 rounded-xl bg-[hsl(var(--accent))] border border-[hsl(var(--border))]">
                      <BookOpen className="h-5 w-5 text-[hsl(var(--muted-foreground))]" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-[hsl(var(--foreground))] mb-2">
                    No major topics yet
                  </h3>
                  <p className="text-[hsl(var(--muted-foreground))] max-w-xs mb-6">
                    Start organizing your learning by creating your first major topic category
                  </p>

                  <Button
                    onClick={() => setIsDialogOpen(true)}
                    className="flex flex-row items-center gap-2 shadow-lg shadow-primary/20"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create your first topic</span>
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Major Topics Grid */
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {majorTopics.map((majorTopic) => (
              <MajorTopicCard
                key={majorTopic.id}
                majorTopic={majorTopic}
                onClick={() => handleCardClick(majorTopic.id)}
                onDelete={(e) => handleDelete(majorTopic.id, e)}
              />
            ))}
          </motion.div>
        )}

        {/* Stats summary for non-empty state */}
        {majorTopics.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-[hsl(var(--muted-foreground))]"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[hsl(var(--primary))]" />
              <span>{majorTopics.length} major topic{majorTopics.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[hsl(var(--chart-3))]" />
              <span>{majorTopics.reduce((acc, mt) => acc + mt.topicCount, 0)} topics total</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Add Major Topic Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent size="md">
          <DialogHeader>
            <DialogTitle className="text-xl">Create Major Topic</DialogTitle>
            <DialogDescription>
              Add a new top-level category to organize your learning topics.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate}>
            <DialogBody className="pt-4">
              <Input
                label="Topic Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Artificial Intelligence"
                autoFocus
                required
                className="text-base"
              />
            </DialogBody>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsDialogOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                isLoading={isSubmitting}
                disabled={!newName.trim()}
              >
                Create Topic
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Individual Major Topic Card Component
interface MajorTopicCardProps {
  majorTopic: MajorTopicWithStats
  onClick: () => void
  onDelete: (e: React.MouseEvent) => void
}

function MajorTopicCard({ majorTopic, onClick, onDelete }: MajorTopicCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      variants={itemVariants}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card
        variant="interactive"
        padding="lg"
        onClick={onClick}
        className="cursor-pointer group h-[200px]"
        style={{
          background: isHovered
            ? 'linear-gradient(135deg, hsl(225 20% 10%) 0%, hsl(225 20% 9%) 100%)'
            : undefined,
        }}
      >
        {/* Card Content */}
        <div className="flex flex-col h-full space-y-4">
          {/* Header with icon */}
          <div className="flex items-start justify-between">
            <div
              className={cn(
                'p-3 rounded-xl transition-all duration-300',
                isHovered
                  ? 'bg-gradient-to-br from-[hsl(var(--primary))]/20 to-[hsl(var(--primary-light))]/10'
                  : 'bg-[hsl(var(--accent))]'
              )}
            >
              <FolderGit2
                className={cn(
                  'h-5 w-5 transition-colors duration-300',
                  isHovered
                    ? 'text-[hsl(var(--primary))]'
                    : 'text-[hsl(var(--muted-foreground))]'
                )}
              />
            </div>

            <div className="flex items-center gap-2">
              {/* Delete Button */}
              <button
                onClick={onDelete}
                className="p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-[hsl(var(--muted-foreground))] hover:text-red-400"
                title="Delete major topic"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              {/* Topic count badge */}
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-[hsl(var(--primary))]/10 to-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/20">
                <span className="text-sm font-bold text-[hsl(var(--primary))]">
                  {majorTopic.topicCount}
                </span>
              </div>
            </div>
          </div>

          {/* Topic Name */}
          <div className="flex-1">
            <h3 className="text-lg font-bold text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--primary))] transition-colors duration-300 line-clamp-2 leading-tight">
              {majorTopic.name}
            </h3>
          </div>

          {/* Footer stats */}
          <div className="flex items-center justify-between pt-2 border-t border-[hsl(var(--border))]/50">
            <div className="flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))]">
              <BookOpen className="h-4 w-4 opacity-60" />
              <span>{majorTopic.topicCount} topic{majorTopic.topicCount !== 1 ? 's' : ''}</span>
            </div>

            <div className="flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))]">
              <Clock className="h-4 w-4 opacity-50" />
              <span>{formatRelativeTime(majorTopic.created_at)}</span>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

export default MajorTopicsPage