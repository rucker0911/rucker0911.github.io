import Timeline from '../components/Timeline'
import SkillGroups from '../components/SkillGroups'
import { PROFILE_BIO_SHORT, PROFILE_BIO, PROFILE_EDUCATION } from '../lib/profile'
import { formatPeriod } from '../lib/timeline'
import { usePageMeta } from '../hooks/usePageMeta'

export default function AboutPage() {
  usePageMeta({ title: '關於', description: PROFILE_BIO_SHORT })
  return (
    <>
      <h1 className="page__title">關於</h1>
      <p className="panel">{PROFILE_BIO}</p>
      <h2 className="page__heading">經歷</h2>
      <Timeline />
      <h2 className="page__heading">學歷</h2>
      <p className="panel">{PROFILE_EDUCATION.school} {PROFILE_EDUCATION.degree}，{formatPeriod(PROFILE_EDUCATION)}</p>
      <h2 className="page__heading">技能</h2>
      <div className="panel"><SkillGroups /></div>
    </>
  )
}
