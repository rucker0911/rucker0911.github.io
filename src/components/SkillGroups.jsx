import { Fragment, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PROFILE_PROJECTS, PROFILE_SKILL_GROUPS } from '../lib/profile'
import ProjectMatches from './ProjectMatches'
import './SkillGroups.css'

export default function SkillGroups() {
  const [skill, setSkill] = useState(null)
  const navigate = useNavigate()
  const matches = PROFILE_PROJECTS.filter((project) => project.stack.includes(skill))

  return (
    <>
      <p className="skills__hint" role="status">
        {skill
          ? `「${skill}」用在 ${matches.length} 個專案，點專案看文章；再點一次技能取消`
          : '點選技能查看用在哪些專案'}
      </p>
      <dl className="facts skills">
        {PROFILE_SKILL_GROUPS.map(({ name, items }) => (
          <Fragment key={name}>
            <dt>{name}</dt>
            <dd className="skills__items">
              {items.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="skills__item"
                  aria-pressed={item === skill}
                  onClick={() => setSkill(item === skill ? null : item)}
                >
                  {item}
                </button>
              ))}
            </dd>
            {/* 清單接在所屬分類下方，手機上點了才看得到 */}
            {items.includes(skill) && (
              <dd className="skills__matches">
                <ProjectMatches title={skill} projects={matches} onPick={(project) => navigate(`/post/${project.post}`)} />
              </dd>
            )}
          </Fragment>
        ))}
      </dl>
    </>
  )
}
