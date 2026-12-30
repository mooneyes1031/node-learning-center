import { describe, expect, it } from 'vitest'
import { createLabState, executeLabCommand, tokenizeCommand } from './lab'

function run(input: string, state = createLabState()) {
  return executeLabCommand(state, input)
}

describe('tokenizeCommand', () => {
  it('supports quoted arguments and escaped characters', () => {
    expect(tokenizeCommand('node -e "console.log(1 + 2)"')).toEqual(['node', '-e', 'console.log(1 + 2)'])
    expect(tokenizeCommand("node -e 'console.log(42)'")).toEqual(['node', '-e', 'console.log(42)'])
    expect(tokenizeCommand('  npm   run dev  ')).toEqual(['npm', 'run', 'dev'])
  })

  it('reports unclosed quotes', () => {
    expect(() => tokenizeCommand('node -e "oops')).toThrow('引号未闭合')
  })
})

describe('node commands', () => {
  it('reports the runtime version and evaluates a small expression', () => {
    expect(run('node --version').output).toBe('v24.18.0')
    expect(run('node -v').output).toBe('v24.18.0')
    expect(run('node -e "console.log(1 + 2)"').output).toBe('3')
    expect(run('node -e "console.log(process.version)"').output).toBe('v24.18.0')
  })

  it('checks syntax and reports missing files', () => {
    expect(run('node --check src/server.js').output).toBe('Syntax OK')
    const missing = run('node src/missing.js')
    expect(missing.ok).toBe(false)
    expect(missing.output).toContain('Cannot find module')
  })

  it('runs tests and starts a watched server', () => {
    expect(run('node --test').output).toContain('# pass 6')
    const started = run('node --watch src/server.js')
    expect(started.ok).toBe(true)
    expect(started.output).toContain('watching for file changes')
    const curl = run('curl -i http://127.0.0.1:3000/health', started.state)
    expect(curl.output).toContain('HTTP/1.1 200 OK')
    const killed = run('kill -TERM 4242', curl.state)
    expect(killed.output).toContain('shutdown complete')
  })

  it('fails to start a build artifact before build', () => {
    const result = run('node dist/server.js')
    expect(result.ok).toBe(false)
    expect(result.output).toContain('Cannot find module')
  })
})

describe('npm commands', () => {
  it('initializes a package and lists dependencies', () => {
    const init = run('npm init -y')
    expect(init.output).toContain('Wrote to')
    expect(init.state.packageJson.scripts).toEqual({})
    expect(run('npm ls').output).toContain('fastify')
  })

  it('installs and removes dependencies', () => {
    const installed = run('npm install pino')
    expect(installed.state.packageJson.dependencies.pino).toBe('^9.6.0')
    expect(installed.output).toContain('added')

    const dev = run('npm install -D eslint', installed.state)
    expect(dev.state.packageJson.devDependencies.eslint).toBe('^9.17.0')

    const removed = run('npm uninstall pino', dev.state)
    expect(removed.state.packageJson.dependencies.pino).toBeUndefined()
    expect(removed.output).toContain('removed')
  })

  it('runs scripts, builds, and starts the built server', () => {
    const dev = run('npm run dev')
    expect(dev.output).toContain('Server listening')
    expect(run('curl -i http://127.0.0.1:3000/health', dev.state).output).toContain('200 OK')

    const built = run('npm run build')
    expect(built.state.built).toBe(true)
    const start = run('npm start', built.state)
    expect(start.output).toContain('Server listening')
    expect(start.state.server.running).toBe(true)
  })

  it('fails start before build and unknown scripts', () => {
    const start = run('npm start')
    expect(start.ok).toBe(false)
    expect(start.output).toContain('Cannot find module')

    const missing = run('npm run nope')
    expect(missing.ok).toBe(false)
    expect(missing.output).toContain('Missing script')
  })

  it('distinguishes development and production installs', () => {
    const production = run('npm ci --omit=dev')
    expect(production.state.devInstalled).toBe(false)
    const typecheck = run('npm run typecheck', production.state)
    expect(typecheck.ok).toBe(false)
    expect(typecheck.output).toContain('not found')

    const restored = run('npm install', production.state)
    expect(restored.state.devInstalled).toBe(true)
    expect(run('npm run typecheck', restored.state).ok).toBe(true)
  })

  it('audits, reads package metadata and runs npx tools', () => {
    expect(run('npm audit').output).toContain('0 vulnerabilities')
    expect(run('npm audit --omit=dev').output).toContain('production')
    expect(run('npm view fastify version').output).toBe('5.3.0')
    expect(run('npx tsc --noEmit').output).toContain('no type errors')
    expect(run('npx vitest run').output).toContain('24 passed')
    expect(run('npx eslint .').output).toContain('0 problems')
  })

  it('starts TypeScript through tsx', () => {
    const started = run('npx tsx watch src/server.ts')
    expect(started.ok).toBe(true)
    expect(started.output).toContain('Server listening')
  })
})

describe('shell helpers and errors', () => {
  it('supports pwd, ls, cat, help and clear', () => {
    expect(run('pwd').output).toBe('/workspace/node-lab')
    expect(run('ls').output).toContain('package.json')
    expect(JSON.parse(run('cat package.json').output).name).toBe('node-lab')
    expect(run('help').output).toContain('npm run <script>')
    expect(run('clear').output).toContain('屏幕已清空')
  })

  it('returns friendly errors for unknown commands and bad arity', () => {
    const unknown = run('nope')
    expect(unknown.ok).toBe(false)
    expect(unknown.output).toContain('unknown command')
    expect(run('npm run').ok).toBe(false)
    expect(run('cat missing.txt').ok).toBe(false)
    expect(run('curl -i http://127.0.0.1:3000/health').ok).toBe(false)
  })

  it('does not mutate the previous state object', () => {
    const state = createLabState()
    const result = run('npm install pino', state)
    expect(state.packageJson.dependencies.pino).toBeUndefined()
    expect(result.state.packageJson.dependencies.pino).toBeDefined()
  })
})
