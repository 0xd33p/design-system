# Architecture Overview

TDB UI is a Bun workspace monorepo for the `@tdb/ui` React 19 design system. It ships plain CSS with CSS Modules, CSS custom property tokens, and Base UI primitives to React and Next.js App Router consumers from one versioned package. This document is a living map that gives agents and contributors a quick, comprehensive understanding of the codebase for navigation and effective contribution; update it as the system evolves.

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
├── packages/ui/                  # @tdb/ui package
│   ├── src/
│   │   ├── components/           # Button, Input, Field, Dialog
│   │   ├── styles/               # index.css, reset.css
│   │   ├── tokens/               # tokens.css
│   │   ├── lib/                  # cx helper
│   │   └── index.ts              # Public exports
│   ├── vite.config.ts            # ESM library build, preserveModules, styles entry
│   ├── tsconfig*.json
│   └── package.json              # Exports map, private: true, peer dependencies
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
├── .github/workflows/            # CI and commitlint
├── package.json, bun.lock        # Workspace scripts and pinned tooling
├── lefthook.yml, commitlint.config.ts
├── tsconfig.base.json, tsconfig.json, .oxlintrc.json
├── AGENTS.md
└── README.md
```

## 2. High-Level System Diagram

```mermaid
flowchart LR
    Source["packages/ui/src<br/>components • tokens • styles"]
    Dist["@tdb/ui dist<br/>per-module ESM • d.ts • styles.css"]
    Consumer["React or Next.js consumer<br/>imports @tdb/ui + @tdb/ui/styles.css"]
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

### 3.1 `@tdb/ui` package

- **Name:** `@tdb/ui` (`0.1.0`, `"private": true`)
- **Description:** ESM-only React component library with TypeScript declarations, CSS Modules styles compiled into a single stylesheet, light and dark token themes, and Base UI behavior for interactive primitives.
- **Technologies:** React 19.3, TypeScript 7.1, Vite 8.4, `@base-ui/react` 1.10
- **Distribution:** workspace package consumed through `dist` exports; published only after a registry target is chosen and `"private": true` is removed

**Build and export contract:**

- `bun run build` runs the Vite library build and `tsc` declaration emit. `dist` contains per-module `.js` files, matching `.d.ts` files, sourcemaps, and one `dist/styles.css`.
- The package `exports` map exposes the root and component subpaths (`@tdb/ui`, `@tdb/ui/button`, `@tdb/ui/input`, `@tdb/ui/field`, `@tdb/ui/dialog`) plus `@tdb/ui/styles.css`.
- JavaScript entry points never import CSS. Consumers import `@tdb/ui/styles.css` once in the app entry or Next root layout.
- `react`, `react-dom`, and `@base-ui/react` are externalized. `react` and `react-dom` are peer dependencies (`>=19.0.0`); `@base-ui/react` is the only runtime dependency.
- `"use client"` is emitted only in `dist/components/Dialog/Dialog.js`. `Button`, `Input`, and `Field` carry no directive and have no `next/*` imports, so Next Server Components can render them.

| Component | Responsibility | Contract |
| --- | --- | --- |
| `Button` | Primary action control | Variants `primary \| secondary \| ghost \| danger`; sizes `sm \| md \| lg \| icon`; `loading` disables the button, sets `aria-busy`, and shows a spinner; `render` clones a custom element with button classes and ARIA state while `type` is not forwarded to that target; defaults to `type="button"` |
| `Input` | Native input styling | Native input props; sizes `sm \| md \| lg`; `invalid` sets `aria-invalid` and `data-invalid`, respecting an explicit `aria-invalid` |
| `Field` | Label, description, and error wiring | Requires an explicit `id`; clones its single child control with `id`, `required`, `aria-invalid`, and merged `aria-describedby` (`<id>-description`, `<id>-error`) while preserving the child's existing description; uses no hooks or `useId`, so it is server-safe; the child must accept those props |
| `Dialog`, `DialogClose` | Modal dialog built on Base UI | Trigger, portal, backdrop, popup, title, description, close button, footer, sizes `sm \| md \| lg`, optional controlled `open` / `defaultOpen` / `onOpenChange`, and `closeLabel`; `DialogClose` closes the dialog and accepts `render` to wrap a `Button`; Base UI provides focus management, Escape, and outside-press behavior |

**Styling and theming:**

- `packages/ui/src/tokens/tokens.css` defines primitive palette values and semantic tokens (`--tdb-color-*`, `--tdb-space-*`, `--tdb-radius-*`, `--tdb-shadow-*`, `--tdb-text-*`, and supporting font, motion, and layering tokens).
- Light tokens apply on `:root` and `[data-theme='light']`; dark tokens apply when an ancestor has `data-theme='dark'`, and both set `color-scheme`. Override semantic tokens to customize a theme.
- Styles declare `@layer tdb.reset, tdb.base, tdb.components`. The small reset sets box sizing and inherited form fonts; `.tdb-root` applies token font, text color, and background; component CSS Modules live in `tdb.components` and consume semantic tokens only, with no color literals.
- CSS Modules give component classes hashed local names and all public custom properties use the `--tdb-` prefix.

### 3.2 Storybook documentation

- **Name:** `@tdb/docs` under `apps/docs`
- **Description:** Storybook 11 React + Vite documentation app for the package. CSF stories live under `apps/docs/src/stories/` and cover component states, variants, and interaction contracts.
- **Technologies:** Storybook 11.1, `@storybook/react-vite`, `@storybook/addon-a11y`, `@storybook/addon-vitest`, Vitest 5.1 browser mode with Playwright Chromium
- **Behavior:** the preview toolbar switches a global light/dark theme that sets `data-theme` and wraps stories in `.tdb-root`; the a11y addon runs with `test: 'error'`. Story `play` functions verify disabled/loading states, dialog open/close, Escape focus return, and Field ARIA wiring. The committed `apps/docs/.storybook/storybook.lock` records Storybook CLI runs and must not be edited by hand.

### 3.3 Consumer fixtures

| Fixture | Description | What it proves |
| --- | --- | --- |
| `apps/fixtures/react-vite` | React + Vite app on port `4173` | Workspace import of `@tdb/ui` and `@tdb/ui/styles.css`, component rendering, theme toggle, form submission, and dialog interaction in a client-rendered app |
| `apps/fixtures/next-app` | Next 16 App Router app on port `4174` | `Button`, `Input`, and `Field` render from a Server Component (`app/page.tsx`); `Dialog` and stateful examples live behind `"use client"` modules; `@tdb/ui/styles.css` is imported in `app/layout.tsx`; Next `Link` is passed through `Button`'s `render` prop |

Both fixtures resolve `@tdb/ui` through the workspace and therefore consume its built `dist` exports. The browser check serves the production fixture builds rather than dev servers.

### 3.4 Verification scripts

| Script | Purpose |
| --- | --- |
| `scripts/check-a11y.ts` | Serves the built static Storybook, renders every story in light and dark, runs axe, and fails on serious/critical violations or page errors |
| `scripts/check-pack.ts` | Packs `@tdb/ui` into a temporary tarball under `/tmp/opencode/design-system/pack-test`, installs it in a throwaway consumer, checks the package layout and RSC boundary, runs Node SSR rendering, and builds the consumer with Vite |
| `scripts/check-fixtures.ts` | Serves both built fixtures on ports `4173` and `4174`, drives Chromium at 390px and 1440px in light and dark, checks styles, interactions, overflow, next SSR HTML, and writes screenshots under `/tmp/opencode/design-system/screenshots` |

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
| Integration Method | Imported from the published npm package and externalized from the `@tdb/ui` bundle |

The package makes no network requests and integrates no external services. `react` and `react-dom` are peer dependencies supplied by the consumer. Next.js integration uses public component and `render` APIs only; the package contains no `next/*` imports.

## 6. Deployment & Infrastructure

| Field | Value |
| --- | --- |
| Distribution | One versioned npm package (`@tdb/ui`), ESM-only with TypeScript declarations and a separate stylesheet export; currently `"private": true` and unpublished |
| Key Services Used | Bun workspaces, Vite library build, Storybook static build, Playwright Chromium, GitHub Actions |
| CI/CD Pipeline | GitHub Actions `CI` runs lint, typecheck, build, Storybook build and tests, a11y, pack, fixture builds, and fixture browser checks; `Commitlint` validates commit headers; Lefthook runs commitlint on `commit-msg` locally |
| Monitoring & Logging | No runtime service to monitor; CI and local check command output only |

### Configuration

There are no runtime environment variables. Tooling defaults are fixed in workspace files: Storybook dev server on port `6106`, React fixture preview on `4173`, and Next fixture server on `4174`. `tsconfig.base.json` holds shared compiler options; `packages/ui/tsconfig.build.json` emits declarations.

### Release checklist

- [ ] Choose the registry target and remove `"private": true` from `packages/ui/package.json`.
- [ ] Update `version` and any changelog or release notes required by the chosen registry process.
- [ ] Run every check in [Checks](#checks), including `bun run test:pack` and `bun run fixtures:check`.
- [ ] Inspect the packed tarball layout: JS, `.d.ts`, `styles.css`, and `"use client"` only in `components/Dialog/Dialog.js`.
- [ ] Publish and verify a fresh consumer install from the registry before updating consumers.

## 7. Security Considerations

| Field | Value |
| --- | --- |
| Authentication | None; the package has no auth, session, cookie, or secret handling |
| Authorization | None |
| Data Encryption | Not applicable; no data store or network transport at runtime |
| Key Security Practices | `"private": true` prevents accidental publish; React and Base UI are externalized to avoid duplicate runtime copies; server-safe modules stay free of hooks and client-only imports; only `Dialog` carries `"use client"`; no `dangerouslySetInnerHTML`; no telemetry |

### Package and supply chain

- Runtime dependencies are limited to `@base-ui/react`; `react` and `react-dom` are peer dependencies. The root `bun.lock` is committed, and CI installs with `--frozen-lockfile`.
- The package is `"private": true` at `0.1.0`; publishing is blocked until a maintainer deliberately chooses a registry target.
- Every entry point is ESM with explicit `exports`; consumers cannot import internal source files through the package specifier.
- Build and test scripts write temporary outputs under ignored workspace folders or `/tmp/opencode/design-system`; they do not contact external services.

### Rendering boundary and accessibility

- `Button`, `Input`, and `Field` are server-safe: they use no hooks, effects, or browser globals and contain no `"use client"` directive. Event handlers still require a Client Component on the consumer side.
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
4. Export the component and its types from `packages/ui/src/index.ts`; add a subpath in `packages/ui/package.json` `exports` if it should be importable directly.
5. Add CSF stories under `apps/docs/src/stories/` covering states and interactions, then run the checks above.

## 9. Future Considerations / Roadmap

- Publishing is not configured: `@tdb/ui` remains `"private": true` until a registry target and release process are chosen.
- Phase 0 ships only `Button`, `Input`, `Field`, and `Dialog`; new components follow the same component, Storybook, and export steps.
- A dedicated `@tdb/ui/next` adapter is not built; `Button`'s `render` prop covers Next `Link`, and an adapter is warranted only if more Next-specific behavior appears.
- Versioned package releases are the primary reuse mechanism for both React and Next consumers; a shadcn-style registry remains optional and is not part of the current workflow.
- Fixture screenshots are saved for inspection but are not diffed against committed baselines; add visual regression only if it earns its maintenance cost.

## 10. Project Identification

- **Project Name:** TDB UI (`@tdb/ui`)
- **Repository URL:** <https://github.com/0xd33p/design-system>
- **Primary Contact/Team:** Repository maintainers
- **Date of Last Update:** 2026-12-28

## 11. Glossary / Acronyms

### Domain language

**Token**: A `--tdb-*` CSS custom property. Primitive tokens hold raw values; semantic tokens name roles (`--tdb-color-primary`, `--tdb-space-4`) that component styles consume.
_Avoid_: design constant, style variable.

**Component**: A React component exported from `@tdb/ui` with public props and types (`Button`, `Input`, `Field`, `Dialog`, `DialogClose`).
_Avoid_: widget, control (use the component name).

**Server-safe component**: A component module with no `"use client"` directive, hooks, or effects that a Next Server Component can import (`Button`, `Input`, `Field`).
_Avoid_: server component (reserved for the Next.js module type).

**Client module**: A module that starts with `"use client"` because it uses hooks, state, or interactive Base UI primitives (currently `Dialog`).
_Avoid_: client component when referring to the package module itself.

**Story**: A CSF story under `apps/docs/src/stories/` that documents a component state or interaction and may carry a `play` function.
_Avoid_: demo, example.

**Fixture**: A consumer app under `apps/fixtures/` that installs `@tdb/ui` through the workspace and is built and browser-checked as an external consumer would use it.
_Avoid_: sample app, playground.

**Consumer**: An external React or Next.js application that installs `@tdb/ui` and imports its built exports.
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

- **One package for React and Next:** Next.js is React plus SSR/RSC, not a separate component library. A single versioned `@tdb/ui` package serves both, and package versioning is the primary reuse mechanism; a shadcn-style registry is optional. No `next/*` imports belong in the package.
- **RSC boundary by directive placement:** `"use client"` lives only on modules that need it (`Dialog`). `Button`, `Input`, and `Field` stay server-safe with no hooks or effects so Next Server Components can render them directly.
- **Styling stack:** plain CSS, CSS Modules, CSS custom property tokens, and Base UI. No Tailwind and no shadcn/ui. Component styles declare `@layer tdb.components` and consume semantic tokens only; the stylesheet order is `tdb.reset, tdb.base, tdb.components`.
- **Tokens and themes:** tokens start from the template green/ink palette. Light tokens live on `:root` / `[data-theme='light']`; dark tokens apply under an ancestor with `data-theme='dark'`. Apps opt into base typography and background through `.tdb-root`.
- **Build and styles contract:** the package is ESM-only with per-module outputs and `.d.ts` files. CSS is emitted as one separate `dist/styles.css`; JS entry points never import CSS. React, ReactDOM, and Base UI are externalized.
- **Field contract:** `Field` requires an explicit `id` and wires exactly one child control via `cloneElement`, including merged `aria-describedby`. It avoids `useId` and client boundaries so labels and descriptions render identically on the server.
- **Dialog contract:** `Dialog` wraps Base UI's dialog primitive with tokenized CSS Modules, a built-in close button, optional footer, sizes, and controlled state. `DialogClose` delegates to Base UI and accepts `render` for custom buttons.
- **Private package until a registry is chosen:** `packages/ui/package.json` keeps `"private": true` at `0.1.0` to prevent accidental publication. The tarball check uses a throwaway consumer to prove installability without publishing.
- **Verification strategy:** Storybook 11 with CSF stories and `play` functions, axe checks for every story in both themes, React Vite and Next App Router consumer fixtures checked at 390px and 1440px in light and dark, and a packed-tarball consumer test covering layout, SSR rendering, and Vite build.
