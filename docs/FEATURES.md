# Features

> **Purpose & maintenance:** This file owns the feature acceptance checklist: what the product does, how to try it, and what must happen. Keep one row per feature and update its status and acceptance criteria when behaviour changes; tick a feature only after trying it against the code, and delete rows for removed features. Do not duplicate the package contract, architecture, or operations details from [ARCHITECTURE.md](ARCHITECTURE.md) or the setup guide in [README.md](../README.md); link to them instead.

What the product does, for acceptance. Each row says what to do and what must happen. Checked against the code on 2026-12-28; that is not a production test. Tick a feature only after trying it.

✅ in the code · 🟡 partly · ❌ not built. `Code` names the folders, so nothing is left out.

The product is `@0xd33p/ui`, a React 19 design system package for React and Next.js App Router consumers. It ships plain CSS with CSS Modules, CSS custom property tokens, and Base UI primitives, with light and dark themes, seven accessible components (`Button`, `Input`, `Textarea`, `Checkbox`, `Field`, `Dialog`, `DialogClose`), server-safe modules for React Server Components, Storybook 11 documentation and a11y checks, React and Next consumer fixtures, and a packed-tarball consumer check. The package is licensed under Apache-2.0 and published to public npm at `0.3.0`.

## Package and build

Code: `packages/ui`

| | Feature | Try it | Accept when |
| --- | --- | --- | --- |
| ✅ | Package manifest and exports | Inspect `packages/ui/package.json`, then import from `@0xd33p/ui` and its component subpaths in a workspace consumer | Package is `@0xd33p/ui@0.3.0` with `"license": "Apache-2.0"` and no `"private"` flag, ESM-only, `files: ["dist", "LICENSE"]`; `publishConfig.access` is `public`; repository and homepage point to `0xd33p/design-system`; exports map exposes `.`, `./button`, `./input`, `./textarea`, `./checkbox`, `./field`, `./dialog`, and `./styles.css` with `types` and `import` targets; `react` and `react-dom` are peers `>=19.0.0`; `@base-ui/react` is the runtime dependency |
| ✅ | ESM build and declarations | Run `bun run build` and inspect `packages/ui/dist` | Vite emits per-module ESM JavaScript with sourcemaps and one `styles.css`; `tsc` emits matching `.d.ts` files; `dist/index.js` and `dist/index.d.ts` are present |
| ✅ | Styles stay separate | Inspect `dist/index.js` and `dist/index.d.ts` | No JavaScript or declaration entry imports `.css`; consumers import `@0xd33p/ui/styles.css` explicitly |
| ✅ | External dependencies | Inspect built JavaScript and run `bun run test:pack` | `react`, `react-dom`, and `@base-ui/react` are externalized rather than bundled; a consumer provides a single React instance |
| ✅ | Packed tarball consumer | Run `bun run test:pack` | `bun pm pack` writes a tarball under `/tmp/opencode/design-system/pack-test`; a throwaway consumer installs it, verifies installed name/version, Apache-2.0 license, `LICENSE` file, `./textarea` and `./checkbox` exports, and required dist files including per-component `index.js` entries, renders `Button`, `Field`, `Input`, `Textarea`, and `Checkbox` with Node SSR, and completes a Vite production build with tokens, layers, and component CSS |
| ✅ | Publish to public npm | Push a matching `v*` tag or inspect `.github/workflows/release.yml` | Release workflow verifies the tag matches `packages/ui/package.json`, runs lint, typecheck, build, Storybook build and tests, a11y, pack, fixture build, and fixture checks, then publishes `@0xd33p/ui` to `https://registry.npmjs.org` via npm trusted publishing (OIDC) with permissions `contents: read` and `id-token: write` and no stored token; consumers install without a token or `.npmrc` authentication |

## Components

Code: `packages/ui/src/components`

| | Feature | Try it | Accept when |
| --- | --- | --- | --- |
| ✅ | Button variants and sizes | Open the Button stories and fixtures in light and dark | `primary`, `secondary`, `ghost`, and `danger` variants and `sm`, `md`, `lg`, and `icon` sizes render; default `type` is `button`; native button props pass through |
| ✅ | Button loading and disabled | Open the Loading and Disabled stories, and the React fixture | `disabled` disables the button; `loading` disables it, sets `aria-busy="true"` and `data-loading`, and shows a spinner without changing the label; tests assert the disabled and busy states |
| ✅ | Button custom element | Open the Custom element story, or pass `render` an anchor or Next `Link` in a fixture | The rendered element receives button classes, native props, and `aria-disabled` / `aria-busy` / `data-loading` state; `type` is not forwarded; the Link story keeps the link role and `href` |
| ✅ | Input sizes and invalid state | Open the Input stories and both fixtures | Native input props and refs pass through; sizes `sm`, `md`, `lg` render; `invalid` sets `aria-invalid="true"` and `data-invalid`; an explicit `aria-invalid` is respected; disabled input stays native-disabled |
| ✅ | Textarea sizes and invalid state | Open the Textarea stories and both fixtures | Native textarea props including `rows` and refs pass through; sizes `sm`, `md`, `lg` render; textarea resizes vertically with a default minimum height; `invalid` sets `aria-invalid="true"` and `data-invalid`; an explicit `aria-invalid` is respected; disabled textarea stays native-disabled |
| ✅ | Textarea Field wiring | Open the Textarea With Field story and the Next fixture | `Field` clones its single `Textarea` child with `id`, `required`, `aria-invalid`, and merged `aria-describedby`; the rendered textarea reflects the label and description wiring without a client boundary |
| ✅ | Checkbox label, description, and state | Open the Checkbox stories and both fixtures | Native checkbox props including controlled `checked`, `defaultChecked`, `onChange`, `name`, `value`, `disabled`, refs, and ARIA pass through; explicit `id` links the label and control; the accessible name includes the visible label and optional description so permission code and role selectors match; hover, checked, focus-visible, and disabled states use semantic tokens |
| ✅ | Field label and description wiring | Open the Field stories and inspect the React and Next fixtures | `label` renders with `htmlFor` matching the explicit `id`; the single child control is cloned with `id` and `required`; description and error render as `<id>-description` and `<id>-error` and are merged into `aria-describedby`; existing child description ids are preserved |
| ✅ | Field error and required states | Open the Field With error and Required stories | Error sets `aria-invalid="true"`, `data-invalid` on the field wrapper, and `aria-describedby` containing description and error ids; required sets the native `required` attribute and shows the required marker; no error leaves `aria-invalid` unset |
| ✅ | Dialog open, close, and focus | Open the Dialog stories and both fixtures | Trigger opens a Base UI dialog with backdrop, popup, title, description, close button, body, and optional footer; Escape and the Cancel/footer close action dismiss it and return focus to the trigger; close button has an accessible label; sizes `sm`, `md`, `lg` render; `open`, `defaultOpen`, and `onOpenChange` provide controlled and uncontrolled use |
| ✅ | DialogClose action | Open the Dialog Interactive and Footer close stories, or the React fixture | `DialogClose` closes the dialog; without `render` it uses `Button`; with `render` it closes dialog semantics around the custom element |
| ✅ | Server-safe components | Inspect `Field`, `Textarea`, and `Checkbox` source and render the Next fixture page | `Field`, `Textarea`, `Checkbox`, `Button`, and `Input` use no hooks, `useId`, effects, or browser globals; server rendering works without a client boundary |
| ❌ | Dedicated `@0xd33p/ui/next` adapter | None | Not built; Next `Link` works through `Button`'s `render` prop |

## Theming and styles

Code: `packages/ui/src/tokens`, `packages/ui/src/styles`, `packages/ui/src/components/*/*.module.css`

| | Feature | Try it | Accept when |
| --- | --- | --- | --- |
| ✅ | Light and dark tokens | Open a fixture or Storybook and toggle the theme | Light semantic tokens apply on `:root` / `[data-theme='light']`; dark semantic tokens apply when an ancestor has `data-theme='dark'`; both set `color-scheme`; fixtures resolve expected background, surface, and primary colors in both themes |
| ✅ | Semantic token override | Set a semantic token override on an ancestor in a consumer, or inspect the token files | Primitive tokens hold raw palette values; semantic tokens map primitives to roles; component styles consume semantic tokens only, so overriding a semantic token changes components |
| ✅ | CSS layers and reset | Inspect the built `dist/styles.css` | Layer order is `@layer tdb.reset, tdb.base, tdb.components`; reset sets box sizing and inherited form fonts; `.tdb-root` applies token font, text color, background, and selection color; component CSS Modules live in `tdb.components` |
| ✅ | Tokenized component styles | Search `packages/ui/src/components` for color literals | Component CSS Modules use `--tdb-*` tokens with no hex, rgb, or hsl color literals; public custom properties use the `--tdb-` prefix |
| ✅ | Base typography root | Add `class="tdb-root"` to an app root in light and dark | The root receives token font, foreground, background, normal line height, and antialiasing; fixtures use the class on body/root |

## Next.js App Router and SSR

Code: `packages/ui`, `apps/fixtures/next-app`, `scripts/check-pack.ts`, `scripts/check-fixtures.ts`

| | Feature | Try it | Accept when |
| --- | --- | --- | --- |
| ✅ | Client directive placement | Run `bun run build` and scan `packages/ui/dist` for `"use client"` | Only `components/Dialog/Dialog.js` starts with `"use client"`; `Button`, `Input`, `Textarea`, `Checkbox`, and `Field` emitted modules have no directive |
| ✅ | No Next imports in package | Search `packages/ui/dist` for `next/` imports | Built package contains no `next/*` imports and has no Next dependency |
| ✅ | Server-rendered components | Build and start the Next fixture (`bun run --filter @0xd33p/fixture-next-app build`, then its `start` script), request `/`, or run `bun run fixtures:check` | `app/page.tsx` renders `Button`, `Field`, `Input`, `Textarea`, and `Checkbox` from a Server Component; initial HTML contains `id="server-email"`, matching `for="server-email"`, `aria-describedby="server-email-description"`, invalid `server-slug` wiring, `server-note` textarea wiring, `server-permission-monitoring` checkbox label association, Checkbox label and description text, and compiled Button, Textarea, and Checkbox classes |
| ✅ | Client interactions in Next | Open the Next fixture in a browser and use the theme toggle, form, and dialog | Stateful examples and `Dialog` live in `"use client"` modules; theme toggle switches `data-theme`; form submit shows the saved status; dialog opens, closes with Escape, and returns focus |
| ✅ | Next Link via render | Click the "Jump to interactive demo" Button in the Next fixture | `Button` renders a Next `Link` through `render` as an anchor with button styling and the expected `href`, with no Next adapter package |
| ✅ | SSR output from packed tarball | Run `bun run test:pack` | Node's `renderToString` from the installed tarball renders `Button`, `Field`, `Input`, `Textarea`, and `Checkbox` with label `for`, control `id`, `aria-describedby`, `required`, and checkbox `type`/`checked` wiring |

## Storybook and accessibility

Code: `apps/docs`, `scripts/check-a11y.ts`

| | Feature | Try it | Accept when |
| --- | --- | --- | --- |
| ✅ | Component stories and controls | Run `bun run storybook` and open `http://localhost:6106` | Stories cover Button (variants, sizes, disabled, loading, custom element), Input (default, invalid, disabled, sizes), Textarea (default, invalid, disabled, sizes, With Field), Checkbox (default, checked, controlled, disabled, permission options), Field (description, error, required), and Dialog (closed, open, interactive, footer close, long content); controls and docs render with the built package |
| ✅ | Story interaction tests | Run `bun run test:storybook` | Storybook test runner executes play functions in headless Chromium; disabled/loading state assertions, Field ARIA wiring, Textarea entry/invalid/disabled/Field wiring, Checkbox accessible names including secondary text, controlled and checked states, dialog Escape/focus return, footer close, and link render pass |
| ✅ | Light/dark Storybook toolbar | Toggle the Theme toolbar item in Storybook | Preview sets `data-theme` and wraps stories in `.tdb-root`; light and dark render the same stories with theme tokens |
| ✅ | Axe accessibility check | Run `bun run test:a11y` | The built static Storybook is served locally; all 28 stories are checked in both themes (56 renders); zero serious or critical axe violations and zero page errors; the command exits non-zero on failure |
| ✅ | A11y addon failure policy | Inspect `apps/docs/.storybook/preview.tsx` and run Storybook tests | Preview configures the a11y addon with `test: 'error'` and the Storybook lock file is committed |

## Consumer fixtures and packaging

Code: `apps/fixtures`, `scripts/check-fixtures.ts`, `scripts/check-pack.ts`

| | Feature | Try it | Accept when |
| --- | --- | --- | --- |
| ✅ | React + Vite fixture build | Run `bun run build:fixtures`, then serve the React fixture preview | The React fixture typechecks, builds with Vite against the workspace `@0xd33p/ui`, and renders Buttons, Fields, Input, Textarea, Checkbox, and Dialog |
| ✅ | Next App Router fixture build | Included in `bun run build:fixtures` | The Next fixture typechecks with Next typegen and completes `next build` against the workspace `@0xd33p/ui`; server and client modules separate as described above |
| ✅ | Fixture browser checks at 390px and 1440px | Run `bun run fixtures:check` with ports `4173` and `4174` free | Both production builds are served; in light and dark at 390px and 1440px the checks confirm token colors, button height/radius, input surface/radius, textarea surface/radius/resize/height/entry, checkbox accessible names/checked background/disabled state, body background, no horizontal overflow, form submit status, dialog visibility/background/heading, Escape focus return, Cancel close, and no console/page errors |
| ✅ | Fixture screenshots | Inspect `/tmp/opencode/design-system/screenshots` after `bun run fixtures:check` | Screenshots exist for both fixtures in light and dark at 390px and 1440px, plus dialog states |
| ✅ | Fixture server cleanup | After `bun run fixtures:check`, check ports `4173` and `4174` | The check stops the fixture servers it started and fails if either port remains open; running with a busy port fails before starting |
| ✅ | Tarball boundary checks | Run `bun run test:pack` | The installed tarball has JS, `.d.ts`, per-component `index.js` entries, and `styles.css`; `"use client"` exists only in `components/Dialog/Dialog.js`; `dist/index.js` and `dist/index.d.ts` do not reference `.css`; the consumer imports the `./textarea` and `./checkbox` subpaths and its Vite build emits CSS and JS assets containing tokens, layers, Button, Textarea, and Checkbox classes |

## Behind the scenes

| | Feature | Accept when |
| --- | --- | --- |
| ✅ | Workspace tooling | Bun workspaces cover `packages/*`, `apps/*`, and `apps/fixtures/*`; dependencies are pinned and `bun.lock` is committed; shared strict TypeScript config and Oxlint config apply to all workspaces |
| ✅ | Lint, typecheck, and build | `bun run lint`, `bun run typecheck`, and `bun run build` pass from the repository root |
| ✅ | CI checks | `.github/workflows/ci.yml` installs with a frozen lockfile, installs Playwright Chromium with dependencies, and runs lint, typecheck, build, Storybook build, Storybook tests, a11y, pack, fixture builds, and fixture checks |
| ✅ | Release workflow | `.github/workflows/release.yml` triggers on pushed `v*` tags, verifies the tag matches `packages/ui/package.json`, runs the full check suite, and publishes `packages/ui` to public npm via npm trusted publishing (OIDC) with `contents: read` and `id-token: write` and no stored token |
| ✅ | License | Inspect `LICENSE`, `packages/ui/LICENSE`, root `package.json`, and `packages/ui/package.json` | Root and package carry the Apache License 2.0 text and `"license": "Apache-2.0"`; `packages/ui/LICENSE` is included in the packed tarball |
| ✅ | Commit lint and hooks | `.github/workflows/commitlint.yml` validates commit headers from the baseline commit; `lefthook.yml` runs commitlint on `commit-msg` after `bunx lefthook install` |
| ✅ | Documentation | `README.md`, `docs/ARCHITECTURE.md`, `docs/FEATURES.md`, `docs/agents/*.md`, and `AGENTS.md` follow the repository documentation maintenance rules |

## Acceptance checklist

- [ ] Run lint, typecheck, build, Storybook build and tests, a11y, pack, and fixture checks from a clean checkout.
- [ ] Review Storybook in light and dark: Button variants/sizes/loading/disabled/custom element, Input sizes/invalid/disabled, Textarea sizes/invalid/disabled/Field wiring, Checkbox checked/controlled/disabled/accessible names, Field description/error/required wiring, Dialog open/close/Escape/focus/controlled sizes.
- [ ] Review fixture screenshots at 390px and 1440px in light and dark for both fixtures, including textarea, checkbox, and dialog states, and confirm no overflow.
- [ ] Verify the Next fixture server HTML contains Field label/description wiring, Textarea/Checkbox server rendering, and compiled Button classes, and that only `Dialog` carries `"use client"` in the built package.
- [ ] Verify built package has no `next/*` imports and externalizes React and Base UI.
- [ ] Verify packed tarball installs in a fresh consumer, renders Textarea and Checkbox with Node SSR, resolves the subpaths, and builds with Vite.
- [ ] Before a release: set the version in `packages/ui/package.json`, rerun every check, inspect the tarball, merge to `main`, and push the matching `vX.Y.Z` tag; confirm the Release workflow publishes `@0xd33p/ui` to public npm.
