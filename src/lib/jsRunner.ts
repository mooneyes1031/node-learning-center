import type { JsLabTask } from '@/types/content'
import type { JsLabTestResult } from './jsLabHarness'

export interface JsLabRunResult {
  compileError?: string
  timedOut?: boolean
  results: JsLabTestResult[]
}

type WorkerReply =
  | { type: 'done'; results: JsLabTestResult[] }
  | { type: 'compile-error'; message: string }

export function runJsLabTask(
  task: JsLabTask,
  code: string,
  timeoutMs = 6000,
): Promise<JsLabRunResult> {
  return new Promise((resolve) => {
    let settled = false
    const worker = new Worker(new URL('../workers/jsLab.worker.ts', import.meta.url), {
      type: 'module',
    })
    const finish = (result: JsLabRunResult) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      worker.terminate()
      resolve(result)
    }
    const timer = window.setTimeout(() => {
      finish({ timedOut: true, results: [] })
    }, timeoutMs)
    worker.onmessage = (event: MessageEvent<WorkerReply>) => {
      const reply = event.data
      if (reply.type === 'compile-error') {
        finish({ compileError: reply.message, results: [] })
      } else {
        finish({ results: reply.results })
      }
    }
    worker.onerror = (event) => {
      finish({ compileError: event.message || '浏览器执行器出错，请重试。', results: [] })
    }
    worker.postMessage({ code, entryName: task.entry, tests: task.tests })
  })
}
