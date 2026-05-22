import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, BookOpen, Trash2, ChevronRight } from 'lucide-react'
import { useFavorites } from '@/hooks/useFavorites'
import { useRecentActivity } from '@/hooks/useRecentActivity'
import { topicsApi, resourcesApi, Topic } from '@/lib/api'

export function FavoritesPage() {
  const navigate = useNavigate()
  const { favorites, loading, removeFavorite } = useFavorites()
  const { addActivity } = useRecentActivity()
  const [activeFilter, setActiveFilter] = useState<'all' | 'topics' | 'resources'>('all')
  const [topicDetails, setTopicDetails] = useState<Record<string, Topic>>({})
  const [resourceDetailsMap, setResourceDetailsMap] = useState<Record<string, string>>({})
  const [isLoadingDetails, setIsLoadingDetails] = useState(true)

  useEffect(() => {
    loadFavoriteDetails()
  }, [favorites])

  const loadFavoriteDetails = async () => {
    if (favorites.length === 0) {
      setIsLoadingDetails(false)
      return
    }

    setIsLoadingDetails(true)
    try {
      const res = await topicsApi.getAll()
      const details: Record<string, Topic> = {}
      res.data.forEach(topic => {
        details[topic.id] = topic
      })
      setTopicDetails(details)

      // Parallel lookup of all resources across all topics to build name mapping
      const resourceMap: Record<string, string> = {}
      await Promise.all(
        res.data.map(async (topic) => {
          try {
            const resourcesRes = await resourcesApi.getByTopic(topic.id)
            resourcesRes.data.forEach(resource => {
              resourceMap[resource.id] = resource.description
            })
          } catch (e) {
            console.error(`Failed to load resources for topic ${topic.id}:`, e)
          }
        })
      )
      setResourceDetailsMap(resourceMap)
    } catch (error) {
      console.error('Failed to load favorite details:', error)
    } finally {
      setIsLoadingDetails(false)
    }
  }

  const filteredFavorites = favorites.filter(fav => {
    if (activeFilter === 'all') return true
    if (activeFilter === 'topics') return fav.type === 'topic'
    if (activeFilter === 'resources') return fav.type === 'resource'
    return true
  })

  const handleRemoveFavorite = (itemId: string, name: string) => {
    removeFavorite(itemId)
    addActivity({
      type: 'favorite',
      name: `Removed ${name} from favorites`,
      itemId
    })
  }

  const handleFavoriteClick = (fav: typeof favorites[0]) => {
    if (fav.type === 'topic') {
      const topic = topicDetails[fav.itemId]
      addActivity({
        type: 'topic_view',
        name: topic?.name || fav.itemName || 'Unknown Topic',
        itemId: fav.itemId
      })
      navigate(`/topics/${fav.itemId}`)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading favorites...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-1/2 -left-1/4 w-1/2 h-1/2 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(251, 191, 36, 0.08) 0%, transparent 70%)' }}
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
            <div className="p-2 rounded-xl" style={{ background: 'rgba(251, 191, 36, 0.15)' }}>
              <Star size={24} style={{ color: '#FBBF24' }} fill="#FBBF24" />
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight">
              Your Favorites
            </h1>
          </div>
          <p className="text-muted-foreground">
            Quick access to your starred topics and resources
          </p>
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
            {[
              { id: 'all', label: 'All', count: favorites.length },
              { id: 'topics', label: 'Topics', count: favorites.filter(f => f.type === 'topic').length },
              { id: 'resources', label: 'Resources', count: favorites.filter(f => f.type === 'resource').length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as typeof activeFilter)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
                style={{
                  background: activeFilter === tab.id
                    ? 'linear-gradient(135deg, #FFB000, #FFD54F)'
                    : 'transparent',
                  color: activeFilter === tab.id ? '#0D1117' : '#8b949e',
                }}
              >
                {tab.label}
                <span
                  className="px-2 py-0.5 rounded-full text-xs"
                  style={{
                    background: activeFilter === tab.id ? 'rgba(0,0,0,0.2)' : '#21262D',
                    color: activeFilter === tab.id ? '#0D1117' : '#6e7681',
                  }}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {isLoadingDetails ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 rounded-2xl animate-pulse" style={{ background: '#161B22', border: '1px solid #21262D' }} />
            ))}
          </div>
        ) : filteredFavorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 rounded-2xl"
            style={{ background: '#161B22', border: '1px dashed #21262D' }}
          >
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ background: 'rgba(251, 191, 36, 0.1)' }}>
              <Star size={40} style={{ color: '#FBBF24', opacity: 0.6 }} />
            </div>
            <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
            <p className="text-sm text-center max-w-md mb-6 text-muted-foreground">
              Click the star icon on topics or resources to add them to your favorites.
            </p>
            <Link to="/topics" className="px-6 py-3 rounded-xl font-semibold text-sm" style={{ background: 'linear-gradient(135deg, #FFB000, #FFD54F)', color: '#0D1117' }}>
              Browse Topics
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filteredFavorites.map((fav, index) => {
                const isTopic = fav.type === 'topic'
                const details = isTopic ? topicDetails[fav.itemId] : null
                const resourceName = !isTopic ? (resourceDetailsMap[fav.itemId] || fav.itemName || fav.itemId) : ''

                return (
                  <motion.div
                    key={fav.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <div
                      className="group flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all duration-300"
                      style={{ background: '#161B22', border: '1px solid #21262D' }}
                      onClick={() => isTopic && handleFavoriteClick(fav)}
                    >
                      <div className="h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: isTopic ? 'rgba(251, 191, 36, 0.1)' : '#21262D' }}>
                        <Star className="w-5 h-5" style={{ color: isTopic ? '#FBBF24' : '#6b7280' }} fill={isTopic ? '#FBBF24' : 'none'} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: isTopic ? '#FBBF24' : '#6b7280' }}>
                          {isTopic ? 'Topic' : 'Resource'}
                        </span>
                        <h4 className="font-semibold truncate">
                          {isTopic 
                            ? (details?.name || fav.itemName || 'Unknown Topic') 
                            : resourceName}
                        </h4>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemoveFavorite(fav.itemId, isTopic ? (details?.name || fav.itemName || 'item') : (resourceName || 'item'))
                        }}
                        className="p-2.5 rounded-xl transition-all opacity-0 group-hover:opacity-100 hover:bg-red-500/10"
                        style={{ color: '#6b7681' }}
                      >
                        <Trash2 className="w-4 h-4 hover:text-red-400" />
                      </button>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}