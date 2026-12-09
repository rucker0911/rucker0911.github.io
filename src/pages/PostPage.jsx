/* eslint-disable react/prop-types */
import { useCallback, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import PostAside from '../components/PostAside'
import PageHead from '../components/PageHead'
import ReadingProgress from '../components/ReadingProgress'
import TableOfContents from '../components/TableOfContents'
import { getPostBySlug } from '../lib/posts'
import { getHeadings } from '../lib/toc'
import { usePageMeta } from '../hooks/usePageMeta'
import './PostPage.css'

const anchored = (Tag) =>
  function Heading({ node, ...props }) {
    return <Tag id={`h-${node.position.start.line}`} {...props} />
  }

// 窄螢幕時表格在容器內橫向捲動，不撐開版面
function Table({ node, ...props }) {
  return (
    <div className="post-page__table" tabIndex={0} role="region" aria-label="表格，可左右捲動">
      <table {...props} />
    </div>
  )
}

const MARKDOWN_COMPONENTS = { h2: anchored('h2'), h3: anchored('h3'), table: Table }

export default function PostPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const post = slug ? getPostBySlug(slug) : null
  const headings = useMemo(() => getHeadings(post?.body ?? ''), [post])

  usePageMeta({
    title: post?.title,
    description: post?.excerpt || undefined,
    image: post?.image || undefined,
  })

  const handleBack = useCallback(() => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/posts')
    }
  }, [navigate])

  const back = (
    <PageHead>
      <button type="button" className="post-page__back" onClick={handleBack}>← 返回</button>
    </PageHead>
  )

  if (!post) {
    return (
      <>
        {back}
        <div className="post-page">
          <p className="post-page__not-found">找不到該文章</p>
        </div>
      </>
    )
  }

  return (
    <>
      <ReadingProgress />
      {back}
      <div className="with-aside">
        <article className="post-page">
          {post.image && (
            <div className="post-page__cover">
              <img src={post.image} alt="" className="post-page__cover-img" decoding="async" loading="eager" />
            </div>
          )}
          <header className="post-page__header">
            <h1 className="post-page__title">{post.title}</h1>
            <div className="post-page__meta">
              {post.date && <span>{post.date}</span>}
              {post.category && <span>{post.category}</span>}
              {post.tags.length > 0 && (
                <span className="post-page__tags">
                  {post.tags.map((t) => (
                    <span key={t} className="post-page__tag">{t}</span>
                  ))}
                </span>
              )}
            </div>
          </header>
          {headings.length > 0 && (
            <details className="toc-inline" key={slug}>
              <summary>目錄</summary>
              <TableOfContents headings={headings} />
            </details>
          )}
          <div className="post-page__body">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={MARKDOWN_COMPONENTS}>
              {post.body}
            </ReactMarkdown>
          </div>
        </article>
        <PostAside currentSlug={slug} headings={headings} />
      </div>
    </>
  )
}
