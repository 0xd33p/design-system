import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { join, relative, resolve } from 'node:path'

const repoRoot = resolve(import.meta.dirname, '..')
const packageDir = join(repoRoot, 'packages/ui')
const uiPackage = JSON.parse(
  readFileSync(join(packageDir, 'package.json'), 'utf8'),
) as { name: string; version: string }
const workDir = resolve('/tmp/opencode/design-system/pack-test')
const packDir = join(workDir, 'pack')
const consumerDir = join(workDir, 'consumer')

function run(command: string, args: string[], cwd: string): string {
  return execFileSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

function fail(message: string): never {
  throw new Error(message)
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const fullPath = join(dir, entry)
    return statSync(fullPath).isDirectory() ? walk(fullPath) : [fullPath]
  })
}

rmSync(workDir, { recursive: true, force: true })
mkdirSync(packDir, { recursive: true })
mkdirSync(join(consumerDir, 'src'), { recursive: true })

const tarballName = run(
  'bun',
  ['pm', 'pack', '--destination', packDir, '--quiet'],
  packageDir,
)
  .trim()
  .split('\n')
  .at(-1)

if (!tarballName) {
  fail('bun pm pack did not report a tarball name')
}

const tarballFile = readdirSync(packDir).find((file) => file.endsWith('.tgz'))
if (!tarballFile) {
  fail(`No tarball written to ${packDir} (reported: ${tarballName})`)
}

const tarballPath = join(packDir, tarballFile)
if (!existsSync(tarballPath)) {
  fail(`Tarball not found at ${tarballPath}`)
}

writeFileSync(
  join(consumerDir, 'package.json'),
  JSON.stringify(
    {
      name: 'tdb-ui-pack-consumer',
      private: true,
      version: '0.0.0',
      type: 'module',
      scripts: { build: 'tsc -p tsconfig.json && vite build' },
      dependencies: {
        '@0xd33p/ui': `file:${tarballPath}`,
        react: '19.3.1',
        'react-dom': '19.3.1',
      },
      devDependencies: {
        '@types/react': '19.3.4',
        '@types/react-dom': '19.3.0',
        '@vitejs/plugin-react': '6.4.0',
        typescript: '7.1.2',
        vite: '8.4.6',
      },
    },
    null,
    2,
  ),
)

writeFileSync(
  join(consumerDir, 'tsconfig.json'),
  JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2023',
        lib: ['ES2023', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        skipLibCheck: false,
        verbatimModuleSyntax: true,
        noEmit: true,
        types: ['vite/client'],
      },
      include: ['src'],
    },
    null,
    2,
  ),
)

writeFileSync(
  join(consumerDir, 'vite.config.ts'),
  `import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
`,
)

writeFileSync(
  join(consumerDir, 'index.html'),
  `<!doctype html>
<html lang="en" data-theme="light">
  <head>
    <meta charset="UTF-8" />
    <title>Pack consumer</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
)

writeFileSync(
  join(consumerDir, 'src/main.tsx'),
  `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Button, Dialog, DialogClose, Field, Input } from '@0xd33p/ui'
import { Checkbox } from '@0xd33p/ui/checkbox'
import { Textarea } from '@0xd33p/ui/textarea'
import '@0xd33p/ui/styles.css'

function App() {
  return (
    <main>
      <Button>Primary</Button>
      <Field id="pack-email" label="Email" description="Packed package field" required>
        <Input type="email" placeholder="you@example.com" />
      </Field>
      <Field id="pack-note" label="Note body" description="Packed textarea">
        <Textarea rows={3} defaultValue="Packed note" />
      </Field>
      <Checkbox
        id="pack-permission"
        name="permissions"
        value="monitoring:read"
        label="Theo dõi sự kiện"
        description="monitoring:read"
      />
      <Dialog
        trigger={<Button variant="secondary">Open</Button>}
        title="Packed dialog"
        footer={<DialogClose>Close</DialogClose>}
      >
        <p>Rendered from the packed tarball.</p>
      </Dialog>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
`,
)

writeFileSync(
  join(consumerDir, 'ssr-check.mjs'),
  `import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { Button, Checkbox, Field, Input, Textarea } from '@0xd33p/ui'

const html = renderToString(
  createElement(
    'div',
    null,
    createElement(Button, null, 'Server button'),
    createElement(
      Field,
      { id: 'ssr-email', label: 'Email', description: 'SSR help', required: true },
      createElement(Input, { type: 'email' }),
    ),
    createElement(
      Field,
      { id: 'ssr-note', label: 'Note body', description: 'SSR help' },
      createElement(Textarea, { rows: 3 }),
    ),
    createElement(Checkbox, {
      id: 'ssr-permission',
      label: 'Theo dõi sự kiện',
      description: 'monitoring:read',
      defaultChecked: true,
    }),
  ),
)

for (const expected of [
  'Server button',
  'for="ssr-email"',
  'id="ssr-email"',
  'aria-describedby="ssr-email-description"',
  'required=""',
  'for="ssr-note"',
  'id="ssr-note"',
  'aria-describedby="ssr-note-description"',
  'id="ssr-permission"',
  'type="checkbox"',
  'checked=""',
  'Theo dõi sự kiện',
  'monitoring:read',
]) {
  if (!html.includes(expected)) {
    throw new Error('SSR output missing: ' + expected + ' in ' + html)
  }
}

console.log('SSR render check passed for Button, Field, Input, Textarea, Checkbox')
`,
)

console.log(`Packed @0xd33p/ui tarball: ${tarballPath}`)
run('bun', ['install'], consumerDir)

const installedUiDir = join(consumerDir, 'node_modules/@0xd33p/ui')
const installedManifest = JSON.parse(
  readFileSync(join(installedUiDir, 'package.json'), 'utf8'),
) as {
  name: string
  version: string
  license: string
  exports: Record<string, unknown>
}

if (
  installedManifest.name !== uiPackage.name ||
  installedManifest.version !== uiPackage.version
) {
  fail(
    `Unexpected installed package: ${installedManifest.name}@${installedManifest.version}, expected ${uiPackage.name}@${uiPackage.version}`,
  )
}

if (installedManifest.license !== 'Apache-2.0') {
  fail(`Unexpected installed license: ${installedManifest.license}`)
}

if (
  !installedManifest.exports['./textarea'] ||
  !installedManifest.exports['./checkbox']
) {
  fail('Packed package exports are missing ./textarea or ./checkbox')
}

for (const file of [
  'LICENSE',
  'dist/index.js',
  'dist/index.d.ts',
  'dist/styles.css',
  'dist/components/Dialog/Dialog.js',
  'dist/components/Dialog/Dialog.d.ts',
  'dist/components/Dialog/index.js',
  'dist/components/Button/Button.js',
  'dist/components/Button/index.js',
  'dist/components/Input/Input.js',
  'dist/components/Input/index.js',
  'dist/components/Field/Field.js',
  'dist/components/Field/index.js',
  'dist/components/Textarea/Textarea.js',
  'dist/components/Textarea/Textarea.d.ts',
  'dist/components/Textarea/index.js',
  'dist/components/Checkbox/Checkbox.js',
  'dist/components/Checkbox/Checkbox.d.ts',
  'dist/components/Checkbox/index.js',
]) {
  if (!existsSync(join(installedUiDir, file))) {
    fail(`Packed package missing ${file}`)
  }
}

const distFiles = walk(join(installedUiDir, 'dist'))
const clientModules = distFiles
  .filter((file) => file.endsWith('.js'))
  .filter((file) =>
    readFileSync(file, 'utf8').trimStart().startsWith('"use client"'),
  )
  .map((file) => relative(join(installedUiDir, 'dist'), file))

if (
  clientModules.length !== 1 ||
  clientModules[0] !== 'components/Dialog/Dialog.js'
) {
  fail(
    `Expected "use client" only in components/Dialog/Dialog.js, found: ${clientModules.join(', ') || 'none'}`,
  )
}

const indexDts = readFileSync(join(installedUiDir, 'dist/index.d.ts'), 'utf8')
if (indexDts.includes('.css')) {
  fail('dist/index.d.ts must not import CSS files')
}

const indexJs = readFileSync(join(installedUiDir, 'dist/index.js'), 'utf8')
if (indexJs.includes('.css')) {
  fail('dist/index.js must not import CSS files; styles are a separate export')
}

console.log(
  'Packed package layout check passed: JS, d.ts, styles.css present; "use client" only in Dialog',
)

run('node', ['ssr-check.mjs'], consumerDir)
console.log('Node SSR render from packed tarball passed')

run('bun', ['run', 'build'], consumerDir)

const builtIndex = readFileSync(join(consumerDir, 'dist/index.html'), 'utf8')
const assets = walk(join(consumerDir, 'dist/assets'))
const builtCss = assets.filter((file) => file.endsWith('.css'))
const builtJs = assets.filter((file) => file.endsWith('.js'))

if (builtCss.length === 0 || builtJs.length === 0) {
  fail('Packed consumer build did not emit CSS and JS assets')
}
if (!builtIndex.includes('assets/')) {
  fail('Packed consumer index.html does not reference built assets')
}

const cssText = builtCss.map((file) => readFileSync(file, 'utf8')).join('\n')
if (
  !cssText.includes('--tdb-color-primary') ||
  !cssText.includes('@layer tdb.components') ||
  !cssText.includes('_button_') ||
  !cssText.includes('_textarea_') ||
  !cssText.includes('_option_')
) {
  fail('Packed consumer CSS is missing tokens, layers, or component styles')
}

console.log(
  `Tarball consumer Vite build passed (${builtCss.length} CSS asset, ${builtJs.length} JS assets) at ${consumerDir}`,
)
