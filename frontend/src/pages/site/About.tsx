import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Loading } from '../../components/Common'
import { useApp } from '../../context/AppContext'

export function About() {
  const { settings } = useApp()
  if (!settings) return <Loading />

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <section className="rounded-2xl bg-white p-6 shadow-sm md:col-span-1">
        {settings.avatar ? (
          <img
            src={settings.avatar}
            alt={settings.aboutName || '博主头像'}
            className="h-24 w-24 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-200 text-2xl text-slate-500">
            {settings.aboutName?.slice(0, 1) || '博'}
          </div>
        )}
        <h1 className="mt-5 text-xl font-medium">{settings.aboutName || '博主'}</h1>
        <p className="mt-2 text-sm text-slate-600">{settings.tagline}</p>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm md:col-span-2">
        <h2 className="text-lg font-medium">关于我</h2>
        <div className="md-body mt-4">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {settings.aboutContent || '博主还没有填写介绍。'}
          </ReactMarkdown>
        </div>

        <h2 className="mt-10 text-lg font-medium">联系方式</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {settings.contactEmail && (
            <li>
              <a className="text-blue-600 hover:underline" href={`mailto:${settings.contactEmail}`}>
                邮箱：{settings.contactEmail}
              </a>
            </li>
          )}
          {settings.githubUrl && (
            <li>
              <a
                className="text-blue-600 hover:underline"
                href={settings.githubUrl}
                target="_blank"
                rel="noreferrer"
              >
                GitHub：{settings.githubUrl}
              </a>
            </li>
          )}
          {settings.contacts.map((contact) => (
            <li key={contact.id}>
              <a
                className="text-blue-600 hover:underline"
                href={contact.url}
                target="_blank"
                rel="noreferrer"
              >
                {contact.label}：{contact.url}
              </a>
            </li>
          ))}
          {!settings.contactEmail && !settings.githubUrl && settings.contacts.length === 0 && (
            <li className="text-slate-500">暂无联系方式</li>
          )}
        </ul>
      </section>
    </div>
  )
}
