import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFoundPage() {
  usePageMeta({ title: '404 找不到頁面' })
  return (
    <>
      <h1 className="page__title">404</h1>
      <p className="page__intro">找不到這個頁面。</p>
      <p className="page__intro"><Link to="/" className="page__home">回首頁</Link></p>
    </>
  )
}
