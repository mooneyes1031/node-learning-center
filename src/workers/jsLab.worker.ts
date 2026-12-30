import type { JsLabTest } from '@/types/content'
import { compileLabEntry, runLabTests } from '@/lib/jsLabHarness'

interface LabWorkerScope {
  onmessage: ((event: MessageEvent<{ code: string; entryName: string; tests: JsLabTest[] }>) => void) | null
  postMessage: (message: unknown) => void
}

const scope = self as unknown as LabWorkerScope

scope.onmessage = async (event) => {
  const { code, entryName, tests } = event.data
  let entry: unknown
  try {
    entry = compileLabEntry(code, entryName)
  } catch (error) {
    scope.postMessage({
      type: 'compile-error',
      message: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
    })
    return
  }
  if (typeof entry !== 'function') {
    scope.postMessage({
      type: 'compile-error',
      message: `没有找到函数 ${entryName}，请检查函数名是否写对。`,
    })
    return
  }
  const results = await runLabTests(entry, tests)
  scope.postMessage({ type: 'done', results })
}
