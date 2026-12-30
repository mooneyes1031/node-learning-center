import type { Lesson } from '@/types/content'

export const asyncLessons: Lesson[] = [
  {
    slug: 'event-loop',
    moduleId: 'async',
    order: 1,
    title: '事件循环：Node.js 真正的心跳',
    summary:
      '不背阶段名字，而是建立一个能预测输出顺序的模型：调用栈、微任务、`process.nextTick`、定时器和 I/O 回调分别在什么时候执行。',
    minutes: 15,
    level: '进阶',
    tags: ['事件循环', '微任务', 'setImmediate', '阻塞'],
    objectives: [
      '解释一次请求从回调到响应经过哪些阶段',
      '预测 `nextTick`、Promise、setTimeout、setImmediate 的相对顺序',
      '识别阻塞事件循环的代码并给出拆分方案',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Node.js 的事件循环不是一个“无限 while 循环执行回调”这么简单的概念。它围绕 libuv 的几个阶段运转，每个阶段处理一类任务；在阶段切换和每个回调结束后，会清空微任务队列。**你写的 `await`、`Promise.then` 和 `process.nextTick` 并不在同一个队列里。**',
      },
      {
        type: 'table',
        head: ['阶段', '处理什么', '典型 API'],
        rows: [
          ['timers', '到期的定时器回调', '`setTimeout`、`setInterval`'],
          ['pending callbacks', '部分系统回调', 'TCP 错误等'],
          ['poll', '等待并处理 I/O 事件', '网络、文件完成回调'],
          ['check', 'poll 阶段之后立即执行', '`setImmediate`'],
          ['close callbacks', '关闭资源回调', '`socket.on("close")`'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '顺序预测：先别运行，写出答案',
          code: `console.log('A')

setTimeout(() => console.log('B'), 0)
setImmediate(() => console.log('C'))

Promise.resolve().then(() => console.log('D'))
process.nextTick(() => console.log('E'))

console.log('F')

// 常见输出：
// A
// F
// E
// D
// B / C 的顺序在主模块中不保证
// 如果这段代码在 I/O 回调里，C 通常早于 B`,
        },
      },
      {
        type: 'p',
        text: '同步代码先执行，所以 A、F 先打印。同步代码结束后，`nextTick` 队列优先于 Promise 微任务，所以 E 再 D。定时器和 `setImmediate` 分属不同阶段，在主模块中谁先到并不稳定；在 poll 阶段的 I/O 回调里，check 阶段紧接着执行，`setImmediate` 通常更快。不要在生产逻辑里依赖这种不确定顺序。',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '`process.nextTick` 递归会饿死 I/O',
        text: '`nextTick` 队列会在每个阶段之间反复清空。如果在 `nextTick` 里无限追加 `nextTick`，事件循环永远到不了 poll 阶段，网络请求全部得不到处理。Promise 递归也有类似风险。',
      },
      {
        type: 'h2',
        text: '什么在阻塞事件循环',
      },
      {
        type: 'list',
        items: [
          '同步文件 API、同步加密、同步 DNS',
          '大 JSON 的 `JSON.parse` / `JSON.stringify`',
          '复杂正则回溯（尤其是用户可控的超长字符串）',
          '大数组排序、图片处理、PDF 生成',
          '在请求处理函数里 `await` 一个永远不结束的循环或错误重试',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '测量事件循环延迟',
          code: `import { monitorEventLoopDelay } from 'node:perf_hooks'

const histogram = monitorEventLoopDelay({ resolution: 20 })
histogram.enable()

setInterval(() => {
  console.log({
    p50: histogram.percentile(50) / 1e6,
    p99: histogram.percentile(99) / 1e6,
    max: histogram.max / 1e6,
  })
  histogram.reset()
}, 10_000).unref()`,
        },
      },
      {
        type: 'steps',
        items: [
          {
            title: '先测量，再优化',
            text: '记录事件循环延迟、请求 P95 和 CPU 使用率。没有数据时，很容易把数据库慢误判成 Node 慢。',
          },
          {
            title: '把 CPU 任务搬走',
            text: '短任务用 `setImmediate` 切片；长任务用 `worker_threads`、独立进程或专门的计算服务。',
          },
          {
            title: '给外部调用加超时',
            text: '数据库、HTTP、DNS 都要有超时和取消。一个没有超时的下游会把连接池和事件循环一起拖住。',
          },
        ],
      },
    ],
    exercise: {
      question:
        '线上 API 的 P99 从 80ms 突然升到 3s，但数据库、Redis 和下游 HTTP 的监控都正常。你会先看 Node.js 的哪些指标？',
      hint: '延迟不一定是外部依赖。事件循环、GC、连接池、CPU。',
      answer:
        '先看事件循环延迟直方图和 CPU 使用率，再看 GC pause、进程内存、活跃 handle 数和线程池队列。若事件循环延迟同步升高，重点排查同步大计算、正则、JSON、日志序列化和失控的重试；若事件循环正常但请求慢，再查连接池排队、下游超时和文件 I/O。',
    },
  },
  {
    slug: 'promises-async',
    moduleId: 'async',
    order: 2,
    title: 'Promise、并发与取消',
    summary:
      '异步代码最难的不是 `await` 语法，而是错误传播、并发控制、超时和取消。把顺序、并行、失败策略和资源释放写成可检查的代码。',
    minutes: 14,
    level: '进阶',
    tags: ['Promise', '并发', 'AbortController', '错误处理'],
    objectives: [
      '区分串行、并行和受限并发',
      '用 `allSettled`、`any` 处理部分失败',
      '用 `AbortController` 把取消传到下游',
    ],
    blocks: [
      {
        type: 'p',
        text: '`await` 让异步代码看起来像同步，但它不会自动帮你并行，也不会自动处理错误。一个常见的性能问题是：三个互不依赖的请求被写成三个连续的 `await`，总延迟变成三者之和。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '串行 vs 并行',
          code: `// 串行：总耗时约 300ms
const user = await getUser(id)
const orders = await getOrders(id)
const coupons = await getCoupons(id)

// 并行：总耗时约 100ms，但任一失败会让整体 reject
const [user, orders, coupons] = await Promise.all([
  getUser(id),
  getOrders(id),
  getCoupons(id),
])`,
        },
      },
      {
        type: 'table',
        head: ['组合器', '失败策略', '适合场景'],
        rows: [
          ['`Promise.all`', '任一 reject 就整体 reject', '所有结果都必需，失败应中止'],
          ['`Promise.allSettled`', '永不 reject，返回每项状态', '批量任务、部分失败可接受'],
          ['`Promise.race`', '第一个 settle 的结果获胜', '超时、竞速（注意取消落败者）'],
          ['`Promise.any`', '第一个 fulfilled 获胜', '多副本请求、任一可用即可'],
        ],
      },
      {
        type: 'h2',
        text: '并发不是越大越好',
      },
      {
        type: 'p',
        text: '对 10 万个用户同时发请求，会把下游打垮，也会耗尽本进程的 socket 和内存。正确做法是使用固定并发的工作池，或者交给队列系统。关键是**同时存在的 Promise 数量有上限**。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '一个最小并发池',
          code: `export async function mapLimit<T, R>(
  items: readonly T[],
  limit: number,
  task: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let cursor = 0

  async function worker() {
    while (true) {
      const index = cursor++
      if (index >= items.length) return
      results[index] = await task(items[index] as T, index)
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return results
}`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '`await` 写在 for 循环里通常是串行',
        text: '`for (const user of users) await send(user)` 会一个一个发。需要并发时用 `Promise.all`；需要控制速率时用并发池或队列。还要确认失败时是否要继续处理剩余项。',
      },
      {
        type: 'h2',
        text: '超时、取消与资源释放',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '把 AbortSignal 传到 fetch 和数据库',
          code: `import { setTimeout as delay } from 'node:timers/promises'

async function withTimeout<T>(signal: AbortSignal, ms: number, task: (signal: AbortSignal) => Promise<T>) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new Error('timeout')), ms)
  const onAbort = () => controller.abort(signal.reason)
  signal.addEventListener('abort', onAbort, { once: true })

  try {
    return await task(controller.signal)
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', onAbort)
  }
}

const signal = AbortSignal.timeout(2000)
const response = await fetch('https://api.example.com/slow', { signal })`,
        },
      },
      {
        type: 'p',
        text: '取消不是“把 Promise 丢掉”，而是让下游停止工作并释放连接。很多库接受 `AbortSignal`；不支持取消的 API，只能在边界处设置超时，并确保不会继续占用资源。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '不要让 Promise 悄悄失败',
          code: `process.on('unhandledRejection', (reason) => {
  // 记录完整上下文，然后决定是否退出
  console.error('unhandledRejection', reason)
})

// 常见错误：没有 await，也没有 catch
sendWelcomeEmail(user).catch((error) => {
  logger.error({ error, userId: user.id }, 'welcome email failed')
})`,
        },
      },
      {
        type: 'h2',
        text: '错误要带上下文，不要只抛字符串',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '用 cause 保留底层错误',
          code: `try {
  await db.query('select * from users where id = $1', [id])
} catch (error) {
  throw new Error('load user failed: ' + id, { cause: error })
}`,
        },
      },
    ],
    exercise: {
      question:
        '一个接口要并发调用 3 个下游，其中 1 个失败时仍要返回其余 2 个的结果，并在响应里标记降级。应该用哪个 Promise 组合器？还需要注意什么？',
      hint: '不是所有失败都应该让整个请求失败。',
      answer:
        '用 `Promise.allSettled`，逐项检查 `status`，成功的返回值，失败的记录错误并标记 `degraded: true`。同时给每个下游设置独立超时和并发上限；如果失败项是关键数据，不能静默降级，要在响应和指标里明确暴露。',
    },
  },
  {
    slug: 'streams',
    moduleId: 'async',
    order: 3,
    title: 'Stream 与背压：别把文件读进内存',
    summary:
      '上传、下载、日志、CSV、压缩都绕不开流。理解可读/可写/转换流、背压和 `pipeline`，才能让内存占用与文件大小脱钩。',
    minutes: 14,
    level: '进阶',
    tags: ['Stream', '背压', 'pipeline', '内存'],
    objectives: [
      '说清流为什么能处理大文件',
      '用 `pipeline` 正确连接多个流并传播错误',
      '识别背压信号和常见的内存泄漏',
    ],
    blocks: [
      {
        type: 'p',
        text: '如果先把 2GB 文件读进内存再压缩，进程很可能直接 OOM。流把数据拆成小块，生产者和消费者按速度差协调，内存占用只跟缓冲区大小有关，而不是文件总大小。',
      },
      {
        type: 'table',
        head: ['类型', '作用', '例子'],
        rows: [
          ['Readable', '生产数据', '`fs.createReadStream`、HTTP 请求体'],
          ['Writable', '消费数据', '`fs.createWriteStream`、HTTP 响应'],
          ['Duplex', '既可读又可写', 'TCP socket'],
          ['Transform', '读入、转换、输出', 'gzip、CSV 解析、加密'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '上传 → 解压 → 写盘，全程流式',
          code: `import { createReadStream, createWriteStream } from 'node:fs'
import { createGunzip } from 'node:zlib'
import { pipeline } from 'node:stream/promises'

await pipeline(
  createReadStream('backup.json.gz'),
  createGunzip(),
  createWriteStream('backup.json'),
)

console.log('done')`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '不要用 `pipe` 代替错误处理',
        text: '`readable.pipe(writable)` 不会自动销毁所有流，也不会把错误传播到 `await`。优先使用 `pipeline`，它会在任一端失败时清理资源。',
      },
      {
        type: 'h2',
        text: '背压：消费者说“慢一点”',
      },
      {
        type: 'p',
        text: '当 `writable.write()` 返回 `false` 时，表示内部缓冲区已满，生产者应等待 `drain` 事件。`pipeline` 会自动处理这件事；手写 `data` 事件并不断 `write` 则容易把内存撑爆。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '手写背压处理（理解原理，不推荐替代 pipeline）',
          code: `import { once } from 'node:events'

async function copy(readable: NodeJS.ReadableStream, writable: NodeJS.WritableStream) {
  for await (const chunk of readable) {
    if (!writable.write(chunk)) {
      await once(writable, 'drain')
    }
  }
  writable.end()
}`,
        },
      },
      {
        type: 'h2',
        text: '行式处理与异步迭代',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '逐行读取，不把整个文件载入内存',
          code: `import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'

const lines = createInterface({
  input: createReadStream('users.csv'),
  crlfDelay: Infinity,
})

let count = 0
for await (const line of lines) {
  if (!line.trim()) continue
  count += 1
  if (count % 10_000 === 0) console.log('processed', count)
}

console.log('total', count)`,
        },
      },
      {
        type: 'list',
        items: [
          '对象模式（objectMode）适合传结构化小块，但对象开销比 Buffer 大，不要滥用',
          '流的 `highWaterMark` 是缓冲区阈值，不是“每次读取的固定大小”',
          'HTTP 响应被客户端中断时，要监听 `close` 并停止上游读取',
          '压缩后再计算大小/哈希，否则你算的是原始数据',
          '大文件上传要有总大小限制、类型校验和临时文件清理',
        ],
      },
      {
        type: 'p',
        text: '流的错误经常以“内存慢慢涨、请求偶尔挂住、临时文件残留”出现。写流式代码时，要在失败路径上删除临时文件、销毁上游、关闭数据库游标，并用真实大文件压测。',
      },
    ],
    exercise: {
      question:
        '一个 CSV 导出接口用 `fs.readFileSync` 读 500MB 文件再 `res.send`，上线后经常 OOM。请给出流式改造方案，并说明如何限制失败影响。',
      hint: '读取、转换、响应、断连、临时文件。',
      answer:
        '用 `fs.createReadStream` 接 `Transform`（按行转换）再接 `res`，通过 `pipeline` 串联并传播错误。设置最大导出行数和超时；监听客户端断开并销毁流；不要同时把 500MB 放进字符串。若需要生成临时文件，使用唯一路径并在 `finally` 清理，设置磁盘配额和并发导出上限。',
    },
  },
  {
    slug: 'timers-workers',
    moduleId: 'async',
    order: 4,
    title: '定时器、Worker 与 CPU 密集任务',
    summary:
      '定时器会漂移，`setInterval` 会重叠，CPU 密集任务会阻塞事件循环。理解 worker_threads、进程与队列的边界，才能把计算从请求路径里拿出去。',
    minutes: 13,
    level: '进阶',
    tags: ['定时器', 'worker_threads', 'CPU', '进程'],
    objectives: [
      '避免 `setInterval` 的重叠执行和进程无法退出',
      '用 Worker 执行 CPU 密集任务并传递结果',
      '区分 Worker、Cluster 和独立队列的适用场景',
    ],
    blocks: [
      {
        type: 'p',
        text: '`setTimeout(fn, 1000)` 不保证 1000ms 后精确执行，只保证“至少大约 1000ms 后有机会执行”。如果事件循环被占住，回调会延后。`setInterval` 更危险：上一次任务还没结束，下一次已经排上，容易并发重叠。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '用递归 setTimeout 避免重叠',
          code: `let stopped = false

async function tick() {
  if (stopped) return
  try {
    await syncOrders()
  } catch (error) {
    console.error('sync failed', error)
  } finally {
    if (!stopped) setTimeout(tick, 5_000).unref()
  }
}

setTimeout(tick, 5_000).unref()

process.on('SIGTERM', () => {
  stopped = true
})`,
        },
      },
      {
        type: 'callout',
        tone: 'tip',
        title: '`unref()` 让定时器不阻止进程退出',
        text: '一个只做后台轮询的 `setInterval` 如果一直引用事件循环，进程收到停止信号后可能迟迟不退出。对不需要阻止退出的定时器调用 `unref()`，并在关闭流程里清理它。',
      },
      {
        type: 'h2',
        text: 'Worker 适合什么',
      },
      {
        type: 'table',
        head: ['方案', '隔离级别', '适合'],
        rows: [
          ['`worker_threads`', '同进程内线程', '图片处理、压缩、加密、JSON 大计算'],
          ['`cluster` / 多进程', '独立进程', 'HTTP 服务横向扩展，利用多核'],
          ['独立任务服务', '独立部署', '长时间任务、可重试、需要水平扩展'],
          ['`child_process`', '子进程', '调用外部 CLI（FFmpeg、ImageMagick）'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '一个最小 Worker',
          code: `// worker.ts
import { parentPort, workerData } from 'node:worker_threads'

const result = workerData.numbers.reduce((sum: number, value: number) => sum + value, 0)
parentPort?.postMessage(result)

// main.ts
import { Worker } from 'node:worker_threads'

export function sumInWorker(numbers: number[]): Promise<number> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), {
      workerData: { numbers },
    })
    worker.once('message', resolve)
    worker.once('error', reject)
  })
}`,
        },
      },
      {
        type: 'p',
        text: 'Worker 之间默认通过消息传递复制数据，不是共享普通对象。大对象序列化本身也有成本；可以用 `SharedArrayBuffer` 共享原始字节，但要自己处理同步。不要为了“看起来并发”把每个小请求都丢进 Worker，线程启动和通信有固定开销。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '限制 Worker 数量',
          code: `import os from 'node:os'

const MAX_WORKERS = Math.max(1, os.availableParallelism() - 1)
let active = 0

export async function runCpuTask<T>(task: () => Promise<T>): Promise<T> {
  while (active >= MAX_WORKERS) {
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
  active += 1
  try {
    return await task()
  } finally {
    active -= 1
  }
}`,
        },
      },
      {
        type: 'h2',
        text: '长时间任务应该进队列',
      },
      {
        type: 'p',
        text: '如果任务可能运行几分钟、需要重试、需要跨机器扩容，Worker 不够。用任务表或消息队列记录状态，Worker 进程从队列取任务，API 只负责入队并返回任务 ID。这样部署、扩缩容和故障恢复都更简单。',
      },
    ],
    exercise: {
      question:
        '一个导出接口需要在请求里把 20 万行数据生成 Excel，耗时 12 秒，导致所有请求变慢。你会怎么改？',
      hint: '服务端是否必须同步返回文件？任务状态如何查询？',
      answer:
        '改为异步任务：API 校验参数后写入任务表并返回 202 + taskId；独立 worker 生成文件并上传对象存储，记录进度和错误；客户端轮询或订阅完成事件，再用短时签名 URL 下载。同时限制并发导出数、设置文件过期清理。若必须同步，也要限制行数并把生成工作放到 Worker，且设置超时，但这仍不适合大文件。',
    },
  },
]
