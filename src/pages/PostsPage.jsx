import { useSearchParams } from 'react-router-dom'
import PageHead from '../components/PageHead'
import PostListSection from '../components/PostListSection'
import PostAside from '../components/PostAside'
import { usePageMeta } from '../hooks/usePageMeta'

export default function PostsPage() {
  usePageMeta({ title: '文章', description: '技術與專案相關文章，可依分類或標籤篩選。' })
  const [params] = useSearchParams()
  const tag = params.get('tag') ?? ''

  return (
    <>
      <PageHead title="文章" intro="技術與專案相關文章，可依分類或標籤篩選。" />
      <div className="with-aside">
        <PostListSection key={tag} initialTag={tag} />
        <PostAside />
      </div>
    </>
  )
}
