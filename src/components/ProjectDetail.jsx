/* eslint-disable react/prop-types */
import { Link } from 'react-router-dom'
import { formatPeriod, formatStack } from '../lib/timeline'

export default function ProjectDetail({ project }) {
  return (
    <div className={`project-detail${project.post ? ' is-clickable' : ''}`} aria-live="polite">
      <strong>{project.name}</strong>
      <span className="project-detail__period">{formatPeriod(project)}</span>
      <p>{project.summary}</p>
      {project.stack && <p>{formatStack(project.stack)}</p>}
      {project.post && <Link to={`/post/${project.post}`} className="card-link">詳細閱讀</Link>}
    </div>
  )
}
