import { CONTACT_EMAIL, T } from './texts'

export default function ClientAreaNotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">
        {T.notFound.title}
      </h1>
      <p className="mt-3 text-base text-ink-muted">{T.notFound.body}</p>
      <p className="mt-6 text-sm">
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-coral underline">
          {CONTACT_EMAIL}
        </a>
      </p>
    </main>
  )
}
