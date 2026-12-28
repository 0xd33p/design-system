# TDB UI

`@tdb/ui` is a React 19 design system for React and Next.js apps. It ships plain CSS with CSS Modules, CSS custom property tokens, and [Base UI](https://base-ui.com) for accessible interactive behavior. No Tailwind, no shadcn/ui.

The package is currently `"private": true` in `packages/ui/package.json` so it cannot be published accidentally while at `0.1.0`. Remove that flag only when a registry target is chosen.

## Workspace layout

```text
packages/ui                 @tdb/ui library build (ESM, d.ts, styles.css)
apps/docs                   Storybook 11 docs, interaction tests, a11y addon
apps/fixtures/react-vite    React + Vite consumer smoke app
apps/fixtures/next-app      Next App Router consumer smoke app
scripts/                    a11y, packed-tarball, and fixture browser checks
```

## Commands

Run from the repository root. Order matters: fixtures and Storybook consume `@tdb/ui` through its built `dist` exports.

| Command | Purpose |
| --- | --- |
| `bun install` | Install workspace dependencies |
| `bun run build` | Build `@tdb/ui`: per-module ESM, `.d.ts`, `dist/styles.css` |
| `bun run lint` | Oxlint |
| `bun run typecheck` | Typecheck scripts and all workspaces |
| `bun run build-storybook` | Build static Storybook into `apps/docs/storybook-static` |
| `bun run storybook` | Storybook dev server on port `6106` |
| `bun run test:storybook` | Storybook 11 test runner: play functions and a11y addon |
| `bun run test:a11y` | Built Storybook checked with Playwright + axe in light and dark |
| `bun run test:pack` | Pack `@tdb/ui`, install the tarball in a temp app, SSR + Vite build it |
| `bun run build:fixtures` | Build the React and Next consumer fixtures |
| `bun run fixtures:check` | Serve both fixtures, verify styles/forms/dialog with Playwright, save screenshots under `/tmp/opencode/design-system/screenshots` |

Playwright Chromium is required for browser checks: `bunx playwright install chromium`.

## Consuming `@tdb/ui`

Import the stylesheet once in your app entry (or root layout), then import components from the package root or subpaths (`@tdb/ui/button`, `@tdb/ui/input`, `@tdb/ui/field`, `@tdb/ui/dialog`).

```tsx
import '@tdb/ui/styles.css'
import { Button, Dialog, DialogClose, Field, Input } from '@tdb/ui'

export function SignInForm({ emailError }: { emailError?: string }) {
  return (
    <form>
      <Field
        id="email"
        label="Email address"
        description="We use this only for account notifications."
        error={emailError}
        required
      >
        <Input type="email" autoComplete="email" />
      </Field>
      <Button type="submit">Continue</Button>
      <Dialog
        trigger={<Button variant="secondary">Invite a teammate</Button>}
        title="Invite a teammate"
        description="They will receive an email with a link to this workspace."
        footer={
          <>
            <DialogClose render={<Button variant="secondary">Cancel</Button>} />
            <Button>Send invite</Button>
          </>
        }
      >
        <p>Invitations expire after seven days.</p>
      </Dialog>
    </form>
  )
}
```

### Theming

`@tdb/ui/styles.css` includes primitive and semantic tokens, a small reset, and component styles in `@layer tdb.reset, tdb.base, tdb.components`. Light tokens live on `:root`; dark tokens apply when an ancestor has `data-theme="dark"`. Set the attribute on `<html>`:

```ts
document.documentElement.dataset.theme = 'dark'
```

Add `class="tdb-root"` to the app root if you want the system font, text color, and background from tokens. Component CSS only consumes semantic tokens (`--tdb-color-*`, `--tdb-space-*`, `--tdb-radius-*`, `--tdb-shadow-*`, `--tdb-text-*`); override those tokens to customize a theme.

### Components

- `Button`: variants `primary | secondary | ghost | danger`, sizes `sm | md | lg | icon`, `loading`, `disabled`, native button props. Pass `render` to swap the element, for example `render={<a href="/docs" />}` or `render={<Link href="/docs" />}`. The `render` target receives the shared button classes and ARIA state; `type` is not forwarded.
- `Input`: native input, sizes `sm | md | lg`, `invalid` (sets `aria-invalid` and `data-invalid`), native input props.
- `Field`: server-safe layout that requires an explicit `id` and wires the label and single child control. It injects `id`, `required`, `aria-invalid`, and a merged `aria-describedby` (`<id>-description`, `<id>-error`) into the child via `cloneElement`; `children` must accept those props, as `Input` and native `<input>` do. No `useId` or client boundary is needed.
- `Dialog`: Base UI dialog with trigger, portal, backdrop, popup, title, description, close button, footer, sizes `sm | md | lg`, and optional controlled `open` / `onOpenChange`. `DialogClose` closes the dialog and accepts `render` to wrap a `Button`.

## Next.js App Router

`@tdb/ui` builds per-module outputs with no `next/*` imports. Only interactive modules carry `"use client"`: currently `components/Dialog/Dialog.js`. `Button`, `Input`, and `Field` have no directive and render in Server Components; the Next fixture prerenders them in `app/page.tsx`.

- Import `@tdb/ui/styles.css` once in `app/layout.tsx`.
- Use `Button`, `Input`, and `Field` directly in Server Components. Event handlers still require a Client Component.
- Render `Dialog` (and event-driven controls) from a file marked `"use client"`.
- For links, pass a Next `Link` through `Button`'s `render` prop: `<Button variant="secondary" render={<Link href="/settings" />}>Settings</Button>`. A dedicated `@tdb/ui/next` adapter is not needed for this and remains an option if more Next-specific behavior is added later.

## Adding a component

1. Create `packages/ui/src/components/Name/` with `Name.tsx`, `Name.module.css`, and `index.ts`.
2. Style with CSS Modules inside `@layer tdb.components`; use only semantic `--tdb-*` tokens, never hex/rgb literals.
3. Add `"use client"` only if the module uses hooks, context, or interactive Base UI primitives. Keep server-safe components free of hooks and effects.
4. Export the component and its types from `src/index.ts`; add a subpath in `packages/ui/package.json` `exports` if it should be importable directly.
5. Add CSF stories under `apps/docs/src/stories/` covering states and interactions, then run `bun run lint`, `bun run typecheck`, `bun run build-storybook`, `bun run test:storybook`, and `bun run test:a11y`.

## Commits

Commit headers follow `<icon> <action> <result> <related>` (for example `✨ Initialize TDB UI design system`), are at most 60 characters, and start with one of the allowed icons: `✨ 🐛 🚑 📝 ♻️ 🎨 ⚡ ✅ 🔧 📦 👷 ⏪ 🔥`. Commitlint enforces this through the Lefthook `commit-msg` hook; run `bunx lefthook install` after cloning.
