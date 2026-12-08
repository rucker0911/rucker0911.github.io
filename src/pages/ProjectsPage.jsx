import PageHead from '../components/PageHead'
import ProjectCard from '../components/ProjectCard'
import { PROFILE_PROJECTS } from '../lib/profile'
import { usePageMeta } from '../hooks/usePageMeta'
import './ProjectsPage.css'

export default function ProjectsPage() {
  usePageMeta({ title: '專案', description: '設備監控平台、部署驗收自動化、號誌控制系統、動態號控、道路安全 CMS 整合等專案紀錄。' })

  return (
    <>
      <PageHead title="專案" intro="每個專案要解決什麼、我怎麼做，以及資料經過哪些元件" />
      <div className="projects">
        {PROFILE_PROJECTS.map((project) => <ProjectCard key={project.id} project={project} />)}
      </div>
    </>
  )
}
