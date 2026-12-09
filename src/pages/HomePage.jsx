import { Link } from 'react-router-dom'
import Topology from '../components/Topology'
import StreetSigns from '../components/StreetSigns'
import PostListCard from '../components/PostListCard'
import { getAllPosts } from '../lib/posts'
import { PROFILE_HEADLINE, PROFILE_INTRO } from '../lib/profile'
import { usePageMeta } from '../hooks/usePageMeta'
import { useMediaQuery } from '../hooks/useMediaQuery'

const LATEST_LIMIT = 5

export default function HomePage() {
  usePageMeta()
  // 窄版簡介卡片佔滿整行，號誌改站在簡介上方才露得出來
  const narrow = useMediaQuery('(max-width: 1139px)')
  const street = (
    <div className="street-ground">
      <StreetSigns />
    </div>
  )

  return (
    <>
      <h1 className="page__headline">
        {PROFILE_HEADLINE.map((phrase) => <span key={phrase}>{phrase}</span>)}
      </h1>
      {narrow && street}
      <p className="page__intro">
        {PROFILE_INTRO.map((line) => <span key={line}>{line}</span>)}
      </p>
      {!narrow && street}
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
