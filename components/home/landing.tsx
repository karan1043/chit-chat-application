import { Database, Languages, MonitorSmartphone, Type, Users } from 'lucide-react'
import { Brand } from '@/components/brand'
import { NameForm } from '@/components/home/name-form'

const features = [
  {
    icon: Users,
    title: 'Rooms of up to 20',
    text: 'Create a room, share a 6-character code, and your whole team is in.',
  },
  {
    icon: MonitorSmartphone,
    title: 'Laptop and phone',
    text: 'Works in any browser. One person on a desktop, another on mobile, same live room.',
  },
  {
    icon: Type,
    title: 'Text only, by design',
    text: 'No emojis, no stickers, no noise. Just clear professional conversation.',
  },
  {
    icon: Languages,
    title: 'Any language',
    text: 'English, Hindi, Hinglish and every other script render correctly.',
  },
  {
    icon: Database,
    title: 'History is saved',
    text: 'Every message is stored in a Postgres database so nothing gets lost.',
  },
]

export function Landing({ next, inviteCode }: { next?: string; inviteCode?: string }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <Brand />
        <span className="hidden text-sm text-muted-foreground sm:inline">
          Professional group messaging
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-5 pb-16 pt-6 lg:flex-row lg:items-center lg:gap-16 lg:pt-0">
        <section className="flex flex-1 flex-col gap-8">
          <div className="flex flex-col gap-4">
            <p className="text-sm font-medium text-primary">Chit Chat</p>
            <h1 className="max-w-xl text-balance text-4xl font-semibold tracking-tight md:text-5xl">
              Focused group chat for teams that mean business.
            </h1>
            <p className="max-w-lg text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
              Real-time rooms where up to 20 people talk in plain text from any device, in any
              language, with every message kept on record.
            </p>
          </div>

          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {features.map((f) => (
              <li key={f.title} className="flex gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border bg-card">
                  <f.icon className="size-4 text-primary" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-sm font-medium">{f.title}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="Join Chit Chat"
          className="w-full rounded-2xl border bg-card p-6 shadow-sm md:p-8 lg:max-w-md"
        >
          <NameForm next={next} inviteCode={inviteCode} />
        </section>
      </main>

      <footer className="border-t">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-muted-foreground">
          Chit Chat. Built with Next.js and Neon Postgres.
        </p>
      </footer>
    </div>
  )
}
