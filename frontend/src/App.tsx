import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { DashboardPage } from '@/pages/DashboardPage'
import { TopicsPage } from '@/pages/TopicsPage'
import { MajorTopicsPage } from '@/pages/MajorTopicsPage'
import { TopicDetailPage } from '@/pages/TopicDetailPage'
import { AIInsightsPage } from '@/pages/AIInsightsPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { FavoritesPage } from '@/pages/FavoritesPage'
import { RecentActivityPage } from '@/pages/RecentActivityPage'
import { TasksPage } from '@/pages/TasksPage'
import { LoginPage } from '@/pages/LoginPage'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { ErrorBoundary } from '@/components/ErrorBoundary'

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />

              {/* Protected Routes (Wrapped in ProtectedRoute guard and standard Layout component) */}
              <Route element={<ProtectedRoute />}>
                <Route
                  path="/*"
                  element={
                    <Layout>
                      <Routes>
                        <Route path="/" element={<DashboardPage />} />
                        <Route path="/topics" element={<TopicsPage />} />
                        <Route path="/major-topics" element={<MajorTopicsPage />} />
                        <Route path="/topics/:id" element={<TopicDetailPage />} />
                        <Route path="/ai-insights" element={<AIInsightsPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/favorites" element={<FavoritesPage />} />
                        <Route path="/recent" element={<RecentActivityPage />} />
                        <Route path="/tasks" element={<TasksPage />} />
                      </Routes>
                    </Layout>
                  }
                />
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App