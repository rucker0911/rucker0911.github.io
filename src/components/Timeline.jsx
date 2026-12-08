import { Fragment, useState } from 'react'
import { PROFILE_JOBS, PROFILE_PROJECTS } from '../lib/profile'
import { barPosition, formatPeriod, yearsBetween } from '../lib/timeline'
import { useMediaQuery } from '../hooks/useMediaQuery'
import ProjectDetail from './ProjectDetail'
import './Timeline.css'

const GROUPS = PROFILE_JOBS.map((job) => ({
  job,
  rows: PROFILE_PROJECTS.filter((project) => project.job === job.id),
}))

export default function Timeline() {
  const [currentId, setCurrentId] = useState('signalctl')
  const narrow = useMediaQuery('(max-width: 600px)')
  const now = new Date()
  const years = yearsBetween(PROFILE_JOBS, now)
  const current = GROUPS.flatMap((group) => group.rows).find((row) => row.id === currentId)

  return (
    <div className="panel timeline" style={{ '--years': years.length }}>
      <div className="timeline__row timeline__axis" aria-hidden="true">
        <span />
        <span className="timeline__years">
          {years.map((year) => <span key={year}>{year}</span>)}
        </span>
      </div>
      {GROUPS.map(({ job, rows }) => (
        <section key={job.id}>
          <h3 className="timeline__job">
            {job.company}
            <span>{job.title}，{formatPeriod(job)}</span>
          </h3>
          {rows.map((row) => {
            const { left, width } = barPosition(row, years, now)
            return (
              <Fragment key={row.id}>
                <button
                  type="button"
                  className="timeline__row timeline__pick"
                  aria-pressed={row.id === currentId}
                  aria-label={`${row.name}，${formatPeriod(row)}`}
                  onClick={() => setCurrentId(row.id)}
                >
                  <span className="timeline__label">{row.name}</span>
                  <span className="timeline__track">
                    <span
                      className={`timeline__bar${row.end ? '' : ' is-ongoing'}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                  </span>
                </button>
                {narrow && row.id === currentId && <ProjectDetail project={row} />}
              </Fragment>
            )
          })}
        </section>
      ))}
      {!narrow && <ProjectDetail project={current} />}
    </div>
  )
}
