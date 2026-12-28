import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'

interface StoryEntry {
  id: string
  title: string
  name: string
  type: string
}

const root = resolve(import.meta.dirname, '../apps/docs/storybook-static')
const indexPath = join(root, 'index.json')

if (!existsSync(indexPath)) {
  throw new Error('Storybook build not found; run bun run build-storybook first')
}

const index = JSON.parse(readFileSync(indexPath, 'utf8')) as {
  entries: Record<string, StoryEntry>
}
const stories = Object.values(index.entries).filter(
  (entry) => entry.type === 'story',
)

if (stories.length === 0) {
  throw new Error('No stories found in storybook-static/index.json')
}

const mimeTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json5': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://127.0.0.1')
  const rawPath = decodeURIComponent(
    url.pathname === '/' ? '/index.html' : url.pathname,
  )
  const filePath = normalize(join(root, rawPath))

  if (
    !filePath.startsWith(root) ||
    !existsSync(filePath) ||
    !statSync(filePath).isFile()
  ) {
    response.writeHead(404)
    response.end('Not found')
    return
  }

  response.writeHead(200, {
    'content-type':
      mimeTypes[extname(filePath)] ?? 'application/octet-stream',
  })
  createReadStream(filePath).pipe(response)
})

await new Promise<void>((resolveListen) => {
  server.listen(0, '127.0.0.1', resolveListen)
})

const address = server.address()
if (!address || typeof address === 'string') {
  throw new Error('Failed to bind static Storybook server')
}

const baseUrl = `http://127.0.0.1:${address.port}`
const globals = (theme: 'light' | 'dark') =>
  encodeURIComponent(`theme:${theme};a11y.manual:!true`)
const browser = await chromium.launch()
const failures: string[] = []
let renders = 0

try {
  const context = await browser.newContext()
  const page = await context.newPage()

  for (const story of stories) {
    for (const theme of ['light', 'dark'] as const) {
      const errors: string[] = []
      const onPageError = (error: Error) => {
        errors.push(error.message)
      }
      page.on('pageerror', onPageError)

      await page.goto(
        `${baseUrl}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story&globals=${globals(theme)}`,
        { waitUntil: 'load' },
      )

      try {
        await page.waitForSelector('#storybook-root > *', { timeout: 15000 })
      } catch {
        failures.push(`${story.id} [${theme}]: story did not render`)
        page.off('pageerror', onPageError)
        continue
      }

      await page.waitForTimeout(250)

      const results = await new AxeBuilder({ page }).analyze()
      const blocking = results.violations.filter(
        (violation) =>
          violation.impact === 'serious' || violation.impact === 'critical',
      )

      for (const violation of blocking) {
        const targets = violation.nodes
          .slice(0, 3)
          .map((node) => node.target.join(' '))
          .join(', ')
        failures.push(
          `${story.id} [${theme}]: ${violation.id} (${violation.impact}) ${violation.help} at ${targets}`,
        )
      }

      if (errors.length > 0) {
        failures.push(
          `${story.id} [${theme}]: page error: ${errors.join('; ')}`,
        )
      }

      page.off('pageerror', onPageError)
      renders += 1
    }
  }
} finally {
  await browser.close()
  await new Promise<void>((resolveClose) => {
    server.close(() => resolveClose())
  })
}

if (failures.length > 0) {
  console.error(
    `Accessibility check failed: ${failures.length} issue(s) across ${renders} story renders`,
  )
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log(
  `Accessibility check passed: ${stories.length} stories × 2 themes = ${renders} renders, 0 serious/critical violations`,
)
