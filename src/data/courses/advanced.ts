import type { Lesson } from '@/types/content'

export const advancedLessons: Lesson[] = [
  {
    slug: 'v8-memory',
    moduleId: 'advanced',
    order: 1,
    title: 'V8 内存、GC 与泄漏定位',
    summary:
      '内存告警不等于“堆泄漏”。先分清 RSS、heapUsed、external 和 Buffer，再用 GC 日志与 heap snapshot 找到真正持有对象的代码。',
    minutes: 16,
    level: '实战',
    tags: ['V8', 'GC', '内存泄漏', 'heap snapshot', '诊断'],
    objectives: [
      '区分 V8 堆、Buffer 外部内存和进程 RSS',
      '读懂 GC 日志并用两次 heap snapshot 定位增长对象',
      '为缓存、监听器、定时器和流建立有界生命周期',
    ],
    blocks: [
      {
        type: 'p',
        text: '线上“内存泄漏”经常被混为一谈：有人看容器 RSS，有人看 `heapUsed`，有人只看 OOM 次数。三者的含义不同，定位手段也不同。先确认是哪一类内存在涨，再决定是否抓堆快照。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '先分清三种内存',
          code: `const usage = process.memoryUsage()

console.log({
  // 进程总常驻内存，包含 V8 堆、原生内存、代码段等
  rss: Math.round(usage.rss / 1024 / 1024),
  // V8 堆中当前存活的对象
  heapUsed: Math.round(usage.heapUsed / 1024 / 1024),
  heapTotal: Math.round(usage.heapTotal / 1024 / 1024),
  // 绑定到 JavaScript 对象的原生内存
  external: Math.round(usage.external / 1024 / 1024),
  // Buffer / ArrayBuffer 的字节数
  arrayBuffers: Math.round(usage.arrayBuffers / 1024 / 1024),
})`,
        },
      },
      {
        type: 'table',
        head: ['现象', '优先工具', '常见原因'],
        rows: [
          ['heapUsed 阶梯上涨，GC 后不回落', '两次 heap snapshot 对比', '全局缓存、闭包、监听器、未清理的定时器'],
          ['external / arrayBuffers 持续上涨', 'Buffer 分配点、流生命周期', '大 Buffer 被引用、流未销毁、原生模块缓存'],
          ['RSS 高但 heapUsed 稳定', '容器内存指标、分配器', '外部内存、内存碎片、原生扩展'],
          ['GC 频繁、CPU 高、吞吐下降', '`--trace-gc`', '分配速率过高、新生代过小、对象晋升过快'],
          ['OOM 前堆并不大', 'cgroup limit、`dmesg`', 'RSS 超过容器限制，被内核直接杀死'],
        ],
      },
      {
        type: 'h2',
        text: '分代 GC 只需要记住三件事',
      },
      {
        type: 'list',
        items: [
          '新生代回收（Scavenge）便宜且频繁，存活两轮左右的对象会被晋升到老生代。',
          '老生代回收（Mark-Compact）要先标记存活对象再整理，停顿明显更贵。',
          '`--max-old-space-size` 限制的是老生代，不是整个进程；RSS 还可能被 Buffer、原生内存和代码段推高。',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: 'GC 日志怎么看',
          code: `node --trace-gc dist/server.js

# 输出示例（节选）
# [12345:0x...] 120 ms: Scavenge 42.1 (55.0) -> 38.4 (55.0) MB, 1.2 / 0.0 ms
# [12345:0x...] 2450 ms: Mark-Compact 180.2 (220.0) -> 90.5 (210.0) MB, 25.3 / 0.0 ms

# 关注：
# 1. 回收前后的堆大小是否真的下降
# 2. Mark-Compact 的停顿是否越来越长
# 3. 是否在业务低峰也持续触发老生代回收`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '不要先调大堆上限',
        text: '把 `--max-old-space-size` 从 512MB 调到 4GB 往往只是把 OOM 推迟，同时让单次 GC 停顿更长。容器里还要看 cgroup 限制：堆上限加外部内存超过容器额度，进程仍会被内核杀死。',
      },
      {
        type: 'h2',
        text: '泄漏定位流程',
      },
      {
        type: 'steps',
        items: [
          {
            title: '建立基线',
            text: '记录稳定流量下的 `memoryUsage`、GC 日志和容器 RSS，确认增长是阶梯式、线性还是只在某个接口后出现。',
          },
          {
            title: '复现并隔离',
            text: '用相同请求序列在预发复现，逐步缩小到具体路由、定时任务或消息消费者。只读代码很难判断谁在持有对象。',
          },
          {
            title: '抓两次快照',
            text: '间隔几分钟各抓一次 heap snapshot，比较对象数量和 retained size，再沿 retainer path 找到持有者。',
          },
          {
            title: '修复并验证',
            text: '加上限、清理监听器或断开引用后，用同样的流量跑足够久，确认 GC 后堆能回落到稳定区间。',
          },
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '三种最常见的泄漏',
          code: `// 1. 无上限缓存：key 永不淘汰
const cache = new Map<string, Buffer>()

// 2. 监听器只加不减：每次请求都注册，对象永远可达
function subscribe(emitter: NodeJS.EventEmitter) {
  const onData = (chunk: Buffer) => handle(chunk)
  emitter.on('data', onData)
  // 缺少 emitter.off('data', onData)
}

// 3. 定时器持有大对象，且没有清理
const timer = setInterval(() => refresh(), 1000)`,
        },
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '有界缓存与成对清理',
          code: `import { LRUCache } from 'lru-cache'

const cache = new LRUCache<string, Buffer>({
  max: 5_000,
  ttl: 60_000,
})

function subscribe(emitter: NodeJS.EventEmitter) {
  const onData = (chunk: Buffer) => handle(chunk)
  emitter.on('data', onData)
  emitter.once('close', () => emitter.off('data', onData))
}

const timer = setInterval(() => refresh(), 1000)
timer.unref()

process.once('SIGTERM', () => clearInterval(timer))`,
        },
      },
      {
        type: 'h2',
        text: 'Buffer、流和外部内存',
      },
      {
        type: 'p',
        text: 'Buffer 的字节通常分配在 V8 堆外，`heapUsed` 看不到它们，但 `external` 和 `arrayBuffers` 会增长。大文件处理时把每个 chunk 都推进数组、忘记销毁流、或者让响应对象一直引用 Buffer，都会造成“堆不大但进程很大”。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '流式处理不要囤积 chunk',
          code: `import { pipeline } from 'node:stream/promises'

await pipeline(
  request.raw,
  transform,
  response.raw,
)

// 需要提前结束时，确保销毁整条链路
request.raw.once('aborted', () => {
  response.destroy()
  request.raw.destroy()
})`,
        },
      },
      {
        type: 'h2',
        text: '异步上下文也会持有对象',
      },
      {
        type: 'p',
        text: '`AsyncLocalStorage` 适合传 request id、租户 id 这类小上下文，不适合塞请求体、响应对象或大 Buffer。长连接、定时器和全局事件监听器会让上下文一直存活；`enterWith()` 用得不当还会把上下文带到后续无关请求。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '只存小标识，用 run 建立边界',
          code: `import { AsyncLocalStorage } from 'node:async_hooks'

const requestContext = new AsyncLocalStorage<{
  requestId: string
  tenantId: string
}>()

app.addHook('onRequest', (request, _reply, done) => {
  requestContext.run(
    { requestId: request.id, tenantId: request.tenantId },
    done,
  )
})

// 日志里只取 requestId，不要把整个 request 放进 context
logger.info({ requestId: requestContext.getStore()?.requestId }, 'handled')`,
        },
      },
      {
        type: 'table',
        head: ['快照看到的现象', '可能含义', '下一步'],
        rows: [
          ['某个 Map 的 entries 持续增长', '缓存没有上限或 key 设计错误', '设置 max/TTL，或改为外部缓存'],
          ['大量闭包引用同一 Buffer', '回调或监听器未释放', '检查 retainer path，成对注册/清理'],
          ['Timer 数量随请求增长', '每个请求创建定时器而未清理', '请求结束或连接关闭时 clear'],
          ['Promise 长时间 pending', '未完成的异步操作持有上下文', '加超时与取消，检查下游'],
        ],
      },
    ],
    exercise: {
      question:
        '服务每小时上涨 200MB，重启后恢复。`heapUsed` 基本稳定，但 `external` 和 RSS 持续上涨。你会优先检查什么？为什么抓 heap snapshot 可能看不出问题？',
      hint: 'Buffer、流、原生模块、arrayBuffers、heap snapshot 的范围。',
      answer:
        '优先检查 Buffer/ArrayBuffer 的分配与释放：大文件上传下载、流是否销毁、chunk 是否被数组或缓存持有、图片/压缩/加密等原生模块是否缓存了大对象。heap snapshot 主要展示 V8 堆中的 JavaScript 对象，外部内存只能间接通过引用它的对象看到，所以可能“堆很稳定但进程很大”。同时看 `arrayBuffers`、容器 RSS、活跃流数量和原生模块指标。',
    },
  },
  {
    slug: 'postgres-indexes',
    moduleId: 'advanced',
    order: 2,
    title: '索引、执行计划与锁：把查询调快',
    summary:
      '索引不是越多越好。理解复合索引顺序、选择性和回表成本，学会读 EXPLAIN，才能判断该建什么索引、为什么没走，以及锁从哪里来。',
    minutes: 17,
    level: '实战',
    tags: ['PostgreSQL', '索引', 'EXPLAIN', '锁', 'MVCC'],
    objectives: [
      '为过滤、排序和分页设计正确的复合索引',
      '用 `EXPLAIN (ANALYZE, BUFFERS)` 识别估算偏差与回表成本',
      '定位锁等待、死锁和长事务，并设计超时与重试',
    ],
    blocks: [
      {
        type: 'p',
        text: '数据量小的时候，什么写法都“能跑”。到了百万行，查询计划会决定接口是 5ms 还是 5s。索引是排序后的数据结构，用额外的写放大和存储换读取效率；设计索引的本质，是让数据库少读、少排序、少回表。',
      },
      {
        type: 'h2',
        text: '复合索引的列顺序',
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: '任务列表的过滤、排序与分页',
          code: `SELECT id, title, status, created_at
FROM tasks
WHERE tenant_id = $1
  AND status = $2
ORDER BY created_at DESC, id DESC
LIMIT 50;

-- 过滤列在前，排序列在后，最后用唯一列保证稳定分页
CREATE INDEX CONCURRENTLY idx_tasks_tenant_status_created
  ON tasks (tenant_id, status, created_at DESC, id DESC);`,
        },
      },
      {
        type: 'list',
        items: [
          '最左前缀：`(tenant_id, status, created_at)` 能服务只按 `tenant_id` 的查询，但不能服务只按 `status` 的查询。',
          '等值条件放前面，范围条件和排序放后面，避免范围条件阻断后续列的使用。',
          '排序列的方向要与查询一致；混合升降序时，索引方向也要对应。',
          '分页加入唯一 tie-breaker（如 `id`），避免同一时间戳下顺序不稳定。',
        ],
      },
      {
        type: 'table',
        head: ['索引类型', '适合', '代价 / 注意'],
        rows: [
          ['B-tree', '等值、范围、排序、前缀匹配', '默认选择；列顺序和方向很关键'],
          ['部分索引', '只查少量状态，如未完成任务', '索引更小，但查询必须带同样条件'],
          ['覆盖索引 `INCLUDE`', '高频只读列表，避免回表', '索引变大，写放大增加'],
          ['GIN', 'JSONB、数组、全文检索', '写入更慢，需要合适的操作符'],
          ['BRIN', '按时间顺序写入的大表', '只适合相关性极强的列'],
        ],
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '索引也会让写入变慢',
        text: '每个索引都要在 INSERT/UPDATE/DELETE 时维护。低选择性列上的单列索引、重复功能的索引、长期不用的索引，都是纯成本。上线前用 `pg_stat_user_indexes` 看使用次数，但别只看一次统计就删除。',
      },
      {
        type: 'h2',
        text: '读 EXPLAIN 的顺序',
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: '一个健康计划和一个可疑计划',
          code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title FROM tasks
WHERE tenant_id = 42 AND status = 'open'
ORDER BY created_at DESC, id DESC
LIMIT 50;

-- 健康：索引同时完成过滤和排序
Limit (actual time=0.03..0.42 rows=50 loops=1)
  -> Index Scan using idx_tasks_tenant_status_created on tasks
       (actual time=0.03..0.40 rows=50 loops=1)
       Index Cond: ((tenant_id = 42) AND (status = 'open'))
       Buffers: shared hit=8

-- 可疑：全表扫描 + 外部排序
Seq Scan on tasks (actual time=12.1..980.4 rows=120000 loops=1)
  Filter: ((tenant_id = 42) AND (status = 'open'))
  Rows Removed by Filter: 2880000
  Buffers: shared read=42000
Sort Method: external merge  Disk: 18432kB`,
        },
      },
      {
        type: 'list',
        items: [
          '先看 actual time 和 rows，再看估算 rows 与实际 rows 是否差一个数量级。',
          '`loops` 大于 1 时，实际耗时是单次时间乘以循环次数，嵌套循环里尤其要算总账。',
          '`shared hit` 是缓存命中，`shared read` 才是真正从磁盘读；后者高说明缓存不足或扫描太多。',
          '`Rows Removed by Filter` 很大，通常意味着索引没有覆盖过滤条件。',
          '`Sort Method: external merge` 说明排序落盘，可能需要索引顺序或调整 work_mem。',
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'EXPLAIN ANALYZE 会真正执行',
        text: '它不只是“看计划”，而是执行查询并返回实际统计。对写语句使用时要放进事务并回滚，或者用 `EXPLAIN (ANALYZE, BUFFERS)` 包住安全的测试语句，避免误改生产数据。',
      },
      {
        type: 'h2',
        text: '统计信息、回表与索引-only',
      },
      {
        type: 'p',
        text: '优化器根据统计信息估算选择性。统计过期、数据分布倾斜、列之间强相关，都会让它选错计划。先 `ANALYZE`，必要时提高 `default_statistics_target` 或建扩展统计。索引-only scan 需要可见性地图，频繁更新后可能仍要回表；`INCLUDE` 可以把少量列放进索引，但不要把所有列都塞进去。',
      },
      {
        type: 'h2',
        text: '锁、长事务与死锁',
      },
      {
        type: 'table',
        head: ['现象', '常见原因', '处理'],
        rows: [
          ['请求卡在数据库，锁等待升高', '长事务持有行锁，或 DDL 等锁', '查 `pg_stat_activity` 和 `pg_blocking_pids`'],
          ['偶发 deadlock detected', '多个事务以不同顺序锁多行', '统一加锁顺序，缩短事务，捕获后重试'],
          ['连接一直 idle in transaction', '应用忘记提交/回滚', '设置 `idle_in_transaction_session_timeout`'],
          ['表膨胀、vacuum 追不上', '长事务让旧版本无法回收', '缩短事务，监控复制槽和长查询'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: '定位阻塞与设置超时',
          code: `SELECT pid, state, wait_event_type, wait_event,
       now() - xact_start AS xact_age, query
FROM pg_stat_activity
WHERE state <> 'idle'
ORDER BY xact_age DESC;

SELECT pg_blocking_pids(12345);

-- 会话级保护，应用连接建立后即可设置
SET statement_timeout = '5s';
SET lock_timeout = '2s';
SET idle_in_transaction_session_timeout = '30s';`,
        },
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '死锁和序列化失败要安全重试',
          code: `const RETRYABLE = new Set(['40P01', '40001'])

async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fn()
    } catch (error) {
      const code = (error as { code?: string }).code
      if (!code || !RETRYABLE.has(code) || attempt >= attempts) throw error
      await new Promise((resolve) => setTimeout(resolve, 20 * attempt))
    }
  }
}`,
        },
      },
      {
        type: 'p',
        text: '重试的前提是事务可重复执行且副作用幂等。不要在事务里调用外部 HTTP、发消息或等待用户输入；事务越长，锁持有越久，死锁和膨胀的概率越高。',
      },
      {
        type: 'h2',
        text: '写放大与在线建索引',
      },
      {
        type: 'p',
        text: '`CREATE INDEX CONCURRENTLY` 不会长时间阻塞写入，但不能放在事务里，失败后可能留下 invalid 索引，需要删除重建。上线前在接近生产的数据量上验证计划，上线后观察索引使用率、缓存命中、锁等待和写入延迟。',
      },
      {
        type: 'table',
        head: ['查询写法', '为什么可能不走索引', '修正'],
        rows: [
          ['`WHERE lower(email) = $1`', '函数包裹了索引列', '建表达式索引或存规范化列'],
          ['`WHERE id = $1` 但 id 是整数、传了字符串', '隐式类型转换', '应用层转成整数或显式 `$1::int`'],
          ['`WHERE title LIKE \'%node%\'`', '前导通配符无法用 B-tree', '改用全文检索或 trigram 索引'],
          ['`WHERE status = $1` 但 status 只有两种值', '选择性太低，全表扫描更便宜', '复合索引或部分索引'],
        ],
      },
    ],
    exercise: {
      question:
        '一个多租户任务列表接口按 `tenant_id` 过滤、按 `status` 过滤、按 `created_at DESC` 排序并取 50 条。请给出索引，并说明为什么只建 `(tenant_id)` 或 `(created_at)` 都不够。',
      hint: '等值列、排序列、最左前缀、稳定分页。',
      answer:
        '建 `(tenant_id, status, created_at DESC, id DESC)`。只建 `(tenant_id)` 仍需在租户内排序和过滤 status；只建 `(created_at)` 会扫描大量其他租户的数据。复合索引让等值过滤在前、排序在后，`id` 作为 tie-breaker 保证分页稳定。若 status 取值很少且只查未完成，可考虑带 `WHERE status = \'open\'` 的部分索引。',
    },
  },
  {
    slug: 'distributed-consistency',
    moduleId: 'advanced',
    order: 3,
    title: '分布式一致性：Outbox、Saga 与缓存',
    summary:
      '跨服务写操作没有“一个事务”可以包住。双写、重复消费、补偿失败和缓存旧值，才是分布式系统真正的日常。',
    minutes: 18,
    level: '实战',
    tags: ['分布式', 'Outbox', 'Saga', '消息队列', '缓存一致性'],
    objectives: [
      '识别双写不一致，并用事务性 Outbox 消除',
      '在至少一次投递下设计幂等消费者',
      '用 Saga 与补偿替代跨服务大事务，并为缓存失效设计兜底',
    ],
    blocks: [
      {
        type: 'p',
        text: '单库事务能保证“要么都成功，要么都失败”。一旦写数据库和发消息是两个系统，就没有原子性可言：数据库提交成功、消息发送失败，下游永远不知道；消息先发出去、数据库回滚，下游又会处理一个不存在的订单。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '典型的双写反模式',
          code: `await db.query(
  'INSERT INTO orders (id, tenant_id, total) VALUES ($1, $2, $3)',
  [order.id, order.tenantId, order.total],
)

// 如果这里失败、进程崩溃或网络超时，订单已存在但下游收不到事件
await broker.publish('order.created', order)`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '“失败就重试”不能消除双写',
        text: '重试只能提高成功率，不能把两个系统变成原子操作。进程在提交后、发布前崩溃，重试逻辑根本不会执行。需要把“要发什么”和业务写入放进同一个数据库事务。',
      },
      {
        type: 'h2',
        text: '事务性 Outbox',
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: '业务写入与事件一起提交',
          code: `BEGIN;

INSERT INTO orders (id, tenant_id, total, status)
VALUES ($1, $2, $3, 'pending');

INSERT INTO outbox (id, topic, payload, created_at)
VALUES ($4, 'order.created', $5::jsonb, now());

COMMIT;`,
        },
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'Relay 领取、发布、标记',
          code: `const { rows } = await pool.query(
  \`SELECT id, topic, payload
     FROM outbox
    WHERE published_at IS NULL
    ORDER BY id
    LIMIT 100
    FOR UPDATE SKIP LOCKED\`,
)

for (const row of rows) {
  await broker.publish(row.topic, row.payload)
  await pool.query(
    'UPDATE outbox SET published_at = now() WHERE id = $1',
    [row.id],
  )
}`,
        },
      },
      {
        type: 'p',
        text: 'Relay 在“发布成功、标记失败”时重启，会再次发布同一条消息。这不是 bug，而是至少一次投递的必然结果。消费者必须幂等；Outbox 表也要有清理或归档策略，否则它会变成新的无界增长点。',
      },
      {
        type: 'h2',
        text: '幂等消费者',
      },
      {
        type: 'code',
        snippet: {
          lang: 'sql',
          title: '用 inbox 表去重',
          code: `BEGIN;

-- 唯一键 (consumer, message_id)
INSERT INTO processed_messages (consumer, message_id, processed_at)
VALUES ('billing', $1, now())
ON CONFLICT DO NOTHING;

-- 若影响行数为 0，说明已经处理过：提交并直接确认消息
UPDATE accounts
SET balance = balance - $2
WHERE id = $3 AND balance >= $2;

COMMIT;`,
        },
      },
      {
        type: 'list',
        items: [
          '去重记录和业务副作用必须在同一个事务里，否则仍可能“记录成功、业务失败”。',
          '消息 id 由生产端生成并稳定传递，不能每次重试都换一个新 id。',
          '副作用本身也要可重复：扣款用条件更新，发邮件用幂等键，调用第三方用请求 id。',
          '失败消息进入重试队列或死信队列，超过次数后告警并保留现场。',
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: '端到端 exactly-once 很少存在',
        text: '更现实的表述是“至少一次投递 + 幂等消费 + 可观测的重复率”。不要为了追求 exactly-once 引入复杂且脆弱的协议；先把重复处理安全做好。',
      },
      {
        type: 'h2',
        text: 'Saga：用补偿代替跨服务事务',
      },
      {
        type: 'table',
        head: ['方式', '优点', '代价'],
        rows: [
          ['编排（Orchestration）', '流程集中、状态清晰、易排障', '协调者本身要可靠，容易变成中心'],
          ['协同（Choreography）', '服务解耦、事件驱动', '流程分散，难以看清全局和补偿顺序'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '每一步都要有补偿',
          code: `const steps = [
  { run: reserveStock, compensate: releaseStock },
  { run: chargePayment, compensate: refundPayment },
  { run: createShipment, compensate: cancelShipment },
]

// 任一步失败，按相反顺序执行已成功步骤的补偿。
// 补偿也必须幂等，并允许重试；补偿失败需要人工介入告警。`,
        },
      },
      {
        type: 'p',
        text: 'Saga 不是数据库回滚。库存预占、支付扣款这些动作已经对外生效，只能通过反向操作抵消。补偿可能失败，也可能产生中间状态，所以需要持久化 Saga 状态、超时、重试和人工处理入口。不要用 Saga 掩盖本可以在单库事务里解决的问题。',
      },
      {
        type: 'h2',
        text: '缓存一致性',
      },
      {
        type: 'p',
        text: 'Cache-aside 的常见顺序是：读未命中查数据库再写缓存；写操作先提交数据库，再删除缓存。不要更新缓存，因为并发写可能把旧值写回去。删除也可能失败，所以要有重试、TTL 兜底，必要时通过 Outbox 可靠地投递失效事件。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '先提交，再失效',
          code: `await db.query(
  'UPDATE products SET price = $1, version = version + 1 WHERE id = $2',
  [price, id],
)

try {
  await cache.del(\`product:\${id}\`)
} catch (error) {
  // 删除失败不能静默：记录并重试，TTL 只是最后兜底
  logger.error({ err: error, id }, 'cache invalidation failed')
  await cacheInvalidationQueue.add({ id })
}`,
        },
      },
      {
        type: 'list',
        items: [
          '读请求可能在删除后把旧值重新写回缓存，必要时用版本号或延迟双删。',
          '缓存永远不是事实来源；数据库提交成功才代表业务成功。',
          '热点 key 失效会打穿数据库，提前做互斥重建、逻辑过期或预热。',
          '跨实例缓存要区分本地缓存与共享缓存，失效范围不同。',
        ],
      },
      {
        type: 'h2',
        text: '队列怎么选',
      },
      {
        type: 'table',
        head: ['方案', '适合', '注意'],
        rows: [
          ['PostgreSQL 队列', '已有数据库、吞吐中等、要事务一致性', '`SKIP LOCKED`、清理、索引和 vacuum'],
          ['Redis Streams', '低延迟、消费组、轻量', '持久化与内存上限，重放能力有限'],
          ['RabbitMQ', '复杂路由、确认与死信', '运维成本，消息堆积和流控'],
          ['Kafka', '高吞吐、可重放、事件流', '分区顺序、消费者组、运维与成本'],
        ],
      },
      {
        type: 'p',
        text: '选型前先写清楚：需要多高的吞吐、是否要求顺序、能接受多大延迟、消息保留多久、失败了谁来处理。消费者要监控 lag、重复率、死信数量和端到端延迟；没有这些指标，队列只是一个更隐蔽的故障点。',
      },
    ],
    exercise: {
      question:
        '下单成功后要通知库存、支付和物流三个服务。你会如何避免“订单已创建但库存没扣”以及“重试导致重复扣款”？请画出关键表和失败路径。',
      hint: 'Outbox、至少一次、inbox 去重、补偿、死信。',
      answer:
        '订单写入和 outbox 事件在同一事务提交；relay 用 `SKIP LOCKED` 领取并发布，发布后标记，崩溃允许重复。每个消费者用 `(consumer, message_id)` 唯一键在业务事务内去重，扣款用条件更新或幂等键。跨服务流程用 Saga 记录状态，失败时按逆序补偿，补偿失败进死信并告警。监控 outbox 积压、消费 lag、重复率和补偿失败数。',
    },
  },
  {
    slug: 'oauth-oidc',
    moduleId: 'advanced',
    order: 4,
    title: 'OAuth 2.1、OIDC 与生产安全边界',
    summary:
      '认证协议的正确用法和常见误用同样重要。用授权码 + PKCE 接入身份提供商，验证 ID Token，并守住 CSRF、CORS、SSRF 与密钥边界。',
    minutes: 16,
    level: '实战',
    tags: ['OAuth', 'OIDC', 'PKCE', 'CSRF', 'SSRF', '安全'],
    objectives: [
      '区分 OAuth 授权与 OIDC 身份，选择正确流程',
      '校验 ID Token 的签名与关键声明',
      '为浏览器会话、回调地址和出站请求设计防线',
    ],
    blocks: [
      {
        type: 'p',
        text: 'OAuth 解决“某个应用能否代表用户访问资源”，OIDC 在 OAuth 之上增加身份层。把 access token 当作用户身份、把 ID token 长期塞进 `localStorage`、或者跳过 `aud` 校验，都是把协议用成了漏洞。',
      },
      {
        type: 'table',
        head: ['流程', '适用场景', '结论'],
        rows: [
          ['Authorization Code + PKCE', '浏览器、移动端、服务端 Web 应用', '默认选择，必须校验 state'],
          ['Client Credentials', '服务对服务，没有用户身份', '适合 M2M，权限按客户端授予'],
          ['Device Code', '电视、CLI 等输入受限设备', '按提示轮询，注意过期与限流'],
          ['Implicit / 密码模式', '历史遗留', '不要在新系统使用'],
        ],
      },
      {
        type: 'h2',
        text: '授权码 + PKCE',
      },
      {
        type: 'steps',
        items: [
          {
            title: '生成一次性参数',
            text: '生成 `state`、`nonce` 和 `code_verifier`，把 state 与 verifier 存在服务端会话或短期安全存储中。',
          },
          {
            title: '跳转授权端点',
            text: '带上 `response_type=code`、`client_id`、`redirect_uri`、`scope`、`state`、`nonce` 和 `code_challenge`。',
          },
          {
            title: '校验回调',
            text: '先比对 state，再用 code 和 verifier 换取 token；不要在 URL 里携带 token，也不要把 code 长期保存。',
          },
          {
            title: '建立本地会话',
            text: '验证 ID Token 后建立自己的服务端会话或签名 Cookie，后续请求不直接依赖第三方 access token。',
          },
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '生成 PKCE 参数',
          code: `import { createHash, randomBytes } from 'node:crypto'

const verifier = randomBytes(32).toString('base64url')
const challenge = createHash('sha256')
  .update(verifier)
  .digest('base64url')

const authorizeUrl = new URL('https://idp.example.com/authorize')
authorizeUrl.search = new URLSearchParams({
  response_type: 'code',
  client_id: process.env.OIDC_CLIENT_ID!,
  redirect_uri: process.env.OIDC_REDIRECT_URI!,
  scope: 'openid profile email',
  state,
  nonce,
  code_challenge: challenge,
  code_challenge_method: 'S256',
}).toString()`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '回调地址必须精确匹配',
        text: '不要把用户输入拼进 `redirect_uri`，也不要用通配符放宽匹配。开放重定向会把授权码送到攻击者控制的地址；授权服务器和客户端都要做精确白名单。',
      },
      {
        type: 'h2',
        text: 'ID Token 校验清单',
      },
      {
        type: 'list',
        items: [
          '签名：从可信 JWKS 取公钥，校验 `kid` 和允许的算法，拒绝 `none` 或客户端指定的任意算法。',
          '颁发者：`iss` 必须精确等于配置的 issuer。',
          '受众：`aud` 必须包含当前 client_id；多受众时检查 `azp`。',
          '时间：检查 `exp`、`iat`，允许少量时钟偏差，但不能无限放宽。',
          '一次性：把 `nonce` 与发起登录时保存的值比对，防止重放。',
          '不要只解码不验签；不要把 access token 当 ID token。',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '用 jose 验签并校验声明',
          code: `import { createRemoteJWKSet, jwtVerify } from 'jose'

const JWKS = createRemoteJWKSet(
  new URL('https://idp.example.com/.well-known/jwks.json'),
)

const { payload } = await jwtVerify(idToken, JWKS, {
  issuer: 'https://idp.example.com/',
  audience: process.env.OIDC_CLIENT_ID!,
  algorithms: ['RS256'],
  clockTolerance: 30,
})

if (payload.nonce !== expectedNonce) {
  throw new Error('NONCE_MISMATCH')
}

// 只取需要的身份字段，不要把整个 token 写进日志
const subject = String(payload.sub)`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '浏览器存储的取舍',
        text: '长期 token 放在 `localStorage`，任何 XSS 都能读走；放在 URL 查询串里会进入日志、Referer 和历史记录。更稳妥的是 BFF 模式：浏览器只持有 `HttpOnly`、`Secure`、`SameSite` 的会话 Cookie。',
      },
      {
        type: 'h2',
        text: 'CSRF、CORS 与浏览器会话',
      },
      {
        type: 'p',
        text: 'CORS 限制的是“页面能否读取跨域响应”，不是“能否发起请求”。表单和简单请求可以绕过预检，所以 CORS 不能替代 CSRF 防护。对修改状态的请求，使用 `SameSite=Lax/Strict` Cookie，并叠加 CSRF token 或严格的 Origin 校验。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'Cookie 与 CSRF 双提交',
          code: `reply.setCookie('session', sessionId, {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
})

// 非 GET 请求：校验 Origin，再校验 CSRF token
if (request.method !== 'GET') {
  const origin = request.headers.origin
  if (origin && origin !== process.env.PUBLIC_ORIGIN) {
    return reply.code(403).send({ error: 'ORIGIN_MISMATCH' })
  }

  const cookieToken = request.cookies.csrf
  const headerToken = request.headers['x-csrf-token']
  if (!cookieToken || cookieToken !== headerToken) {
    return reply.code(403).send({ error: 'CSRF_FAILED' })
  }
}`,
        },
      },
      {
        type: 'h2',
        text: 'SSRF：不要替用户访问任意地址',
      },
      {
        type: 'p',
        text: '头像抓取、Webhook 测试、URL 预览这类功能，如果直接 `fetch(userUrl)`，攻击者可以让服务器访问内网管理端口或云元数据服务。只允许 `https`、限制域名和端口、解析 DNS 后拒绝私有/回环/链路本地地址，并关闭自动重定向或逐跳复验。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'URL 白名单与 DNS 检查',
          code: `import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

function isPrivateAddress(address: string): boolean {
  if (address === '127.0.0.1' || address === '::1') return true
  if (address.startsWith('10.') || address.startsWith('192.168.')) return true
  if (/^172\\.(1[6-9]|2\\d|3[01])\\./.test(address)) return true
  if (address.startsWith('169.254.')) return true
  return false
}

const url = new URL(input)
if (url.protocol !== 'https:') throw new Error('HTTPS_ONLY')

const addresses = await lookup(url.hostname, { all: true })
if (addresses.some((item) => isPrivateAddress(item.address))) {
  throw new Error('PRIVATE_ADDRESS')
}`,
        },
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'DNS 检查之后仍要防重绑定',
        text: '解析和真正连接之间，DNS 可能被换成内网地址。高安全场景应连接到已校验的 IP、使用固定出口代理，或在网络层禁止访问内网和元数据地址。',
      },
      {
        type: 'h2',
        text: '密钥、审计与供应链',
      },
      {
        type: 'list',
        items: [
          '密钥放密钥管理服务或编排系统 Secret，不写进镜像、仓库和日志；定期轮换并支持双密钥过渡。',
          'OIDC client secret 只保存在服务端；公开客户端没有 secret，靠 PKCE 保护。',
          '登录、授权变更、密钥操作写入审计日志，记录主体、动作、对象、结果和来源。',
          '依赖锁定、`npm audit`、SBOM、镜像扫描和签名验证，别让供应链成为绕过认证的入口。',
          '按最小权限授予 scope 和数据库角色；高价值操作要求重新认证或二次确认。',
        ],
      },
      {
        type: 'table',
        head: ['威胁', '错误做法', '控制'],
        rows: [
          ['账号接管', '只校验密码，不限制尝试', '限流、MFA、异常登录检测'],
          ['XSS 窃取 token', '长期 token 放 localStorage', 'HttpOnly Cookie、CSP、输出编码'],
          ['CSRF', '以为 CORS 能防', 'SameSite、CSRF token、Origin 校验'],
          ['SSRF', '直接 fetch 用户 URL', '协议/域名白名单、私网拦截、出口策略'],
          ['供应链', '直接使用未锁定依赖', 'lockfile、审计、SBOM、签名镜像'],
        ],
      },
    ],
    exercise: {
      question:
        '一个 SPA 使用 OIDC 登录，把 access token 存在 `localStorage`，后端只解码 ID Token 的 payload 就信任其中的邮箱。请指出至少三个问题，并给出替代方案。',
      hint: 'XSS、验签、aud/iss、BFF、会话。',
      answer:
        '第一，长期 token 放 localStorage 会被 XSS 直接窃取；第二，只解码不验签，攻击者可伪造任意 payload；第三，未校验 iss、aud、exp、nonce，可能接受其他应用或过期的 token；第四，用邮箱作为身份标识可能被未验证邮箱或重复邮箱绕过。替代方案是授权码 + PKCE，服务端换取并验证 ID Token，建立 HttpOnly/Secure/SameSite 会话，浏览器不直接持有第三方 token；用 `sub` 作为稳定身份，邮箱只作为可变属性。',
    },
  },
]
