import PageHead from '../components/PageHead'
import { PROFILE_CONTACTS } from '../lib/profile'
import { usePageMeta } from '../hooks/usePageMeta'

export default function ContactPage() {
  usePageMeta({ title: '聯絡', description: '透過 Email、GitHub 或 LinkedIn 與曹同和聯繫。' })
  return (
    <>
      <PageHead title="聯絡" />
      <dl className="panel facts">
        {PROFILE_CONTACTS.map(({ label, text, href }) => (
          <div key={label} style={{ display: 'contents' }}>
            <dt>{label}</dt>
            <dd><a href={href} target="_blank" rel="noopener noreferrer">{text}</a></dd>
          </div>
        ))}
      </dl>
    </>
  )
}
