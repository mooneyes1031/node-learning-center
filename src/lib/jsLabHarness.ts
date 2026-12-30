import type { JsLabTest } from '@/types/content'

export interface JsLabTestResult {
  name: string
  passed: boolean
  expected: unknown
  actual?: unknown
  error?: string
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function deepEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true
  if (!isObject(left) || !isObject(right)) return false
  if (left instanceof Date || right instanceof Date) {
    return left instanceof Date && right instanceof Date && left.getTime() === right.getTime()
  }
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right)) return false
    return left.length === right.length && left.every((item, index) => deepEqual(item, right[index]))
  }
  const leftKeys = Object.keys(left)
  const rightKeys = Object.keys(right)
  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every(
      (key) => Object.prototype.hasOwnProperty.call(right, key) && deepEqual(left[key], right[key]),
    )
  )
}

export function formatLabValue(value: unknown): string {
  if (value === undefined) return 'undefined'
  if (typeof value === 'number' && Number.isNaN(value)) return 'NaN'
  if (typeof value === 'function') return '[Function]'
  if (typeof value === 'bigint') return `${String(value)}n`
  try {
    const text = JSON.stringify(value)
    return text === undefined ? String(value) : text
  } catch {
    return String(value)
  }
}

export function compileLabEntry(code: string, entryName: string): unknown {
  if (!/^[A-Za-z_$][\w$]*$/.test(entryName)) {
    throw new Error('题目入口名称不合法')
  }
  const factory = new Function(
    `"use strict";\n${code}\n;return typeof ${entryName} === 'function' ? ${entryName} : undefined;`,
  ) as () => unknown
  return factory()
}

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (
  ...args: string[]
) => (...args: unknown[]) => Promise<unknown>

export async function runLabTests(
  entry: unknown,
  tests: readonly JsLabTest[],
): Promise<JsLabTestResult[]> {
  const results: JsLabTestResult[] = []
  for (const test of tests) {
    try {
      const run = new AsyncFunction('entry', `"use strict";\n${test.code}`)
      const actual = await run(entry)
      const passed = deepEqual(actual, test.expected)
      const outcome = {
        name: test.name,
        passed,
        expected: test.expected,
        actual,
      }
      results.push(outcome)
    } catch (error) {
      results.push({
        name: test.name,
        passed: false,
        expected: test.expected,
        error: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
      })
    }
  }
  return results
}

export interface JsLabEvaluation {
  compileError?: string
  results: JsLabTestResult[]
}

export async function evaluateLabCode(
  code: string,
  entryName: string,
  tests: readonly JsLabTest[],
): Promise<JsLabEvaluation> {
  let entry: unknown
  try {
    entry = compileLabEntry(code, entryName)
  } catch (error) {
    return {
      compileError: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
      results: [],
    }
  }
  if (typeof entry !== 'function') {
    return { compileError: `没有找到函数 ${entryName}，请检查函数名是否写对。`, results: [] }
  }
  return { results: await runLabTests(entry, tests) }
}
