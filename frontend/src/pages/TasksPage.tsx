import { motion } from 'framer-motion'
import { CheckSquare } from 'lucide-react'
import { TodoSection } from '@/features/todos'

export function TasksPage() {
  return (
    <div className="min-h-screen">
      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-1/2 -left-1/4 w-1/2 h-1/2 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(255, 176, 0, 0.08) 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl" style={{ background: 'rgba(255, 176, 0, 0.15)' }}>
              <CheckSquare size={24} style={{ color: '#FFB000' }} />
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight">
              Tasks
            </h1>
          </div>
          <p className="text-muted-foreground">
            Manage, organize and track your study goals and task progress
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="premium-card p-6"
        >
          <TodoSection />
        </motion.div>
      </div>
    </div>
  )
}
