import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Trash2,
  Plus,
  FileText,
  ExternalLink,
  Eye,
  PlayCircle,
  Music,
  Link2,
  Image,
  FileCode,
  PenTool,
  Sparkles,
  Upload,
  X,
  ChevronRight,
  Loader2,
  Mic2,
  Star
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { topicsApi, resourcesApi, Topic, Resource, UPLOAD_BASE } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ResourceViewer } from '@/components/viewer/ResourceViewer'
import { useFavorites } from '@/hooks/useFavorites'
import { useRecentActivity } from '@/hooks/useRecentActivity'

// Resource type definitions
interface ResourceType {
  id: string
  label: string
  icon: React.ReactNode
  color: string
  bgColor: string
  borderColor: string
  hoverGlow: string
}

const resourceTypes: ResourceType[] = [
  { id: 'pdf', label: 'PDF', icon: <FileText className="w-5 h-5" />, color: '#ef4444', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30', hoverGlow: 'hover:shadow-red-500/20' },
  { id: 'video', label: 'Video', icon: <PlayCircle className="w-5 h-5" />, color: '#3b82f6', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/30', hoverGlow: 'hover:shadow-blue-500/20' },
  { id: 'youtube', label: 'YouTube', icon: <PlayCircle className="w-5 h-5" />, color: '#ef4444', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30', hoverGlow: 'hover:shadow-red-500/20' },
  { id: 'github', label: 'GitHub', icon: <FileCode className="w-5 h-5" />, color: '#6b7280', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/30', hoverGlow: 'hover:shadow-gray-500/20' },
  { id: 'link', label: 'Article', icon: <Link2 className="w-5 h-5" />, color: '#22c55e', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/30', hoverGlow: 'hover:shadow-green-500/20' },
  { id: 'image', label: 'Image', icon: <Image className="w-5 h-5" />, color: '#a855f7', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500/30', hoverGlow: 'hover:shadow-purple-500/20' },
  { id: 'audio', label: 'Audio', icon: <Music className="w-5 h-5" />, color: '#a855f7', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500/30', hoverGlow: 'hover:shadow-purple-500/20' },
  { id: 'code', label: 'Code', icon: <FileCode className="w-5 h-5" />, color: '#FFB000', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/30', hoverGlow: 'hover:shadow-amber-500/20' },
]

const difficultyColors: Record<string, { bg: string; text: string; border: string }> = {
  Easy: { bg: 'bg-green-500/15', text: 'text-green-400', border: 'border-green-500/30' },
  Medium: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30' },
  Hard: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/30' },
}

const getResourceTypeConfig = (type: string) => {
  return resourceTypes.find(rt => rt.id === type) || resourceTypes[7] // Default to 'code' type
}

// Format YouTube URL to get video ID
const extractYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

export function TopicDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [topic, setTopic] = useState<Topic | null>(null)
  const [resources, setResources] = useState<Resource[]>([])
  const [activeFilter, setActiveFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddingResource, setIsAddingResource] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [viewerResource, setViewerResource] = useState<Resource | null>(null)

  // Form state
  const [selectedType, setSelectedType] = useState('link')
  const [linkUrl, setLinkUrl] = useState('')
  const [description, setDescription] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Favorites and activity tracking
  const { isFavorite, toggleFavorite } = useFavorites()
  const { addActivity } = useRecentActivity()

  useEffect(() => {
    if (id) {
      loadTopic(id)
      loadResources(id)
    }
  }, [id])

  const loadTopic = async (topicId: string) => {
    try {
      const res = await topicsApi.getById(topicId)
      setTopic(res.data)
    } catch (error) {
      console.error('Failed to load topic:', error)
    }
  }

  const loadResources = async (topicId: string) => {
    try {
      const res = await resourcesApi.getByTopic(topicId)
      setResources(res.data)
    } catch (error) {
      console.error('Failed to load resources:', error)
    }
  }

  const handleDeleteResource = async (resourceId: string) => {
    if (!confirm('Delete this resource?')) return
    try {
      await resourcesApi.delete(resourceId)
      if (id) loadResources(id)
    } catch (error) {
      console.error('Failed to delete resource:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || (!linkUrl && !selectedFile && selectedType !== 'youtube')) return

    setIsSubmitting(true)
    const formData = new FormData()
    formData.append('type', selectedType)
    formData.append('description', description)

    if (selectedType === 'link') {
      formData.append('path_or_url', linkUrl)
    } else if (selectedType === 'youtube') {
      const videoId = extractYouTubeId(linkUrl)
      formData.append('path_or_url', linkUrl)
      if (videoId) formData.append('youtube_video_id', videoId)
    } else if (selectedFile) {
      formData.append('file', selectedFile)
    }

    try {
      await resourcesApi.create(id, formData)
      // Reset form
      setDescription('')
      setLinkUrl('')
      setSelectedFile(null)
      setIsAddingResource(false)
      loadResources(id)
    } catch (error) {
      console.error('Failed to add resource:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Get resource counts for tabs
  const getResourceCounts = () => {
    const counts: Record<string, number> = { all: resources.length }
    resourceTypes.forEach(rt => {
      counts[rt.id] = resources.filter(r => r.type === rt.id).length
    })
    return counts
  }

  const counts = getResourceCounts()

  // Filter resources
  const filteredResources = resources.filter(r => {
    const matchesFilter = activeFilter === 'all' || r.type === activeFilter
    const matchesSearch = !searchQuery ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.original_filename && r.original_filename.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesFilter && matchesSearch
  })

  if (!topic) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Loading topic...</p>
        </motion.div>
      </div>
    )
  }

  const difficultyStyle = topic.difficulty ? difficultyColors[topic.difficulty] : null
  const typeConfig = resourceTypes.find(t => t.id === selectedType) || resourceTypes[0]

  return (
    <div className="min-h-screen pb-24">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative mb-8"
      >
        {/* Background Glow */}
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />

        <div 
          className="relative bg-gradient-to-br from-[#161B22] to-[#0D1117] border rounded-3xl overflow-hidden transition-colors"
          style={{ borderColor: topic.color || 'rgba(255,255,255,0.05)' }}
        >
          {/* Gradient Border Effect */}
          <div 
            className="absolute inset-0 bg-gradient-to-r via-transparent opacity-10" 
            style={{ 
              backgroundImage: topic.color 
                ? `linear-gradient(to right, ${topic.color}, transparent, ${topic.color})` 
                : 'linear-gradient(to right, var(--primary), transparent, #a855f7)' 
            }}
          />

          <div className="relative p-8 md:p-12">
            {/* Breadcrumb */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="flex items-center gap-2 text-sm text-muted-foreground mb-6"
            >
              <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1.5 group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Topics
              </Link>
              <ChevronRight className="w-4 h-4" />
              {topic.major_name && (
                <>
                  <span className="text-primary/70">{topic.major_name}</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
              <span className="text-foreground font-medium">{topic.name}</span>
            </motion.div>

            {/* Main Header Content */}
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
              <div className="flex-1">
                {/* Badges Row */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="flex flex-wrap items-center gap-3 mb-6"
                >
                  {topic.difficulty && difficultyStyle && (
                    <Badge className={cn(
                      "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border",
                      difficultyStyle.bg,
                      difficultyStyle.text,
                      difficultyStyle.border
                    )}>
                      {topic.difficulty}
                    </Badge>
                  )}
                  {topic.major_name && (
                    <Badge variant="outline" className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border-primary/20 text-primary bg-primary/5">
                      {topic.major_name}
                    </Badge>
                  )}
                </motion.div>

                {/* Title */}
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight mb-4"
                >
                  <span className="bg-gradient-to-r from-white via-white to-gray-400 bg-clip-text text-transparent">
                    {topic.name}
                  </span>
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-muted-foreground text-lg max-w-xl"
                >
                  Your personal knowledge library. Collect, organize, and explore all learning materials for this topic.
                </motion.p>
              </div>

              {/* Stats & Actions */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="flex flex-col sm:flex-row lg:flex-col items-center gap-4"
              >
                {/* Resource Count Card */}
                <div className="bg-gradient-to-br from-primary/10 to-amber-500/5 border border-primary/20 rounded-2xl p-6 backdrop-blur-sm text-center min-w-[140px]">
                  <div className="text-4xl font-black text-primary mb-1">{resources.length}</div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-bold">Resources</div>
                </div>

                {/* Add Resource Button */}
                <Button
                  onClick={() => setIsAddingResource(!isAddingResource)}
                  className={cn(
                    "h-14 px-8 rounded-2xl font-bold text-sm uppercase tracking-wider shadow-lg transition-all",
                    isAddingResource
                      ? "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30"
                      : "bg-gradient-to-r from-[#FFB000] to-[#FF8C00] text-black hover:shadow-amber-500/30 hover:shadow-2xl"
                  )}
                  leftIcon={isAddingResource ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                >
                  {isAddingResource ? 'Close' : 'Add Resource'}
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Add Resource Form */}
      <AnimatePresence>
        {isAddingResource && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: '2rem' }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="bg-[#161B22] border border-white/5 rounded-3xl overflow-hidden">
              {/* Form Header */}
              <div className="bg-gradient-to-r from-primary/5 to-transparent p-6 border-b border-white/5">
                <div className="flex items-center gap-4">
                  <div className="bg-gradient-to-br from-[#FFB000] to-[#FF8C00] p-3 rounded-xl shadow-lg shadow-amber-500/20">
                    <Upload className="w-6 h-6 text-black" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">Add New Resource</h3>
                    <p className="text-sm text-muted-foreground">Upload documents, add links, or embed media</p>
                  </div>
                </div>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Resource Type Selector */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
                    Select Resource Type
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                    {resourceTypes.map((type) => (
                      <motion.button
                        key={type.id}
                        type="button"
                        onClick={() => setSelectedType(type.id)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={cn(
                          "flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all duration-300",
                          selectedType === type.id
                            ? "bg-gradient-to-br from-[#161B22] to-[#0D1117] border-2 shadow-lg"
                            : "bg-[#0D1117]/50 border border-white/5 hover:border-white/10"
                        )}
                        style={{
                          borderColor: selectedType === type.id ? type.color : undefined,
                          boxShadow: selectedType === type.id ? `0 0 20px ${type.color}30` : undefined,
                        }}
                      >
                        <div style={{ color: type.color }}>{type.icon}</div>
                        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: selectedType === type.id ? type.color : '#6b7280' }}>
                          {type.label}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* URL Input for Links */}
                {(selectedType === 'link' || selectedType === 'youtube') && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2"
                  >
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {selectedType === 'youtube' ? 'YouTube URL' : 'Website URL'}
                    </label>
                    <div className="relative">
                      <Input
                        type="url"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        placeholder={selectedType === 'youtube' ? 'https://youtube.com/watch?v=...' : 'https://example.com'}
                        className="h-14 pl-12 bg-[#0D1117]/50 border-white/10 rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                        required
                      />
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                        {typeConfig.icon}
                      </div>
                    </div>
                    {selectedType === 'youtube' && linkUrl && (
                      <div className="mt-2 relative aspect-video w-full max-w-md rounded-xl overflow-hidden bg-[#0D1117]/50">
                        {extractYouTubeId(linkUrl) && (
                          <img
                            src={`https://img.youtube.com/vi/${extractYouTubeId(linkUrl)}/maxresdefault.jpg`}
                            alt="YouTube preview"
                            className="w-full h-full object-cover opacity-80"
                          />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-red-600 p-4 rounded-full shadow-2xl">
                            <PlayCircle className="w-10 h-10 text-white fill-white/20" />
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* File Upload for Other Types */}
                {!['link', 'youtube'].includes(selectedType) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2"
                  >
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Upload File
                    </label>
                    <div
                      className={cn(
                        "relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 cursor-pointer",
                        isDragging
                          ? "border-primary bg-primary/5"
                          : selectedFile
                          ? "border-green-500/50 bg-green-500/5"
                          : "border-white/10 hover:border-white/20 bg-[#0D1117]/50"
                      )}
                      onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault()
                        setIsDragging(false)
                        const file = e.dataTransfer.files[0]
                        if (file) setSelectedFile(file)
                      }}
                      onClick={() => document.getElementById('file-input')?.click()}
                    >
                      <input
                        id="file-input"
                        type="file"
                        className="hidden"
                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      />
                      {selectedFile ? (
                        <div className="flex flex-col items-center gap-3">
                          <div className="bg-green-500/20 p-4 rounded-2xl">
                            <FileText className="w-8 h-8 text-green-400" />
                          </div>
                          <div>
                            <p className="font-bold text-foreground">{selectedFile.name}</p>
                            <p className="text-sm text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setSelectedFile(null) }}
                            className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1"
                          >
                            <X className="w-4 h-4" /> Remove
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-3">
                          <div className={cn("p-4 rounded-2xl transition-colors", isDragging ? "bg-primary/20" : "bg-white/5")}>
                            <Upload className={cn("w-8 h-8", isDragging ? "text-primary" : "text-muted-foreground")} />
                          </div>
                          <div>
                            <p className="font-bold text-foreground">Drop your file here</p>
                            <p className="text-sm text-muted-foreground">or click to browse</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Description Input */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What is this resource about?"
                    rows={4}
                    className="min-h-[120px] w-full px-4 py-3 bg-[#0D1117]/50 border border-white/10 rounded-xl focus:border-primary/50 focus:ring-2 focus:ring-primary/20 resize-y text-sm transition-all outline-none"
                    style={{ color: '#f0f6fc' }}
                    required
                  />
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    disabled={isSubmitting || (!linkUrl && !selectedFile)}
                    isLoading={isSubmitting}
                    className="h-14 px-8 rounded-xl font-bold text-sm uppercase tracking-wider bg-gradient-to-r from-[#FFB000] to-[#FF8C00] text-black hover:shadow-amber-500/30 hover:shadow-xl"
                    leftIcon={<Plus className="w-5 h-5" />}
                  >
                    Add to Library
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-8"
      >
        <div className="bg-[#161B22] border border-white/5 rounded-2xl p-2">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveFilter('all')}
              className={cn(
                "flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all duration-300 whitespace-nowrap",
                activeFilter === 'all'
                  ? "bg-gradient-to-r from-[#FFB000] to-[#FF8C00] text-black shadow-lg"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              All
              <span className={cn(
                "px-2 py-0.5 rounded-full text-[10px]",
                activeFilter === 'all' ? "bg-black/20" : "bg-white/10"
              )}>
                {counts.all}
              </span>
            </button>
            {resourceTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setActiveFilter(type.id)}
                className={cn(
                  "flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all duration-300 whitespace-nowrap",
                  activeFilter === type.id
                    ? "bg-[#0D1117] text-foreground border-b-2"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
                style={{
                  borderColor: activeFilter === type.id ? type.color : 'transparent',
                }}
              >
                <span style={{ color: activeFilter === type.id ? type.color : undefined }}>{type.icon}</span>
                {type.label}
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-[10px]",
                  activeFilter === type.id ? "bg-white/10" : "bg-white/5"
                )}>
                  {counts[type.id] || 0}
                </span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mb-8"
      >
        <div className="relative max-w-md">
          <Input
            placeholder="Search resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12 pl-12 bg-[#161B22] border-white/10 rounded-xl focus:border-primary/50"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Resources Grid */}
      {filteredResources.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#161B22] border border-white/5 rounded-3xl p-16 text-center"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-white/5 to-white/0 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <FileText className="w-12 h-12 text-muted-foreground/30" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-3">
            {searchQuery ? 'No matches found' : 'No resources yet'}
          </h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            {searchQuery
              ? `We couldn't find any resources matching "${searchQuery}". Try a different search term.`
              : 'Start building your knowledge library by adding your first resource above.'}
          </p>
          {!searchQuery && (
            <Button
              onClick={() => setIsAddingResource(true)}
              className="bg-gradient-to-r from-[#FFB000] to-[#FF8C00] text-black font-bold"
              leftIcon={<Plus className="w-5 h-5" />}
            >
              Add Your First Resource
            </Button>
          )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredResources.map((resource, index) => {
            const typeConfig = getResourceTypeConfig(resource.type)
            const resourceUrl = resource.type === 'link' || resource.type === 'youtube'
              ? resource.path_or_url
              : `${UPLOAD_BASE}/${resource.path_or_url}`

            return (
              <motion.div
                key={resource.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group"
              >
                <div className={cn(
                  "relative bg-[#161B22] border rounded-2xl overflow-hidden transition-all duration-300 flex flex-col h-[280px]",
                  "hover:shadow-2xl hover:scale-[1.02]",
                  typeConfig.hoverGlow
                )}
                style={{
                  boxShadow: 'none',
                  borderColor: topic.color || 'rgba(255,255,255,0.05)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = topic.color ? `${topic.color}80` : 'rgba(255,255,255,0.1)'
                  e.currentTarget.style.boxShadow = `0 8px 32px -8px ${topic.color ? topic.color + '40' : typeConfig.color + '20'}`
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = topic.color || 'rgba(255,255,255,0.05)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
                >
                  {/* Preview Area */}
                  <div className="relative aspect-video bg-gradient-to-br from-white/[0.02] to-white/[0.05] overflow-hidden">
                    {resource.type === 'youtube' && resource.youtube_video_id ? (
                      <div className="relative w-full h-full group/yt">
                        <img
                          src={`https://img.youtube.com/vi/${resource.youtube_video_id}/maxresdefault.jpg`}
                          alt={resource.description}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover/yt:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            className="bg-red-600 p-4 rounded-full shadow-2xl"
                          >
                            <PlayCircle className="w-10 h-10 text-white fill-white/30" />
                          </motion.div>
                        </div>
                        <a href={resourceUrl} target="_blank" rel="noopener noreferrer" className="absolute inset-0 z-10" />
                      </div>
                    ) : resource.type === 'link' ? (
                      <div className="relative w-full h-full group/link">
                        {resource.path_or_url && (
                          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-blue-500/10" />
                        )}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <div className="bg-green-500/20 p-4 rounded-2xl mb-3">
                            <Link2 className="w-8 h-8 text-green-400" />
                          </div>
                          <span className="text-xs text-muted-foreground font-mono truncate max-w-[80%]">
                            {resource.path_or_url ? new URL(resource.path_or_url).hostname : 'Link'}
                          </span>
                        </div>
                        <a href={resourceUrl} target="_blank" rel="noopener noreferrer" className="absolute inset-0 z-10" />
                      </div>
                    ) : resource.type === 'image' ? (
                      <img
                        src={resourceUrl}
                        alt={resource.description}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : resource.type === 'video' ? (
                      <div className="relative w-full h-full group/video">
                        <video
                          src={resourceUrl}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover/video:bg-black/50 transition-colors">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            className="bg-primary p-4 rounded-full shadow-2xl"
                          >
                            <PlayCircle className="w-10 h-10 text-black" />
                          </motion.div>
                        </div>
                        <a href={resourceUrl} target="_blank" rel="noopener noreferrer" className="absolute inset-0 z-10" />
                      </div>
                    ) : resource.type === 'audio' ? (
                      <div className="flex flex-col items-center justify-center w-full h-full bg-gradient-to-br from-purple-500/10 to-pink-500/10 p-4">
                        <div className="bg-purple-500/20 p-5 rounded-3xl mb-4 backdrop-blur-xl border border-purple-500/20 shadow-2xl">
                          <Music className="h-10 w-10 text-purple-400" />
                        </div>
                        <audio
                          controls
                          src={resourceUrl}
                          className="w-full h-10 opacity-80 hover:opacity-100"
                        />
                      </div>
                    ) : resource.type === 'pdf' ? (
                      <div className="flex flex-col items-center justify-center w-full h-full bg-red-500/5">
                        <div className="relative group/pdf">
                          <div className={cn("absolute -inset-6 bg-red-500/20 rounded-full blur-xl opacity-0 group-hover/pdf:opacity-100 transition-opacity")} />
                          <FileText className="h-16 w-16 text-red-400/60 relative z-10 transform group-hover/pdf:-rotate-6 group-hover/pdf:scale-110 transition-all duration-300" />
                        </div>
                        <span className="mt-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">PDF Document</span>
                        <a href={resourceUrl} target="_blank" rel="noopener noreferrer" className="absolute inset-0 z-10" />
                      </div>
                    ) : resource.type === 'github' ? (
                      <div className="flex flex-col items-center justify-center w-full h-full bg-gray-500/5">
                        <div className="bg-gray-500/20 p-5 rounded-3xl mb-4 border border-gray-500/20">
                          <FileCode className="h-10 w-10 text-gray-400" />
                        </div>
                        <span className="text-xs font-bold text-muted-foreground">
                          {resource.original_filename || 'Code File'}
                        </span>
                        <a href={resourceUrl} target="_blank" rel="noopener noreferrer" className="absolute inset-0 z-10" />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center w-full h-full p-6 text-center">
                        <div className="bg-white/5 p-5 rounded-3xl mb-4 border border-white/10">
                          <FileText className="h-10 w-10 text-muted-foreground/40" />
                        </div>
                        <p className="text-[10px] text-muted-foreground font-mono font-bold uppercase tracking-wider">
                          {resource.original_filename || 'File'}
                        </p>
                        <a href={resourceUrl} target="_blank" rel="noopener noreferrer" className="absolute inset-0 z-10" />
                      </div>
                    )}

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                      <Button
                        size="lg"
                        onClick={() => setViewerResource(resource)}
                        className="bg-gradient-to-r from-[#FFB000] to-[#FF8C00] text-black font-bold shadow-xl"
                        leftIcon={<Eye className="w-5 h-5" />}
                      >
                        View Resource
                      </Button>
                    </div>
                  </div>

                  {/* Content Area */}
                  <div className="p-5 flex-1 flex flex-col">
                    {/* Type Badge & Title */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <Badge
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                          typeConfig.bgColor,
                          typeConfig.border
                        )}
                        style={{ color: typeConfig.color }}
                      >
                        {typeConfig.icon}
                        {typeConfig.label}
                      </Badge>
                    </div>

                    {/* Title/Description */}
                    <h3 className="font-bold text-base text-foreground leading-tight mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                      {resource.description}
                    </h3>

                    {/* Filename */}
                    {resource.original_filename && (
                      <p className="text-xs text-muted-foreground font-mono truncate mb-4 flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                        <FileText className="w-3 h-3 opacity-50" />
                        {resource.original_filename}
                      </p>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <div className="flex items-center gap-1">
                        <a
                          href={resourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 hover:bg-white/5 rounded-xl transition-all text-muted-foreground hover:text-primary"
                          title="Open Resource"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          className="p-2.5 hover:bg-primary/10 rounded-xl transition-all text-muted-foreground hover:text-[#FFB000]"
                          title="AI Summary"
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            toggleFavorite('resource', resource.id, resource.description)
                            addActivity({
                              type: 'favorite',
                              name: resource.description,
                              itemId: resource.id
                            })
                          }}
                          className="p-2.5 hover:bg-yellow-400/10 rounded-xl transition-all"
                          style={{ color: isFavorite(resource.id) ? '#FBBF24' : undefined }}
                          title={isFavorite(resource.id) ? 'Remove from favorites' : 'Add to favorites'}
                        >
                          <Star className="w-4 h-4" fill={isFavorite(resource.id) ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteResource(resource.id)}
                        className="h-10 w-10 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded-xl"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Resource Viewer Modal */}
      <ResourceViewer
        resource={viewerResource}
        open={!!viewerResource}
        onClose={() => setViewerResource(null)}
      />
    </div>
  )
}