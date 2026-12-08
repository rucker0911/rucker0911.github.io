/* eslint-disable react/prop-types */
import { formatPeriod } from '../lib/timeline'

export default function NodeProjects({ title, projects, onPick }) {
  return (
    <ul className="topology__matches" aria-label={`用到${title}的專案`}>
      {projects.map((project) => (
        <li key={project.id}>
          <button type="button" className="topology__match" onClick={() => onPick(project)}>
            <strong>{project.name}</strong>
            <span className="project-detail__period">{formatPeriod(project)}</span>
            <span className="topology__summary">{project.summary}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
