import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import HomePage from './pages/HomePage'
import PostsPage from './pages/PostsPage'
import ProjectsPage from './pages/ProjectsPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import NotFoundPage from './pages/NotFoundPage'
import Sidebar from './components/Sidebar'
import Backdrop from './components/Backdrop'
import ScrollToTopButton from './components/ScrollToTopButton'

// Markdown 與程式碼上色套件較大，進文章內頁才載入
const PostPage = lazy(() => import('./pages/PostPage'))

function App() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, navigationType])

  return (
    <div className="layout">
      <Sidebar />
      <main className={pathname === '/' ? 'content content--home' : 'content'}>
        <Backdrop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/posts" element={<PostsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/post/:slug" element={<Suspense fallback={null}><PostPage /></Suspense>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <ScrollToTopButton />
    </div>
  )
}

export default App
