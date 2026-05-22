import { Sidebar } from '@/components/layout/Sidebar'
import { CommandPalette } from '@/components/ui/CommandPalette'
import { useState, useEffect } from 'react'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  // Global keyboard shortcut for command palette (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(true)
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground theme-transition">
      {/* Ambient Background Glows */}
      <div className="ambient-glow" />

      {/* Premium Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="lg:pl-[280px] transition-all duration-300 relative z-10">
        <div className="min-h-screen p-6 lg:p-10">
          {children}
        </div>
      </main>

      {/* Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
      />
    </div>
  )
}