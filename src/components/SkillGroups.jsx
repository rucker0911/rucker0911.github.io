import { PROFILE_SKILL_GROUPS } from '../lib/profile'

export default function SkillGroups() {
  return (
    <dl className="facts">
      {PROFILE_SKILL_GROUPS.map(({ name, items }) => (
        <div key={name} style={{ display: 'contents' }}>
          <dt>{name}</dt>
          <dd>{items.join('、')}</dd>
        </div>
      ))}
    </dl>
  )
}
