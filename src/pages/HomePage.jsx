import { Link } from 'react-router-dom'
import Topology from '../components/Topology'
import StreetSigns from '../components/StreetSigns'
import ProjectCard from '../components/ProjectCard'
import { PROFILE_HEADLINE, PROFILE_INTRO, PROFILE_PROJECTS } from '../lib/profile'
import { usePageMeta } from '../hooks/usePageMeta'
import { useMediaQuery } from '../hooks/useMediaQuery'

const PROJECT_LIMIT = 4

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
      <h2 className="page__heading">最近的專案</h2>
      <div className="projects projects--home">
        {PROFILE_PROJECTS.slice(0, PROJECT_LIMIT).map((project) => <ProjectCard key={project.id} project={project} />)}
      </div>
      <p><Link to="/projects" className="page__more">看全部專案</Link></p>
    </>
  )
}
