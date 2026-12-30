import type { Lesson } from '@/types/content'

export const dataLessons: Lesson[] = [
  {
    slug: 'postgres-sql',
    moduleId: 'data',
    order: 1,
    title: 'PostgreSQL 与 pg：连接池、SQL 与索引',
    summary:
      'Node.js 不负责替你设计数据库。掌握连接池、参数化查询、索引和 EXPLAIN，才能避免 N+1、连接耗尽和慢查询。',
    minutes: 14,
    level: '实战',
    tags: ['PostgreSQL', 'pg', '索引', '连接池'],
    objectives: [
      '正确创建和关闭 pg 连接池',
      '用参数化查询避免 SQL 注入',
      '用 EXPLAIN 和索引定位慢查询',
    ],
    blocks: [
      {
        type: 'p',
        text: '`pg` 是 Node.js 访问 PostgreSQL 最常见的驱动。它提供 `Pool` 管理连接，避免每个请求都新建 TCP 连接。连接池不是越大越好：数据库的连接数、内存和锁竞争都有上限，应用实例数乘以每实例连接数不能超过数据库预算。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '连接池与优雅关闭',
          code: `import { Pool } from 'pg'

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.DB_POOL_MAX ?? 10),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 3_000,
  statement_timeout: 5_000,
})

pool.on('error', (error) => {
  console.error('idle pg client error', error)
})

process.on('SIGTERM', async () => {
  await pool.end()
})`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '连接池耗尽时，请求会排队而不是报错',
        text: '如果所有连接都被慢查询占住，新请求会一直等到 `connectionTimeoutMillis`。监控要同时看 pool total/idle/waiting、数据库活跃连接和慢查询，不能只看 Node 的 CPU。',
      },
      {
        type: 'h2',
        text: '参数化查询不是可选项',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '永远不要把用户输入拼进 SQL',
          code: `// 错误：SQL 注入
await pool.query("select * from users where email = '" + email + "'")

// 正确：参数化
const result = await pool.query(
  'select id, email, created_at from users where email = $1',
  [email],
)

// 动态排序字段要用白名单
const sortable = new Set(['created_at', 'title'])
const sort = sortable.has(input.sort) ? input.sort : 'created_at'
const sql = 'select id, title from tasks order by ' + sort + ' desc limit $1'`,
        },
      },
      {
        type: 'p',
        text: '表名、列名、`ASC/DESC` 不能作为参数占位符，必须用白名单映射。任何把字符串直接拼进 SQL 的地方都要审查，包括 `ORDER BY`、`LIMIT` 和动态筛选条件。',
      },
      {
        type: 'h2',
        text: 'N+1 查询',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '用一次 JOIN 或 IN 查询替代循环',
          code: `// 错误：1 + N 次查询
for (const task of tasks) {
  task.owner = await getUser(task.ownerId)
}

// 正确：一次查完，再在内存里组装
const ownerIds = [...new Set(tasks.map((task) => task.ownerId))]
const users = await pool.query('select id, name from users where id = any($1)', [ownerIds])
const byId = new Map(users.rows.map((user) => [user.id, user]))
for (const task of tasks) task.owner = byId.get(task.ownerId)`,
        },
      },
      {
        type: 'h2',
        text: '索引与 EXPLAIN',
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: '先看执行计划，再建索引',
          code: `explain (analyze, buffers)
select id, title
from tasks
where owner_id = $1 and status = 'open'
order by created_at desc
limit 20;

-- 复合索引的列顺序要匹配过滤与排序
create index tasks_owner_status_created_idx
  on tasks (owner_id, status, created_at desc);`,
        },
      },
      {
        type: 'list',
        items: [
          '索引不是越多越好：每个索引都会增加写入成本和存储',
          '低基数字段（如布尔值）单独建索引通常收益很小',
          '模糊搜索 `%keyword%` 用普通 B-tree 索引无效，考虑全文搜索或 trigram',
          '分页、排序和过滤组合要一起看执行计划，避免只优化 WHERE',
          '生产建索引优先使用 `CREATE INDEX CONCURRENTLY`，避免长时间锁表',
        ],
      },
    ],
    exercise: {
      question:
        '一个列表接口按 `owner_id` 过滤、按 `created_at` 排序，并取前 20 条，但数据量到 100 万后变慢。你会怎么建索引？如何验证？',
      hint: '复合索引的列顺序、排序方向、回表。',
      answer:
        '建立 `(owner_id, created_at DESC)` 的复合索引，让过滤和排序都由索引完成；如果查询还需要其他列且回表成本高，可考虑覆盖索引。用 `EXPLAIN (ANALYZE, BUFFERS)` 验证是否走 Index Scan、实际行数和共享缓冲区命中。还要确认统计信息是最新的，并避免在 `created_at` 上套函数导致索引失效。',
    },
  },
  {
    slug: 'transactions',
    moduleId: 'data',
    order: 2,
    title: '事务、并发与幂等',
    summary:
      '“先查再改”在并发下几乎一定会出问题。理解隔离级别、行锁、乐观锁和幂等键，才能写出不超卖、不重复、不丢更新的业务。',
    minutes: 14,
    level: '实战',
    tags: ['事务', '隔离级别', '行锁', '幂等'],
    objectives: [
      '解释读已提交下的丢失更新和写偏斜',
      '用行锁或版本号实现安全的并发更新',
      '把幂等键放进同一个事务边界',
    ],
    blocks: [
      {
        type: 'p',
        text: '事务保证一组操作要么全部成功，要么全部回滚。但事务不是自动解决并发：多个事务同时读写同一行时，结果取决于隔离级别和锁。Node.js 的异步不会让数据库事务变得自动安全，反而更容易因为 `await` 顺序写错。',
      },
      {
        type: 'table',
        head: ['隔离级别', '能防什么', '仍可能发生'],
        rows: [
          ['Read Uncommitted', '几乎不提供保证', '脏读、不可重复读、幻读'],
          ['Read Committed（PG 默认）', '脏读', '不可重复读、幻读、丢失更新'],
          ['Repeatable Read', '不可重复读、幻读（PG 实现）', '写偏斜、序列化失败需重试'],
          ['Serializable', '大多数并发异常', '冲突时事务会失败，必须重试'],
        ],
      },
      {
        type: 'h2',
        text: '“查库存再扣减”为什么会超卖',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '安全的行锁扣减',
          code: `const client = await pool.connect()
try {
  await client.query('begin')

  const stock = await client.query(
    'select stock from products where id = $1 for update',
    [productId],
  )

  if (!stock.rows[0] || stock.rows[0].stock < quantity) {
    throw new Error('OUT_OF_STOCK')
  }

  await client.query(
    'update products set stock = stock - $1 where id = $2',
    [quantity, productId],
  )

  await client.query(
    'insert into orders (id, product_id, quantity) values ($1, $2, $3)',
    [orderId, productId, quantity],
  )

  await client.query('commit')
} catch (error) {
  await client.query('rollback')
  throw error
} finally {
  client.release()
}`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '不要在事务里做网络请求',
        text: '调用支付、发邮件、请求第三方 API 会让事务持续数秒甚至更久，锁和连接被长期占用。正确做法是把外部副作用放到事务提交后，用 outbox/任务队列保证最终执行。',
      },
      {
        type: 'h2',
        text: '乐观锁：用版本号避免覆盖',
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: '带版本号的条件更新',
          code: `update documents
set content = $1, version = version + 1
where id = $2 and version = $3;`,
        },
      },
      {
        type: 'p',
        text: '如果 `rowCount = 0`，说明有人先改了，返回 409 让客户端重新读取。乐观锁适合冲突不高的场景；高冲突下会频繁失败，行锁或串行化可能更合适。',
      },
      {
        type: 'h2',
        text: '幂等与 outbox',
      },
      {
        type: 'p',
        text: '“订单已创建，但消息没发出去”是分布式系统的经典问题。把业务写入和待发送事件写进同一个数据库事务（outbox），再由后台 worker 投递，可以避免双写不一致。消费者仍要按事件 ID 幂等处理，因为投递通常是至少一次。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: 'Outbox 表',
          code: `create table outbox (
  id uuid primary key,
  aggregate_id uuid not null,
  type text not null,
  payload jsonb not null,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create index outbox_unpublished_idx on outbox (created_at)
  where published_at is null;`,
        },
      },
      {
        type: 'list',
        items: [
          '事务尽量短，先做校验和准备，再开启事务',
          '统一用 `try/catch/finally` 保证 rollback 和连接释放',
          '捕获序列化失败（40001）和死锁（40P01）并有限重试',
          '不要在事务里 `await` 不可控的外部服务',
          '所有可能重复的写操作都问一句：重试一次会怎样？',
        ],
      },
    ],
    exercise: {
      question:
        '两个请求同时读取库存 1，都判断“还有库存”，然后各自扣 1，最后库存变成 -1。请给出两种修复方式并比较。',
      hint: '行锁与条件更新；乐观与悲观。',
      answer:
        '方式一：`SELECT ... FOR UPDATE` 锁住商品行，再判断和扣减，简单直接，但锁持有时间和并发冲突更高。方式二：`UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1`，检查 `rowCount`，一条语句完成条件更新，避免读后写窗口；高并发下仍要处理失败重试。也可以加版本号做乐观锁。无论哪种，都要把订单写入放在同一事务并加幂等键。',
    },
  },
  {
    slug: 'cache-queue',
    moduleId: 'data',
    order: 3,
    title: '缓存与任务队列：把快路径和慢路径分开',
    summary:
      '缓存不是数据库的替代品，队列也不是“异步一下就完事”。理解 cache-aside、失效、穿透、至少一次投递和死信，才能让系统在压力下保持可控。',
    minutes: 13,
    level: '实战',
    tags: ['缓存', '队列', '一致性', '重试'],
    objectives: [
      '设计 cache-aside 的读路径与失效路径',
      '识别缓存穿透、击穿、雪崩的差异',
      '为后台任务设计重试、退避和死信',
    ],
    blocks: [
      {
        type: 'p',
        text: '缓存和队列解决的是两个不同问题：缓存把**可重复读取的热数据**放到更快的介质；队列把**不必在请求内完成的工作**移到后台。两者都需要一致性、失败和可观测性设计，不能只加一个中间件就结束。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'Cache-aside 的最小实现',
          code: `type Cache = {
  get(key: string): Promise<string | null>
  set(key: string, value: string, ttlSeconds: number): Promise<void>
  del(key: string): Promise<void>
}

export async function getProduct(cache: Cache, id: string) {
  const key = 'product:' + id
  const cached = await cache.get(key)
  if (cached) return JSON.parse(cached)

  const product = await db.findProduct(id)
  if (!product) {
    await cache.set(key, 'null', 30)
    return null
  }

  const ttl = 300 + Math.floor(Math.random() * 120)
  await cache.set(key, JSON.stringify(product), ttl)
  return product
}

export async function updateProduct(id: string, input: ProductInput) {
  const product = await db.updateProduct(id, input)
  await cache.del('product:' + id)
  return product
}`,
        },
      },
      {
        type: 'table',
        head: ['问题', '现象', '常见手段'],
        rows: [
          ['穿透', '查询不存在的数据，每次都打数据库', '空值缓存、布隆过滤器、参数校验'],
          ['击穿', '热点 key 过期瞬间大量并发回源', '互斥重建、逻辑过期、singleflight'],
          ['雪崩', '大量 key 同时过期或缓存整体宕机', 'TTL 抖动、分层缓存、限流降级'],
          ['脏读', '更新数据库后旧缓存被回填', '先更新库再删缓存、延迟双删、版本号'],
          ['热 key', '单个 key 流量过高', '本地缓存、key 拆分、读副本'],
        ],
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '缓存删除失败不是“下次再说”',
        text: '更新数据库成功、删除缓存失败，会留下最长一个 TTL 的旧值。至少记录指标和日志，生产可加重试队列、binlog 失效或版本号。不要在没有补偿的情况下假设缓存一定被删掉。',
      },
      {
        type: 'h2',
        text: '队列的语义：至少一次',
      },
      {
        type: 'p',
        text: '大多数任务队列提供至少一次投递：任务可能被执行两次。消费者必须幂等，或者用唯一约束/状态机防止重复副作用。重试要有上限和退避，失败到上限后进入死信队列，等待人工或补偿任务处理。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: 'PostgreSQL 任务表的核心字段',
          code: `create table jobs (
  id uuid primary key,
  type text not null,
  payload jsonb not null,
  status text not null default 'pending',
  attempts integer not null default 0,
  max_attempts integer not null default 5,
  run_at timestamptz not null default now(),
  locked_at timestamptz,
  locked_by text,
  last_error text,
  created_at timestamptz not null default now()
);

create index jobs_ready_idx on jobs (run_at)
  where status = 'pending';`,
        },
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: '用 SKIP LOCKED 安全领取任务',
          code: `with next_job as (
  select id from jobs
  where status = 'pending' and run_at <= now()
  order by run_at
  for update skip locked
  limit 1
)
update jobs
set status = 'running', locked_at = now(), locked_by = $1
where id in (select id from next_job)
returning *;`,
        },
      },
      {
        type: 'steps',
        items: [
          {
            title: '先定义失败语义',
            text: '任务失败后是重试、跳过还是进入死信？哪些错误可重试？网络超时和参数错误不能用同一种策略。',
          },
          {
            title: '设置幂等键',
            text: '用业务唯一键或任务 ID 去重，确保重复投递不会重复扣款、发券或发邮件。',
          },
          {
            title: '监控积压与延迟',
            text: '看 pending 数量、最老任务年龄、重试率和死信数量。只看 worker CPU 会错过队列堵塞。',
          },
        ],
      },
    ],
    exercise: {
      question:
        '商品详情缓存使用 5 分钟固定 TTL，促销开始时大量商品同时过期，数据库瞬间被打满。你会怎么改？',
      hint: '同时过期、热点 key、回源保护。',
      answer:
        '给 TTL 加随机抖动，避免同一秒集中失效；对热点商品用逻辑过期 + 后台异步重建，或加 singleflight/分布式锁保证只有一个请求回源；缓存层加限流和降级，数据库连接池设上限；预热活动商品。若缓存整体不可用，要有本地缓存或静态兜底，而不是把全部流量直接打到数据库。',
    },
  },
]
