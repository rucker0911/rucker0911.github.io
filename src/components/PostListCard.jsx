/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import './PostListSection.css'

const CARD_TAG_LIMIT = 5

export default function PostListCard({ post }) {
  return (
    <li className="home__list-item">
      <Link
        to={`/post/${post.slug}`}
        className={`home__list-link${post.image ? ' home__list-link--thumb' : ''}`}
      >
        {post.image && (
          <span className="home__list-thumb-wrap" aria-hidden="true">
            <img src={post.image} alt="" className="home__list-thumb" loading="lazy" decoding="async" />
          </span>
        )}
        <span className="home__list-text">
          <span className="home__list-title">{post.title}</span>
          {post.excerpt && <p className="home__list-excerpt">{post.excerpt}</p>}
          <span className="home__list-meta">
            <span>{post.date}</span>
            {post.category && <span>{post.category}</span>}
          </span>
          {post.tags && post.tags.length > 0 && (
            <span className="home__list-tags">
              {post.tags.slice(0, CARD_TAG_LIMIT).map((t) => (
                <span key={t} className="home__list-tag">
                  {t}
                </span>
              ))}
            </span>
          )}
        </span>
      </Link>
    </li>
  )
}
