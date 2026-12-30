import { spawn } from 'node:child_process'

// 用生产构建跑同一套 E2E，验证 History 路由与打包后的资源路径。
const child = spawn('npx playwright test', {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, PLAYWRIGHT_TARGET: 'preview' },
})

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  process.exit(code ?? 1)
})
