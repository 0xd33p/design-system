# Architecture Overview

TDB UI is a Bun workspace monorepo for the `@0xd33p/ui` React 19 design system. It ships plain CSS with CSS Modules, CSS custom property tokens, and Base UI primitives to React and Next.js App Router consumers from one versioned package. This document is a living map that gives agents and contributors a quick, comprehensive understanding of the codebase for navigation and effective contribution; update it as the system evolves.

> **Maintenance:** Keep this file lean and current. Record only what is important, durable, and non-obvious enough to change how someone understands or changes the system; merge or rewrite entries as facts change and delete stale content. Feature behaviour belongs in issues, specs, and [FEATURES.md](FEATURES.md); hard-to-reverse trade-offs belong in `docs/adr/`. When in doubt, leave it out.

## Contents

| Section | What it covers |
| --- | --- |
| [1. Project Structure](#1-project-structure) | Repository layout and workspace modules |
| [2. High-Level System Diagram](#2-high-level-system-diagram) | Build outputs and consumers |
| [3. Core Components](#3-core-components) | Package contract, components, Storybook, fixtures, scripts |
| [4. Data Stores](#4-data-stores) | Runtime state and build artifacts |
| [5. External Integrations](#5-external-integrations--apis) | Base UI and React peer dependencies |
| [6. Deployment & Infrastructure](#6-deployment--infrastructure) | Distribution, CI, and release checklist |
| [7. Security Considerations](#7-security-considerations) | Supply chain, SSR boundary, and rendering safety |
| [8. Development & Testing](#8-development--testing-environment) | Local setup, checks, artifacts |
| [9. Future Considerations](#9-future-considerations--roadmap) | Known gaps and planned direction |
| [10. Project Identification](#10-project-identification) | Project metadata |
| [11. Glossary / Acronyms](#11-glossary--acronyms) | Canonical terms and acronyms |
| [12. Architectural Decisions](#12-architectural-decisions) | Durable trade-offs |

## 1. Project Structure

This section maps the repository by architectural layer and major functional area to make navigation and locating relevant files fast.

```text
.
├── packages/ui/                  # @0xd33p/ui package
│   ├── src/
│   │   ├── components/           # Button, Input, Textarea, Checkbox, Field, Dialog
│   │   ├── styles/               # index.css, reset.css
│   │   ├── tokens/               # tokens.css
│   │   ├── lib/                  # cx helper
│   │   └── index.ts              # Public exports
│   ├── LICENSE                   # Apache-2.0 text shipped in the tarball
│   ├── vite.config.ts            # ESM library build, preserveModules, styles entry
│   ├── tsconfig*.json
│   └── package.json              # Exports map, peer dependencies, publishConfig
├── apps/docs/                    # Storybook 11 documentation app
│   ├── src/stories/              # CSF stories and interaction play functions
│   ├── .storybook/               # main, preview, committed storybook.lock
│   └── vite.config.ts            # Storybook Vitest browser project
├── apps/fixtures/
│   ├── react-vite/               # React + Vite consumer fixture on 4173
│   └── next-app/                 # Next 16 App Router consumer fixture on 4174
├── scripts/                      # check-a11y, check-pack, check-fixtures
├── docs/
│   ├── ARCHITECTURE.md           # This file
│   ├── FEATURES.md               # Feature acceptance checklist
│   └── agents/                   # Issue-tracker, triage, and domain workflow docs
├── .github/workflows/            # CI, commitlint, and release
├── package.json, bun.lock        # Workspace scripts and pinned tooling
├── LICENSE                       # Apache-2.0 license
├── lefthook.yml, commitlint.config.ts
├── tsconfig.base.json, tsconfig.json, .oxlintrc.json
├── AGENTS.md
└── README.md
```

## 2. High-Level System Diagram

```mermaid
flowchart LR
    Source["packages/ui/src<br/>components • tokens • styles"]
    Dist["@0xd33p/ui dist<br/>per-module ESM • d.ts • styles.css"]
    Consumer["React or Next.js consumer<br/>imports @0xd33p/ui + @0xd33p/ui/styles.css"]
    BaseUI["@base-ui/react<br/>interactive primitives"]
    React["react / react-dom<br/>peer dependencies"]
    Storybook["apps/docs<br/>Storybook 11"]
    Fixtures["apps/fixtures<br/>React Vite • Next App Router"]
    Checks["scripts<br/>a11y • pack • fixtures"]

    Source -->|"bun run build"| Dist
    Dist --> Consumer
    Dist --> Storybook
    Dist --> Fixtures
    Dist --> BaseUI
    Dist --> React
    Storybook --> Checks
    Fixtures --> Checks
```

The package is built once into `packages/ui/dist`; Storybook, the fixtures, and external consumers all consume the built exports rather than source files. `@base-ui/react`, `react`, and `react-dom` stay external to the build so consumers provide a single React instance.

## 3. Core Components

### 3.1 `@0xd33p/ui` package

- **Name:** `@0xd33p/ui` (`0.3.0`, Apache-2.0)
- **Description:** ESM-only React component library with TypeScript declarations, CSS Modules styles compiled into a single stylesheet, light and dark token themes, and Base UI behavior for interactive primitives.
- **Technologies:** React 19.3, TypeScript 7.1, Vite 8.4, `@base-ui/react` 1.10
- **Distribution:** public npm (`https://registry.npmjs.org`); the tarball ships `dist` and `LICENSE`, and consumers install `@0xd33p/ui` without a token or `.npmrc` authentication

**Build and export contract:**

- `bun run build` runs the Vite library build and `tsc` declaration emit. `dist` contains per-module `.js` files including each component `index.js`, matching `.d.ts` files, sourcemaps, and one `dist/styles.css`.
- The package `exports` map exposes the root and component subpaths (`@0xd33p/ui`, `@0xd33p/ui/button`, `@0xd33p/ui/input`, `@0xd33p/ui/textarea`, `@0xd33p/ui/checkbox`, `@0xd33p/ui/field`, `@0xd33p/ui/dialog`) plus `@0xd33p/ui/styles.css`.
- JavaScript entry points never import CSS. Consumers import `@0xd33p/ui/styles.css` once in the app entry or Next root layout.
- `react`, `react-dom`, and `@base-ui/react` are externalized. `react` and `react-dom` are peer dependencies (`>=19.0.0`); `@base-ui/react` is the only runtime dependency.
- `"use client"` is emitted only in `dist/components/Dialog/Dialog.js`. `Button`, `Input`, `Textarea`, `Checkbox`, and `Field` carry no directive and have no `next/*` imports, so Next Server Components can render them.

| Component | Responsibility | Contract |
| --- | --- | --- |
| `Button` | Primary action control | Variants `primary \| secondary \| ghost \| danger`; sizes `sm \| md \| lg \| icon`; `loading` disables the button, sets `aria-busy`, and shows a spinner; `render` clones a custom element with button classes and ARIA state while `type` is not forwarded to that target; defaults to `type="button"` |
| `Input` | Native input styling | Native input props; sizes `sm \| md \| lg`; `invalid` sets `aria-invalid` and `data-invalid`, respecting an explicit `aria-invalid` |
| `Textarea` | Native multiline text styling | Native textarea props including `rows` and refs; sizes `sm \| md \| lg`; vertically resizable with a default minimum height; `invalid` sets `aria-invalid` and `data-invalid`, respecting an explicit `aria-invalid`; works as a `Field` child; server-safe |
| `Checkbox` | Native checkbox option | Requires an explicit `id`, `label`, and optional `description`; native checkbox props and refs pass through; label association and accessible name include the visible label and secondary text; tokenized hover, checked, focus-visible, and disabled states; server-safe |
| `Field` | Label, description, and error wiring | Requires an explicit `id`; clones its single child control with `id`, `required`, `aria-invalid`, and merged `aria-describedby` (`<id>-description`, `<id>-error`) while preserving the child's existing description; uses no hooks or `useId`, so it is server-safe; the child must accept those props |
| `Dialog`, `DialogClose` | Modal dialog built on Base UI | Trigger, portal, backdrop, popup, title, description, close button, footer, sizes `sm \| md \| lg`, optional controlled `open` / `defaultOpen` / `onOpenChange`, and `closeLabel`; `DialogClose` closes the dialog and accepts `render` to wrap a `Button`; Base UI provides focus management, Escape, and outside-press behavior |

**Styling and theming:**

- `packages/ui/src/tokens/tokens.css` defines primitive palette values and semantic tokens (`--tdb-color-*`, `--tdb-space-*`, `--tdb-radius-*`, `--tdb-shadow-*`, `--tdb-text-*`, and supporting font, motion, and layering tokens).
- Light tokens apply on `:root` and `[data-theme='light']`; dark tokens apply when an ancestor has `data-theme='dark'`, and both set `color-scheme`. Override semantic tokens to customize a theme.
- Styles declare `@layer tdb.reset, tdb.base, tdb.components`. The small reset sets box sizing and inherited form fonts; `.tdb-root` applies token font, text color, and background; component CSS Modules live in `tdb.components` and consume semantic tokens only, with no color literals.
- CSS Modules give component classes hashed local names and all public custom properties use the `--tdb-` prefix.

### 3.2 Storybook documentation

- **Name:** `@0xd33p/docs` under `apps/docs`
- **Description:** Storybook 11 React + Vite documentation app for the package. CSF stories live under `apps/docs/src/stories/` and cover component states, variants, and interaction contracts.
- **Technologies:** Storybook 11.1, `@storybook/react-vite`, `@storybook/addon-a11y`, `@storybook/addon-vitest`, Vitest 5.1 browser mode with Playwright Chromium
- **Behavior:** the preview toolbar switches a global light/dark theme that sets `data-theme` and wraps stories in `.tdb-root`; the a11y addon runs with `test: 'error'`. Story `play` functions verify disabled/loading states, dialog open/close, Escape focus return, Field ARIA wiring, Textarea states, and Checkbox accessible names and checked/controlled states. The committed `apps/docs/.storybook/storybook.lock` records Storybook CLI runs and must not be edited by hand.

### 3.3 Consumer fixtures

| Fixture | Description | What it proves |
| --- | --- | --- |
| `apps/fixtures/react-vite` | React + Vite app on port `4173` | Workspace import of `@0xd33p/ui` and `@0xd33p/ui/styles.css`, component rendering, theme toggle, form submission, and dialog interaction in a client-rendered app |
| `apps/fixtures/next-app` | Next 16 App Router app on port `4174` | `Button`, `Input`, `Textarea`, `Checkbox`, and `Field` render from a Server Component (`app/page.tsx`); `Dialog` and stateful examples live behind `"use client"` modules; `@0xd33p/ui/styles.css` is imported in `app/layout.tsx`; Next `Link` is passed through `Button`'s `render` prop |

Both fixtures resolve `@0xd33p/ui` through the workspace and therefore consume its built `dist` exports. The browser check serves the production fixture builds rather than dev servers.

### 3.4 Verification scripts

| Script | Purpose |
| --- | --- |
| `scripts/check-a11y.ts` | Serves the built static Storybook, renders every story in light and dark, runs axe, and fails on serious/critical violations or page errors |
| `scripts/check-pack.ts` | Packs `@0xd33p/ui` into a temporary tarball under `/tmp/opencode/design-system/pack-test`, installs it in a throwaway consumer, checks the package layout, subpath exports, license, and RSC boundary, runs Node SSR rendering for the server-safe controls, and builds the consumer with Vite |
| `scripts/check-fixtures.ts` | Serves both built fixtures on ports `4173` and `4174`, drives Chromium at 390px and 1440px in light and dark, checks styles, Textarea/Checkbox interactions, overflow, next SSR HTML, and writes screenshots under `/tmp/opencode/design-system/screenshots` |

## 4. Data Stores

| Field | Value |
| --- | --- |
| Name | None |
| Type | Stateless component package with no runtime data store |
| Purpose | Component rendering only; the package has no database, local storage, cookies, or network state |
| Build artifacts | `packages/ui/dist/`, `apps/docs/storybook-static/`, fixture builds, and temporary check output; all are ignored except committed lockfiles |

## 5. External Integrations / APIs

| Field | Value |
| --- | --- |
| Service Name | `@base-ui/react` (package dependency) |
| Purpose | Accessible interactive primitives behind `Dialog` and `DialogClose` |
| Integration Method | Imported from the published npm package and externalized from the `@0xd33p/ui` bundle |

The package makes no network requests and integrates no external services. `react` and `react-dom` are peer dependencies supplied by the consumer. Next.js integration uses public component and `render` APIs only; the package contains no `next/*` imports.

## 6. Deployment & Infrastructure

| Field | Value |
| --- | --- |
| Distribution | One versioned public npm package (`@0xd33p/ui@0.3.0`), Apache-2.0, ESM-only with TypeScript declarations and a separate stylesheet export |
| Key Services Used | Bun workspaces, Vite library build, Storybook static build, Playwright Chromium, GitHub Actions, npm public registry |
| CI/CD Pipeline | GitHub Actions `CI` runs lint, typecheck, build, Storybook build and tests, a11y, pack, fixture builds, and fixture browser checks; `Commitlint` validates commit headers; `Release` publishes matching `v*` tags to public npm after the same checks using npm trusted publishing (OIDC); Lefthook runs commitlint on `commit-msg` locally |
| Monitoring & Logging | No runtime service to monitor; CI, release, and local check command output only |

### Configuration

There are no runtime environment variables. Tooling defaults are fixed in workspace files: Storybook dev server on port `6106`, React fixture preview on `4173`, and Next fixture server on `4174`. `tsconfig.base.json` holds shared compiler options; `packages/ui/tsconfig.build.json` emits declarations.

### Release pipeline

`.github/workflows/release.yml` runs on pushed `v*` tags with `contents: read` and `id-token: write`. It verifies the tag matches `packages/ui/package.json`, installs with a frozen lockfile, installs Playwright Chromium, runs every check in [Checks](#checks), configures Node 24 with `https://registry.npmjs.org` and an npm CLI at or above the trusted publishing minimum (`11.5.1`), then publishes `packages/ui` with `npm publish ./packages/ui` through npm trusted publishing (OIDC). No long-lived registry token is stored. The package on npmjs.com must trust this repository and `.github/workflows/release.yml`; the first publish of a new package is done manually before enablement.

### Release checklist

- [ ] Update `version` in `packages/ui/package.json` and refresh `bun.lock` if workspace metadata changes.
- [ ] Run every check in [Checks](#checks), including `bun run test:pack` and `bun run fixtures:check`.
- [ ] Inspect the packed tarball layout: JS, `.d.ts`, `styles.css`, `LICENSE`, and `"use client"` only in `components/Dialog/Dialog.js`.
- [ ] Merge the version change to `main`, then push the matching tag `vX.Y.Z`.
- [ ] Confirm the `Release` workflow succeeds and verify a fresh consumer install of `@0xd33p/ui@X.Y.Z` from public npm without authentication.

## 7. Security Considerations

| Field | Value |
| --- | --- |
| Authentication | None; the package has no auth, session, cookie, or secret handling |
| Authorization | None |
| Data Encryption | Not applicable; no data store or network transport at runtime |
| Key Security Practices | Publishing runs only from matching `v*` tags after checks pass, using npm trusted publishing (OIDC) with `contents: read` and `id-token: write`; no long-lived registry token is stored; React and Base UI are externalized to avoid duplicate runtime copies; server-safe modules stay free of hooks and client-only imports; only `Dialog` carries `"use client"`; no `dangerouslySetInnerHTML`; no telemetry |

### Package and supply chain

- Runtime dependencies are limited to `@base-ui/react`; `react` and `react-dom` are peer dependencies. The root `bun.lock` is committed, and CI and release install with `--frozen-lockfile`.
- `@0xd33p/ui` is published to public npm under Apache-2.0. `publishConfig` sets `access` to `public`, and the tarball ships `dist` and `LICENSE`.
- Every entry point is ESM with explicit `exports`; consumers cannot import internal source files through the package specifier. Consumers install from public npm without a token or `.npmrc` authentication.
- Build and test scripts write temporary outputs under ignored workspace folders or `/tmp/opencode/design-system`; they do not contact external services.

### Rendering boundary and accessibility

- `Button`, `Input`, `Textarea`, `Checkbox`, and `Field` are server-safe: they use no hooks, effects, or browser globals and contain no `"use client"` directive. Event handlers still require a Client Component on the consumer side.
- `Dialog` is the only client module. It depends on Base UI for focus trapping, Escape handling, outside press, and restoring focus to the trigger; tests assert Escape and footer close return focus.
- `Field` wires labels, required state, help text, and error text by explicit `id`, avoiding generated IDs so server and client markup match. It uses `cloneElement` on one child control; pass a control that accepts those props.
- CSS is layered and token-prefixed; component class names are CSS Modules hashes. The package injects no global scripts or remote assets.

## 8. Development & Testing Environment

| Field | Value |
| --- | --- |
| Local Setup Instructions | See [README.md quick start](../README.md#-quick-start). Requires Bun and Playwright Chromium for browser checks |
| Testing Frameworks | Storybook 11 test runner (Vitest browser mode with Playwright), Playwright + axe in `check-a11y.ts` and `check-fixtures.ts`, a Node SSR and Vite consumer check in `check-pack.ts` |
| Code Quality Tools | Oxlint, strict TypeScript with `noEmit` typecheck, Vite production builds, Lefthook, Commitlint, GitHub Actions |

### Checks

Run from the repository root after `bun install` and `bunx playwright install chromium`:

```sh
bun run lint
bun run typecheck
bun run build
bun run build-storybook
bun run test:storybook
bun run test:a11y
bun run test:pack
bun run build:fixtures
bun run fixtures:check
```

`bun run fixtures:check` rebuilds the package and fixtures before serving both production builds. `test:a11y` and `test:pack` rebuild their prerequisites. `fixtures:check` requires ports `4173` and `4174` to be free and stops the servers it starts. The same sequence runs in `.github/workflows/ci.yml`.

### Artifacts

| Artifact | Location | Notes |
| --- | --- | --- |
| Package build | `packages/ui/dist/` | Ignored; consumed by Storybook, fixtures, and pack check |
| Static Storybook | `apps/docs/storybook-static/` | Ignored; produced by `build-storybook` and scanned by `test:a11y` |
| Fixture builds | `apps/fixtures/react-vite/dist/`, `apps/fixtures/next-app/.next/` | Ignored |
| Pack check consumer | `/tmp/opencode/design-system/pack-test/` | Temporary tarball and consumer app |
| Fixture screenshots | `/tmp/opencode/design-system/screenshots/` | Light/dark at 390px and 1440px for both fixtures, including dialog states |

### Adding a component

1. Create `packages/ui/src/components/Name/` with `Name.tsx`, `Name.module.css`, and `index.ts`.
2. Style with CSS Modules inside `@layer tdb.components`; use only semantic `--tdb-*` tokens, never color literals.
3. Add `"use client"` only if the module uses hooks, context, or interactive Base UI primitives. Keep server-safe components free of hooks and effects.
4. Export the component and its types from `packages/ui/src/index.ts`; add an entry for its `index.ts` in `packages/ui/vite.config.ts`, and add a subpath in `packages/ui/package.json` `exports` if it should be importable directly.
5. Add CSF stories under `apps/docs/src/stories/` covering states and interactions, then run the checks above.

## 9. Future Considerations / Roadmap

- The package ships `Button`, `Input`, `Textarea`, `Checkbox`, `Field`, `Dialog`, and `DialogClose`; new components follow the same component, Storybook, and export steps.
- A dedicated `@0xd33p/ui/next` adapter is not built; `Button`'s `render` prop covers Next `Link`, and an adapter is warranted only if more Next-specific behavior appears.
- Versioned package releases are the primary reuse mechanism for both React and Next consumers; a shadcn-style registry remains optional and is not part of the current workflow.
- Fixture screenshots are saved for inspection but are not diffed against committed baselines; add visual regression only if it earns its maintenance cost.

## 10. Project Identification

- **Project Name:** TDB UI (`@0xd33p/ui`)
- **License:** Apache-2.0
- **Repository URL:** <https://github.com/0xd33p/design-system>
- **Primary Contact/Team:** Repository maintainers
- **Date of Last Update:** 2026-12-28

## 11. Glossary / Acronyms

### Domain language

**Token**: A `--tdb-*` CSS custom property. Primitive tokens hold raw values; semantic tokens name roles (`--tdb-color-primary`, `--tdb-space-4`) that component styles consume.
_Avoid_: design constant, style variable.

**Component**: A React component exported from `@0xd33p/ui` with public props and types (`Button`, `Input`, `Textarea`, `Checkbox`, `Field`, `Dialog`, `DialogClose`).
_Avoid_: widget, control (use the component name).

**Server-safe component**: A component module with no `"use client"` directive, hooks, or effects that a Next Server Component can import (`Button`, `Input`, `Textarea`, `Checkbox`, `Field`).
_Avoid_: server component (reserved for the Next.js module type).

**Client module**: A module that starts with `"use client"` because it uses hooks, state, or interactive Base UI primitives (currently `Dialog`).
_Avoid_: client component when referring to the package module itself.

**Story**: A CSF story under `apps/docs/src/stories/` that documents a component state or interaction and may carry a `play` function.
_Avoid_: demo, example.

**Fixture**: A consumer app under `apps/fixtures/` that installs `@0xd33p/ui` through the workspace and is built and browser-checked as an external consumer would use it.
_Avoid_: sample app, playground.

**Consumer**: An external React or Next.js application that installs `@0xd33p/ui` and imports its built exports.
_Avoid_: client, user.

### Acronyms

| Term | Meaning |
| --- | --- |
| a11y | Accessibility |
| CSF | Component Story Format |
| CSS | Cascading Style Sheets |
| ESM | ECMAScript Modules |
| RSC | React Server Components |
| SSR | Server-Side Rendering |
| UI | User Interface |

## 12. Architectural Decisions

- **One package for React and Next:** Next.js is React plus SSR/RSC, not a separate component library. A single versioned `@0xd33p/ui` package serves both, and package versioning is the primary reuse mechanism; a shadcn-style registry is optional. No `next/*` imports belong in the package.
- **RSC boundary by directive placement:** `"use client"` lives only on modules that need it (`Dialog`). `Button`, `Input`, `Textarea`, `Checkbox`, and `Field` stay server-safe with no hooks or effects so Next Server Components can render them directly.
- **Styling stack:** plain CSS, CSS Modules, CSS custom property tokens, and Base UI. No Tailwind and no shadcn/ui. Component styles declare `@layer tdb.components` and consume semantic tokens only; the stylesheet order is `tdb.reset, tdb.base, tdb.components`.
- **Tokens and themes:** tokens start from the template green/ink palette. Light tokens live on `:root` / `[data-theme='light']`; dark tokens apply under an ancestor with `data-theme='dark'`. Apps opt into base typography and background through `.tdb-root`.
- **Build and styles contract:** the package is ESM-only with per-module outputs and `.d.ts` files. CSS is emitted as one separate `dist/styles.css`; JS entry points never import CSS. React, ReactDOM, and Base UI are externalized.
- **Field contract:** `Field` requires an explicit `id` and wires exactly one child control via `cloneElement`, including merged `aria-describedby`. It avoids `useId` and client boundaries so labels and descriptions render identically on the server.
- **Dialog contract:** `Dialog` wraps Base UI's dialog primitive with tokenized CSS Modules, a built-in close button, optional footer, sizes, and controlled state. `DialogClose` delegates to Base UI and accepts `render` for custom buttons.
- **Public npm distribution:** `@0xd33p/ui` is published to public npm under Apache-2.0. The package name matches the `0xd33p` npm scope, `publishConfig` sets `access` to `public`, and releases run only from matching `v*` tags through `.github/workflows/release.yml` using npm trusted publishing (OIDC) with `contents: read` and `id-token: write` and no stored token. The tarball check uses a throwaway consumer to prove installability before release.
- **Verification strategy:** Storybook 11 with CSF stories and `play` functions, axe checks for every story in both themes, React Vite and Next App Router consumer fixtures checked at 390px and 1440px in light and dark, and a packed-tarball consumer test covering layout, SSR rendering, and Vite build.
