import { useState, useEffect, useCallback, Suspense, lazy } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  AlertCircle,
  RefreshCw,
  FileText,
  PlayCircle,
  Image as ImageIcon,
  Link2,
  Github
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { UPLOAD_BASE } from '@/lib/api'

// Lazy load PDF viewer
const PDFViewerComponent = lazy(() => import('./PDFViewer'))

export interface ResourceViewerProps {
  resource: {
    id: string
    type: string
    description: string
    path_or_url: string
    original_filename?: string
    youtube_video_id?: string
  } | null
  open: boolean
  onClose: () => void
}

// Get full URL for uploaded files
const getResourceUrl = (resource: ResourceViewerProps['resource']): string | null => {
  if (!resource) return null
  if (resource.type === 'link' || resource.type === 'youtube' || resource.type === 'github') {
    return resource.path_or_url
  }
  return `${UPLOAD_BASE}/${resource.path_or_url}`
}

// Detect if URL is a YouTube video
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

// YouTube Viewer Component
function YouTubeViewer({ videoId }: { videoId: string }) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  return (
    <div className="relative w-full h-full">
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
        className={cn(
          "w-full h-full rounded-xl",
          isFullscreen ? "rounded-none" : ""
        )}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        onLoad={() => setIsFullscreen(false)}
      />
    </div>
  )
}

// Video Player Component
function VideoPlayer({ src, title }: { src: string; title?: string }) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [showControls, setShowControls] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [volume, setVolume] = useState(1)

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
    }
  }

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted
      setIsMuted(!isMuted)
    }
  }

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100)
    }
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration)
      setIsLoading(false)
    }
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const percent = (e.clientX - rect.left) / rect.width
    if (videoRef.current) {
      videoRef.current.currentTime = percent * videoRef.current.duration
    }
  }

  const toggleFullscreen = async () => {
    if (!videoRef.current) return
    if (!document.fullscreenElement) {
      await videoRef.current.parentElement?.requestFullscreen()
      setIsFullscreen(true)
    } else {
      await document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  let controlsTimeout: NodeJS.Timeout
  const handleMouseMove = () => {
    setShowControls(true)
    clearTimeout(controlsTimeout)
    controlsTimeout = setTimeout(() => setShowControls(false), 3000)
  }

  return (
    <div
      className="relative w-full h-full bg-black rounded-xl overflow-hidden group"
      onMouseMove={handleMouseMove}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      )}

      <video
        ref={videoRef}
        src={src}
        className="w-full h-full object-contain"
        onClick={togglePlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onWaiting={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
      />

      {/* Play overlay for paused state */}
      {!isPlaying && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer"
          onClick={togglePlay}
        >
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="bg-primary/90 p-6 rounded-full shadow-2xl"
          >
            <Play className="w-12 h-12 text-black fill-black" />
          </motion.div>
        </div>
      )}

      {/* Controls overlay */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 space-y-3"
          >
            {/* Progress bar */}
            <div
              className="h-1 bg-white/20 rounded-full cursor-pointer group/progress"
              onClick={handleSeek}
            >
              <div
                className="h-full bg-primary rounded-full relative transition-all"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity" />
              </div>
            </div>

            {/* Control buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={togglePlay}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 text-white" />
                  ) : (
                    <Play className="w-6 h-6 text-white" />
                  )}
                </button>

                <button
                  onClick={toggleMute}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  {isMuted ? (
                    <VolumeX className="w-6 h-6 text-white" />
                  ) : (
                    <Volume2 className="w-6 h-6 text-white" />
                  )}
                </button>

                <span className="text-sm text-white/80 font-mono">
                  {formatTime((progress / 100) * duration)} / {formatTime(duration)}
                </span>
              </div>

              <button
                onClick={toggleFullscreen}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-6 h-6 text-white" />
                ) : (
                  <Maximize2 className="w-6 h-6 text-white" />
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Image Lightbox Component
function ImageLightbox({ src, alt }: { src: string; alt?: string }) {
  const [isZoomed, setIsZoomed] = useState(false)
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.5, 4))
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.5, 1))

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale > 1) {
      e.preventDefault()
      const startX = e.clientX - position.x
      const startY = e.clientY - position.y

      const handleMouseMove = (e: MouseEvent) => {
        setPosition({
          x: e.clientX - startX,
          y: e.clientY - startY,
        })
      }

      const handleMouseUp = () => {
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }

      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }
  }

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Toolbar */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-xl p-2">
        <button
          onClick={handleZoomOut}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-5 h-5 text-white" />
        </button>
        <span className="text-white text-sm font-mono px-2">{Math.round(scale * 100)}%</span>
        <button
          onClick={handleZoomIn}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-5 h-5 text-white" />
        </button>
        <div className="w-px h-6 bg-white/20" />
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          title="Open Original"
        >
          <ExternalLink className="w-5 h-5 text-white" />
        </a>
      </div>

      {/* Image container */}
      <div
        className="flex-1 overflow-hidden bg-black/20 flex items-center justify-center cursor-zoom-in"
        onClick={() => scale === 1 && setIsZoomed(true)}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        )}

        {hasError ? (
          <div className="flex flex-col items-center gap-4 text-red-400">
            <AlertCircle className="w-16 h-16" />
            <p>Failed to load image</p>
            <Button
              variant="outline"
              onClick={() => { setHasError(false); setIsLoading(true) }}
              leftIcon={<RefreshCw className="w-4 h-4" />}
            >
              Retry
            </Button>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            className="max-w-full max-h-full transition-transform duration-200 select-none"
            style={{
              transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
              cursor: scale > 1 ? 'grab' : 'zoom-in',
            }}
            onMouseDown={handleMouseDown}
            onLoad={() => setIsLoading(false)}
            onError={() => { setIsLoading(false); setHasError(true) }}
          />
        )}
      </div>
    </div>
  )
}

// Article Reader Component
function ArticleReader({ url }: { url: string }) {
  const [content, setContent] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchContent = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Try to fetch the article content through a proxy or API
        const response = await fetch(`/api/proxy?url=${encodeURIComponent(url)}`, {
          headers: {
            'Accept': 'text/html,application/xhtml+xml',
          },
        })

        if (!response.ok) {
          throw new Error('Failed to fetch article')
        }

        const html = await response.text()
        // Extract main content (simplified - in production, use a proper parser)
        const parser = new DOMParser()
        const doc = parser.parseFromString(html, 'text/html')

        // Get the main content
        const article = doc.querySelector('article') || doc.querySelector('main') || doc.body

        // Clean up the content
        const cleanContent = article?.innerHTML || ''
        setContent(cleanContent)
      } catch (err) {
        setError('Unable to load article content. The site may block cross-origin requests.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchContent()
  }, [url])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-muted-foreground">Loading article...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 p-8">
        <div className="bg-amber-500/10 p-6 rounded-full">
          <AlertCircle className="w-12 h-12 text-amber-400" />
        </div>
        <div className="text-center max-w-md">
          <h3 className="text-xl font-bold text-foreground mb-2">Unable to Load Article</h3>
          <p className="text-muted-foreground">{error}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => window.open(url, '_blank')}
            leftIcon={<ExternalLink className="w-4 h-4" />}
          >
            Open in Browser
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-auto">
      <div
        className="prose prose-invert prose-amber max-w-none p-8"
        dangerouslySetInnerHTML={{ __html: content || '' }}
      />
    </div>
  )
}

// GitHub Viewer Component
function GitHubViewer({ url }: { url: string }) {
  const [isLoading, setIsLoading] = useState(true)

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Header bar */}
      <div className="flex items-center justify-between bg-[#161B22] border-b border-white/5 px-4 py-3">
        <div className="flex items-center gap-3">
          <Github className="w-5 h-5 text-gray-400" />
          <span className="text-sm text-muted-foreground font-mono truncate max-w-[300px]">
            {url}
          </span>
        </div>
        <Button
          onClick={() => window.open(url, '_blank')}
          variant="outline"
          size="sm"
          leftIcon={<ExternalLink className="w-4 h-4" />}
        >
          Open on GitHub
        </Button>
      </div>

      {/* iframe */}
      <div className="flex-1 bg-white">
        <iframe
          src={url}
          className="w-full h-full border-0"
          onLoad={() => setIsLoading(false)}
          sandbox="allow-scripts allow-same-origin allow-popups"
          referrerPolicy="no-referrer"
        />
      </div>

      {isLoading && (
        <div className="absolute inset-0 bg-[#0D1117] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-muted-foreground">Loading GitHub...</p>
          </div>
        </div>
      )}
    </div>
  )
}

// Main Resource Viewer Component
export function ResourceViewer({ resource, open, onClose }: ResourceViewerProps) {
  const [viewerType, setViewerType] = useState<string | null>(null)

  // Determine viewer type based on resource type
  useEffect(() => {
    if (resource) {
      setViewerType(resource.type)
    }
  }, [resource])

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const resourceUrl = getResourceUrl(resource)
  const youtubeId = resource?.type === 'youtube'
    ? resource.youtube_video_id || extractYouTubeId(resource.path_or_url)
    : null

  return (
    <AnimatePresence>
      {open && resource && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={cn(
              "relative w-full bg-[#0D1117] border border-white/10 rounded-3xl overflow-hidden shadow-2xl",
              "flex flex-col",
              // Full screen on mobile
              "max-h-[90vh] md:max-h-[85vh]",
              // Video and large media take more space
              (viewerType === 'video' || viewerType === 'youtube') && "md:max-w-5xl",
              viewerType === 'pdf' && "md:max-w-4xl",
              (viewerType === 'image' || viewerType === 'link') && "md:max-w-4xl",
              viewerType === 'github' && "md:max-w-6xl"
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-[#161B22]/50">
              <div className="flex items-center gap-3 min-w-0">
                <div className={cn(
                  "p-2 rounded-xl flex-shrink-0",
                  viewerType === 'pdf' && "bg-red-500/20 text-red-400",
                  viewerType === 'video' && "bg-blue-500/20 text-blue-400",
                  viewerType === 'youtube' && "bg-red-500/20 text-red-500",
                  viewerType === 'image' && "bg-purple-500/20 text-purple-400",
                  (viewerType === 'link' || viewerType === 'article') && "bg-green-500/20 text-green-400",
                  viewerType === 'github' && "bg-gray-500/20 text-gray-400",
                  viewerType === 'audio' && "bg-pink-500/20 text-pink-400"
                )}>
                  {viewerType === 'pdf' && <FileText className="w-5 h-5" />}
                  {(viewerType === 'video' || viewerType === 'youtube') && <PlayCircle className="w-5 h-5" />}
                  {viewerType === 'image' && <ImageIcon className="w-5 h-5" />}
                  {(viewerType === 'link' || viewerType === 'article') && <Link2 className="w-5 h-5" />}
                  {viewerType === 'github' && <Github className="w-5 h-5" />}
                  {viewerType === 'audio' && <FileText className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-foreground truncate">
                    {resource.description}
                  </h2>
                  {resource.original_filename && (
                    <p className="text-xs text-muted-foreground truncate">
                      {resource.original_filename}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {resourceUrl && (
                  <a
                    href={resourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 hover:bg-white/5 rounded-xl transition-colors text-muted-foreground hover:text-foreground"
                    title="Open in new tab"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                )}
                <button
                  onClick={onClose}
                  className="p-2.5 hover:bg-white/5 rounded-xl transition-colors text-muted-foreground hover:text-foreground"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              {viewerType === 'pdf' && resourceUrl && (
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center">
                      <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    </div>
                  }
                >
                  <PDFViewerComponent url={resourceUrl} />
                </Suspense>
              )}

              {viewerType === 'video' && resourceUrl && (
                <div className="w-full aspect-video">
                  <VideoPlayer src={resourceUrl} title={resource.description} />
                </div>
              )}

              {viewerType === 'youtube' && youtubeId && (
                <div className="w-full aspect-video md:aspect-video">
                  <YouTubeViewer videoId={youtubeId} />
                </div>
              )}

              {viewerType === 'image' && resourceUrl && (
                <div className="w-full h-full min-h-[300px]">
                  <ImageLightbox src={resourceUrl} alt={resource.description} />
                </div>
              )}

              {viewerType === 'link' && resourceUrl && (
                <div className="w-full h-full">
                  <ArticleReader url={resourceUrl} />
                </div>
              )}

              {viewerType === 'github' && resourceUrl && (
                <div className="w-full h-full min-h-[400px]">
                  <GitHubViewer url={resourceUrl} />
                </div>
              )}

              {viewerType === 'audio' && resourceUrl && (
                <div className="flex flex-col items-center justify-center h-full gap-6 p-8 bg-gradient-to-b from-[#161B22] to-[#0D1117]">
                  <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-8 rounded-3xl border border-purple-500/20 shadow-2xl shadow-purple-500/10">
                    <FileText className="w-20 h-20 text-purple-400" />
                  </div>
                  <audio
                    controls
                    src={resourceUrl}
                    className="w-full max-w-lg h-14"
                  />
                  <p className="text-muted-foreground text-sm">{resource.description}</p>
                </div>
              )}

              {!resourceUrl && (
                <div className="flex flex-col items-center justify-center h-full gap-4">
                  <AlertCircle className="w-16 h-16 text-muted-foreground/50" />
                  <p className="text-muted-foreground">Resource URL not available</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default ResourceViewer