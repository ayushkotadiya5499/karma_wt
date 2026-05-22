import React from 'react'
import { Sparkles, Lightbulb } from 'lucide-react'
import { clsx } from 'clsx'

interface SuggestedQueriesProps {
  onSelect: (query: string) => void
}

const SUGGESTED_QUERIES = [
  {
    icon: '📚',
    query: 'What topics do I have?',
    description: 'View all your learning topics',
  },
  {
    icon: '📖',
    query: 'Summarize my learning resources',
    description: 'Get an overview of your resources',
  },
  {
    icon: '📈',
    query: 'Show me difficult topics',
    description: 'Find topics marked as difficult',
  },
  {
    icon: '🤖',
    query: 'What resources are related to AI?',
    description: 'Search for AI-related materials',
  },
  {
    icon: '📋',
    query: 'Create a study plan for',
    description: 'Plan your learning journey',
  },
]

export function SuggestedQueries({ onSelect }: SuggestedQueriesProps) {
  const [showAll, setShowAll] = React.useState(false)
  const displayedQueries = showAll ? SUGGESTED_QUERIES : SUGGESTED_QUERIES.slice(0, 4)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Lightbulb className="w-4 h-4" />
        <span>Suggested queries</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {displayedQueries.map((item, index) => (
          <button
            key={index}
            onClick={() => onSelect(item.query)}
            className={clsx(
              'group text-left p-3 rounded-xl transition-all duration-200',
              'bg-card hover:bg-accent border border-border hover:border-primary/30',
              'hover:shadow-lg hover:shadow-primary/5'
            )}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm font-medium group-hover:text-primary transition-colors">
                {item.query}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{item.description}</p>
          </button>
        ))}
      </div>

      {SUGGESTED_QUERIES.length > 4 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="text-sm text-primary hover:underline"
        >
          {showAll ? 'Show less' : 'Show more suggestions'}
        </button>
      )}
    </div>
  )
}