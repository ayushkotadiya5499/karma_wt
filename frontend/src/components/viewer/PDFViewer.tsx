import { useState, useEffect } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Loader2,
  AlertCircle,
  RotateCcw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface PDFViewerProps {
  url: string
}

export default function PDFViewer({ url }: PDFViewerProps) {
  const [pdfDoc, setPdfDoc] = useState<any>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [scale, setScale] = useState(1.5)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)

  // Load PDF.js dynamically
  useEffect(() => {
    const loadPdfJs = async () => {
      try {
        // Check if pdfjs is already loaded
        if (!(window as any).pdfjsLib) {
          const script = document.createElement('script')
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
          script.onload = () => {
            (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc =
              'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
          }
          document.head.appendChild(script)
        }

        // Wait for the script to load
        await new Promise<void>((resolve) => {
          const check = () => {
            if ((window as any).pdfjsLib) {
              resolve()
            } else {
              setTimeout(check, 100)
            }
          }
          check()
        })

        // Load the document
        const loadingTask = (window as any).pdfjsLib.getDocument(url)
        const pdf = await loadingTask.promise
        setPdfDoc(pdf)
        setTotalPages(pdf.numPages)
        setIsLoading(false)
      } catch (err) {
        console.error('PDF load error:', err)
        setError('Failed to load PDF. The file may be corrupted or inaccessible.')
        setIsLoading(false)
      }
    }

    loadPdfJs()

    return () => {
      if (pdfDoc) {
        pdfDoc.destroy()
      }
    }
  }, [url])

  // Render page when page number or scale changes
  useEffect(() => {
    const renderPage = async () => {
      if (!pdfDoc || !canvas) return

      try {
        const page = await pdfDoc.getPage(currentPage)
        const viewport = page.getViewport({ scale })

        const context = canvas.getContext('2d')
        if (!context) return

        canvas.height = viewport.height
        canvas.width = viewport.width

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        }

        await page.render(renderContext).promise
      } catch (err) {
        console.error('Page render error:', err)
      }
    }

    renderPage()
  }, [pdfDoc, currentPage, scale, canvas])

  const handleZoomIn = () => setScale((s) => Math.min(s + 0.25, 4))
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.25, 0.5))
  const handleResetZoom = () => setScale(1.5)

  const handlePrevPage = () => setCurrentPage((p) => Math.max(p - 1, 1))
  const handleNextPage = () => setCurrentPage((p) => Math.min(p + 1, totalPages))

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 bg-[#161B22]">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground">Loading PDF...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 bg-[#161B22] p-8">
        <div className="bg-red-500/10 p-6 rounded-full">
          <AlertCircle className="w-12 h-12 text-red-400" />
        </div>
        <div className="text-center max-w-md">
          <h3 className="text-xl font-bold text-foreground mb-2">Failed to Load PDF</h3>
          <p className="text-muted-foreground">{error}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => window.open(url, '_blank')}
            variant="outline"
          >
            Open in New Tab
          </Button>
          <Button
            onClick={() => window.location.reload()}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Retry
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-[#161B22]">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-[#0D1117]">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePrevPage}
            disabled={currentPage <= 1}
            className="h-9 px-2"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground font-mono min-w-[100px] text-center">
            {currentPage} / {totalPages}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleNextPage}
            disabled={currentPage >= totalPages}
            className="h-9 px-2"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            className="h-9 px-2"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground font-mono min-w-[60px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomIn}
            disabled={scale >= 4}
            className="h-9 px-2"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
          <div className="w-px h-5 bg-white/10 mx-2" />
          <Button
            variant="ghost"
            size="sm"
            onClick={handleResetZoom}
            className="h-9 px-2 text-xs"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* PDF Canvas */}
      <div className="flex-1 overflow-auto flex items-start justify-center p-4 bg-[#1C2128]">
        <div className="shadow-2xl">
          <canvas
            ref={(el) => setCanvas(el)}
            className="bg-white"
          />
        </div>
      </div>
    </div>
  )
}