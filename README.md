# TDB UI

`@0xd33p/ui` is a React 19 design system for React and Next.js apps. It ships plain CSS with CSS Modules, CSS custom property tokens, and [Base UI](https://base-ui.com) for accessible interactive behavior. No Tailwind, no shadcn/ui.

The package is published to public npm as `@0xd33p/ui@0.3.0` under the [Apache License 2.0](LICENSE).

> **Purpose & maintenance:** This file is the project front door: what the package is, its feature highlights, quick start, consumption guide, and checks. Keep it short, scannable, and current; update it when user-facing components, stack versions, setup commands, exports, or doc links change, and delete stale lines. Do not duplicate the component and styling contracts, architecture, or acceptance checklist from [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/FEATURES.md](docs/FEATURES.md); link to them instead.

## 🎯 Goal

Build a product-ready React design system (`@0xd33p/ui`) for React and Next.js consumers with world-class accessibility, stability, and operational readiness: safe defaults, clear package boundaries, strong verification, and production-grade tooling and documentation out of the box.

![React](https://img.shields.io/badge/React-19-61dafb?logo=react)
![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite)
![Storybook](https://img.shields.io/badge/Storybook-11-ff4785?logo=storybook)
![Bun](https://img.shields.io/badge/Bun-tooling-fbf0df?logo=bun)

## ✨ Features

| Area | What you get |
| --- | --- |
| 🎨 Components | `Button`, `Input`, `Textarea`, `Checkbox`, `Field`, `Dialog`, and `DialogClose` with typed props, sizes, variants, loading, invalid, checked, and disabled states, custom `render` elements, and accessible Base UI dialog behavior |
| 🌗 Tokens and themes | Primitive and semantic `--tdb-*` custom properties, light tokens on `:root`, dark tokens under `data-theme="dark"`, layered reset/base/component CSS, and CSS Modules with no color literals |
| ⚡ React and Next.js | One versioned package serves React and Next App Router; `Button`, `Input`, `Textarea`, `Checkbox`, and `Field` render from Server Components; `"use client"` appears only in the Dialog module; no `next/*` imports |
| 🧪 Storybook and a11y | Storybook 11 docs with light/dark toolbar, CSF stories and `play` interaction tests, a11y addon, and axe checks for every story in both themes |
| 📦 Consumer fixtures and packaging | React + Vite and Next App Router fixtures at 390px and 1440px, plus a packed-tarball consumer check covering layout, Node SSR, and Vite build |
| 🚀 Releases | Tag-triggered GitHub Actions release workflow that verifies the tag matches the package version, runs every check, and publishes `@0xd33p/ui` to public npm with trusted publishing (OIDC) |
| ✅ Quality gates | Oxlint, strict TypeScript, Vite builds, Playwright browser checks, Lefthook, Commitlint, GitHub Actions |

## 🧱 Tech stack

| Layer | Stack |
| --- | --- |
| Library | React 19.3, TypeScript 7.1, Vite 8.4 library mode, `@base-ui/react` 1.10 |
| Styling | Plain CSS, CSS Modules, CSS custom properties, `@layer` cascade layers |
| Documentation | Storybook 11.1, CSF stories, Storybook test runner (Vitest browser + Playwright), axe |
| Consumers | React + Vite fixture, Next 16.5 App Router fixture |
| Tooling | Bun workspaces, Oxlint, Playwright, Lefthook, Commitlint, GitHub Actions, npm trusted publishing |

## 🚀 Quick start

### Requirements

- Bun
- Playwright Chromium for browser checks: `bunx playwright install chromium`

### Install and build

Run from the repository root. Order matters: Storybook, fixtures, and checks consume `@0xd33p/ui` through its built `dist` exports.

```sh
bun install
bun run build
```

### Storybook

```sh
bun run storybook
```

Open <http://localhost:6106>.

### Consumer fixtures

```sh
bun run build
bun run --filter @0xd33p/fixture-react-vite dev
bun run --filter @0xd33p/fixture-next-app dev
```

The React fixture runs on <http://127.0.0.1:4173> and the Next fixture on <http://127.0.0.1:4174>.

## 📦 Consuming `@0xd33p/ui`

### Install from npm

`@0xd33p/ui` is published on public npm; no token or `.npmrc` authentication is needed:

```sh
bun add @0xd33p/ui
# or
npm install @0xd33p/ui
```

Import the stylesheet once in your app entry (or root layout), then import components from the package root or subpaths (`@0xd33p/ui/button`, `@0xd33p/ui/input`, `@0xd33p/ui/textarea`, `@0xd33p/ui/checkbox`, `@0xd33p/ui/field`, `@0xd33p/ui/dialog`).

```tsx
import '@0xd33p/ui/styles.css'
import {
  Button,
  Checkbox,
  Dialog,
  DialogClose,
  Field,
  Input,
  Textarea,
} from '@0xd33p/ui'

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
      <Field id="note-body" label="Note body" description="Visible to workspace members.">
        <Textarea rows={4} />
      </Field>
      <Checkbox
        id="email-notifications"
        label="Email notifications"
        description="Send a summary each morning."
      />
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

`@0xd33p/ui/styles.css` includes primitive and semantic tokens, a small reset, and component styles in `@layer tdb.reset, tdb.base, tdb.components`. Light tokens live on `:root`; dark tokens apply when an ancestor has `data-theme="dark"`. Set the attribute on `<html>`:

```ts
document.documentElement.dataset.theme = 'dark'
```

Add `class="tdb-root"` to the app root if you want the system font, text color, and background from tokens. Component CSS only consumes semantic tokens (`--tdb-color-*`, `--tdb-space-*`, `--tdb-radius-*`, `--tdb-shadow-*`, `--tdb-text-*`); override those tokens to customize a theme.

### Components

- `Button`: variants `primary | secondary | ghost | danger`, sizes `sm | md | lg | icon`, `loading`, `disabled`, native button props. Pass `render` to swap the element, for example `render={<a href="/docs" />}` or `render={<Link href="/docs" />}`. The `render` target receives the shared button classes and ARIA state; `type` is not forwarded.
- `Input`: native input, sizes `sm | md | lg`, `invalid` (sets `aria-invalid` and `data-invalid`), native input props.
- `Textarea`: native textarea with the same sizes and states as `Input`, `rows` and refs passthrough, vertical resizing, a default minimum height, and `Field` wiring compatibility.
- `Checkbox`: native checkbox with explicit `id`, `label`, and optional `description`; controlled and uncontrolled use, disabled, refs, and ARIA props pass through. The accessible name includes the visible label and secondary text.
- `Field`: server-safe layout that requires an explicit `id` and wires the label and single child control. It injects `id`, `required`, `aria-invalid`, and a merged `aria-describedby` (`<id>-description`, `<id>-error`) into the child via `cloneElement`; `children` must accept those props, as `Input`, `Textarea`, and native `<input>` do. No `useId` or client boundary is needed.
- `Dialog`: Base UI dialog with trigger, portal, backdrop, popup, title, description, close button, footer, sizes `sm | md | lg`, and optional controlled `open` / `onOpenChange`. `DialogClose` closes the dialog and accepts `render` to wrap a `Button`.

### Next.js App Router

`@0xd33p/ui` builds per-module outputs with no `next/*` imports. Only interactive modules carry `"use client"`: currently `components/Dialog/Dialog.js`. `Button`, `Input`, `Textarea`, `Checkbox`, and `Field` have no directive and render in Server Components; the Next fixture prerenders them in `app/page.tsx`.

- Import `@0xd33p/ui/styles.css` once in `app/layout.tsx`.
- Use `Button`, `Input`, `Textarea`, `Checkbox`, and `Field` directly in Server Components. Event handlers still require a Client Component.
- Render `Dialog` (and event-driven controls) from a file marked `"use client"`.
- For links, pass a Next `Link` through `Button`'s `render` prop: `<Button variant="secondary" render={<Link href="/settings" />}>Settings</Button>`. A dedicated `@0xd33p/ui/next` adapter is not needed for this and remains an option if more Next-specific behavior is added later.

## 🧩 Adding a component

1. Create `packages/ui/src/components/Name/` with `Name.tsx`, `Name.module.css`, and `index.ts`.
2. Style with CSS Modules inside `@layer tdb.components`; use only semantic `--tdb-*` tokens, never hex/rgb literals.
3. Add `"use client"` only if the module uses hooks, context, or interactive Base UI primitives. Keep server-safe components free of hooks and effects.
4. Export the component and its types from `src/index.ts`; add its `index.ts` entry to `packages/ui/vite.config.ts` and a subpath in `packages/ui/package.json` `exports` if it should be importable directly.
5. Add CSF stories under `apps/docs/src/stories/` covering states and interactions, then run `bun run lint`, `bun run typecheck`, `bun run build-storybook`, `bun run test:storybook`, and `bun run test:a11y`.

## 🧪 Checks and acceptance

| Command | Purpose |
| --- | --- |
| `bun run lint` | Oxlint |
| `bun run typecheck` | Build `@0xd33p/ui`, then typecheck scripts and all workspaces |
| `bun run build` | Build `@0xd33p/ui`: per-module ESM, `.d.ts`, `dist/styles.css` |
| `bun run build-storybook` | Build static Storybook into `apps/docs/storybook-static` |
| `bun run test:storybook` | Storybook 11 test runner: play functions and a11y addon |
| `bun run test:a11y` | Built Storybook checked with Playwright + axe in light and dark |
| `bun run test:pack` | Pack `@0xd33p/ui`, install the tarball in a temp app, SSR + Vite build it |
| `bun run build:fixtures` | Build the React and Next consumer fixtures |
| `bun run fixtures:check` | Serve both fixtures, verify styles/forms/dialog with Playwright, save screenshots under `/tmp/opencode/design-system/screenshots` |

Run the checks from the repository root after `bun install` and `bunx playwright install chromium`. `fixtures:check` needs ports `4173` and `4174` to be free and stops the servers it starts. The same sequence runs in `.github/workflows/ci.yml`; the feature-by-feature acceptance checklist lives in [docs/FEATURES.md](docs/FEATURES.md).

Pushing a tag `vX.Y.Z` that matches `packages/ui/package.json` triggers `.github/workflows/release.yml`, which reruns the checks and publishes `@0xd33p/ui` to public npm using trusted publishing (OIDC) with no stored token.

## 📚 Documentation

| Document | Contents |
| --- | --- |
| [docs/FEATURES.md](docs/FEATURES.md) | Feature-by-feature acceptance checklist and current status |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Package contract, components, theming, verification environment, security, and domain language |
| [AGENTS.md](AGENTS.md) | Agent working rules, commands, and documentation routing |

## 📄 License

[Apache License 2.0](LICENSE).

## Commits

Commit headers follow `<icon> <action> <result> <related>` (for example `✨ Initialize TDB UI design system`), are at most 60 characters, and start with one of the allowed icons: `✨ 🐛 🚑 📝 ♻️ 🎨 ⚡ ✅ 🔧 📦 👷 ⏪ 🔥`. Commitlint enforces this through the Lefthook `commit-msg` hook; run `bunx lefthook install` after cloning.
