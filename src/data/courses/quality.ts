import type { Lesson } from '@/types/content'

export const qualityLessons: Lesson[] = [
  {
    slug: 'testing',
    moduleId: 'quality',
    order: 1,
    title: '测试：单元、集成与端到端',
    summary:
      '测试不是覆盖率数字。把业务规则、HTTP 契约和真实依赖的边界分别测清楚，才能让重构、升级和修 bug 不再靠运气。',
    minutes: 14,
    level: '实战',
    tags: ['Vitest', '集成测试', '测试金字塔', 'Fastify inject'],
    objectives: [
      '为纯逻辑、HTTP 路由和关键流程选择合适测试层级',
      '用依赖注入和测试数据库隔离测试',
      '识别脆弱测试、假通过和 flaky 测试',
    ],
    blocks: [
      {
        type: 'p',
        text: '测试的价值不是“证明代码对”，而是**在改变代码时快速发现行为被破坏**。所以测试应该围绕可观察行为，而不是内部实现。一个把所有私有方法都 mock 掉的测试，重构时会大量失败，却抓不到真正的业务回归。',
      },
      {
        type: 'table',
        head: ['层级', '测什么', '速度', '依赖'],
        rows: [
          ['单元', '纯函数、领域规则、状态机', '毫秒', '无 I/O'],
          ['集成', '路由 + 校验 + 数据库/外部适配器', '秒级', '测试数据库或容器'],
          ['端到端', '真实启动、关键用户路径', '十秒级', '完整环境'],
          ['契约', '服务间请求/响应结构', '秒级', '契约文件或 mock server'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '纯逻辑测试：并发扣减规则',
          code: `import { describe, expect, it } from 'vitest'
import { reserveStock } from './stock'

describe('reserveStock', () => {
  it('reserves stock when enough is available', () => {
    expect(reserveStock({ stock: 5 }, 2)).toEqual({ stock: 3, reserved: 2 })
  })

  it('rejects when stock is insufficient', () => {
    expect(() => reserveStock({ stock: 1 }, 2)).toThrowError('OUT_OF_STOCK')
  })

  it('rejects non-positive quantities', () => {
    expect(() => reserveStock({ stock: 5 }, 0)).toThrowError('INVALID_QUANTITY')
  })
})`,
        },
      },
      {
        type: 'h2',
        text: 'HTTP 集成测试：不要真的监听端口',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '用 Fastify inject 测完整请求链',
          code: `import { buildApp } from '../src/app'
import { beforeEach, describe, expect, it } from 'vitest'

let app: Awaited<ReturnType<typeof buildApp>>

beforeEach(async () => {
  app = await buildApp({ databaseUrl: process.env.TEST_DATABASE_URL })
  await app.ready()
})

afterEach(async () => {
  await app.close()
})

it('creates a task and returns 201', async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/tasks',
    headers: { authorization: 'Bearer ' + await loginAsMember() },
    payload: { title: 'write integration test' },
  })

  expect(response.statusCode).toBe(201)
  expect(response.json()).toMatchObject({ title: 'write integration test' })
})`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '测试数据库也要隔离',
        text: '每个测试文件使用独立 schema/database，或在事务中运行并回滚。不要在生产库上跑测试，也不要用 `FLUSHALL` 这类命令误伤环境。测试结束要关闭连接池，否则进程不退出。',
      },
      {
        type: 'h2',
        text: '什么时候 mock',
      },
      {
        type: 'p',
        text: 'mock 适合隔离**不可控、慢、昂贵或有副作用**的外部依赖：支付、邮件、第三方 API、时间。不要 mock 你正在测试的业务逻辑本身。用依赖注入把边界传进去，测试时替换成假实现，而不是在模块里到处 `vi.mock`。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '可替换的邮件端口',
          code: `export interface Mailer {
  send(input: { to: string; subject: string; text: string }): Promise<void>
}

export function createWelcomeService(mailer: Mailer, clock: () => Date) {
  return {
    async send(user: { email: string; name: string }) {
      await mailer.send({
        to: user.email,
        subject: 'Welcome',
        text: 'Hello ' + user.name + ', ' + clock().toISOString(),
      })
    },
  }
}`,
        },
      },
      {
        type: 'list',
        items: [
          '每个测试只表达一个行为，断言可观察结果',
          '避免断言日志文案、私有字段和调用次数，除非它们就是契约',
          '测试数据用工厂函数生成，显式覆盖边界值',
          '失败信息要能定位：输入、期望、实际',
          'flaky 测试要修复根因，不要靠重跑掩盖',
          '覆盖率是发现盲区的工具，不是目标；关键并发/权限路径必须有测试',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '一个够用的 CI 测试顺序',
          code: `npm ci
npm run typecheck
npm run lint
npm test -- --coverage
npm run test:integration`,
        },
      },
    ],
    exercise: {
      question:
        '一个任务接口的测试 mock 了 repository、校验器和 error handler，只断言 handler 调用了 `res.json`。这样的测试有什么问题？你会怎么改？',
      hint: '测试的是实现还是行为？哪些边界值得真实经过？',
      answer:
        '它验证的是内部调用顺序，重构就会失败，却无法证明 HTTP 状态码、输入校验、权限和数据库写入正确。应改为用 `app.inject` 走完整路由，连接测试数据库，覆盖成功、校验失败、未登录、越权、资源不存在等行为；只 mock 真正的外部服务（邮件、支付）。',
    },
  },
  {
    slug: 'logging',
    moduleId: 'quality',
    order: 2,
    title: '结构化日志与错误分类',
    summary:
      '日志不是 `console.log` 的堆积。用结构化字段、请求 ID、错误 cause 和脱敏策略，让一次故障能从一条日志追到完整链路。',
    minutes: 12,
    level: '实战',
    tags: ['Pino', '结构化日志', '错误', '脱敏'],
    objectives: [
      '输出可检索的结构化 JSON 日志',
      '给每个请求建立 request-id 和上下文',
      '区分可预期错误、依赖错误和程序错误',
    ],
    blocks: [
      {
        type: 'p',
        text: '生产日志首先是**给机器检索的**，其次才是给人看的。`console.log("user " + id + " failed")` 无法按用户、错误码、耗时聚合。结构化日志把关键字段作为 JSON 属性，让日志系统可以过滤、统计和告警。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'Pino + Fastify 请求日志',
          code: `import Fastify from 'fastify'
import pino from 'pino'

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  redact: {
    paths: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.token'],
    censor: '[REDACTED]',
  },
})

const app = Fastify({
  loggerInstance: logger,
  genReqId: (request) => request.headers['x-request-id']?.toString() ?? crypto.randomUUID(),
})

app.addHook('onRequest', async (request) => {
  request.log = request.log.child({
    requestId: request.id,
    userId: request.user?.id,
  })
})`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '日志也会泄露数据',
        text: '请求体、Authorization、Cookie、密码、身份证、银行卡、完整 SQL 参数都可能进入日志。默认脱敏敏感字段，错误对象只记录 message/stack/code，不要把整个请求体原样打印。',
      },
      {
        type: 'table',
        head: ['级别', '用途', '例子'],
        rows: [
          ['fatal', '进程无法继续', '配置缺失、数据库连接彻底失败'],
          ['error', '请求/任务失败且需要关注', '未处理异常、支付失败'],
          ['warn', '可恢复但值得关注', '重试、降级、接近限额'],
          ['info', '关键业务事件', '订单创建、用户登录、任务完成'],
          ['debug', '开发排查细节', '缓存命中、分支选择'],
        ],
      },
      {
        type: 'h2',
        text: '错误分类决定响应与告警',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '领域错误 vs 依赖错误 vs 程序错误',
          code: `export class DomainError extends Error {
  constructor(public code: string, message: string, public status = 400) {
    super(message)
  }
}

export class DependencyError extends Error {
  constructor(public dependency: string, message: string, options?: ErrorOptions) {
    super(message, options)
  }
}

// 路由层
try {
  return await service.execute(input)
} catch (error) {
  if (error instanceof DomainError) {
    return reply.code(error.status).send({ error: { code: error.code, message: error.message } })
  }
  if (error instanceof DependencyError) {
    request.log.error({ err: error }, 'dependency failed')
    return reply.code(503).send({ error: { code: 'SERVICE_UNAVAILABLE' } })
  }
  request.log.fatal({ err: error }, 'unexpected error')
  return reply.code(500).send({ error: { code: 'INTERNAL_ERROR' } })
}`,
        },
      },
      {
        type: 'p',
        text: '领域错误（库存不足、参数非法）可以返回给用户；依赖错误（数据库、下游超时）应返回 503 并触发指标；程序错误（空指针、断言失败）是 bug，要记录完整堆栈并让告警看到。不要把所有异常都变成 500，也不要吞掉异常只返回 `{ ok: false }`。',
      },
      {
        type: 'list',
        items: [
          '请求日志包含 method、path、status、duration、request-id、用户/租户',
          '日志字段命名稳定，避免同一个含义出现多种 key',
          '错误日志带 `cause`，但对外响应不暴露堆栈和 SQL',
          '采样高频 debug 日志，error 日志不要静默丢失',
          '日志写入磁盘要有轮转和容量限制，容器里优先输出到 stdout',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '不要只记录字符串',
          code: `// 不好
console.error('order failed ' + orderId + ' ' + error.message)

// 好
logger.error({
  err: error,
  orderId,
  userId,
  requestId,
  paymentProvider: 'stripe',
  durationMs,
}, 'order payment failed')`,
        },
      },
    ],
    exercise: {
      question:
        '线上大量 500，但日志只有一句 `Error: failed`，没有请求信息。你会怎么改造日志和错误处理，才能在下一次快速定位？',
      hint: '请求 id、错误 cause、分类、上下文、脱敏。',
      answer:
        '为每个请求生成/透传 request-id，在日志中附带 method、path、status、耗时、用户/租户；捕获错误时保留 `cause` 和堆栈，记录错误码与依赖名；区分领域错误、依赖错误和程序错误，分别返回 4xx/503/500 并打不同指标；对敏感字段脱敏。确保错误日志集中输出，不被 catch 后静默吞掉。',
    },
  },
  {
    slug: 'observability',
    moduleId: 'quality',
    order: 3,
    title: '指标、追踪与健康检查',
    summary:
      '可观测性不是“有日志就行”。用指标看趋势、用追踪看链路、用健康检查做决策，再把这些信号映射到 SLO 和告警。',
    minutes: 13,
    level: '实战',
    tags: ['Prometheus', 'OpenTelemetry', 'SLO', '健康检查'],
    objectives: [
      '为 Node 服务设计 RED/USE 指标',
      '用请求 ID 和 trace 串起跨服务链路',
      '区分存活检查、就绪检查和业务健康检查',
    ],
    blocks: [
      {
        type: 'p',
        text: '可观测性由三类信号组成：**指标**回答“系统整体是否健康”，**日志**回答“这一次发生了什么”，**追踪**回答“请求在哪个环节慢/失败”。三者通过 request-id 和 trace-id 关联，才能从告警一路下钻到具体请求。',
      },
      {
        type: 'table',
        head: ['信号', '适合回答', '成本'],
        rows: [
          ['Metrics', 'QPS、错误率、P95、队列积压', '低，适合长期保存'],
          ['Logs', '具体错误、参数、堆栈', '高，需采样和保留策略'],
          ['Traces', '跨服务调用链、每段耗时', '中高，通常采样'],
          ['Profiles', 'CPU/内存热点', '按需采集'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'RED 指标：Rate、Errors、Duration',
          code: `import { Counter, Histogram, register } from 'prom-client'

const httpRequests = new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests',
  labelNames: ['method', 'route', 'status'],
})

const httpDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
})

app.addHook('onResponse', async (request, reply) => {
  const labels = {
    method: request.method,
    route: request.routeOptions.url ?? 'unknown',
    status: String(reply.statusCode),
  }
  httpRequests.inc(labels)
  httpDuration.observe(labels, reply.elapsedTime / 1000)
})

app.get('/metrics', async (_request, reply) => {
  reply.header('content-type', register.contentType)
  return register.metrics()
})`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '不要用原始 URL 当标签',
        text: '把 `/users/123` 和 `/users/456` 当作两个标签，会造成指标基数爆炸。使用路由模板（`/users/:id`），并对用户 ID、租户 ID 等高基数字段保持克制。',
      },
      {
        type: 'h2',
        text: '健康检查要回答不同问题',
      },
      {
        type: 'list',
        items: [
          '`/health/live`：进程是否还活着。不要检查数据库，否则数据库抖动会导致容器被误杀。',
          '`/health/ready`：是否能接收流量。检查必要依赖、迁移版本、关闭信号。',
          '`/health/startup`：启动是否完成，适合慢启动服务。',
          '业务健康：关键队列是否积压、支付成功率是否正常，不应塞进 liveness。',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '就绪检查与优雅下线',
          code: `let shuttingDown = false

app.get('/health/live', async () => ({ ok: true }))

app.get('/health/ready', async (_request, reply) => {
  if (shuttingDown) return reply.code(503).send({ ok: false, reason: 'shutting_down' })
  try {
    await pool.query('select 1')
    return { ok: true }
  } catch {
    return reply.code(503).send({ ok: false, reason: 'database_unavailable' })
  }
})

process.on('SIGTERM', () => {
  shuttingDown = true
})`,
        },
      },
      {
        type: 'h2',
        text: '从指标到 SLO',
      },
      {
        type: 'p',
        text: 'SLO 是可衡量的可靠性目标，例如“99.9% 的请求在 300ms 内成功”。告警应该围绕错误预算消耗，而不是每个 CPU 尖峰都叫人起床。先有 SLI（指标定义），再有 SLO，再有基于多窗口的 burn-rate 告警。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'yaml',
          title: '一个可读的告警示例',
          code: `groups:
  - name: node-api
    rules:
      - alert: HighErrorRate
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m]))
          /
          sum(rate(http_requests_total[5m])) > 0.02
        for: 10m
        labels:
          severity: page
        annotations:
          summary: "5xx error rate above 2% for 10 minutes"`,
        },
      },
      {
        type: 'p',
        text: '追踪方面，OpenTelemetry 可以自动埋点 HTTP、数据库和下游调用。关键是传播 trace context，并为关键业务操作加 span 属性（订单 ID、任务类型），不要记录敏感数据。采样策略要兼顾成本和故障排查。',
      },
    ],
    exercise: {
      question:
        '一个服务部署到 Kubernetes 后，数据库短暂抖动导致所有 Pod 的 `/health` 返回失败，随后所有 Pod 被重启，故障扩大。问题出在哪里？如何改？',
      hint: 'liveness 与 readiness 的职责不同。',
      answer:
        '把依赖检查放进了 liveness。数据库抖动时，进程本身还活着，不应被重启。应将 liveness 只检查进程/事件循环是否健康，readiness 才检查数据库和迁移状态；依赖恢复后 Pod 自动重新接入流量。同时设置合理的启动、超时和失败阈值，避免级联重启。',
    },
  },
]
