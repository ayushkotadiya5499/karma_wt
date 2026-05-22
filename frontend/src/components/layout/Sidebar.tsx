import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import logoImg from './logo.png'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home,
  FolderGit2,
  Clock,
  Star,
  Sparkles,
  CheckSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme } from '@/components/providers/ThemeProvider'
import { useAuth } from '@/context/AuthContext'

// Navigation item type
interface NavItem {
  name: string
  href: string
  icon: React.ElementType
}

// Main navigation items
const mainNavItems: NavItem[] = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Major Topics', href: '/major-topics', icon: FolderGit2 },
  { name: 'Recent', href: '/recent', icon: Clock },
  { name: 'Favorites', href: '/favorites', icon: Star },
  { name: 'AI Insights', href: '/ai-insights', icon: Sparkles },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare },
]

// Bottom navigation items
const bottomNavItems: NavItem[] = [
  { name: 'Settings', href: '/settings', icon: Settings },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()

  const location = useLocation()

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const toggleMobile = () => {
    setMobileOpen(!mobileOpen)
  }

  const sidebarWidth = collapsed ? 'w-[72px]' : 'w-[280px]'

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={toggleMobile}
        className="fixed top-4 left-4 z-50 lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-[#161B22]/90 backdrop-blur-md border border-[#21262D] text-[#E2E8F0] hover:bg-[#21262D] transition-colors"
        aria-label="Toggle menu"
      >
        <svg
          className={cn('h-5 w-5 transition-transform', mobileOpen && 'rotate-90')}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          {mobileOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          )}
        </svg>
      </button>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={toggleMobile}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col bg-[#161B22]/95 backdrop-blur-xl border-r border-[#21262D] lg:hidden"
          >
            <SidebarContent
              collapsed={false}
              resolvedTheme={resolvedTheme}
              onToggleTheme={toggleTheme}
              onToggleCollapse={() => {}}
              onCloseMobile={toggleMobile}
              location={location}
            />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 280 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={cn(
          'fixed inset-y-0 left-0 z-40 hidden lg:flex flex-col bg-[#161B22]/95 backdrop-blur-xl border-r border-[#21262D]',
          className
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          resolvedTheme={resolvedTheme}
          onToggleTheme={toggleTheme}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          onCloseMobile={() => {}}
          location={location}
        />
      </motion.aside>
    </>
  )
}

interface SidebarContentProps {
  collapsed: boolean
  resolvedTheme: 'dark' | 'light'
  onToggleTheme: () => void
  onToggleCollapse: () => void
  onCloseMobile: () => void
  location: ReturnType<typeof useLocation>
}

function SidebarContent({
  collapsed,
  resolvedTheme,
  onToggleTheme,
  onToggleCollapse,
  onCloseMobile,
  location,
}: SidebarContentProps) {
  const { logout } = useAuth()
  return (
    <div className="flex h-full flex-col">
      {/* Logo Area */}
      <div className="flex h-20 items-center justify-between border-b border-[#21262D] px-4">
        <div className="flex items-center gap-3">
          {/* Logo Icon */}
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl overflow-hidden shadow-lg shadow-primary/10 bg-black/20 border border-white/5">
            <img src={logoImg} alt="Karma Logo" className="h-full w-full object-cover" />
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col"
            >
              <span className="text-xl font-extrabold tracking-tight text-[#E2E8F0] flex items-center">
                KARMA
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[#94A3B8] font-semibold">
                365 2.0
              </span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto p-3 pt-4">
        {mainNavItems.map((item) => {
          const isActive = location.pathname === item.href
          const Icon = item.icon

          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onCloseMobile}
              className="group relative flex items-center"
            >
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-[#FFB000]/10 text-[#FFB000]'
                    : 'text-[#94A3B8] hover:bg-[#21262D] hover:text-[#E2E8F0]'
                )}
              >
                {/* Gold Left Border for Active */}
                {isActive && (
                  <motion.div
                    layoutId="activeBorder"
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 rounded-r-full bg-gradient-to-b from-[#FFB000] to-[#FF8C00]"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}

                {/* Icon */}
                <Icon
                  className={cn(
                    'h-5 w-5 flex-shrink-0 transition-colors duration-200',
                    isActive ? 'text-[#FFB000]' : 'group-hover:text-[#FFB000]'
                  )}
                />

                {/* Label */}
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative z-10 truncate"
                  >
                    {item.name}
                  </motion.span>
                )}

                {/* Active Background */}
                {isActive && (
                  <motion.div
                    layoutId="activeBackground"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#FFB000]/5 to-transparent"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-[#21262D] p-3 space-y-1.5">
        {/* Settings */}
        {bottomNavItems.map((item) => {
          const isActive = location.pathname === item.href
          const Icon = item.icon

          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onCloseMobile}
              className="group relative flex items-center"
            >
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  'relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-[#FFB000]/10 text-[#FFB000]'
                    : 'text-[#94A3B8] hover:bg-[#21262D] hover:text-[#E2E8F0]'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="settingsActiveBorder"
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 rounded-r-full bg-gradient-to-b from-[#FFB000] to-[#FF8C00]"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}

                <Icon
                  className={cn(
                    'h-5 w-5 flex-shrink-0 transition-colors duration-200',
                    isActive ? 'text-[#FFB000]' : 'group-hover:text-[#FFB000]'
                  )}
                />

                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative z-10"
                  >
                    {item.name}
                  </motion.span>
                )}
              </motion.div>
            </Link>
          )
        })}

        {/* Theme Toggle */}
        <motion.button
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.98 }}
          onClick={onToggleTheme}
          className={cn(
            'relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200',
            'text-[#94A3B8] hover:bg-[#21262D] hover:text-[#E2E8F0] cursor-pointer'
          )}
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-5 w-5 flex-shrink-0 transition-colors duration-200 group-hover:text-[#FFB000]" />
          ) : (
            <Moon className="h-5 w-5 flex-shrink-0 transition-colors duration-200 group-hover:text-[#FFB000]" />
          )}
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10"
            >
              {resolvedTheme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </motion.span>
          )}
        </motion.button>

        {/* Logout Button */}
        <motion.button
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.98 }}
          onClick={logout}
          className={cn(
            'relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200',
            'text-[#94A3B8] hover:bg-red-500/10 hover:text-red-400 cursor-pointer'
          )}
        >
          <LogOut className="h-5 w-5 flex-shrink-0 transition-colors duration-200" />
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10"
            >
              Sign Out
            </motion.span>
          )}
        </motion.button>

        {/* Collapse Toggle (Desktop Only) */}
        <button
          onClick={onToggleCollapse}
          className={cn(
            'relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200',
            'text-[#94A3B8] hover:bg-[#21262D] hover:text-[#E2E8F0] cursor-pointer'
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5 flex-shrink-0 transition-colors duration-200" />
          ) : (
            <ChevronLeft className="h-5 w-5 flex-shrink-0 transition-colors duration-200" />
          )}
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10"
            >
              Collapse
            </motion.span>
          )}
        </button>
      </div>
    </div>
  )
}

export default Sidebar