/* eslint-disable react/prop-types */
import { formatPeriod } from '../lib/timeline'
import './ProjectMatches.css'

export default function ProjectMatches({ title, projects, onPick }) {
  return (
    <ul className="project-matches" aria-label={`用到${title}的專案`}>
      {projects.map((project) => (
        <li key={project.id}>
          <button type="button" className="project-matches__item" onClick={() => onPick(project)}>
            <strong>{project.name}</strong>
            <span className="project-detail__period">{formatPeriod(project)}</span>
            <span className="project-matches__summary">{project.summary}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
