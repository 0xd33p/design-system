import { spawn, type ChildProcess } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { connect } from 'node:net'
import { join, resolve } from 'node:path'
import { chromium, type Page } from 'playwright'

interface Fixture {
  name: string
  cwd: string
  port: number
  url: string
  primaryButton: string
  submitLabel: string
  statusText: string
  isNext: boolean
}

interface RunningServer {
  name: string
  child: ChildProcess
  logs: string[]
}

const repoRoot = resolve(import.meta.dirname, '..')
const screenshotDir = resolve('/tmp/opencode/design-system/screenshots')
mkdirSync(screenshotDir, { recursive: true })

const fixtures: Fixture[] = [
  {
    name: 'react-vite',
    cwd: join(repoRoot, 'apps/fixtures/react-vite'),
    port: 4173,
    url: 'http://127.0.0.1:4173',
    primaryButton: 'Primary',
    submitLabel: 'Save profile',
    statusText: 'Saved profile for Grace Hopper.',
    isNext: false,
  },
  {
    name: 'next-app',
    cwd: join(repoRoot, 'apps/fixtures/next-app'),
    port: 4174,
    url: 'http://127.0.0.1:4174',
    primaryButton: 'Primary',
    submitLabel: 'Save name',
    statusText: 'Saved profile for Grace Hopper.',
    isNext: true,
  },
]

const expectedColors = {
  light: {
    bg: 'rgb(244, 246, 243)',
    surface: 'rgb(255, 255, 255)',
    primary: 'rgb(28, 107, 69)',
  },
  dark: {
    bg: 'rgb(13, 20, 16)',
    surface: 'rgb(21, 31, 25)',
    primary: 'rgb(92, 197, 147)',
  },
} as const

const failures: string[] = []
const servers: RunningServer[] = []

function check(condition: unknown, message: string): asserts condition {
  if (!condition) {
    failures.push(message)
  }
}

function isPortOpen(port: number): Promise<boolean> {
  return new Promise((resolvePort) => {
    const socket = connect({ port, host: '127.0.0.1' })
    socket.once('connect', () => {
      socket.destroy()
      resolvePort(true)
    })
    socket.once('error', () => {
      resolvePort(false)
    })
  })
}

async function waitForHttp(url: string, server: RunningServer): Promise<void> {
  const deadline = Date.now() + 60000
  while (Date.now() < deadline) {
    if (server.child.exitCode !== null) {
      throw new Error(
        `${server.name} exited early with code ${server.child.exitCode}\n${server.logs.join('')}`,
      )
    }
    try {
      const response = await fetch(url)
      if (response.ok) {
        return
      }
    } catch {
      await new Promise((resolveWait) => setTimeout(resolveWait, 250))
    }
  }
  throw new Error(
    `${server.name} did not become ready at ${url}\n${server.logs.join('')}`,
  )
}

async function startServer(
  name: string,
  args: string[],
  cwd: string,
  url: string,
): Promise<RunningServer> {
  const child = spawn('bun', args, {
    cwd,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NODE_ENV: 'production' },
  })
  const logs: string[] = []
  child.stdout?.on('data', (chunk: Buffer) => logs.push(chunk.toString()))
  child.stderr?.on('data', (chunk: Buffer) => logs.push(chunk.toString()))
  const server = { name, child, logs }
  servers.push(server)
  await waitForHttp(url, server)
  return server
}

async function stopServer(server: RunningServer): Promise<void> {
  const { child } = server
  if (child.exitCode !== null || !child.pid) {
    return
  }
  try {
    process.kill(-child.pid, 'SIGTERM')
  } catch {
    return
  }
  await new Promise<void>((resolveStop) => {
    const timer = setTimeout(() => {
      try {
        process.kill(-child.pid!, 'SIGKILL')
      } catch {
        return
      }
    }, 5000)
    child.once('exit', () => {
      clearTimeout(timer)
      resolveStop()
    })
  })
}

async function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('div')
    probe.style.backgroundColor = `var(${name})`
    probe.style.position = 'absolute'
    probe.style.visibility = 'hidden'
    document.body.append(probe)
    const value = getComputedStyle(probe).backgroundColor
    probe.remove()
    return value
  }, token)
}

async function verifyServerRenderedHtml(fixture: Fixture): Promise<void> {
  if (!fixture.isNext) {
    return
  }
  const html = await (await fetch(fixture.url)).text()
  check(
    html.includes('id="server-email"'),
    `${fixture.name}: server HTML missing server-email input`,
  )
  check(
    html.includes('for="server-email"'),
    `${fixture.name}: server HTML missing Field label for server-email`,
  )
  check(
    html.includes('aria-describedby="server-email-description"'),
    `${fixture.name}: server HTML missing aria-describedby on server field`,
  )
  check(
    html.includes('id="server-slug"') && html.includes('aria-invalid="true"'),
    `${fixture.name}: server HTML missing invalid server field wiring`,
  )
  check(
    /class="[^"]*_button_/.test(html),
    `${fixture.name}: server HTML missing compiled Button classes`,
  )
  check(
    html.includes('id="server-note"') &&
      html.includes('for="server-note"') &&
      html.includes('aria-describedby="server-note-description"'),
    `${fixture.name}: server HTML missing Field wiring for server-note textarea`,
  )
  check(
    /class="[^"]*_textarea_/.test(html),
    `${fixture.name}: server HTML missing compiled Textarea classes`,
  )
  check(
    html.includes('id="server-permission-monitoring"') &&
      html.includes('for="server-permission-monitoring"'),
    `${fixture.name}: server HTML missing checkbox id and label association`,
  )
  check(
    /class="[^"]*_option_/.test(html),
    `${fixture.name}: server HTML missing compiled Checkbox classes`,
  )
  check(
    html.includes('Theo dõi sự kiện') && html.includes('monitoring:read'),
    `${fixture.name}: server HTML missing Checkbox label and description text`,
  )
}

async function verifyViewport(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  fixture: Fixture,
  width: number,
  theme: 'light' | 'dark',
): Promise<void> {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
  })
  const page = await context.newPage()
  const consoleErrors: string[] = []
  const themeLabel = `${fixture.name} [${theme} ${width}px]`

  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text())
    }
  })
  page.on('pageerror', (error) => {
    consoleErrors.push(error.message)
  })

  try {
    await page.goto(fixture.url, { waitUntil: 'networkidle' })

    if (theme === 'dark') {
      await page.getByRole('button', { name: 'Use dark theme' }).click()
      await page.waitForFunction(
        () => document.documentElement.dataset.theme === 'dark',
      )
      await page.waitForTimeout(300)
    }

    check(
      (await page.evaluate(() => document.documentElement.dataset.theme)) ===
        theme,
      `${themeLabel}: data-theme not set to ${theme}`,
    )

    const colors = expectedColors[theme]
    check(
      (await tokenColor(page, '--tdb-color-primary')) === colors.primary,
      `${themeLabel}: --tdb-color-primary does not resolve to ${colors.primary}`,
    )

    const primaryButton = page.getByRole('button', {
      name: fixture.primaryButton,
      exact: true,
    })
    const buttonStyle = await primaryButton.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        background: style.backgroundColor,
        height: element.getBoundingClientRect().height,
        radius: style.borderRadius,
      }
    })
    check(
      buttonStyle.background === colors.primary,
      `${themeLabel}: primary button background ${buttonStyle.background} !== ${colors.primary}`,
    )
    check(
      buttonStyle.height >= 39.5,
      `${themeLabel}: primary button height ${buttonStyle.height} < 40`,
    )
    check(
      buttonStyle.radius === '12px',
      `${themeLabel}: primary button radius ${buttonStyle.radius} !== 12px`,
    )

    const emailInput = page.getByLabel(/Email address/).first()
    const inputStyle = await emailInput.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        background: style.backgroundColor,
        radius: style.borderRadius,
      }
    })
    check(
      inputStyle.background === colors.surface,
      `${themeLabel}: input background ${inputStyle.background} !== ${colors.surface}`,
    )
    check(
      inputStyle.radius === '12px',
      `${themeLabel}: input radius ${inputStyle.radius} !== 12px`,
    )

    const noteBody = page.getByLabel(/Note body/)
    const textareaStyle = await noteBody.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        background: style.backgroundColor,
        radius: style.borderRadius,
        resize: style.resize,
        height: element.getBoundingClientRect().height,
      }
    })
    check(
      textareaStyle.background === colors.surface,
      `${themeLabel}: textarea background ${textareaStyle.background} !== ${colors.surface}`,
    )
    check(
      textareaStyle.radius === '12px',
      `${themeLabel}: textarea radius ${textareaStyle.radius} !== 12px`,
    )
    check(
      textareaStyle.resize === 'vertical',
      `${themeLabel}: textarea resize ${textareaStyle.resize} !== vertical`,
    )
    check(
      textareaStyle.height >= 80,
      `${themeLabel}: textarea height ${textareaStyle.height} < 80`,
    )
    await noteBody.fill('Line one\nLine two')
    check(
      (await noteBody.inputValue()) === 'Line one\nLine two',
      `${themeLabel}: textarea value did not update`,
    )

    const monitoring = page.getByRole('checkbox', { name: /monitoring:read/ })
    const admin = page.getByRole('checkbox', { name: /Admin/ })
    const audit = page.getByRole('checkbox', { name: /audit:read/ })
    check(
      (await monitoring.count()) === 1 &&
        (await admin.count()) === 1 &&
        (await audit.count()) === 1,
      `${themeLabel}: checkbox accessible names did not include label and description`,
    )
    check(
      await audit.isDisabled(),
      `${themeLabel}: audit checkbox is not disabled`,
    )
    await monitoring.uncheck()
    check(
      !(await monitoring.isChecked()),
      `${themeLabel}: monitoring checkbox did not uncheck`,
    )
    await monitoring.check()
    check(
      await monitoring.isChecked(),
      `${themeLabel}: monitoring checkbox did not check`,
    )
    await page.mouse.move(0, 0)
    await page.waitForTimeout(200)
    const checkboxStyle = await monitoring.evaluate((element) => {
      const box = element.nextElementSibling
      if (!(box instanceof HTMLElement)) {
        return null
      }
      const style = getComputedStyle(box)
      return {
        background: style.backgroundColor,
        width: box.getBoundingClientRect().width,
      }
    })
    check(
      checkboxStyle?.background === colors.primary,
      `${themeLabel}: checked checkbox background ${checkboxStyle?.background} !== ${colors.primary}`,
    )
    check(
      (checkboxStyle?.width ?? 0) >= 17,
      `${themeLabel}: checkbox width ${checkboxStyle?.width} < 17`,
    )

    const bodyBackground = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    )
    check(
      bodyBackground === colors.bg,
      `${themeLabel}: body background ${bodyBackground} !== ${colors.bg}`,
    )

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    )
    check(!overflow, `${themeLabel}: horizontal overflow at ${width}px`)

    await page.getByPlaceholder('Ada Lovelace').fill('Grace Hopper')
    await page.getByRole('button', { name: fixture.submitLabel }).click()
    check(
      (await page.getByRole('status').textContent())?.includes(
        fixture.statusText,
      ) ?? false,
      `${themeLabel}: status message missing "${fixture.statusText}"`,
    )

    const dialogTrigger = page.getByRole('button', { name: 'Open dialog' })
    await dialogTrigger.click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor({ state: 'visible' })
    check(
      await dialog
        .getByRole('heading', { name: 'Invite a teammate' })
        .isVisible(),
      `${themeLabel}: dialog heading not visible`,
    )
    const dialogBackground = await dialog.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    )
    check(
      dialogBackground === colors.surface,
      `${themeLabel}: dialog background ${dialogBackground} !== ${colors.surface}`,
    )

    await page.waitForTimeout(250)
    const dialogScreenshotPath = join(
      screenshotDir,
      `${fixture.name}-${theme}-${width}-dialog.png`,
    )
    await page.screenshot({ path: dialogScreenshotPath })
    console.log(`Saved screenshot ${dialogScreenshotPath}`)

    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await page.waitForFunction(() => {
      const active = document.activeElement
      return active?.textContent?.includes('Open dialog') ?? false
    })

    await dialogTrigger.click()
    await dialog.waitFor({ state: 'visible' })
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await dialog.waitFor({ state: 'hidden' })

    await page.mouse.move(0, 0)
    await page.waitForTimeout(200)

    const screenshotPath = join(
      screenshotDir,
      `${fixture.name}-${theme}-${width}.png`,
    )
    await page.screenshot({ path: screenshotPath, fullPage: true })
    console.log(`Saved screenshot ${screenshotPath}`)

    check(
      consoleErrors.length === 0,
      `${themeLabel}: console/page errors: ${consoleErrors.join(' | ')}`,
    )
  } finally {
    await context.close()
  }
}

async function main(): Promise<void> {
  for (const fixture of fixtures) {
    if (await isPortOpen(fixture.port)) {
      throw new Error(
        `Port ${fixture.port} is already in use; stop the process using it or update scripts/check-fixtures.ts`,
      )
    }
  }

  await startServer(
    'react-vite preview',
    ['run', 'preview'],
    fixtures[0].cwd,
    fixtures[0].url,
  )
  await startServer(
    'next start',
    ['run', 'start'],
    fixtures[1].cwd,
    fixtures[1].url,
  )

  for (const fixture of fixtures) {
    await verifyServerRenderedHtml(fixture)
  }

  const browser = await chromium.launch()
  try {
    for (const fixture of fixtures) {
      for (const width of [390, 1440]) {
        for (const theme of ['light', 'dark'] as const) {
          await verifyViewport(browser, fixture, width, theme)
        }
      }
    }
  } finally {
    await browser.close()
  }
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    for (const server of servers) {
      if (server.child.pid && server.child.exitCode === null) {
        try {
          process.kill(-server.child.pid, 'SIGTERM')
        } catch {
          continue
        }
      }
    }
    process.exit(1)
  })
}

let mainError: unknown = null
try {
  await main()
} catch (error) {
  mainError = error
} finally {
  for (const server of servers) {
    await stopServer(server)
  }
}

for (const fixture of fixtures) {
  if (await isPortOpen(fixture.port)) {
    failures.push(
      `${fixture.name}: port ${fixture.port} still open after cleanup`,
    )
  }
}

if (mainError) {
  console.error(mainError)
  for (const server of servers) {
    if (server.logs.length > 0) {
      console.error(`--- ${server.name} logs ---\n${server.logs.join('')}`)
    }
  }
  process.exit(1)
}

if (failures.length > 0) {
  console.error(`Fixture verification failed with ${failures.length} issue(s):`)
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

console.log(
  'Fixture verification passed: CSS applied, forms work, dialog opens/closes, no console errors',
)
