import type { Lesson } from '@/types/content'

export const httpLessons: Lesson[] = [
  {
    slug: 'http-basics',
    moduleId: 'http',
    order: 1,
    title: 'HTTP 服务端：请求到底经历了什么',
    summary:
      '从 TCP 连接、HTTP 报文、请求体解析到响应结束，理解框架帮你隐藏了什么。这样遇到 431、超时、连接泄漏和 keep-alive 问题时，才知道从哪里查。',
    minutes: 13,
    level: '进阶',
    tags: ['HTTP', '连接', '超时', 'keep-alive'],
    objectives: [
      '描述一次 HTTP 请求在 Node.js 中的生命周期',
      '正确处理请求体、状态码、Content-Type 和超时',
      '理解反向代理与连接复用对服务端的影响',
    ],
    blocks: [
      {
        type: 'p',
        text: 'HTTP 是应用层协议，底层通常跑在 TCP 上。客户端建立连接、发送请求行和头部、可选地发送请求体，服务端解析后返回状态行、响应头和响应体。Node.js 的 `http` 模块负责解析报文和管理连接，框架再叠加路由与中间件。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '标准库 HTTP 服务：手动处理请求体',
          code: `import { createServer } from 'node:http'

const MAX_BODY = 1_000_000

const server = createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/echo') {
    res.writeHead(404, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ error: 'not_found' }))
    return
  }

  let size = 0
  const chunks: Buffer[] = []

  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY) {
      res.writeHead(413, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ error: 'payload_too_large' }))
      req.destroy()
      return
    }
    chunks.push(chunk)
  }

  const body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  res.writeHead(200, { 'content-type': 'application/json' })
  res.end(JSON.stringify({ received: body }))
})

server.requestTimeout = 15_000
server.headersTimeout = 10_000
server.listen(3000, '127.0.0.1')`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '请求体没有默认的“安全大小”',
        text: '不限制请求体，攻击者可以用超大 JSON 或慢速上传耗尽内存和连接。框架通常有 bodyLimit 配置，但要显式设置，并考虑反向代理层的限制。',
      },
      {
        type: 'table',
        head: ['状态码', '语义', '常见误用'],
        rows: [
          ['200', '成功', '创建资源也返回 200，丢失语义'],
          ['201', '已创建', '没有返回 Location 或资源标识'],
          ['204', '成功但无响应体', '仍然返回 JSON'],
          ['400', '请求格式/参数错误', '把业务冲突也当成 400'],
          ['401', '未认证', '和 403 混用'],
          ['403', '已认证但无权限', '泄露资源是否存在'],
          ['404', '资源不存在', '为了“安全”对所有错误都返回 500'],
          ['409', '状态冲突', '重复创建、库存冲突很适合'],
          ['429', '限流', '没有 Retry-After'],
        ],
      },
      {
        type: 'h2',
        text: '超时不是一个数字，而是一组预算',
      },
      {
        type: 'list',
        items: [
          '`headersTimeout`：接收请求头的最长时间，防止慢速攻击',
          '`requestTimeout`：接收整个请求的最长时间',
          '`keepAliveTimeout`：空闲连接保持时间，要小于反向代理的空闲超时',
          '下游调用超时：必须小于本接口的总预算，给错误处理留余量',
          '数据库语句超时、连接池获取超时、锁等待超时',
        ],
      },
      {
        type: 'p',
        text: '生产环境通常在 Node 前放 Nginx、ALB 或 API Gateway。代理会终止 TLS、复用连接、缓冲请求体，也会引入自己的超时。后端 `keepAliveTimeout` 如果大于代理空闲超时，代理可能把请求发到刚被后端关闭的连接，出现偶发 502。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '用 curl 观察真实响应',
          code: `curl -i http://127.0.0.1:3000/health
curl -i -X POST http://127.0.0.1:3000/echo \\
  -H 'content-type: application/json' \\
  --data '{"hello":"node"}'

# 只显示状态码、耗时和响应大小
curl -s -o /dev/null -w '%{http_code} %{time_total}s %{size_download}B\\n' \\
  http://127.0.0.1:3000/health`,
        },
      },
      {
        type: 'p',
        text: '排查线上 HTTP 问题时，先确认请求有没有到 Node、响应有没有完整写回、连接是否被谁先关闭。日志里记录 method、path、status、耗时、request-id 和上游地址，比只打印“请求失败”有用得多。',
      },
    ],
    exercise: {
      question:
        'Nginx 把请求转发给 Node 后偶发 502，但 Node 日志里请求都成功。你会优先检查哪些超时和连接配置？',
      hint: 'keep-alive、代理空闲超时、后端关闭连接的时机。',
      answer:
        '检查 Nginx 的 `keepalive_timeout`、`proxy_read_timeout`、`proxy_send_timeout` 与 Node 的 `keepAliveTimeout`、`headersTimeout` 是否匹配。常见问题是 Node 的空闲超时短于代理，代理复用了后端已关闭的连接。让后端 keepAliveTimeout 略大于代理，或让代理禁用对后端的空闲复用，并确认健康检查不会误杀。',
    },
  },
  {
    slug: 'fastify-api',
    moduleId: 'http',
    order: 2,
    title: 'Fastify API：路由、校验与错误边界',
    summary:
      '用一个真实框架把 HTTP 层组织起来：schema 校验、插件封装、统一错误响应、请求上下文和生命周期钩子。重点不是 API 背得全，而是边界清楚。',
    minutes: 15,
    level: '实战',
    tags: ['Fastify', 'schema', '错误处理', '插件'],
    objectives: [
      '用 Fastify 组织可测试的路由和插件',
      '在边界处校验参数并返回统一错误结构',
      '理解 hook、decorator 和封装的边界',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Fastify 的核心设计是“schema 优先 + 插件封装”。路由声明输入和输出 schema，框架负责校验与序列化；插件有独立作用域，适合把数据库、认证、限流拆成可复用模块。相比把所有逻辑塞进一个 `app.get`，这种结构更容易测试和维护。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '最小可运行 API',
          code: `import Fastify from 'fastify'

const app = Fastify({
  logger: true,
  bodyLimit: 1_000_000,
})

app.get('/health', async () => ({ ok: true }))

app.post('/tasks', {
  schema: {
    body: {
      type: 'object',
      required: ['title'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        priority: { type: 'integer', minimum: 1, maximum: 5, default: 3 },
      },
    },
    response: {
      201: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          priority: { type: 'integer' },
        },
      },
    },
  },
}, async (request, reply) => {
  const task = await request.server.tasks.create(request.body)
  return reply.code(201).send(task)
})

await app.listen({ port: 3000, host: '0.0.0.0' })`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'TypeScript 类型不会在运行时校验',
        text: '`request.body as CreateTask` 只是骗过编译器。请求体来自网络，必须在运行时用 schema 或 Zod 校验。Fastify 的 JSON Schema 会做校验和序列化，减少手写 if。',
      },
      {
        type: 'h2',
        text: '插件与封装',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '把数据库挂到应用上',
          code: `import fp from 'fastify-plugin'
import { Pool } from 'pg'

export default fp(async (app) => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  app.decorate('db', pool)

  app.addHook('onClose', async () => {
    await pool.end()
  })
}, { name: 'db' })`,
        },
      },
      {
        type: 'p',
        text: '`fastify-plugin` 会打破封装，让装饰器对父作用域可见；普通插件默认只在子作用域生效。认证插件、数据库连接通常需要 `fp`，而一组只属于某个前缀的路由则不需要。理解这个边界，能避免“为什么另一个路由拿不到装饰器”。',
      },
      {
        type: 'h2',
        text: '统一错误响应',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '错误处理器：区分可预期错误与未知错误',
          code: `class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
  ) {
    super(message)
  }
}

app.setErrorHandler((error, request, reply) => {
  if (error.validation) {
    return reply.code(400).send({
      error: { code: 'VALIDATION_ERROR', message: 'invalid request', details: error.validation },
    })
  }

  if (error instanceof AppError) {
    return reply.code(error.statusCode).send({
      error: { code: error.code, message: error.message },
    })
  }

  request.log.error({ err: error }, 'unhandled request error')
  return reply.code(500).send({
    error: { code: 'INTERNAL_ERROR', message: 'internal server error' },
  })
})`,
        },
      },
      {
        type: 'p',
        text: '不要把数据库错误、堆栈和 SQL 原文直接返回给客户端。对外返回稳定错误码和可读消息，对内日志保留完整 `cause`、request-id 和用户/租户标识。错误结构一经公开，就当成 API 契约维护。',
      },
      {
        type: 'table',
        head: ['位置', '适合放什么', '不适合放什么'],
        rows: [
          ['路由 handler', '业务编排、调用 service', '拼接 SQL、直接处理密码'],
          ['service', '领域逻辑、事务边界', '读取 HTTP 请求对象'],
          ['repository', 'SQL 和持久化细节', '返回 HTTP 状态码'],
          ['hook', '认证、日志、限流、请求上下文', '复杂业务分支'],
          ['plugin', '基础设施连接与复用', '全局可变状态'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '用 inject 做无端口集成测试',
          code: `const response = await app.inject({
  method: 'POST',
  url: '/tasks',
  payload: { title: 'write tests' },
})

expect(response.statusCode).toBe(201)
expect(response.json()).toMatchObject({ title: 'write tests' })`,
        },
      },
    ],
    exercise: {
      question:
        '一个路由用 TypeScript 声明 `body: { title: string }`，但客户端发送 `{}` 时服务端仍然创建了空标题任务。为什么？怎么修？',
      hint: '编译时类型与运行时输入是两件事。',
      answer:
        'TypeScript 类型在运行时被擦除，`request.body` 仍然是任意 JSON。需要添加 runtime schema（Fastify JSON Schema 或 Zod）并启用校验，未通过时返回 400。service 层也应做领域校验（例如 trim 后不能为空），不能只依赖 HTTP 层。',
    },
  },
  {
    slug: 'rest-design',
    moduleId: 'http',
    order: 3,
    title: 'REST API 设计：状态码、分页与幂等',
    summary:
      '接口设计是长期契约。把资源建模、分页、过滤、错误结构、幂等和版本演进想清楚，比选框架更能决定项目后期的维护成本。',
    minutes: 13,
    level: '实战',
    tags: ['REST', '分页', '幂等', 'API 契约'],
    objectives: [
      '用资源而非动词组织主要接口',
      '选择 offset 或 cursor 分页并解释取舍',
      '为创建/支付等操作设计幂等键',
    ],
    blocks: [
      {
        type: 'p',
        text: 'REST 不是“URL 里不要出现动词”这么简单。它的核心是围绕资源建模，用 HTTP 方法和状态码表达意图，让客户端可以预测行为。真正的业务动作（支付、取消、重试）可以用子资源或明确的 action 端点，不必为了纯洁性扭曲模型。',
      },
      {
        type: 'table',
        head: ['方法', '幂等', '典型用途'],
        rows: [
          ['GET', '是', '读取，不应产生副作用'],
          ['POST', '否', '创建资源或提交动作'],
          ['PUT', '是', '整体替换或幂等创建'],
          ['PATCH', '不一定', '部分更新，需定义合并语义'],
          ['DELETE', '是', '删除，重复删除可返回 204/404'],
        ],
      },
      {
        type: 'h2',
        text: '分页：offset 简单，cursor 稳定',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'Cursor 分页的响应与 SQL',
          code: `// GET /tasks?limit=20&cursor=2026-01-01T10:00:00Z
const limit = Math.min(Number(query.limit ?? 20), 100)

const rows = await db.query(
  'select id, title, created_at from tasks where created_at < $1 order by created_at desc limit $2',
  [cursor ?? new Date().toISOString(), limit + 1],
)

const hasMore = rows.rowCount > limit
const items = rows.rows.slice(0, limit)
const nextCursor = hasMore ? items.at(-1)?.created_at : null

return { items, nextCursor }`,
        },
      },
      {
        type: 'list',
        items: [
          'offset 分页实现简单，但深页会扫描并丢弃大量行，数据变动时还会重复/漏项',
          'cursor 分页适合时间线、日志、消息流，但只能按稳定排序字段前进',
          '排序字段必须有索引，并且组合排序要加唯一键打破平局',
          '返回 `nextCursor` 而不是让客户端猜；没有更多时返回 `null`',
          '限制每页最大条数，避免一次拉全表',
        ],
      },
      {
        type: 'h2',
        text: '创建操作的幂等键',
      },
      {
        type: 'p',
        text: '网络超时不代表服务端没成功。客户端重试 `POST /orders` 可能创建两笔订单。幂等键把“同一业务请求”映射到同一个结果：客户端生成唯一键，服务端在事务里先占位，成功返回原结果，失败允许重试。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: '幂等键表',
          code: `create table idempotency_keys (
  key text primary key,
  user_id uuid not null,
  request_hash text not null,
  response_status integer,
  response_body jsonb,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index on idempotency_keys (expires_at);`,
        },
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '幂等处理的关键顺序',
          code: `await db.query('begin')

const existing = await db.query(
  'select * from idempotency_keys where key = $1 and user_id = $2 for update',
  [key, userId],
)

if (existing.rows[0]) {
  await db.query('commit')
  return replay(existing.rows[0])
}

await db.query(
  'insert into idempotency_keys (key, user_id, request_hash, expires_at) values ($1, $2, $3, now() + interval \\'24 hours\\')',
  [key, userId, hash],
)

const order = await createOrder(db, userId, body)
await db.query(
  'update idempotency_keys set response_status = $1, response_body = $2 where key = $3',
  [201, order, key],
)

await db.query('commit')`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '幂等键要绑定用户和请求内容',
        text: '只按 key 去重会让不同用户或不同请求体复用一个结果。存储 `user_id` 和请求体哈希；同一个 key 配不同请求体应返回 409，而不是静默返回旧结果。',
      },
      {
        type: 'h2',
        text: '错误结构与版本演进',
      },
      {
        type: 'code',
        snippet: {
          lang: 'json',
          title: '稳定的错误响应',
          code: `{
  "error": {
    "code": "TASK_NOT_FOUND",
    "message": "task not found",
    "requestId": "req_01J...",
    "details": []
  }
}`,
        },
      },
      {
        type: 'p',
        text: '错误码是给程序判断的，message 是给人看的，requestId 是给排查用的。新增字段通常向后兼容，删除字段和改变语义则需要版本策略。与其过早做 `/v2`，不如先保证契约测试、弃用公告和客户端升级窗口。',
      },
    ],
    exercise: {
      question:
        '客户端在创建订单后网络超时，用户点击重试，服务端创建了两笔订单。请设计一个幂等方案，并说明并发重试时如何保证只创建一次。',
      hint: '唯一键、事务、行锁、请求哈希。',
      answer:
        '客户端为一次下单生成 UUID 作为 `Idempotency-Key`，重试时复用同一个键。服务端在数据库中建立 `(user_id, key)` 唯一约束，在同一个事务里先插入幂等记录（或 `SELECT ... FOR UPDATE` 锁定已存在记录），再创建订单并保存响应。并发请求只有一个能插入成功，另一个读取已存在记录并返回相同结果；若请求体哈希不一致返回 409。',
    },
  },
]
