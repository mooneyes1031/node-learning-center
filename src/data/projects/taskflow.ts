import type { Project } from '@/types/content'

export const taskflowProject: Project = {
  slug: 'taskflow-api',
  title: 'TaskFlow：生产级任务 API',
  subtitle: '从一个能跑的 CRUD，走到有认证、授权、幂等、测试和部署计划的后端',
  level: '实战',
  duration: '6–8 小时',
  stack: ['Node.js 24', 'TypeScript', 'Fastify', 'PostgreSQL', 'Vitest', 'Docker'],
  runnable: {
    status: 'ready',
    label: '可运行 · node-lab',
    detail: '完整实现位于 ../node-lab：多租户 CRUD、会话、幂等、乐观锁、真实 PostgreSQL 集成测试与生产构建验收。',
  },
  summary:
    '实现一个多租户任务管理 API。重点不是接口数量，而是把输入校验、会话认证、对象级授权、游标分页、幂等创建、集成测试和优雅关闭连成一条完整的生产链路。',
  outcomes: [
    '能画出请求从路由、校验、认证、授权到数据库的完整路径',
    '能解释为什么授权条件必须进入查询，而不是查完再判断',
    '能为创建接口设计可并发安全的幂等键',
    '能用 Fastify inject 和测试数据库覆盖成功、越权、冲突和失败路径',
    '能写出非 root、多阶段构建的 Node 镜像，并说明发布顺序',
  ],
  architecture: [
    'Fastify 应用工厂：负责注册插件、路由、错误处理和生命周期',
    'HTTP 层只做协议转换和输入校验，业务逻辑进入 service',
    'Repository 负责参数化 SQL，授权条件与业务查询合并',
    'PostgreSQL 保存用户、任务、事件和幂等键；事务保证写入原子性',
    'Cookie Session：数据库中保存哈希后的会话令牌，可立即撤销',
    '结构化日志 + request-id + Prometheus 指标；关闭时先下线再排空',
  ],
  dataModel: [
    {
      name: 'users',
      kind: 'table',
      example: 'id, tenant_id, email, password_hash, role',
      purpose: '账号、租户和全局角色；邮箱在租户内唯一',
    },
    {
      name: 'tasks',
      kind: 'table',
      example: 'id, tenant_id, owner_id, title, status, version',
      purpose: '任务主体；所有查询必须带 tenant_id',
    },
    {
      name: 'task_events',
      kind: 'append-only table',
      example: 'id, task_id, type, actor_id, payload, created_at',
      purpose: '审计和事件回放，不覆盖历史',
    },
    {
      name: 'sessions',
      kind: 'table',
      example: 'token_hash, user_id, expires_at, revoked_at',
      purpose: '可撤销会话；只存令牌哈希，不存明文',
    },
    {
      name: 'idempotency_keys',
      kind: 'table',
      example: 'key, user_id, request_hash, response_body',
      purpose: '创建任务的幂等重放；按用户与请求体隔离',
    },
  ],
  steps: [
    {
      title: '1. 搭出可测试的应用工厂',
      text:
        '先把 `buildApp()` 和 `listen()` 分开。测试只构建应用、不监听端口；生产入口负责配置、信号和启动。这样所有集成测试都能复用同一套插件和错误处理。',
      code: {
        lang: 'ts',
        title: 'src/app.ts',
        code: `import Fastify from 'fastify'
import { registerRoutes } from './routes.js'
import { dbPlugin } from './plugins/db.js'
import { authPlugin } from './plugins/auth.js'

export async function buildApp(options: { databaseUrl: string; logger?: boolean }) {
  const app = Fastify({ logger: options.logger ?? false, bodyLimit: 1_000_000 })

  await app.register(dbPlugin, { connectionString: options.databaseUrl })
  await app.register(authPlugin)
  await app.register(registerRoutes, { prefix: '/api' })

  app.setErrorHandler((error, request, reply) => {
    if (error.validation) {
      return reply.code(400).send({ error: { code: 'VALIDATION_ERROR' } })
    }
    request.log.error({ err: error }, 'request failed')
    return reply.code(500).send({ error: { code: 'INTERNAL_ERROR' } })
  })

  return app
}`,
      },
    },
    {
      title: '2. 用迁移建立数据模型',
      text:
        '迁移脚本要可重复执行、按顺序编号。任务表带 `tenant_id` 和复合索引；不要等数据量上来再补租户条件。事件表只追加，方便审计。',
      code: {
        lang: 'sql',
        title: 'migrations/001_init.sql',
        code: `create extension if not exists pgcrypto;

create table users (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  email text not null,
  password_hash text not null,
  role text not null default 'member' check (role in ('member', 'admin', 'owner')),
  created_at timestamptz not null default now(),
  unique (tenant_id, email)
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  owner_id uuid not null references users(id),
  title text not null,
  status text not null default 'open' check (status in ('open', 'done', 'archived')),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_list_idx on tasks (tenant_id, status, created_at desc, id desc);

create table task_events (
  id bigserial primary key,
  task_id uuid not null references tasks(id) on delete cascade,
  actor_id uuid not null references users(id),
  type text not null,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  revoked_at timestamptz
);`,
      },
    },
    {
      title: '3. 会话认证：Cookie 里只放随机令牌',
      text:
        '登录成功后生成 32 字节随机令牌，数据库只存 SHA-256 哈希，Cookie 设置 HttpOnly/Secure/SameSite。这样 XSS 拿不到令牌，数据库泄露也不能直接复用会话。',
      code: {
        lang: 'ts',
        title: 'src/auth/session.ts',
        code: `import { createHash, randomBytes } from 'node:crypto'

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export async function createSession(pool: Pool, userId: string) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  await pool.query(
    'insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)',
    [hashToken(token), userId, expiresAt],
  )

  return { token, expiresAt }
}

export async function readSession(pool: Pool, token: string) {
  const result = await pool.query(
    'select user_id from sessions where token_hash = $1 and revoked_at is null and expires_at > now()',
    [hashToken(token)],
  )
  return result.rows[0]?.user_id ?? null
}`,
      },
    },
    {
      title: '4. 授权条件进入 SQL',
      text:
        '任务详情、更新和删除都必须同时限制租户和归属。管理员可以跨成员但仍不能跨租户。查不到统一返回 404，避免通过状态码枚举资源。',
      code: {
        lang: 'ts',
        title: 'src/tasks/repository.ts',
        code: `export async function findTaskForUser(
  pool: Pool,
  input: { taskId: string; userId: string; tenantId: string; isAdmin: boolean },
) {
  const result = await pool.query(
    \`select * from tasks
     where id = $1 and tenant_id = $2
       and (owner_id = $3 or $4 = true)\`,
    [input.taskId, input.tenantId, input.userId, input.isAdmin],
  )
  return result.rows[0] ?? null
}

export async function updateTask(
  pool: Pool,
  input: { taskId: string; tenantId: string; title: string; version: number },
) {
  const result = await pool.query(
    \`update tasks
     set title = $1, version = version + 1, updated_at = now()
     where id = $2 and tenant_id = $3 and version = $4
     returning *\`,
    [input.title, input.taskId, input.tenantId, input.version],
  )
  return result.rows[0] ?? null
}`,
      },
    },
    {
      title: '5. 游标分页与稳定排序',
      text:
        '用 `(created_at, id)` 作为游标，避免同一时间创建的多条任务在分页时重复或漏掉。索引顺序要和查询一致，每页最多 100 条。',
      code: {
        lang: 'ts',
        title: 'src/tasks/list.ts',
        code: `export async function listTasks(pool: Pool, query: ListQuery) {
  const limit = Math.min(query.limit ?? 20, 100)
  const cursor = query.cursor

  const result = await pool.query(
    \`select id, title, status, created_at
     from tasks
     where tenant_id = $1
       and ($2::text is null or status = $2)
       and ($3::timestamptz is null or (created_at, id) < ($3, $4))
     order by created_at desc, id desc
     limit $5\`,
    [query.tenantId, query.status ?? null, cursor?.createdAt ?? null, cursor?.id ?? null, limit + 1],
  )

  const hasMore = result.rowCount > limit
  const items = result.rows.slice(0, limit)
  return {
    items,
    nextCursor: hasMore
      ? { createdAt: items.at(-1)?.created_at, id: items.at(-1)?.id }
      : null,
  }
}`,
      },
    },
    {
      title: '6. 幂等创建：并发重试只产生一条任务',
      text:
        '客户端为一次创建生成 `Idempotency-Key`。服务端在事务中占位，唯一约束挡住并发；同一个键配不同请求体返回 409，而不是悄悄复用旧结果。',
      code: {
        lang: 'ts',
        title: 'src/tasks/create-idempotent.ts',
        code: `export async function createTaskIdempotent(pool: Pool, input: CreateInput) {
  const client = await pool.connect()
  try {
    await client.query('begin')

    const inserted = await client.query(
      \`insert into idempotency_keys (key, user_id, request_hash, expires_at)
       values ($1, $2, $3, now() + interval '24 hours')
       on conflict (key) do nothing
       returning key\`,
      [input.idempotencyKey, input.userId, input.requestHash],
    )

    if (inserted.rowCount === 0) {
      const existing = await client.query(
        'select user_id, request_hash, response_body from idempotency_keys where key = $1',
        [input.idempotencyKey],
      )
      const row = existing.rows[0]
      if (!row || row.user_id !== input.userId || row.request_hash !== input.requestHash) {
        throw new AppError(409, 'IDEMPOTENCY_CONFLICT', 'key reused with different request')
      }
      await client.query('commit')
      return row.response_body
    }

    const task = await client.query(
      'insert into tasks (tenant_id, owner_id, title) values ($1, $2, $3) returning *',
      [input.tenantId, input.userId, input.title],
    )

    await client.query(
      'update idempotency_keys set response_body = $1 where key = $2',
      [task.rows[0], input.idempotencyKey],
    )
    await client.query('commit')
    return task.rows[0]
  } catch (error) {
    await client.query('rollback')
    throw error
  } finally {
    client.release()
  }
}`,
      },
    },
    {
      title: '7. 用集成测试覆盖真实边界',
      text:
        '至少覆盖：未登录 401、创建成功 201、空标题 400、A 访问 B 的任务 404、重复幂等键返回同一结果、不同请求体 409。测试使用独立 schema，结束关闭连接池。',
      code: {
        lang: 'ts',
        title: 'test/tasks.test.ts',
        code: `it('does not allow tenant A to read tenant B task', async () => {
  const { token: tokenA } = await loginAs('a@example.com')
  const taskB = await createTaskForTenantB()

  const response = await app.inject({
    method: 'GET',
    url: '/api/tasks/' + taskB.id,
    headers: { cookie: 'session=' + tokenA },
  })

  expect(response.statusCode).toBe(404)
})

it('replays the same response for the same idempotency key', async () => {
  const headers = { cookie: 'session=' + token, 'idempotency-key': 'key-1' }
  const first = await app.inject({ method: 'POST', url: '/api/tasks', headers, payload: { title: 'x' } })
  const second = await app.inject({ method: 'POST', url: '/api/tasks', headers, payload: { title: 'x' } })

  expect(second.statusCode).toBe(first.statusCode)
  expect(second.json()).toEqual(first.json())
})`,
      },
    },
    {
      title: '8. 交付：镜像、关闭与运行手册',
      text:
        '使用多阶段构建，非 root 运行；先停流量、再排空、最后关闭数据库。发布顺序是迁移（向后兼容）→ 新镜像 → 观察错误率和 P95 → 失败回滚镜像。',
      code: {
        lang: 'dockerfile',
        title: 'Dockerfile',
        code: `FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
RUN useradd --system --uid 10001 app
COPY --from=build --chown=app:app /app/node_modules ./node_modules
COPY --from=build --chown=app:app /app/dist ./dist
COPY --from=build --chown=app:app /app/package.json ./
USER app
CMD ["node", "dist/server.js"]`,
      },
    },
  ],
  checklist: [
    '所有写接口在运行时校验 body/params/query，非法输入返回 400',
    '未登录返回 401，已登录但无权限返回 404/403，且不泄露资源是否存在',
    '跨租户读取、修改、删除任务全部失败，并有自动化测试',
    '重复提交同一个幂等键返回相同结果，不同请求体返回 409',
    '分页在并发插入时不会重复或漏项，最大页大小受限',
    '慢查询有索引和 EXPLAIN 记录，连接池上限有依据',
    '集成测试可在干净数据库上重复运行，结束后连接池关闭',
    '收到 SIGTERM 后 readiness 先失败，进行中的请求完成或超时退出',
  ],
  pitfalls: [
    '只在 TypeScript 里声明类型，没有运行时校验',
    '先查出整行再在内存里判断权限，日志/序列化仍可能泄露',
    '把 JWT 放 localStorage，并声称“无状态所以安全”',
    '分页使用 offset 且没有稳定排序，数据变动时重复漏项',
    '幂等键不绑定用户和请求体，导致跨用户复用结果',
    '每个副本各跑一次迁移，造成锁竞争和半完成状态',
  ],
  extensions: [
    '加入 refresh token 轮换和“注销全部设备”',
    '用 OpenAPI 生成客户端并做契约测试',
    '加入 outbox + 邮件 worker，处理任务分配通知',
    '用 k6 压测列表和创建接口，记录 P95 与数据库连接等待',
    '把会话迁移到 Redis，并演示会话存储故障时的降级策略',
  ],
}
