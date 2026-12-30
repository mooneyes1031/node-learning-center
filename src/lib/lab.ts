export interface LabPackageJson {
  name: string
  version: string
  private: boolean
  type: 'module' | 'commonjs'
  scripts: Record<string, string>
  dependencies: Record<string, string>
  devDependencies: Record<string, string>
}

export interface LabServer {
  running: boolean
  pid: number | null
  port: number
  mode: 'watch' | 'start' | null
}

export interface LabState {
  nodeVersion: string
  npmVersion: string
  packageJson: LabPackageJson
  files: Record<string, string>
  installed: boolean
  devInstalled: boolean
  built: boolean
  lockfile: boolean
  server: LabServer
  exitCode: number
}

export interface LabResult {
  state: LabState
  ok: boolean
  output: string
}

class LabError extends Error {}

const PROJECT_ROOT = '/workspace/node-lab'
const SERVER_PID = 4242

const PACKAGE_VERSIONS: Record<string, string> = {
  fastify: '5.3.0',
  zod: '3.24.1',
  pg: '8.13.1',
  pino: '9.6.0',
  ws: '8.18.0',
  redis: '4.7.0',
  '@fastify/cors': '10.0.1',
  '@fastify/helmet': '13.0.1',
  '@fastify/rate-limit': '10.2.2',
  '@fastify/multipart': '9.0.3',
  typescript: '5.7.3',
  tsx: '4.19.2',
  vitest: '3.0.5',
  '@types/node': '22.10.5',
  eslint: '9.17.0',
  prettier: '3.4.2',
  depcheck: '1.4.7',
}

const SEED_PACKAGE: LabPackageJson = {
  name: 'node-lab',
  version: '0.1.0',
  private: true,
  type: 'module',
  scripts: {
    dev: 'tsx watch src/server.ts',
    build: 'tsc -p tsconfig.build.json',
    start: 'node dist/server.js',
    test: 'vitest run',
    typecheck: 'tsc --noEmit',
    lint: 'eslint .',
  },
  dependencies: {
    fastify: '^5.2.0',
    pg: '^8.13.0',
    zod: '^3.24.1',
  },
  devDependencies: {
    '@types/node': '^22.10.5',
    typescript: '^5.7.2',
    tsx: '^4.19.2',
    vitest: '^3.0.5',
  },
}

const SEED_FILES: Record<string, string> = {
  '.env': 'PORT=3000\nDATABASE_URL=postgres://app:secret@localhost:5432/app\nLOG_LEVEL=info',
  '.gitignore': 'node_modules/\ndist/\n.env\n*.log',
  'src/server.ts': `import Fastify from 'fastify'

const app = Fastify({ logger: true })

app.get('/health', async () => ({ ok: true }))

await app.listen({ port: 3000, host: '127.0.0.1' })`,
  'src/server.js': `import { createServer } from 'node:http'

const server = createServer((request, response) => {
  response.writeHead(200, { 'content-type': 'application/json' })
  response.end(JSON.stringify({ ok: true, path: request.url }))
})

server.listen(3000, '127.0.0.1', () => {
  console.log('Server listening at http://127.0.0.1:3000')
})`,
  'test/health.test.ts': `import { expect, it } from 'vitest'
import { buildApp } from '../src/app'

it('returns ok from the health endpoint', async () => {
  const app = await buildApp()
  const response = await app.inject({ method: 'GET', url: '/health' })
  expect(response.statusCode).toBe(200)
})`,
  'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "outDir": "dist",
    "rootDir": "src",
    "sourceMap": true
  },
  "include": ["src/**/*.ts"]
}`,
}

const FILE_ORDER = [
  '.env',
  '.gitignore',
  'package.json',
  'tsconfig.json',
  'src/server.ts',
  'src/server.js',
  'test/health.test.ts',
]

export function createLabState(): LabState {
  return {
    nodeVersion: 'v24.18.0',
    npmVersion: '10.9.4',
    packageJson: clone(SEED_PACKAGE),
    files: clone(SEED_FILES),
    installed: true,
    devInstalled: true,
    built: false,
    lockfile: true,
    server: { running: false, pid: null, port: 3000, mode: null },
    exitCode: 0,
  }
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function tokenizeCommand(input: string): string[] {
  const tokens: string[] = []
  let current = ''
  let quote: '"' | "'" | null = null
  let escaped = false
  let started = false

  for (const char of input.trim()) {
    if (quote) {
      if (escaped) {
        current += char
        escaped = false
      } else if (char === '\\') {
        escaped = true
      } else if (char === quote) {
        quote = null
      } else {
        current += char
      }
      continue
    }

    if (char === '"' || char === "'") {
      quote = char
      started = true
      continue
    }

    if (/\s/.test(char)) {
      if (started) {
        tokens.push(current)
        current = ''
        started = false
      }
      continue
    }

    current += char
    started = true
  }

  if (quote) throw new LabError('命令中的引号未闭合。')
  if (started) tokens.push(current)
  return tokens
}

function fail(message: string): never {
  throw new LabError(message)
}

function fileExists(state: LabState, file: string): boolean {
  if (file === 'package.json') return true
  if (file === 'dist/server.js') return state.built
  return state.files[file] !== undefined
}

function packageVersion(name: string): string {
  return PACKAGE_VERSIONS[name] ?? '1.0.0'
}

function parsePackageSpec(spec: string): { name: string; version: string | null } {
  const at = spec.lastIndexOf('@')
  if (at > 0) return { name: spec.slice(0, at), version: spec.slice(at + 1) }
  return { name: spec, version: null }
}

function formatPackageJson(state: LabState): string {
  return JSON.stringify(state.packageJson, null, 2)
}

function listFiles(state: LabState): string {
  const files = new Set<string>(FILE_ORDER.filter((file) => file !== 'package.json' && file !== 'test/health.test.ts'))
  files.add('package.json')
  files.add('test/health.test.ts')
  if (state.built) files.add('dist/server.js')

  return [...files]
    .sort((left, right) => left.localeCompare(right))
    .map((file) => {
      const parts = file.split('/')
      return parts.length > 1 ? `  ${parts.slice(0, -1).join('/')}/\n  ${file}` : file
    })
    .filter((value, index, values) => values.indexOf(value) === index)
    .join('\n')
}

function evaluateExpression(expression: string, state: LabState): string {
  const trimmed = expression.trim()

  if (trimmed === 'process.version') return state.nodeVersion
  if (trimmed === 'process.platform') return 'linux'
  if (trimmed === 'process.arch') return 'x64'
  if (trimmed === 'process.cwd()') return PROJECT_ROOT
  if (trimmed === 'process.env.NODE_ENV') return 'development'
  if (trimmed === 'process.env.PORT') return '3000'
  if (trimmed === 'crypto.randomUUID()') return '4f3c2a7e-9b1d-4c6a-8f20-1d5e7a9b3c11'

  const bufferMatch = trimmed.match(/^Buffer\.from\((['"])(.*?)\1(?:,\s*(['"])utf8\3)?\)\.toString\((['"])base64\4\)$/)
  if (bufferMatch) return Buffer.from(bufferMatch[2] ?? '', 'utf8').toString('base64')

  if (/^(['"]).*\1$/.test(trimmed)) {
    return trimmed.slice(1, -1)
  }

  if (/^[\d\s+\-*/().]+$/.test(trimmed)) {
    // 仅允许数字和运算符，避免执行任意代码。
    const value = Function(`"use strict"; return (${trimmed})`)() as number
    if (typeof value !== 'number' || !Number.isFinite(value)) fail('表达式结果不是有限数字。')
    return String(value)
  }

  fail(`模拟器暂不支持该表达式：${trimmed}`)
}

function handleNodeEval(state: LabState, code: string | undefined): { state: LabState; output: string } {
  if (!code) fail('node -e 需要一个表达式。')

  const logMatch = code.match(/^console\.log\((.*)\)$/s)
  if (logMatch) {
    const value = evaluateExpression(logMatch[1] ?? '', state)
    return { state, output: value }
  }

  const exitMatch = code.match(/^process\.exit\((\d+)\)$/)
  if (exitMatch) {
    state.exitCode = Number(exitMatch[1])
    return { state, output: '' }
  }

  return { state, output: evaluateExpression(code, state) }
}

function startServer(
  state: LabState,
  script: string,
  mode: 'watch' | 'start',
  prefix = '',
): { state: LabState; output: string } {
  if (!fileExists(state, script)) {
    fail(`node:internal/modules/cjs/loader: Cannot find module '${PROJECT_ROOT}/${script}'`)
  }
  if (script === 'dist/server.js' && !state.built) {
    fail(`node:internal/modules/cjs/loader: Cannot find module '${PROJECT_ROOT}/dist/server.js'`)
  }
  if (script.endsWith('.ts') && !state.devInstalled) {
    fail("Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'fastify' imported from " + PROJECT_ROOT + '/' + script)
  }
  if (!state.installed) {
    fail("Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'fastify' imported from " + PROJECT_ROOT + '/' + script)
  }

  state.server = { running: true, pid: SERVER_PID, port: 3000, mode }
  state.exitCode = 0

  const lines = [
    prefix,
    mode === 'watch' ? `Restarting '${script}'` : '',
    'Server listening at http://127.0.0.1:3000',
    mode === 'watch' ? 'watching for file changes...' : '',
  ].filter(Boolean)

  return { state, output: lines.join('\n') }
}

function runScript(state: LabState, script: string): { state: LabState; output: string } {
  const command = state.packageJson.scripts[script]
  if (!command) {
    fail(`npm ERR! Missing script: "${script}"`)
  }

  const header = `> ${state.packageJson.name}@${state.packageJson.version} ${script}\n> ${command}`

  if (['dev', 'build', 'test', 'typecheck', 'lint'].includes(script) && !state.devInstalled) {
    fail(`npm ERR! code 127\nnpm ERR! path ${PROJECT_ROOT}\nnpm ERR! command failed\nnpm ERR! command sh -c ${command}\nnpm ERR! sh: ${command.split(' ')[0]}: not found`)
  }

  if (script === 'dev') {
    const started = startServer(state, 'src/server.ts', 'watch')
    return { state: started.state, output: `${header}\n\n${started.output}` }
  }

  if (script === 'build') {
    state.built = true
    state.files['dist/server.js'] = '// compiled output'
    return { state, output: `${header}\n\nbuild completed · dist/server.js` }
  }

  if (script === 'start') {
    if (!state.built) {
      fail(`> ${state.packageJson.name}@${state.packageJson.version} start\n> ${command}\n\nnode:internal/modules/cjs/loader: Cannot find module '${PROJECT_ROOT}/dist/server.js'`)
    }
    const started = startServer(state, 'dist/server.js', 'start')
    return { state: started.state, output: `${header}\n\n${started.output}` }
  }

  if (script === 'test') {
    return {
      state,
      output: `${header}\n\nTest Files  6 passed (6)\nTests       24 passed (24)`,
    }
  }

  if (script === 'typecheck') {
    return { state, output: `${header}\n\nno type errors` }
  }

  if (script === 'lint') {
    return { state, output: `${header}\n\n✔ 0 problems` }
  }

  return { state, output: header }
}

function npmInstall(state: LabState, tokens: string[]): { state: LabState; output: string } {
  const dev = tokens.some((token) => ['-d', '--save-dev', '--dev'].includes(token.toLowerCase()))
  const productionOnly = tokens.some((token) => token.toLowerCase() === '--omit=dev')
  const specs = tokens.filter((token) => !token.startsWith('-') && token !== 'install' && token !== 'i' && token !== 'add')

  if (specs.length === 0) {
    state.installed = true
    if (!productionOnly) state.devInstalled = true
    state.lockfile = true
    return {
      state,
      output: `added ${productionOnly ? 62 : 84} packages in 2s\n\nfound 0 vulnerabilities`,
    }
  }

  for (const spec of specs) {
    const parsed = parsePackageSpec(spec)
    const version = parsed.version ?? packageVersion(parsed.name)
    if (dev) state.packageJson.devDependencies[parsed.name] = `^${version}`
    else state.packageJson.dependencies[parsed.name] = `^${version}`
  }

  state.installed = true
  if (dev) state.devInstalled = true
  state.lockfile = true

  return {
    state,
    output: `added ${specs.length + (dev ? 4 : 2)} packages in 1s\n\nfound 0 vulnerabilities`,
  }
}

function npmCi(state: LabState, omitDev: boolean): { state: LabState; output: string } {
  if (!state.lockfile) {
    fail('npm ERR! `npm ci` can only install packages when your package.json and package-lock.json are in sync.\nnpm ERR! Missing: package-lock.json')
  }
  state.installed = true
  state.devInstalled = !omitDev
  return {
    state,
    output: `added ${omitDev ? 62 : 84} packages in 1s\n\nfound 0 vulnerabilities`,
  }
}

function npmAudit(omitDev: boolean): string {
  return omitDev ? 'found 0 vulnerabilities in production dependencies' : 'found 0 vulnerabilities'
}

function npmLs(state: LabState): string {
  if (!state.installed) {
    fail('npm ERR! code ELSPROBLEMS\nnpm ERR! missing: fastify@^5.2.0, required by node-lab@0.1.0')
  }
  const dependencyLines = Object.entries(state.packageJson.dependencies).map(
    ([name, range]) => `├── ${name}@${packageVersion(name)} (${range})`,
  )
  const devLines = Object.entries(state.packageJson.devDependencies).map(
    ([name, range]) => `├── ${name}@${packageVersion(name)} (${range})`,
  )
  return `${state.packageJson.name}@${state.packageJson.version} ${PROJECT_ROOT}\n${[...dependencyLines, ...devLines]
    .join('\n')
    .replace(/├── (?=[^\n]*$)/, '└── ')}`
}

function runNpx(state: LabState, tokens: string[]): { state: LabState; output: string } {
  const tool = (tokens[1] ?? '').toLowerCase()

  if (tool === 'tsc') {
    if (!state.devInstalled) fail('npm ERR! could not determine executable to run: tsc')
    if (tokens.includes('--init')) {
      state.files['tsconfig.json'] = state.files['tsconfig.json'] ?? SEED_FILES['tsconfig.json'] ?? ''
      return {
        state,
        output: 'Created a new tsconfig.json with: target ES2022, module NodeNext, strict true',
      }
    }
    if (tokens.includes('-p') || tokens.includes('--project')) {
      state.built = true
      state.files['dist/server.js'] = '// compiled output'
      return { state, output: 'dist/server.js\ndist/app.js' }
    }
    return { state, output: 'no type errors' }
  }

  if (tool === 'tsx') {
    if (!state.devInstalled) fail('npm ERR! could not determine executable to run: tsx')
    const script = tokens.find(
      (token, index) => index > 1 && token !== 'watch' && !token.startsWith('-') && !token.endsWith('.env'),
    )
    if (!script) fail('npx tsx 需要一个脚本路径。')
    const started = startServer(state, script, 'watch')
    return { state: started.state, output: started.output }
  }

  if (tool === 'vitest') {
    if (!state.devInstalled) fail('npm ERR! could not determine executable to run: vitest')
    return {
      state,
      output: tokens.includes('run')
        ? 'Test Files  6 passed (6)\nTests       24 passed (24)'
        : 'Test Files  6 passed (6)\nTests       24 passed (24)\n\nwatching for file changes...',
    }
  }

  if (tool === 'eslint') {
    if (!state.devInstalled) fail('npm ERR! could not determine executable to run: eslint')
    return { state, output: '✔ 0 problems' }
  }

  if (tool === 'prettier') {
    return { state, output: 'All matched files use Prettier code style!' }
  }

  if (tool === 'depcheck') {
    return { state, output: 'No deprecations or unused dependencies found.' }
  }

  fail(`npm ERR! could not determine executable to run: ${tool || '(missing)'}`)
}

function handleNpm(state: LabState, tokens: string[]): { state: LabState; output: string } {
  const sub = (tokens[1] ?? '').toLowerCase()

  if (!sub || sub === '--version' || sub === '-v') return { state, output: state.npmVersion }
  if (sub === 'init') {
    state.packageJson = {
      name: 'node-lab',
      version: '1.0.0',
      private: true,
      type: 'module',
      scripts: {},
      dependencies: {},
      devDependencies: {},
    }
    return { state, output: `Wrote to ${PROJECT_ROOT}/package.json\n\n${formatPackageJson(state)}` }
  }
  if (sub === 'install' || sub === 'i' || sub === 'add') return npmInstall(state, tokens.slice(1))
  if (sub === 'ci') {
    return npmCi(state, tokens.some((token) => token.toLowerCase() === '--omit=dev'))
  }
  if (sub === 'uninstall' || sub === 'remove' || sub === 'rm') {
    const names = tokens.slice(2).filter((token) => !token.startsWith('-'))
    for (const name of names) {
      delete state.packageJson.dependencies[name]
      delete state.packageJson.devDependencies[name]
    }
    return { state, output: `removed ${Math.max(names.length, 1)} packages in 300ms` }
  }
  if (sub === 'ls' || sub === 'list') return { state, output: npmLs(state) }
  if (sub === 'audit') {
    return { state, output: npmAudit(tokens.includes('--omit=dev')) }
  }
  if (sub === 'outdated') {
    return {
      state,
      output: 'Package  Current  Wanted  Latest\nfastify  5.2.1    5.2.1   5.3.0\ntypescript  5.7.2  5.7.2  5.7.3',
    }
  }
  if (sub === 'view' || sub === 'info') {
    const name = tokens[2]
    if (!name) fail('npm ERR! Usage: npm view <package> [field]')
    if (!PACKAGE_VERSIONS[name]) fail(`npm ERR! code E404\nnpm ERR! 404 Not Found - GET https://registry.npmjs.org/${name}`)
    return { state, output: tokens[3] === 'version' ? packageVersion(name) : `${name}@${packageVersion(name)}` }
  }
  if (sub === 'config' && tokens[2] === 'get') {
    return { state, output: 'https://registry.npmjs.org/' }
  }
  if (sub === 'run' || sub === 'run-script') {
    const script = tokens[2]
    if (!script) fail('npm ERR! Usage: npm run <script>')
    return runScript(state, script)
  }
  if (sub === 'test' || sub === 't') return runScript(state, 'test')
  if (sub === 'start') return runScript(state, 'start')
  if (sub === 'pkg') {
    return { state, output: formatPackageJson(state) }
  }

  fail(`npm ERR! Unknown command: "${sub}"`)
}

function handleNode(state: LabState, tokens: string[]): { state: LabState; output: string } {
  const args = tokens.slice(1)
  const first = args[0] ?? ''
  if (args.length === 0) {
    return {
      state,
      output: `Welcome to Node.js ${state.nodeVersion}.\nType ".help" for more information.\n>` ,
    }
  }
  if (args.includes('--version') || args.includes('-v')) return { state, output: state.nodeVersion }
  if (args.includes('--test')) {
    return { state, output: '✔ health route returns 200\n✔ rejects invalid input\n\n# tests 6\n# pass 6\n# fail 0' }
  }
  if (args.includes('--help') || args.includes('-h')) {
    return { state, output: 'Usage: node [options] [script.js]\nRun `node --version`, `node --test` or `node --watch <file>` in this lab.' }
  }

  const evalIndex = args.findIndex((arg) => arg === '-e' || arg === '--eval' || arg === '-p' || arg === '--print')
  if (evalIndex >= 0) {
    return handleNodeEval(state, args[evalIndex + 1])
  }

  if (first === '--check') {
    const file = args[1]
    if (!file) fail('node --check 需要一个文件路径。')
    if (!fileExists(state, file)) fail(`node:internal/modules/cjs/loader: Cannot find module '${PROJECT_ROOT}/${file}'`)
    return { state, output: 'Syntax OK' }
  }

  if (first === '--run') {
    const script = args[1]
    if (!script) fail('node --run 需要一个脚本名。')
    return runScript(state, script)
  }

  if (first === '--inspect-brk') {
    const file = args.find((arg, index) => index > 0 && !arg.startsWith('-'))
    if (!file) fail('node --inspect-brk 需要一个文件路径。')
    const started = startServer(state, file, 'start', 'Debugger listening on ws://127.0.0.1:9229/1f2e...')
    return started
  }

  if (first === '--inspect' || first.startsWith('--inspect=')) {
    const file = args.find((arg, index) => index > 0 && !arg.startsWith('-'))
    if (!file) fail('node --inspect 需要一个文件路径。')
    return startServer(state, file, 'start', 'Debugger listening on ws://127.0.0.1:9229/1f2e...')
  }

  if (first === '--env-file' || first.startsWith('--env-file=')) {
    const envFile = first.includes('=') ? first.split('=')[1] : args[1]
    if (!envFile || !fileExists(state, envFile)) fail(`node: Cannot find env file '${envFile ?? ''}'`)
    const file = first.includes('=') ? args[1] : args[2]
    if (!file) fail('node --env-file 需要一个脚本路径。')
    return startServer(state, file, 'start', 'Loaded 3 environment variables')
  }

  if (first === '--watch' || first === '--watch-path' || first.startsWith('--watch-path=')) {
    let file = first.includes('=') ? args[1] : args[1] === undefined ? undefined : args[2]
    if (first === '--watch') file = args[1]
    if (!file) fail('node --watch 需要一个脚本路径。')
    return startServer(state, file, 'watch')
  }

  if (first === '--cpu-prof') {
    const file = args.find((arg, index) => index > 0 && !arg.startsWith('--') && !arg.startsWith('-'))
    if (!file) fail('node --cpu-prof 需要一个脚本路径。')
    const started = startServer(state, file, 'start', 'CPU profile written to profiles/isolate-0x...-12345.cpuprofile')
    return started
  }

  if (first === '--heap-prof') {
    const file = args.find((arg, index) => index > 0 && !arg.startsWith('--') && !arg.startsWith('-'))
    if (!file) fail('node --heap-prof 需要一个脚本路径。')
    return startServer(state, file, 'start', 'Heap profile written to profiles/Heap.20260101.cpuprofile')
  }

  if (first === '--trace-gc') {
    const file = args.find((arg, index) => index > 0 && !arg.startsWith('-'))
    if (!file) fail('node --trace-gc 需要一个脚本路径。')
    const started = startServer(state, file, 'start', '[12345:0x7f...] 120 ms: Scavenge 12.4 -> 10.1 MB, 1.2 ms')
    return started
  }

  if (first === '--trace-warnings') {
    const file = args.find((arg, index) => index > 0 && !arg.startsWith('-'))
    if (!file) fail('node --trace-warnings 需要一个脚本路径。')
    return startServer(state, file, 'start', '(node:12345) [DEP0040] DeprecationWarning: The `punycode` module is deprecated')
  }

  if (first === '--report-on-signal') {
    const file = args.find((arg, index) => index > 0 && !arg.startsWith('-') && !arg.endsWith('.json'))
    if (!file) fail('node --report-on-signal 需要一个脚本路径。')
    return startServer(state, file, 'start', 'Report will be written on SIGUSR2 to reports/report-20260101.json')
  }

  const file = args.find((arg) => !arg.startsWith('-'))
  if (!file) fail(`node: bad option: ${first}`)
  return startServer(state, file, 'start')
}

function handleCurl(state: LabState, tokens: string[]): { state: LabState; output: string } {
  const url = tokens.find((token) => /^https?:\/\//i.test(token))
  if (!url) fail('curl: try a URL such as http://127.0.0.1:3000/health')
  if (!state.server.running) {
    state.exitCode = 7
    fail('curl: (7) Failed to connect to 127.0.0.1 port 3000 after 0 ms: Could not connect to server')
  }

  const path = url.replace(/^https?:\/\/[^/]+/i, '') || '/'
  if (path === '/health' || path === '/health/ready' || path === '/health/live') {
    return {
      state,
      output: 'HTTP/1.1 200 OK\ncontent-type: application/json; charset=utf-8\ncache-control: no-store\n\n{"ok":true,"uptime":12}',
    }
  }

  state.exitCode = 1
  fail('HTTP/1.1 404 Not Found\ncontent-type: application/json\n\n{"error":{"code":"NOT_FOUND","message":"route not found"}}')
}

function handleKill(state: LabState, tokens: string[]): { state: LabState; output: string } {
  const signal = tokens.find((token) => token.startsWith('-')) ?? '-TERM'
  const pid = Number(tokens.find((token) => /^\d+$/.test(token)))
  if (!state.server.running || state.server.pid !== pid) {
    fail(`kill: (${Number.isFinite(pid) ? pid : '?'}) - No such process`)
  }
  if (signal === '-9' || signal === '-KILL' || signal === '-SIGKILL') {
    state.server = { running: false, pid: null, port: 3000, mode: null }
    return { state, output: `Killed process ${pid}.` }
  }
  state.server = { running: false, pid: null, port: 3000, mode: null }
  return { state, output: 'SIGTERM received, draining connections...\nshutdown complete' }
}

export function executeLabCommand(state: LabState, input: string): LabResult {
  const next = clone(state)
  next.exitCode = 0

  try {
    const tokens = tokenizeCommand(input)
    if (tokens.length === 0) return { state: next, ok: true, output: '' }

    const command = (tokens[0] ?? '').toLowerCase()
    let result: { state: LabState; output: string }

    if (command === 'help') {
      result = {
        state: next,
        output: [
          '支持的命令（教学模拟器）',
          '  node --version | node -e "<code>" | node <file>',
          '  node --watch <file> | node --env-file=.env <file>',
          '  node --test | node --check <file> | node --run <script>',
          '  node --cpu-prof|--inspect|--trace-gc <file>',
          '  npm --version | npm init -y | npm install [pkg] [-D]',
          '  npm ci [--omit=dev] | npm uninstall <pkg> | npm ls',
          '  npm audit | npm outdated | npm view <pkg> version',
          '  npm run <script> | npm test | npm start',
          '  npx tsc --noEmit | npx tsc -p | npx tsx [watch] <file>',
          '  npx vitest run | npx eslint . | npx prettier --check .',
          '  curl -i <url> | kill -TERM <pid> | pwd | ls | cat <file>',
          '  help | clear',
          `项目目录：${PROJECT_ROOT}`,
        ].join('\n'),
      }
    } else if (command === 'clear') {
      result = { state: next, output: '屏幕已清空。' }
    } else if (command === 'pwd') {
      result = { state: next, output: PROJECT_ROOT }
    } else if (command === 'ls') {
      result = { state: next, output: listFiles(next) }
    } else if (command === 'cat') {
      const file = tokens[1]
      if (!file) fail('cat 需要一个文件路径。')
      if (file === 'package.json') result = { state: next, output: formatPackageJson(next) }
      else if (next.files[file] !== undefined) result = { state: next, output: next.files[file] as string }
      else fail(`cat: ${file}: No such file or directory`)
    } else if (command === 'which' && tokens[1] === 'node') {
      result = { state: next, output: '/usr/local/bin/node' }
    } else if (command === 'node') {
      result = handleNode(next, tokens)
    } else if (command === 'npm') {
      result = handleNpm(next, tokens)
    } else if (command === 'npx') {
      result = runNpx(next, tokens)
    } else if (command === 'curl') {
      result = handleCurl(next, tokens)
    } else if (command === 'kill') {
      result = handleKill(next, tokens)
    } else if (command === 'git') {
      const sub = (tokens[1] ?? '').toLowerCase()
      if (sub === 'status') result = { state: next, output: 'On branch main\nnothing to commit, working tree clean' }
      else if (sub === 'diff') result = { state: next, output: 'no whitespace errors.' }
      else fail(`git: '${sub}' is not supported in this lab.`)
    } else {
      fail(`unknown command: ${tokens[0]}\n输入 HELP 查看支持的命令。`)
    }

    return { state: result.state, ok: result.state.exitCode === 0, output: result.output }
  } catch (error) {
    if (error instanceof LabError) {
      next.exitCode = next.exitCode || 1
      return { state: next, ok: false, output: error.message }
    }
    throw error
  }
}
