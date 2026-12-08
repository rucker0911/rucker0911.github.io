import { useSearchParams } from 'react-router-dom'
import PostListSection from '../components/PostListSection'
import PostAside from '../components/PostAside'
import { usePageMeta } from '../hooks/usePageMeta'

export default function PostsPage() {
  usePageMeta({ title: '文章', description: '技術與專案相關文章，可依分類或標籤篩選。' })
  const [params] = useSearchParams()
  const tag = params.get('tag') ?? ''

  return (
    <div className="with-aside">
      <div>
        <h1 className="page__title">文章</h1>
        <p className="page__intro">技術與專案相關文章，可依分類或標籤篩選。</p>
        <PostListSection key={tag} initialTag={tag} />
      </div>
      <PostAside />
    </div>
  )
}
