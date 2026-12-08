import { Link } from 'react-router-dom'
import PageHead from '../components/PageHead'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFoundPage() {
  usePageMeta({ title: '404 找不到頁面' })
  return (
    <>
      <PageHead title="404" />
      <div className="panel">
        <p>找不到這個頁面。</p>
        <p><Link to="/">回首頁</Link></p>
      </div>
    </>
  )
}
