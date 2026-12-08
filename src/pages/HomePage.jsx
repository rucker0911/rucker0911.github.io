import { Link } from 'react-router-dom'
import Topology from '../components/Topology'
import PostListCard from '../components/PostListCard'
import { getAllPosts } from '../lib/posts'
import { PROFILE_HEADLINE, PROFILE_INTRO } from '../lib/profile'
import { usePageMeta } from '../hooks/usePageMeta'

const LATEST_LIMIT = 3

export default function HomePage() {
  usePageMeta()

  return (
    <>
      <h1 className="page__headline">
        {PROFILE_HEADLINE.map((phrase) => <span key={phrase}>{phrase}</span>)}
      </h1>
      <p className="page__intro">
        {PROFILE_INTRO.map((line) => <span key={line}>{line}</span>)}
      </p>
      <Topology />
      <h2 className="page__heading">最新文章</h2>
      <ul className="home__list">
        {getAllPosts().slice(0, LATEST_LIMIT).map((post) => (
          <PostListCard key={post.slug} post={post} />
        ))}
      </ul>
      <p><Link to="/posts" className="page__more">看全部文章</Link></p>
    </>
  )
}
