import Link from 'next/link'
import { Button, Field, Input } from '@0xd33p/ui'
import { InteractiveDemo } from './components/InteractiveDemo'
import { ThemeToggle } from './components/ThemeToggle'

export default function HomePage() {
  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">@0xd33p/ui · Next App Router</p>
          <h1>Server-rendered components, client interactions</h1>
          <p className="lede">
            Button, Input, and Field render in this Server Component. Dialog and
            stateful examples live behind a client boundary.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <section className="panel" aria-labelledby="server-title">
        <h2 id="server-title">Server Component</h2>
        <p className="panel-copy">
          These controls are rendered on the server without a client directive
          on their modules.
        </p>
        <div className="row">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </div>
        <div className="row">
          <Button
            variant="secondary"
            render={<Link href="#interactive-title" />}
          >
            Jump to interactive demo
          </Button>
          <Button
            variant="ghost"
            size="sm"
            render={<a href="#server-title" />}
          >
            Anchor via render
          </Button>
        </div>
        <div className="form">
          <Field
            id="server-email"
            label="Email address"
            description="Rendered by a Server Component with wired label and description."
            required
          >
            <Input
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </Field>
          <Field
            id="server-slug"
            label="Workspace slug"
            description="Lowercase letters and dashes only."
            error="Workspace slug is already taken."
          >
            <Input defaultValue="tdb core" />
          </Field>
        </div>
      </section>

      <InteractiveDemo />
    </main>
  )
}
