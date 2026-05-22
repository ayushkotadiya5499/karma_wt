import { useState, useEffect, useCallback } from 'react'

interface Favorite {
  id: string
  type: 'topic' | 'resource'
  itemId: string
  itemName?: string
  createdAt: string
}

// Hook for managing favorites
export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [loading, setLoading] = useState(true)

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('topicos_favorites')
    if (stored) {
      setFavorites(JSON.parse(stored))
    }
    setLoading(false)
  }, [])

  // Persist to localStorage
  const persistFavorites = useCallback((newFavorites: Favorite[]) => {
    localStorage.setItem('topicos_favorites', JSON.stringify(newFavorites))
    setFavorites(newFavorites)
  }, [])

  // Add to favorites
  const addFavorite = useCallback((type: 'topic' | 'resource', itemId: string, itemName?: string) => {
    const newFavorite: Favorite = {
      id: `${type}-${itemId}-${Date.now()}`,
      type,
      itemId,
      itemName,
      createdAt: new Date().toISOString()
    }
    persistFavorites([...favorites, newFavorite])
  }, [favorites, persistFavorites])

  // Remove from favorites
  const removeFavorite = useCallback((itemId: string) => {
    persistFavorites(favorites.filter(f => f.itemId !== itemId))
  }, [favorites, persistFavorites])

  // Toggle favorite
  const toggleFavorite = useCallback((type: 'topic' | 'resource', itemId: string, itemName?: string) => {
    const exists = favorites.some(f => f.itemId === itemId)
    if (exists) {
      removeFavorite(itemId)
    } else {
      addFavorite(type, itemId, itemName)
    }
  }, [favorites, addFavorite, removeFavorite])

  // Check if favorited
  const isFavorite = useCallback((itemId: string) => {
    return favorites.some(f => f.itemId === itemId)
  }, [favorites])

  // Get favorite topics
  const getTopicFavorites = useCallback(() => {
    return favorites.filter(f => f.type === 'topic')
  }, [favorites])

  // Get favorite resources
  const getResourceFavorites = useCallback(() => {
    return favorites.filter(f => f.type === 'resource')
  }, [favorites])

  return {
    favorites,
    loading,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    getTopicFavorites,
    getResourceFavorites
  }
}