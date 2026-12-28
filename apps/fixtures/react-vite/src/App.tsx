import { useState, type FormEvent } from 'react'
import {
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  Field,
  Input,
  Textarea,
} from '@0xd33p/ui'
import { ThemeToggle } from './ThemeToggle'

export function App() {
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [savedName, setSavedName] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSavedName(name.trim() || 'Ada Lovelace')
  }

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">@0xd33p/ui · React + Vite</p>
          <h1>Design system in practice</h1>
          <p className="lede">
            Buttons, inputs, textareas, checkboxes, fields, and dialogs built
            with semantic tokens and accessible primitives.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <section className="panel" aria-labelledby="buttons-title">
        <h2 id="buttons-title">Buttons</h2>
        <div className="row">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </div>
        <div className="row">
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" render={<a href="#form-title" />}>
            Anchor via render
          </Button>
        </div>
      </section>

      <section className="panel" aria-labelledby="form-title">
        <h2 id="form-title">Form</h2>
        <form className="form" onSubmit={handleSubmit} noValidate>
          <Field
            id="name"
            label="Display name"
            description="Shown on comments and shared notes."
            required
          >
            <Input
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setSavedName(null)
              }}
              placeholder="Ada Lovelace"
              autoComplete="name"
            />
          </Field>
          <Field
            id="email"
            label="Email address"
            description="Used for account notifications."
            error="Enter a valid email address."
          >
            <Input type="email" defaultValue="ada@" autoComplete="email" />
          </Field>
          <Field
            id="workspace"
            label="Workspace"
            description="Read-only workspace identifier."
          >
            <Input defaultValue="tdb-core" disabled />
          </Field>
          <Field
            id="note-body"
            label="Note body"
            description="Supports multi-line note content."
          >
            <Textarea
              rows={4}
              placeholder="Write a note..."
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          <fieldset className="checkbox-group">
            <legend>Permissions</legend>
            <Checkbox
              id="permission-monitoring"
              name="permissions"
              value="monitoring:read"
              label="Theo dõi sự kiện"
              description="monitoring:read"
            />
            <Checkbox
              id="permission-admin"
              name="permissions"
              value="admin"
              label="Quản trị viên"
              description="Admin"
            />
            <Checkbox
              id="permission-audit"
              name="permissions"
              value="audit:read"
              label="Kiểm toán"
              description="audit:read"
              disabled
            />
          </fieldset>
          <div className="row">
            <Button type="submit">Save profile</Button>
          </div>
          {savedName ? (
            <p className="status" role="status">
              Saved profile for {savedName}.
            </p>
          ) : null}
        </form>
      </section>

      <section className="panel" aria-labelledby="dialog-title">
        <h2 id="dialog-title">Dialog</h2>
        <div className="row">
          <Dialog
            trigger={<Button variant="secondary">Open dialog</Button>}
            title="Invite a teammate"
            description="They will receive an email with a link to join this workspace."
            footer={
              <>
                <DialogClose
                  render={<Button variant="secondary">Cancel</Button>}
                />
                <Button>Send invite</Button>
              </>
            }
          >
            <p>
              Invitations expire after seven days. You can resend an invitation
              at any time from the members page.
            </p>
          </Dialog>
        </div>
      </section>
    </main>
  )
}
