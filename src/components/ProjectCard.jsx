/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import { PROFILE_JOBS, PROFILE_NODES } from '../lib/profile'
import { formatPeriod, formatStack } from '../lib/timeline'
import { useInView } from '../hooks/useInView'
import { useMediaQuery } from '../hooks/useMediaQuery'

const SECTIONS = [['problem', '問題'], ['approach', '做法'], ['result', '結果']]
const SCREEN_CENTER = { rootMargin: '-45% 0px -45% 0px', once: false }

export default function ProjectCard({ project }) {
  const [ref, centered] = useInView(SCREEN_CENTER)
  const touch = useMediaQuery('(hover: none)')

  return (
    <article ref={ref} className={`panel project is-clickable${touch && centered ? ' is-active' : ''}`}>
      <h2>{project.name}</h2>
      <p className="project__meta">
        <span>{PROFILE_JOBS.find((job) => job.id === project.job).company}</span>
        <span className="project__period">{formatPeriod(project)}</span>
      </p>
      <dl className="project__case">
        {SECTIONS.filter(([key]) => project[key]).map(([key, label]) => (
          <div key={key} style={{ display: 'contents' }}>
            <dt>{label}</dt>
            <dd>{project[key]}</dd>
          </div>
        ))}
      </dl>
      {project.path.length > 0 && (
        <ol className="project__path" aria-label="資料流向">
          {project.path.map((id, step) => (
            <li key={id} style={{ '--step': step }}><span>{PROFILE_NODES[id][0]}</span></li>
          ))}
        </ol>
      )}
      <p className="project__stack">{formatStack(project.stack)}</p>
      <Link to={`/post/${project.post}`} className="card-link" aria-label={`詳細閱讀：${project.name}`}>詳細閱讀</Link>
    </article>
  )
}
