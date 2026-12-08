import { Link } from 'react-router-dom'
import { PROFILE_JOBS, PROFILE_NODES, PROFILE_PROJECTS } from '../lib/profile'
import { formatPeriod } from '../lib/timeline'
import { usePageMeta } from '../hooks/usePageMeta'
import './ProjectsPage.css'

const SECTIONS = [['problem', '問題'], ['approach', '做法'], ['result', '結果']]

export default function ProjectsPage() {
  usePageMeta({ title: '專案', description: '設備監控平台、部署驗收自動化、號誌控制系統、動態號控、道路安全 CMS 整合等專案紀錄。' })

  return (
    <>
      <h1 className="page__title">專案</h1>
      <p className="page__intro">每個專案要解決什麼、我怎麼做，以及資料經過哪些元件</p>
      <div className="projects">
        {PROFILE_PROJECTS.map((project) => (
          <article key={project.id} className="panel project is-clickable">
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
                {project.path.map((id) => <li key={id}>{PROFILE_NODES[id][0]}</li>)}
              </ol>
            )}
            <p className="project__stack">{project.stack.join(' / ')}</p>
            <Link to={`/post/${project.post}`} className="card-link" aria-label={`詳細閱讀：${project.name}`}>詳細閱讀</Link>
          </article>
        ))}
      </div>
    </>
  )
}
