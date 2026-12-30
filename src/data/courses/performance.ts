import type { Lesson } from '@/types/content'

export const performanceLessons: Lesson[] = [
  {
    slug: 'profiling',
    moduleId: 'performance',
    order: 1,
    title: '性能诊断：先测量，再优化',
    summary:
      'Node 的性能问题通常不在“单线程”四个字里，而在事件循环、GC、连接池、下游和 I/O 的某个具体位置。学会用指标和 profiler 找到它。',
    minutes: 14,
    level: '实战',
    tags: ['性能', 'profiler', 'GC', '事件循环'],
    objectives: [
      '区分吞吐下降、尾延迟升高和内存泄漏',
      '用 CPU profile、heap snapshot 和事件循环指标定位问题',
      '建立可复现的压测与对比方法',
    ],
    blocks: [
      {
        type: 'p',
        text: '性能优化最常见的错误是“凭感觉改代码”。先定义症状：是平均延迟升高、P99 抖动、吞吐下降、内存持续增长，还是 CPU 打满？不同症状对应不同工具。没有基线和复现环境，优化结果无法证明。',
      },
      {
        type: 'table',
        head: ['症状', '先看', '可能原因'],
        rows: [
          ['P99 抖动、请求偶发卡顿', '事件循环延迟、GC', '同步大计算、内存分配、日志序列化'],
          ['吞吐上不去、CPU 不高', '连接池等待、下游延迟', '数据库连接不足、外部 API 慢、锁竞争'],
          ['内存持续上涨', 'heap snapshot、外部内存', '缓存无上限、监听器泄漏、Buffer 未释放'],
          ['CPU 100%', 'CPU profile', '正则回溯、JSON、加密、死循环'],
          ['启动慢', 'require/import 耗时、初始化', '同步加载大依赖、迁移、预热'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '内置性能工具',
          code: `# CPU profile：生成 isolate-*.cpuprofile，用 Chrome DevTools 打开
node --cpu-prof --cpu-prof-dir=./profiles dist/server.js

# 堆快照：SIGUSR2 触发
node --heapsnapshot-signal=SIGUSR2 dist/server.js
kill -USR2 <pid>

# 诊断报告：遇到未捕获异常/信号时输出
node --report-on-signal --report-dir=./reports dist/server.js

# 查看 GC 和警告
node --trace-gc --trace-warnings dist/server.js`,
        },
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '压测要固定变量',
          code: `# 例：用 autocannon 对健康检查和真实业务路径分别压测
npx autocannon -c 50 -d 30 http://127.0.0.1:3000/health
npx autocannon -c 50 -d 30 -m POST \\
  -H 'content-type=application/json' \\
  -b '{"title":"load test"}' \\
  http://127.0.0.1:3000/tasks`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '不要只压健康检查',
        text: '健康检查没有数据库、鉴权和业务逻辑，测出来的 QPS 没有参考价值。压测要覆盖真实路径，并分别观察 Node、数据库、缓存和下游的指标。',
      },
      {
        type: 'h2',
        text: 'CPU profile 怎么读',
      },
      {
        type: 'list',
        items: [
          '先看“自身耗时”（self time）最高的函数，而不是调用次数最多的函数',
          '区分 JavaScript 执行、GC、I/O 等待和原生模块',
          '火焰图很宽但很浅的函数可能是高频小开销，宽而深才是大热点',
          '对比优化前后的 profile，而不是只看一次快照',
          '生产采样要短、可关闭，避免 profiler 本身带来明显开销',
        ],
      },
      {
        type: 'h2',
        text: '内存泄漏的常见来源',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '有上限的缓存与监听器清理',
          code: `import { LRUCache } from 'lru-cache'

const cache = new LRUCache<string, Product>({
  max: 10_000,
  ttl: 60_000,
})

function subscribe(socket: Socket) {
  const onMessage = (message: Buffer) => handle(socket, message)
  socket.on('message', onMessage)
  socket.once('close', () => {
    socket.off('message', onMessage)
  })
}`,
        },
      },
      {
        type: 'p',
        text: '全局 Map 当缓存、事件监听器只加不减、闭包持有大对象、未清理的定时器、无限增长的队列，都会让堆内存持续上涨。用 heap snapshot 对比两个时间点，看哪些对象在增长以及它们的 retained size。',
      },
      {
        type: 'steps',
        items: [
          {
            title: '建立基线',
            text: '固定机器、Node 版本、数据量、并发和持续时间，记录 QPS、P50/P95/P99、错误率、CPU、内存、GC 和事件循环延迟。',
          },
          {
            title: '只改一个变量',
            text: '一次只改连接池、索引、缓存或代码路径中的一项，否则无法判断收益来自哪里。',
          },
          {
            title: '验证回归',
            text: '优化后重跑同一压测，观察尾延迟和资源使用。吞吐提升但 P99 变差，可能只是把压力转移了。',
          },
        ],
      },
    ],
    exercise: {
      question:
        '服务内存每小时上涨 200MB，重启后恢复。你会如何判断是 JavaScript 堆泄漏、Buffer 外部内存，还是缓存没有上限？',
      hint: 'heap snapshot、process.memoryUsage、缓存配置、压测复现。',
      answer:
        '先连续记录 `process.memoryUsage()` 的 heapUsed、external、arrayBuffers 和 rss，观察哪一项增长。若 heapUsed 增长，用两次 heap snapshot 对比对象类型和 retained size；若 external/arrayBuffers 增长，查 Buffer、流、原生模块；若堆稳定但 rss 高，可能是分配器碎片或外部内存。再检查全局缓存、监听器、定时器和队列是否有上限，并用相同流量在预发复现。',
    },
  },
  {
    slug: 'scaling',
    moduleId: 'performance',
    order: 2,
    title: '横向扩展：多进程、共享状态与背压',
    summary:
      '单进程跑满一个核之后，下一步不是盲目加机器。先让服务无状态、连接池可控、任务可背压，再谈 Cluster、容器副本和队列扩容。',
    minutes: 13,
    level: '实战',
    tags: ['Cluster', '水平扩展', '连接池', '背压'],
    objectives: [
      '判断什么时候该用 Cluster、多副本或 Worker',
      '识别进程内状态导致的扩展问题',
      '为过载设计限流、排队和降级',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Node 主线程只用一个 CPU 核。`cluster` 可以 fork 多个进程共享同一个端口，让多核参与 HTTP 处理；容器编排则通常直接起多个副本。两者都要求应用**无状态**：session、缓存、锁、上传临时文件不能只存在某个进程的内存里。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'Cluster 的最小结构',
          code: `import cluster from 'node:cluster'
import os from 'node:os'
import { createServer } from './server.js'

if (cluster.isPrimary) {
  const workers = Math.max(1, os.availableParallelism() - 1)
  for (let index = 0; index < workers; index += 1) cluster.fork()

  cluster.on('exit', (worker, code) => {
    console.error('worker exited', worker.process.pid, code)
    cluster.fork()
  })
} else {
  await createServer()
}`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'Cluster 不是万能加速器',
        text: '如果瓶颈是数据库、下游或单机内存，增加 Node 进程只会增加连接数和竞争。每个 worker 都有自己的连接池，总连接数 = 副本数 × 每副本池大小，必须重新计算数据库预算。',
      },
      {
        type: 'h2',
        text: '共享状态清单',
      },
      {
        type: 'table',
        head: ['状态', '单进程时', '多副本时'],
        rows: [
          ['登录 Session', '内存 Map', '数据库/Redis/签名 Cookie'],
          ['限流计数', '进程内计数器', '共享存储或网关层'],
          ['WebSocket 房间', '进程内 Map', 'Pub/Sub 广播、粘性会话或专用网关'],
          ['定时任务', 'setInterval', '分布式锁或单独调度器'],
          ['上传临时文件', '本地磁盘', '对象存储或共享卷'],
          ['缓存', '进程内 LRU', '每副本独立，注意一致性与失效'],
        ],
      },
      {
        type: 'h2',
        text: '过载时要有“拒绝”的能力',
      },
      {
        type: 'p',
        text: '没有背压的系统在过载时会把所有请求都拖慢，最后一起超时。限流、队列长度上限、连接池上限、请求超时和降级不是可选项，而是保护系统不被自己压垮的手段。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '有界队列与快速失败',
          code: `class BoundedQueue<T> {
  private items: T[] = []

  constructor(private readonly capacity: number) {}

  push(item: T): boolean {
    if (this.items.length >= this.capacity) return false
    this.items.push(item)
    return true
  }

  shift(): T | undefined {
    return this.items.shift()
  }
}

const queue = new BoundedQueue<Job>(1_000)
if (!queue.push(job)) {
  throw new AppError(503, 'QUEUE_FULL', 'service is busy, retry later')
}`,
        },
      },
      {
        type: 'list',
        items: [
          '横向扩展前先确认瓶颈不是数据库或下游',
          '把 session、限流、房间和定时任务迁出进程内存',
          '为每个副本设置连接池上限，并留出运维连接',
          '使用 readiness 让新副本准备好后再接流量',
          '压测时同时观察 P99、错误率、队列积压和下游连接数',
          '容量规划按峰值而不是平均值，保留故障时的余量',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '观察连接与文件描述符',
          code: `ss -ltnp | grep 3000
lsof -p <pid> | wc -l
cat /proc/<pid>/limits | grep 'open files'
node -e "console.log(require('node:os').availableParallelism())"`,
        },
      },
    ],
    exercise: {
      question:
        '一个 WebSocket 聊天服务从 1 个实例扩到 4 个后，用户经常收不到同一房间其他实例的消息。原因是什么？给出两种解决方案。',
      hint: '进程内房间表只属于当前实例。',
      answer:
        '房间成员和广播逻辑在进程内存里，A 实例的用户发消息只广播给 A 实例的连接。方案一：使用 Redis Pub/Sub、NATS 或 Kafka 做跨实例广播，每个实例订阅并推送给本地连接；方案二：使用支持粘性会话的网关并限制同房间落到同一实例（扩展性较差），或把连接层拆成专用网关。还要处理实例崩溃后的重连和消息补偿。',
    },
  },
]
