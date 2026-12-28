'use client'

import { useState, type FormEvent } from 'react'
import { Button, Dialog, DialogClose, Field, Input } from '@0xd33p/ui'

export function InteractiveDemo() {
  const [name, setName] = useState('')
  const [savedName, setSavedName] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSavedName(name.trim() || 'Ada Lovelace')
  }

  function resetForm() {
    setName('')
    setSavedName(null)
  }

  return (
    <section className="panel" aria-labelledby="interactive-title">
      <h2 id="interactive-title">Client Component</h2>
      <p className="panel-copy">
        Interactive state and the Base UI dialog live in a client module.
      </p>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field
          id="display-name"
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
        <div className="row">
          <Button type="submit">Save name</Button>
          <Button type="reset" variant="ghost" onClick={resetForm}>
            Reset
          </Button>
        </div>
        {savedName ? (
          <p className="status" role="status">
            Saved profile for {savedName}.
          </p>
        ) : null}
      </form>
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
            Invitations expire after seven days. You can resend an invitation at
            any time from the members page.
          </p>
        </Dialog>
      </div>
    </section>
  )
}
