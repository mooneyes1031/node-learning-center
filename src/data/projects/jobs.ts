import type { Project } from '@/types/content'

export const jobRunnerProject: Project = {
  slug: 'job-runner',
  title: 'JobRunner：可靠后台任务',
  subtitle: '用 PostgreSQL SKIP LOCKED 做任务队列，处理重试、幂等、死信与优雅关闭',
  level: '实战',
  duration: '5–7 小时',
  stack: ['Node.js 24', 'TypeScript', 'PostgreSQL', 'Fastify', 'Prometheus', 'Vitest'],
  runnable: {
    status: 'ready',
    label: '可运行 · node-lab',
    detail: '完整实现位于 ../node-lab：SKIP LOCKED 抢占、指数退避、死信、租约回收、worker 进程与黑盒验收。',
  },
  summary:
    '实现一个不依赖额外消息中间件的任务队列：API 入队，worker 用 SKIP LOCKED 领取任务，支持指数退避、幂等执行、超时、死信和指标。重点是失败语义，而不是“异步一下”。',
  outcomes: [
    '能解释至少一次投递与幂等的关系',
    '能用 SKIP LOCKED 让多个 worker 安全并发取任务',
    '能为不同错误设计重试、退避和死信策略',
    '能优雅关闭 worker 并让崩溃任务被重新领取',
    '能监控队列积压、最老任务年龄和成功率',
  ],
  architecture: [
    'HTTP API 写入 jobs 表并立即返回 202 + jobId',
    'worker 用 SKIP LOCKED 批量领取 pending 任务，设置租约',
    'handler registry 按任务类型分发，handler 必须幂等',
    '成功后标记 done；失败按可重试性计算退避，超过上限进 dead',
    '心跳/租约超时的 running 任务由回收任务重新放回 pending',
    'Prometheus 指标 + 管理接口查看积压、失败和死信',
  ],
  dataModel: [
    {
      name: 'jobs',
      kind: 'table',
      example: 'id, type, payload, status, attempts, run_at, locked_by',
      purpose: '任务事实来源；状态机 pending/running/done/dead',
    },
    {
      name: 'job_attempts',
      kind: 'append-only table',
      example: 'job_id, attempt, error, started_at, finished_at',
      purpose: '每次执行的审计和耗时，用于排查重试',
    },
    {
      name: 'dead_letters',
      kind: 'table / view',
      example: 'job_id, reason, payload, failed_at',
      purpose: '超过重试上限或不可重试的任务，等待人工处理',
    },
    {
      name: 'job_locks',
      kind: 'lease',
      example: 'job_id, worker_id, expires_at',
      purpose: '租约；也可直接放在 jobs 表，用 locked_at 判断',
    },
    {
      name: 'outbox',
      kind: 'table',
      example: 'id, type, payload, published_at',
      purpose: '业务事务与任务入队的一致性（可选扩展）',
    },
  ],
  steps: [
    {
      title: '1. 设计任务状态机',
      text:
        '先把状态和合法迁移写清楚：pending → running → done；running → pending（可重试）；running → dead（不可重试或超限）。不要用布尔 `finished` 混杂所有情况。',
      code: {
        lang: 'sql',
        title: 'migrations/001_jobs.sql',
        code: `create table jobs (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  payload jsonb not null,
  status text not null default 'pending'
    check (status in ('pending', 'running', 'done', 'dead')),
  attempts integer not null default 0,
  max_attempts integer not null default 5,
  run_at timestamptz not null default now(),
  locked_at timestamptz,
  locked_by text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index jobs_ready_idx on jobs (run_at)
  where status = 'pending';

create index jobs_stale_idx on jobs (locked_at)
  where status = 'running';`,
      },
    },
    {
      title: '2. 入队 API 与幂等键',
      text:
        '入队也要幂等。用业务唯一键或 `Idempotency-Key` 防止用户重试创建重复任务。返回 202 和任务 ID，不要假装任务已经完成。',
      code: {
        lang: 'ts',
        title: 'src/http/enqueue.ts',
        code: `app.post('/api/jobs', {
  schema: {
    body: {
      type: 'object',
      required: ['type', 'payload'],
      properties: {
        type: { type: 'string', enum: ['send-email', 'generate-report'] },
        payload: { type: 'object' },
      },
    },
  },
}, async (request, reply) => {
  const job = await jobs.enqueue({
    type: request.body.type,
    payload: request.body.payload,
    idempotencyKey: request.headers['idempotency-key'],
  })

  return reply.code(202).send({ id: job.id, status: job.status })
})`,
      },
    },
    {
      title: '3. 用 SKIP LOCKED 领取任务',
      text:
        '多个 worker 同时执行同一条 SQL，`SKIP LOCKED` 会跳过已被别人锁住的行，不会排队等锁。领取后设置 `locked_at` 租约，避免任务永远卡在 running。',
      code: {
        lang: 'sql',
        title: 'src/jobs/claim.sql',
        code: `with next_job as (
  select id
  from jobs
  where status = 'pending' and run_at <= now()
  order by run_at
  for update skip locked
  limit 1
)
update jobs
set status = 'running',
    attempts = attempts + 1,
    locked_at = now(),
    locked_by = $1,
    updated_at = now()
where id in (select id from next_job)
returning *;`,
      },
    },
    {
      title: '4. Handler 注册表与幂等',
      text:
        'handler 不知道数据库锁，它只接收 payload 和上下文。每个 handler 必须能安全重复执行：用业务唯一键、状态检查或 upsert，而不是假设只调用一次。',
      code: {
        lang: 'ts',
        title: 'src/jobs/handlers.ts',
        code: `type Handler = (payload: unknown, context: { jobId: string; attempt: number }) => Promise<void>

const handlers = new Map<string, Handler>()

handlers.set('send-email', async (payload) => {
  const input = emailSchema.parse(payload)
  await mailer.sendOnce(input.idempotencyKey, input)
})

handlers.set('generate-report', async (payload) => {
  const input = reportSchema.parse(payload)
  await reports.generate(input.reportId)
})

export function getHandler(type: string): Handler {
  const handler = handlers.get(type)
  if (!handler) throw new NonRetryableError('UNKNOWN_JOB_TYPE')
  return handler
}`,
      },
    },
    {
      title: '5. 重试、退避与错误分类',
      text:
        '网络超时、限流、临时 5xx 可重试；参数错误、权限失败、未知类型不可重试。退避加随机抖动，避免大量任务同一秒重试造成惊群。',
      code: {
        lang: 'ts',
        title: 'src/jobs/retry.ts',
        code: `export function nextRunAt(attempt: number): Date {
  const base = Math.min(60_000, 1_000 * 2 ** (attempt - 1))
  const jitter = Math.floor(Math.random() * 0.3 * base)
  return new Date(Date.now() + base + jitter)
}

export async function failJob(job: Job, error: unknown) {
  const retryable = !(error instanceof NonRetryableError)
  const exhausted = job.attempts >= job.max_attempts

  if (!retryable || exhausted) {
    await db.query(
      "update jobs set status = 'dead', last_error = $1, updated_at = now() where id = $2",
      [String(error), job.id],
    )
    return
  }

  await db.query(
    "update jobs set status = 'pending', run_at = $1, locked_at = null, locked_by = null, last_error = $2 where id = $3",
    [nextRunAt(job.attempts), String(error), job.id],
  )
}`,
      },
    },
    {
      title: '6. 回收超时任务',
      text:
        'worker 可能崩溃、被 kill 或网络断开。定期把 `running` 且租约过期的任务放回 pending，并增加 attempts；如果已经超过上限则进入 dead。回收任务本身要幂等。',
      code: {
        lang: 'sql',
        title: 'src/jobs/reclaim.sql',
        code: `update jobs
set status = case
      when attempts >= max_attempts then 'dead'
      else 'pending'
    end,
    locked_at = null,
    locked_by = null,
    last_error = coalesce(last_error, 'lease expired'),
    updated_at = now()
where status = 'running'
  and locked_at < now() - interval '5 minutes';`,
      },
    },
    {
      title: '7. 优雅关闭与并发控制',
      text:
        'worker 收到 SIGTERM 后停止领取新任务，等待当前任务完成，再关闭数据库连接。并发数要有上限，既保护数据库，也让失败影响可控。',
      code: {
        lang: 'ts',
        title: 'src/worker.ts',
        code: `let stopping = false
const CONCURRENCY = Number(process.env.WORKER_CONCURRENCY ?? 5)

process.on('SIGTERM', () => {
  stopping = true
})

async function loop(workerId: string) {
  while (!stopping) {
    const job = await claimJob(workerId)
    if (!job) {
      await delay(1_000)
      continue
    }

    try {
      await getHandler(job.type)(job.payload, { jobId: job.id, attempt: job.attempts })
      await markDone(job.id)
    } catch (error) {
      await failJob(job, error)
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => loop('worker-' + i)))
await pool.end()`,
      },
    },
    {
      title: '8. 指标、死信与故障演练',
      text:
        '监控 pending 数量、最老 pending 年龄、running 超时数、成功/失败/重试率和 dead 数量。演练：kill -9 worker、让 handler 抛错、制造数据库慢查询，确认任务能被回收且不会重复扣款。',
      code: {
        lang: 'ts',
        title: 'src/metrics.ts',
        code: `import { Gauge, Counter } from 'prom-client'

export const pendingJobs = new Gauge({
  name: 'jobs_pending',
  help: 'Pending jobs',
  async collect() {
    const result = await db.query("select count(*)::int as count from jobs where status = 'pending'")
    this.set(result.rows[0].count)
  },
})

export const oldestPendingAge = new Gauge({
  name: 'jobs_oldest_pending_age_seconds',
  help: 'Age of oldest pending job',
  async collect() {
    const result = await db.query(
      "select extract(epoch from now() - min(run_at)) as age from jobs where status = 'pending'",
    )
    this.set(Number(result.rows[0]?.age ?? 0))
  },
})

export const failedJobs = new Counter({
  name: 'jobs_failed_total',
  help: 'Failed job attempts',
  labelNames: ['type', 'retryable'],
})`,
      },
    },
  ],
  checklist: [
    '多个 worker 并发领取不会拿到同一条任务',
    '任务成功后状态为 done，重复投递不会重复产生副作用',
    '可重试错误按指数退避重试，超过上限进入 dead',
    '不可重试错误直接进入 dead，不浪费重试次数',
    'kill -9 worker 后租约过期的任务能被重新领取',
    'SIGTERM 后不再领取新任务，当前任务完成或超时退出',
    'API 返回 202，任务状态可查询，积压和失败有指标',
    '死信有查看、重放和丢弃的管理流程',
  ],
  pitfalls: [
    '先查任务再更新状态，两个 worker 同时拿到同一条',
    'handler 假设只执行一次，重试导致重复扣款/发券',
    '所有错误都无限重试，毒任务拖垮队列',
    'worker 崩溃后任务永远停在 running',
    '关闭时直接 exit，正在执行的任务没有释放锁',
    '只监控 worker CPU，不监控积压和最老任务年龄',
  ],
  extensions: [
    '用 outbox 把业务事务和入队合并，避免双写丢失',
    '增加优先级队列和每租户配额',
    '用 Redis/BullMQ 对比实现，讨论运维成本',
    '加入任务依赖 DAG 和取消语义',
    '压测 10 万条任务，记录吞吐、P95 和积压恢复时间',
  ],
}
