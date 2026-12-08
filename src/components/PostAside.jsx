/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import { getAllPosts, getTags } from '../lib/posts'
import TableOfContents from './TableOfContents'
import './PostAside.css'

const RECENT_LIMIT = 5
const TAG_LIMIT = 10

export default function PostAside({ currentSlug, headings = [] }) {
  const posts = getAllPosts()
  const recent = posts.filter((post) => post.slug !== currentSlug).slice(0, RECENT_LIMIT)

  return (
    <aside className="post-aside">
      {headings.length > 0 && (
        <section>
          <h2>目錄</h2>
          <TableOfContents headings={headings} />
        </section>
      )}
      <section>
        <h2>最近文章</h2>
        <ul>
          {recent.map((post) => (
            <li key={post.slug}><Link to={`/post/${post.slug}`}>{post.title}</Link></li>
          ))}
        </ul>
      </section>
      <section>
        <h2>常用標籤</h2>
        <div className="post-aside__tags">
          {getTags(posts).slice(0, TAG_LIMIT).map((tag) => (
            <Link key={tag} to={`/posts?tag=${encodeURIComponent(tag)}`}>{tag}</Link>
          ))}
        </div>
      </section>
    </aside>
  )
}
