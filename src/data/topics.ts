import type { Topic, TopicCategory } from '@/types/content'

/**
 * 工程专题库。
 *
 * 课程解决“这个知识点是什么”，专题解决“把一组知识放进生产现场之后，
 * 怎么判断做得够不够好”。每个专题都包含：典型场景、分节做法、验收标准、
 * 可勾选动作、常见误区和延伸阅读。
 */
export const topicCategories: TopicCategory[] = ['工程化', '可靠性', '数据', '安全', '架构', '平台']

export const engineeringTopics: Topic[] = [
  {
    slug: 'typescript-engineering',
    order: 1,
    category: '工程化',
    title: 'TypeScript 工程化：把类型当成契约',
    subtitle: '减少 any，把边界、不变量和错误写进代码',
    level: '进阶',
    minutes: 26,
    summary:
      'TypeScript 的价值不在于把每个变量都标上类型，而在于让编译器替你守住边界、业务不变量和错误处理。类型写得再花，只要外部输入没有运行时校验，线上仍然会收到 null。',
    scenario:
      '接口文档写的是 userId: string，前端传了 null，后端用 as 强转后继续执行，直到数据库报错才暴露。数据类型、运行时数据和数据库约束三套定义各说各话，重构时没人敢删字段。',
    outcomes: [
      '用严格模式和边界解析，把 any 收缩到少数适配器',
      '区分编译期类型与运行时校验，外部输入先 parse',
      '用联合类型和品牌类型表达“不可能出现”的状态',
      '让 typecheck、lint 和契约测试成为合并门禁',
    ],
    sections: [
      {
        id: 'strict-boundary',
        title: '严格模式只是起点',
        why: '默认配置允许 null 和 undefined 穿过大多数路径，索引访问也不会提示越界。any 一旦进入领域层，后面的类型都会失去意义。',
        how: [
          '打开 strict、noUncheckedIndexedAccess、exactOptionalPropertyTypes 和 noImplicitAny。不要一次性全量迁移，先锁住新代码，再按目录逐步打开。',
          '外部数据用 unknown 接住，只有经过 schema 解析后才进入业务类型。必要时才用 as，并且把 as 限制在适配器文件里，附上原因。',
          '把类型检查放进 CI，和测试同级。类型错误不应靠编辑器提示或某个人记得运行命令。',
        ],
        accept:
          'CI 中 tsc --noEmit 失败会阻止合并；领域层搜索不到 any；新增的外部输入都有 unknown 到具体类型的解析路径。',
      },
      {
        id: 'runtime-schema',
        title: '运行时 schema 才是真校验',
        why: '类型在编译后会被擦除，JSON、环境变量、队列消息和数据库返回值都不会自动符合接口。只写 interface 等于没有校验。',
        how: [
          '在 HTTP body、query、队列消息、环境变量和第三方响应这些边界使用 Zod、TypeBox 或 Valibot。解析失败返回明确的 4xx 或启动失败，而不是继续执行。',
          '优先 schema-first：先定义运行时 schema，再从 schema 推导 TypeScript 类型，避免类型和校验规则各维护一份。',
          '错误信息只暴露字段路径和可读原因，不要把内部堆栈或数据库结构返回给客户端。',
        ],
        accept:
          '传入多余字段、缺失字段或错误类型时，接口返回 400 并指出字段；缺少必需环境变量时应用启动失败。',
        code: {
          lang: 'ts',
          title: '在边界解析，而不是在业务里到处判断',
          code: `import { z } from 'zod'

const CreateTask = z.object({
  title: z.string().trim().min(1).max(120),
  priority: z.enum(['low', 'normal', 'high']).default('normal'),
  dueAt: z.coerce.date().optional(),
})

type CreateTaskInput = z.infer<typeof CreateTask>

export function parseCreateTask(body: unknown): CreateTaskInput {
  return CreateTask.parse(body)
}`,
        },
      },
      {
        id: 'domain-types',
        title: '用类型表达业务不变量',
        why: '用 string、boolean 和可选字段拼出来的状态，很容易出现“已取消但仍有完成时间”“已支付但金额为空”这种非法组合。类型系统可以帮忙排除一部分。',
        how: [
          '用可辨识联合表示状态机，让每个状态只携带自己需要的字段；用 never 做穷尽检查，新增状态时编译器会提醒所有分支。',
          '对“不能为空”“已经过校验”这类语义使用品牌类型，而不是到处重复 if 判断。品牌类型只在构造函数里创建。',
          '不要为了类型而类型。类型体操应服务于减少非法状态和重复校验，而不是追求复杂的泛型技巧。',
        ],
        accept:
          '状态组合无法被随意构造；新增一个状态后，所有 switch 分支都会被编译器检查；关键 ID 不会和普通字符串混用。',
        code: {
          lang: 'ts',
          title: '可辨识联合让非法状态无法构造',
          code: `type Task =
  | { status: 'pending'; createdAt: Date }
  | { status: 'running'; startedAt: Date }
  | { status: 'done'; startedAt: Date; finishedAt: Date }
  | { status: 'cancelled'; reason: string }

function assertNever(value: never): never {
  throw new Error('unexpected task state: ' + JSON.stringify(value))
}

function isFinished(task: Task): boolean {
  switch (task.status) {
    case 'done':
      return true
    case 'pending':
    case 'running':
    case 'cancelled':
      return false
    default:
      return assertNever(task)
  }
}`,
        },
      },
      {
        id: 'error-boundaries',
        title: '错误也要有类型边界',
        why: '把数据库错误、HTTP 错误和业务错误混在一起抛，最后往往变成 500 一把抓。调用方无法区分“重试有用”和“重试只会更糟”。',
        how: [
          '定义少量业务错误类型或错误码，例如 validation、conflict、not_found、unavailable。在 HTTP 层统一映射为状态码，不把 SQL 错误原文透出。',
          '依赖外部服务时设置超时、取消和重试上限。错误在边界被翻译，而不是在每一层重复判断。',
          '为错误映射写测试，尤其是 401/403/404/409/503 这些容易被混用的状态码。',
        ],
        accept:
          '同一类错误在不同路由返回一致的状态码和错误结构；数据库和第三方错误不会原样返回给客户端；错误映射有测试覆盖。',
      },
      {
        id: 'ci-guardrails',
        title: '渐进迁移与 CI 门禁',
        why: '一次性把老项目改成严格模式通常会卡住业务；没有门禁，新代码又会慢慢退回 any 和隐式 any。',
        how: [
          '先在新目录启用严格配置，统计 any 数量和类型错误数，按周下降。允许临时豁免，但必须记录到期时间。',
          '开启 type-aware 的 ESLint 规则，例如 no-floating-promises、no-misused-promises、no-explicit-any。规则与 tsc 一起在 CI 中执行。',
          '把类型检查和契约测试放在同一条流水线：类型不通过不构建，构建不通过不发布。',
        ],
        accept:
          '合并请求必须通过 typecheck 和 lint；any 数量有基线且不会上升；新增公共 API 有类型和运行时 schema 两边的检查。',
      },
    ],
    checklist: [
      {
        title: '打开严格模式',
        detail: '至少启用 strict、noUncheckedIndexedAccess 和 noImplicitAny，并确认新代码全部通过。',
      },
      {
        title: '外部输入先解析',
        detail: 'HTTP、环境变量、队列和第三方响应都经过 schema，不在业务层直接信任 unknown。',
      },
      {
        title: '领域层清掉 any',
        detail: '把 any 收缩到适配器，记录豁免原因和到期时间。',
      },
      {
        title: '错误映射集中',
        detail: '业务错误在 HTTP 边界统一映射，数据库错误不原样返回。',
      },
      {
        title: 'CI 守住类型',
        detail: 'typecheck 和 type-aware lint 失败时阻止合并，并统计 any 基线。',
      },
    ],
    pitfalls: [
      '把 TypeScript 类型当成运行时校验，接口一收到 JSON 就假设它符合 interface。',
      '用 as 强行绕过错误，最后只是把编译错误推迟到线上。',
      '过度追求泛型和类型体操，团队读不懂，维护成本高于收益。',
      '类型和 schema 各维护一份，字段变更时只改了一边。',
    ],
    references: [
      { label: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
      { label: 'Zod 文档', url: 'https://zod.dev/' },
      { label: 'TypeScript ESLint', url: 'https://typescript-eslint.io/' },
    ],
    relatedLessons: ['modules', 'fastify-api', 'testing'],
  },
  {
    slug: 'slo-observability',
    order: 2,
    category: '可靠性',
    title: 'SLO 与可观测性：让系统自己报告问题',
    subtitle: '从用户视角定义目标，用日志、指标和追踪闭环',
    level: '进阶',
    minutes: 28,
    summary:
      '可观测性不是多接一个面板，而是让系统在故障时能自己说明：哪里坏了、影响了谁、要不要叫人。SLO 则把“感觉有点慢”变成可比较、可决策的数字。',
    scenario:
      'CPU 和内存都很正常，但用户不断反馈下单失败。日志里只有零散的 error，指标只看主机资源，追踪没有接入，值班人只能一边猜一边重启。',
    outcomes: [
      '从用户路径定义 SLI，而不是从服务器资源倒推',
      '写出可执行的 SLO、错误预算和发布策略',
      '让日志、指标、追踪通过 requestId 和 traceId 串起来',
      '设计能叫醒人、又不会让人麻木的告警',
    ],
    sections: [
      {
        id: 'sli',
        title: '从用户路径定义 SLI',
        why: 'CPU 使用率不是用户体验。用户关心的是请求有没有成功、等了多久、看到的数据是不是新的。指标选错，后面所有告警都会偏。',
        how: [
          '先列出关键用户路径：登录、列表、创建、支付、消息发送。为每条路径定义成功率、延迟和新鲜度中的一到两个指标。',
          '在离用户最近的边界采集，例如负载均衡、API 网关或应用入口。不要把健康检查的成功率当成业务成功率。',
          '明确哪些请求算失败：5xx 通常算，参数错误和未登录通常不算；超时、限流和依赖失败要单独统计。',
        ],
        accept:
          '每个核心路径都有一句可读的 SLI 定义、数据来源和排除规则，并且能在仪表盘上按路由和时间查看。',
      },
      {
        id: 'slo',
        title: 'SLO、错误预算与发布策略',
        why: '没有目标就无法判断“慢一点”和“故障”的边界。目标定成 100% 既不现实，也会让团队不敢发布。',
        how: [
          '按业务重要性设目标，例如 99.9% 的请求在 300ms 内成功。99.9% 按月计算大约允许 43 分钟不可用，先算清这个数字。',
          '用错误预算做决策：预算充足时正常发布，消耗过快时暂停非必要变更，预算耗尽时只做修复和稳定性工作。',
          'SLO 不是一次性配置。每月复盘达成情况，根据用户反馈和业务阶段调整，不要把目标写死。',
        ],
        accept:
          'SLO 仪表盘能显示当前窗口的达成率和剩余预算；预算消耗过快会触发告警；团队知道预算耗尽时该怎么处理发布。',
        code: {
          lang: 'yaml',
          title: '一个可读的 SLO 定义示例',
          code: `service: taskflow-api
sli:
  good: requests with status < 500 and latency < 300ms
  total: all requests except 4xx client errors
objective:
  target: 99.9
  window: 30d
alert:
  burn_rate: 14.4
  short_window: 5m
  long_window: 1h
  page: true`,
        },
      },
      {
        id: 'signals',
        title: '日志、指标和追踪怎么配合',
        why: '只有日志会漏掉趋势，只有指标会漏掉上下文，只有追踪又无法长期保留全部请求。三者需要通过同一个请求标识关联。',
        how: [
          '日志输出结构化 JSON，至少包含时间、级别、服务、环境、requestId、traceId、路由、耗时和错误码；敏感字段脱敏。',
          '指标遵循 RED（请求量、错误率、延迟）和 USE（利用率、饱和度、错误）两类视角，按路由、租户和依赖拆分，但要控制基数。',
          '追踪使用 OpenTelemetry 传递上下文，把数据库、缓存、队列和外部 HTTP 调用纳入 span。采样策略按错误和慢请求加权。',
        ],
        accept:
          '能从一个慢请求的 traceId 找到完整调用链和相关日志；仪表盘能按路由看 P95/P99；日志里没有 token、密码或完整个人信息。',
      },
      {
        id: 'alerting',
        title: '告警、值班与升级路径',
        why: '告警发到没人看的群等于没有告警；所有问题都 P0 会让人迅速麻木。值班人需要的是可执行的信息，不是一条红色曲线。',
        how: [
          '按严重级别路由：影响核心路径且持续扩大才打电话，一般异常进 IM 或工单。每条告警附上 runbook、影响范围和最近变更。',
          '使用多窗口燃烧率告警，避免瞬时抖动叫醒人；配置抑制和静默，维护窗口内不重复通知。',
          '明确值班表、升级路径和交接模板。演练一次“从告警到恢复”的完整流程，记录 MTTA 和 MTTR。',
        ],
        accept:
          '测试告警能到达值班人；每条告警都有 runbook；误报和静默有记录；升级路径在非工作时间也能走通。',
      },
      {
        id: 'learning',
        title: '复盘与可观测性债务',
        why: '故障发生后如果不复盘，下一次还会从同一个盲区开始。只补一个监控项而不改流程，问题会换个形式回来。',
        how: [
          '复盘写时间线、影响、根因、促成因素、做对了什么和行动项。根因通常不止一个，避免把责任归到某个人。',
          '行动项必须有负责人、截止时间和验证方式；能自动化的优先自动化，例如补告警、补测试、补 runbook。',
          '每季度检查可观测性债务：哪些关键路径没有指标、哪些告警长期误报、哪些日志成本过高。',
        ],
        accept:
          '最近一次事故有完整复盘和闭环行动项；关键路径的监控缺口有清单；日志和指标的保留、采样和成本经过评审。',
      },
    ],
    checklist: [
      {
        title: '写下核心 SLI',
        detail: '为登录、列表、创建和支付等关键路径定义成功率、延迟或新鲜度，并标明数据来源。',
      },
      {
        title: '设定 SLO 窗口',
        detail: '至少为一个核心服务设定 30 天 SLO，算清允许的不可用时间和错误预算。',
      },
      {
        title: '打通 requestId',
        detail: '让日志、指标和追踪共享请求标识，能从一条错误日志追到完整调用链。',
      },
      {
        title: '测试一次告警',
        detail: '确认告警能到人、附 runbook，并记录一次从发现到恢复的时间。',
      },
      {
        title: '完成一次复盘',
        detail: '选最近一次故障，补齐时间线、影响、根因和带负责人的行动项。',
      },
    ],
    pitfalls: [
      '只看 CPU 和内存，不看成功率、延迟和业务完成率。',
      'SLO 定成 100%，导致任何发布都被视为风险。',
      '所有告警都设为最高级别，最后没有人再认真看。',
      '日志没有 requestId，追踪没有接入数据库和外部调用。',
      '复盘只写“加强监控”，没有负责人和验证方式。',
    ],
    references: [
      { label: 'Google SRE Workbook', url: 'https://sre.google/workbook/table-of-contents/' },
      { label: 'OpenTelemetry 文档', url: 'https://opentelemetry.io/docs/' },
      { label: 'Google SRE：监控分布式系统', url: 'https://sre.google/sre-book/monitoring-distributed-systems/' },
    ],
    relatedLessons: ['logging', 'observability', 'graceful-shutdown'],
  },
  {
    slug: 'load-capacity',
    order: 3,
    category: '可靠性',
    title: '压测与容量规划：先知道能扛多少',
    subtitle: '用负载模型、压测场景和扩容演练回答容量问题',
    level: '进阶',
    minutes: 25,
    summary:
      '压测不是把 QPS 打高，而是回答三个问题：在什么负载下、哪个资源先撑不住、扩容需要多久。没有容量模型，线上变慢时只能靠感觉加机器。',
    scenario:
      '上线前只测了首页，压测环境没有真实数据；上线后活动流量翻倍，数据库连接池先打满，应用开始排队，扩容应用实例反而让数据库更糟。',
    outcomes: [
      '把业务目标翻译成 QPS、并发、读写比和数据量',
      '设计可重复的 smoke、load、stress、spike 和 soak 场景',
      '用 P95/P99、错误率、事件循环和连接池定位瓶颈',
      '给出有依据的扩容步骤和容量余量',
    ],
    sections: [
      {
        id: 'model',
        title: '先写负载模型',
        why: '不知道峰值、并发和读写比，压测结果就无法解释。只报一个“支持 5000 QPS”没有说明请求大小、数据量和错误率。',
        how: [
          '记录峰值 QPS、平均并发、读写比例、请求体大小、热点数据和日增长量。用并发 ≈ QPS × 平均延迟做粗略校验。',
          '区分日常峰值、活动峰值和恶意流量。给峰值加一个业务倍率，不要拿平均值做容量规划。',
          '标明哪些接口是核心路径，哪些可以降级或异步处理。压测优先覆盖核心路径。',
        ],
        accept:
          '有一页负载模型，列出峰值 QPS、并发、读写比、数据量、增长率和核心接口；压测脚本与该模型一致。',
      },
      {
        id: 'scenarios',
        title: '压测场景要可重复',
        why: '只跑一次随机请求，无法判断性能变化是代码导致的还是环境导致的。压测脚本和数据准备必须版本化。',
        how: [
          '用 k6、autocannon 或 Gatling 写脚本，至少准备 smoke、load、stress、spike、soak 五类场景：快速验证、目标负载、逐步加压、瞬时峰值和长时间稳定。',
          '压测环境尽量贴近生产：相同 Node 版本、数据库版本、连接池和代理配置。不要在生产上直接压，除非有明确隔离和审批。',
          '每次压测前重置数据或使用可重复的种子数据，记录脚本版本、机器规格和配置。',
        ],
        accept:
          '压测脚本在仓库中可重复执行；每次报告包含脚本版本、环境规格、数据量和运行时间；不同轮次可以对比。',
        code: {
          lang: 'js',
          title: 'k6 的阶梯加压示例',
          code: `import http from 'k6/http'
import { check, sleep } from 'k6'

export const options = {
  stages: [
    { duration: '2m', target: 50 },
    { duration: '5m', target: 200 },
    { duration: '2m', target: 400 },
    { duration: '5m', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300', 'p(99)<800'],
  },
}

export default function () {
  const res = http.get('http://api.local/tasks?limit=20')
  check(res, { 'status is 200': (r) => r.status === 200 })
  sleep(1)
}`,
        },
      },
      {
        id: 'metrics',
        title: '看延迟分布，不只看平均值',
        why: '平均值会掩盖长尾。100 个请求里 99 个 50ms、1 个 5 秒，平均值仍然很好看，但那个用户已经失败了。',
        how: [
          '同时记录客户端和服务端的 P50、P95、P99、错误率和吞吐量。客户端视角更接近真实体验，服务端视角更容易定位。',
          'Node 服务重点看事件循环延迟、活动句柄、GC、CPU throttling 和内存；数据库看连接池等待、慢查询、锁等待和复制延迟。',
          '把压测时间线和发布、扩容、缓存命中率变化对齐，避免把环境波动误判为代码回归。',
        ],
        accept:
          '压测报告能指出第一个饱和资源，并给出证据；P95/P99、错误率和吞吐量都有基线，能和下一次对比。',
      },
      {
        id: 'bottleneck',
        title: '定位瓶颈，再决定怎么扩',
        why: '应用实例不是越多越好。数据库连接、缓存、外部 API 和锁竞争都可能让水平扩容失效，甚至放大故障。',
        how: [
          '按“入口 → 应用 → 连接池 → 数据库/缓存 → 外部依赖”的顺序看指标，先找排队时间最长的环节。',
          '连接池大小按数据库上限和应用实例数计算，留出管理连接和故障切换余量；不要用无限重试掩盖排队。',
          '确认应用无状态、会话共享、文件不落本地之后再水平扩容。扩容后重新压测，验证瓶颈没有转移。',
        ],
        accept:
          '能用一条指标链解释瓶颈位置；扩容前后压测结果可对比；扩容不会导致数据库连接数超限或缓存击穿。',
      },
      {
        id: 'capacity',
        title: '容量余量与扩容演练',
        why: '容量规划不是算出今天的极限，而是知道从当前负载到极限还有多少时间，以及扩容要多久。',
        how: [
          '按目标峰值保留 30% 到 50% 余量，明确触发扩容的阈值和审批人。把扩容步骤写成可执行清单。',
          '演练一次从 50% 负载扩到目标负载：观察新实例就绪、负载均衡接管、数据库连接和错误率变化。',
          '每季度复核容量模型，更新数据量、峰值倍率和成本；活动前单独做容量评审。',
        ],
        accept:
          '有明确的扩容阈值和步骤；演练在目标时间内完成且错误率可控；容量报告有负责人和下次复核时间。',
      },
    ],
    checklist: [
      {
        title: '写下负载模型',
        detail: '记录峰值 QPS、并发、读写比、数据量、增长率和核心接口。',
      },
      {
        title: '准备五类场景',
        detail: '至少覆盖 smoke、load、stress、spike 和 soak，脚本进入仓库。',
      },
      {
        title: '建立延迟基线',
        detail: '记录 P50/P95/P99、错误率和吞吐量，能按版本对比。',
      },
      {
        title: '找到第一个瓶颈',
        detail: '用应用、连接池和数据库指标解释哪个资源先饱和。',
      },
      {
        title: '演练一次扩容',
        detail: '从当前负载扩到目标负载，记录耗时、错误率和数据库连接变化。',
      },
    ],
    pitfalls: [
      '只看平均延迟，不看 P95/P99 和错误率。',
      '在生产环境直接压测，或压测环境和生产配置差距过大。',
      '只压读接口，不测写入、事务和锁竞争。',
      '扩容应用实例后数据库连接被打满，瓶颈转移却没有发现。',
      '压测报告没有脚本版本和环境信息，无法复现。',
    ],
    references: [
      { label: 'k6 文档', url: 'https://grafana.com/docs/k6/latest/' },
      { label: 'Google SRE：处理过载', url: 'https://sre.google/sre-book/handling-overload/' },
      { label: 'Node.js 诊断指南', url: 'https://nodejs.org/en/learn/diagnostics' },
    ],
    relatedLessons: ['profiling', 'scaling', 'cache-queue'],
  },
  {
    slug: 'postgres-scale',
    order: 4,
    category: '数据',
    title: 'PostgreSQL 规模化：查询、连接、膨胀与恢复',
    subtitle: '从执行计划到 PITR，把数据库当成长期运行的系统',
    level: '实战',
    minutes: 32,
    summary:
      '数据库规模化不是换更大机器，而是让查询、连接、膨胀、复制和恢复都在可控范围内。很多“数据库变慢”最后都能追到执行计划、长事务、连接风暴或从未验证过的备份。',
    scenario:
      '一条列表查询在测试库 20ms，生产库 2 秒；连接池经常等待；磁盘使用率每周上涨；备份任务显示成功，但没人试过恢复，恢复演练也只停在文档里。',
    outcomes: [
      '用 EXPLAIN ANALYZE 和 BUFFERS 读懂查询在做什么',
      '处理膨胀、长事务和 autovacuum 问题',
      '按数据库上限设计连接池，而不是拍脑袋调大',
      '把备份、PITR 和零停机迁移纳入发布流程',
    ],
    sections: [
      {
        id: 'plans',
        title: '执行计划与索引',
        why: '慢查询通常不是“数据太多”，而是走了错误的连接方式、扫描了过多行，或者在索引列上做了函数运算。',
        how: [
          '用 EXPLAIN (ANALYZE, BUFFERS) 看实际行数、扫描方式、循环次数和缓存命中。关注 rows 估算与实际行数的偏差。',
          '优先为高选择性、经常出现在 WHERE、JOIN 和 ORDER BY 中的列建索引；考虑复合索引的列顺序和覆盖索引。',
          '避免在索引列上使用函数、隐式类型转换或前导通配符。定期检查未使用索引和重复索引。',
        ],
        accept:
          'Top 10 慢查询都有执行计划和优化记录；核心列表接口的扫描行数可控；没有长期未使用的冗余索引。',
        code: {
          lang: 'sql',
          title: '先看计划，再决定加什么索引',
          code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title, created_at
FROM tasks
WHERE tenant_id = $1
  AND status = 'pending'
ORDER BY created_at DESC
LIMIT 20;

CREATE INDEX CONCURRENTLY tasks_tenant_status_created_idx
ON tasks (tenant_id, status, created_at DESC);`,
        },
      },
      {
        id: 'bloat',
        title: '膨胀、长事务与 VACUUM',
        why: 'PostgreSQL 的 UPDATE 会产生新版本，旧版本要靠 VACUUM 回收。长事务会阻止清理，表越来越大，查询越来越慢，最后可能触发事务 ID 回卷风险。',
        how: [
          '监控 dead tuples、表大小、autovacuum 频率和最长事务。避免在应用里开启事务后等待用户输入或调用慢外部服务。',
          '为高频更新表调整 autovacuum 参数，必要时在低峰期执行维护。不要轻易用 VACUUM FULL 锁表，优先使用在线工具或重建策略。',
          '设置 idle_in_transaction_session_timeout、statement_timeout 和锁等待超时，防止一个连接拖住整个系统。',
        ],
        accept:
          '没有超过阈值的长事务；高频更新表的膨胀率可控；autovacuum 没有被长期阻塞；超时参数在连接层生效。',
      },
      {
        id: 'connections',
        title: '连接池与并发',
        why: '数据库连接是昂贵资源。连接池太小会排队，太大则把数据库连接打满，上下文切换和内存开销反而让吞吐下降。',
        how: [
          '按数据库最大连接数、应用实例数和预留管理连接计算池大小。先保证总连接数不超过数据库上限的 70% 到 80%。',
          '高并发短事务可以考虑 PgBouncer 的 transaction 模式，但要确认应用没有依赖 session 级状态、临时表或 advisory lock。',
          '设置获取连接超时、查询超时和空闲回收；监控连接池等待时间，而不是只看活跃连接数。',
        ],
        accept:
          '连接池等待时间有监控和告警；数据库连接数留有余量；扩容应用实例前先计算总连接数；连接泄漏能被发现。',
      },
      {
        id: 'replicas',
        title: '复制、分区与归档',
        why: '单表无限增长会让索引、备份和查询都变慢；只读副本能分担读流量，但复制延迟会让用户看到旧数据。',
        how: [
          '只读副本只承接能接受延迟的查询，关键读走主库或使用一致性读。监控复制延迟，超过阈值自动摘除副本。',
          '按时间或租户分区，提前创建分区并定期归档或删除旧分区。分区键要匹配主要查询条件，否则规划器无法剪枝。',
          '为历史数据制定保留策略，把冷数据归档到对象存储或分析库，避免在线库无限膨胀。',
        ],
        accept:
          '复制延迟有告警；只读查询的路由规则明确；分区表能按时间剪枝；历史数据有保留和归档流程。',
      },
      {
        id: 'backup',
        title: '备份、PITR 与零停机迁移',
        why: '“备份成功”不等于“能恢复”。恢复脚本、权限、版本和 WAL 归档都可能出问题；迁移和发布绑死则会让回滚变得不可能。',
        how: [
          '使用每日全量加 WAL 归档实现 PITR，备份加密并异地保存。定期恢复到独立实例，校验表数量、关键行数和迁移版本。',
          '迁移采用扩展—收缩：先加兼容字段，再双写和回填，最后删除旧结构。迁移独立于应用发布执行，避免启动时自动迁移。',
          '为迁移设置锁超时和回滚方案，先在接近生产的数据量上演练。删除字段和表之前至少保留一个发布周期。',
        ],
        accept:
          '最近一次恢复演练在 RTO 内完成且数据校验通过；迁移可以在旧版本应用仍运行时执行；删除操作有回滚窗口。',
      },
    ],
    checklist: [
      {
        title: '检查 Top 10 慢查询',
        detail: '用 EXPLAIN (ANALYZE, BUFFERS) 记录计划、扫描行数和优化动作。',
      },
      {
        title: '清理长事务',
        detail: '设置事务和语句超时，确认没有 idle in transaction 连接长期占用。',
      },
      {
        title: '计算连接池上限',
        detail: '按数据库上限和应用实例数计算总连接，留出故障切换余量。',
      },
      {
        title: '做一次恢复演练',
        detail: '从备份和 WAL 恢复到独立实例，记录实际 RTO、RPO 和数据校验结果。',
      },
      {
        title: '演练零停机迁移',
        detail: '用扩展—收缩流程在接近生产的数据量上执行一次，并验证旧版本仍可读写。',
      },
    ],
    pitfalls: [
      '只看索引数量，不看执行计划和实际扫描行数。',
      '长事务阻塞 VACUUM，最后靠 VACUUM FULL 锁表解决。',
      '连接池越大越好，扩容应用后把数据库连接打满。',
      '只读副本延迟很高，却把关键业务读也路由过去。',
      '备份任务成功就认为可以恢复，从未做过 PITR 演练。',
      '迁移和发布一起执行，回滚应用时数据库已经改不回去。',
    ],
    references: [
      { label: 'PostgreSQL 官方文档', url: 'https://www.postgresql.org/docs/current/' },
      { label: 'PgBouncer 使用说明', url: 'https://www.pgbouncer.org/usage.html' },
      { label: 'PostgreSQL Wiki：膨胀', url: 'https://wiki.postgresql.org/wiki/Show_database_bloat' },
    ],
    relatedLessons: ['postgres-sql', 'transactions', 'postgres-indexes'],
  },
  {
    slug: 'threat-modeling',
    order: 5,
    category: '安全',
    title: '威胁建模与对象级授权',
    subtitle: '在设计时问：谁能碰到什么数据，出事后能不能发现',
    level: '实战',
    minutes: 30,
    summary:
      '安全不是上线前扫一次漏洞，而是在设计时画出信任边界，逐条问“谁能碰到什么数据”。认证只回答“你是谁”，授权才回答“你能做什么”。',
    scenario:
      '登录接口做了限流和密码哈希，但用户把 URL 里的 taskId 换成别人的，仍然能读取数据；管理后台只靠前端隐藏按钮；日志里还打印了完整 token。',
    outcomes: [
      '用数据流图和 STRIDE 找出高优先级威胁',
      '把认证、会话和多租户授权放到正确边界',
      '为对象级授权和越权写自动化测试',
      '把输入校验、SSRF/CSRF 和供应链风险纳入上线门禁',
    ],
    sections: [
      {
        id: 'model',
        title: '画数据流与信任边界',
        why: '不画图就很难发现跨边界的数据流：浏览器到 API、API 到数据库、API 到第三方、运维到管理后台。每个边界都是潜在的攻击面。',
        how: [
          '列出资产（账号、会话、租户数据、密钥、审计日志）、参与者（用户、管理员、服务、第三方）和入口（HTTP、WebSocket、队列、管理命令）。',
          '画出数据流和信任边界，用 STRIDE 逐类提问：伪造、篡改、抵赖、信息泄露、拒绝服务、权限提升。',
          '按影响和可能性排序，先处理能直接读取他人数据、绕过权限和泄露密钥的问题。每个威胁写缓解措施和验证方式。',
        ],
        accept:
          '有一张数据流图，标出至少五个信任边界；Top 5 威胁都有缓解措施、负责人和验证测试；评审记录可查。',
      },
      {
        id: 'authn',
        title: '认证与会话',
        why: '只靠密码，撞库和钓鱼就能接管账号。会话 Cookie 没加 Secure/HttpOnly/SameSite，或者 token 过期时间太长，都会扩大泄露后的影响。',
        how: [
          '密码使用 Argon2id 或 scrypt 哈希，登录限流，管理员强制 MFA；敏感操作二次验证。',
          '会话 Cookie 设置 Secure、HttpOnly、SameSite；登录、改密和权限变更后轮换会话，退出时服务端失效。',
          'JWT 校验签名、issuer、audience、过期时间和算法，不接受 none；短期 access token 配合可撤销的 refresh token。',
        ],
        accept:
          '管理员必须 MFA；退出和改密后旧会话立即失效；Cookie 属性正确；JWT 的 issuer/audience/exp 都有校验测试。',
      },
      {
        id: 'authz',
        title: '授权与多租户隔离',
        why: '认证成功不代表能访问所有数据。对象级越权（IDOR）是最常见、也最容易被自动化测试遗漏的业务漏洞。',
        how: [
          '默认拒绝，按角色和资源归属双重校验。每个读取、修改、删除操作都检查 tenantId 和资源 owner，不要只依赖前端隐藏按钮。',
          '把授权逻辑集中到策略层或 guard，避免每个路由各写一套；对跨租户访问统一返回 404，减少资源枚举。',
          '为越权写测试：换用户、换租户、换角色、直接改 ID，覆盖列表、详情、更新、删除和导出。',
        ],
        accept:
          '跨租户访问返回 403 或 404；管理操作有独立权限和审计；越权测试进入 CI；前端隐藏不是唯一防线。',
        code: {
          lang: 'ts',
          title: '对象级授权要在查询条件里体现',
          code: `async function getTask(actor: Actor, taskId: string) {
  const task = await db.task.findFirst({
    where: {
      id: taskId,
      tenantId: actor.tenantId,
    },
  })

  if (!task) throw new NotFoundError('task')
  if (task.ownerId !== actor.userId && !actor.can('task:read:any')) {
    throw new ForbiddenError('task:read')
  }

  return task
}`,
        },
      },
      {
        id: 'input',
        title: '输入、输出与 SSRF/CSRF',
        why: 'SQL 注入、XSS、命令注入和 SSRF 都来自“把用户输入当代码或地址”。只在少数接口做校验，攻击者会找没做的那一个。',
        how: [
          '服务端用 schema 校验所有输入；SQL 使用参数化查询，命令调用避免拼接 shell；HTML 输出转义并配置 CSP。',
          '出站请求使用域名和端口白名单，禁止访问内网和云元数据地址；文件上传限制类型、大小和存储位置。',
          '状态变更接口使用 CSRF token 或 SameSite Cookie；管理后台加独立域名、VPN 或 IP 白名单和 MFA。',
        ],
        accept:
          '常见注入 payload 被拒绝或转义；SSRF 白名单测试通过；上传文件不能直接执行；CSP 没有明显绕过。',
      },
      {
        id: 'supply',
        title: '供应链、密钥与审计',
        why: '大部分 Node 服务的攻击面来自第三方依赖和基础镜像。密钥散落在仓库、CI 变量和个人电脑里，泄露后很难全面吊销。',
        how: [
          '提交 lockfile，CI 跑依赖审计、镜像扫描和 SBOM；高危漏洞阻止发布，豁免要有原因和到期时间。',
          '密钥集中到 Vault、KMS 或云密钥服务，按环境隔离并定期轮换；仓库开启 secret scanning，镜像以非 root 运行。',
          '记录登录、权限变更、数据导出、配置修改和管理操作；审计日志异地保存，不能被应用账号随意删除。',
        ],
        accept:
          '仓库和镜像扫描不到密钥；高危依赖漏洞为 0 或有豁免记录；关键管理操作能追溯到人；旧密钥轮换后立即失效。',
      },
    ],
    checklist: [
      {
        title: '画一张数据流图',
        detail: '标出资产、参与者、入口和信任边界，至少列出五个高优先级威胁。',
      },
      {
        title: '管理员强制 MFA',
        detail: '确认管理后台不能只靠密码登录，敏感操作有二次验证。',
      },
      {
        title: '补对象级越权测试',
        detail: '换用户、换租户、换角色访问详情、更新、删除和导出接口。',
      },
      {
        title: '收紧出站与上传',
        detail: 'SSRF 使用白名单，上传限制类型和大小，文件不能直接执行。',
      },
      {
        title: '建立供应链门禁',
        detail: '依赖审计、镜像扫描、secret scanning 和 SBOM 进入 CI；密钥有轮换记录。',
      },
    ],
    pitfalls: [
      '只做认证不做对象级授权，认为登录了就安全。',
      '相信前端隐藏按钮，后端接口没有权限校验。',
      '把 token、密码或完整个人信息写进日志。',
      '管理后台直接暴露公网，只靠一个弱口令。',
      '依赖审计只在本地跑，CI 和镜像没有扫描。',
    ],
    references: [
      { label: 'OWASP ASVS', url: 'https://owasp.org/www-project-application-security-verification-standard/' },
      { label: 'OWASP Threat Dragon', url: 'https://owasp.org/www-project-threat-dragon/' },
      { label: 'OAuth 2.0 Security Best Current Practice', url: 'https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics' },
    ],
    relatedLessons: ['auth', 'authorization', 'hardening', 'oauth-oidc'],
  },
  {
    slug: 'event-driven',
    order: 6,
    category: '架构',
    title: 'Outbox、CDC 与事件驱动',
    subtitle: '先保证不丢不重，再谈解耦和实时',
    level: '实战',
    minutes: 30,
    summary:
      '事件驱动的难点不是发消息，而是保证业务写入和事件发布不会一半成功、一半失败，并且消费者能安全重试。先有幂等和可回放，再谈实时和解耦。',
    scenario:
      '下单接口先写数据库，再发 Kafka；进程在两步之间崩溃，订单存在但没有事件。消费者偶尔重复收到消息，积分被加了两次。事件字段改了，旧消费者开始报错。',
    outcomes: [
      '判断什么时候值得引入事件，而不是为了架构而架构',
      '用事务性 Outbox 解决数据库与消息的双写问题',
      '用幂等消费和去重表处理至少一次投递',
      '为事件版本、回放和消费者延迟设计运维方案',
    ],
    sections: [
      {
        id: 'when',
        title: '什么时候需要事件',
        why: '事件能解耦、留审计、做投影和异步削峰，但也会带来最终一致、重复投递、顺序和运维复杂度。不是所有调用都值得变成事件。',
        how: [
          '先判断需求是“异步执行”“多消费者解耦”“审计回放”还是“实时投影”。如果只是同步查询，直接调用通常更简单。',
          '列出事件目录：事件名、生产者、消费者、业务含义、保留时间和顺序要求。没有明确消费者的事件不要急着发。',
          '接受最终一致：明确哪些页面可以短暂看到旧数据，哪些操作必须强一致。把一致性要求写进接口契约。',
        ],
        accept:
          '每个事件都有生产者、消费者、schema 和保留策略；团队能说清哪些路径最终一致、哪些必须强一致；没有“先发事件再说”的模糊需求。',
      },
      {
        id: 'outbox',
        title: '事务性 Outbox',
        why: '先写数据库再发消息是双写：任何一步失败都会造成数据与事件不一致。靠重试和补偿很难覆盖所有崩溃窗口。',
        how: [
          '在同一个数据库事务里写业务表和 outbox 表。提交成功后，由独立的 relay 进程读取 outbox、发布消息并标记已发送。',
          'relay 至少一次投递，允许重复；用主键或事件 ID 让消费者去重。发布失败时保留记录并重试，不要静默丢弃。',
          '为 outbox 设置清理策略和监控：积压量、最老记录年龄、发布失败次数。避免 outbox 无限增长。',
        ],
        accept:
          '在事务提交后立即杀掉进程，事件仍然会被 relay 发出；消费者重复收到同一事件不会产生重复副作用；outbox 积压有告警。',
        code: {
          lang: 'sql',
          title: '业务写入和 outbox 在同一个事务里',
          code: `BEGIN;

INSERT INTO orders (id, tenant_id, total, status)
VALUES ($1, $2, $3, 'created');

INSERT INTO outbox (id, topic, payload, created_at)
VALUES ($4, 'order.created', $5::jsonb, now());

COMMIT;`,
        },
      },
      {
        id: 'idempotent',
        title: '至少一次投递与幂等消费',
        why: '网络超时、消费者重启和重新平衡都会导致重复投递。“恰好一次”在跨系统时通常只是“至少一次 + 幂等”。',
        how: [
          '为每个事件分配稳定的事件 ID，消费者用唯一约束或去重表记录已处理 ID；业务副作用和去重记录尽量在同一事务里。',
          '设计可重试的消费者：失败进入重试队列，超过次数进入死信队列；不要无限重试阻塞分区。',
          '对顺序敏感的事件使用相同分区键，并接受同一分区内的串行处理；不要假设全局有序。',
        ],
        accept:
          '重复投递同一事件不会重复扣款、加分或发通知；失败消息进入死信队列并可人工重放；消费者重启后能从上次位置继续。',
      },
      {
        id: 'cdc',
        title: 'CDC 与事件版本演进',
        why: 'CDC 可以从数据库日志捕获变更，减少业务代码侵入，但表结构变化会直接变成事件变化。没有版本策略，旧消费者随时可能坏掉。',
        how: [
          '使用逻辑复制或 Debezium 捕获变更，明确哪些表允许 CDC、哪些字段不能外发。不要把整行数据无差别暴露给所有消费者。',
          '事件 schema 使用版本号，新增可选字段保持向后兼容；删除或改语义要经过弃用周期和消费者确认。',
          '为事件写契约测试和回放测试：用旧版本消费者消费新事件，确认不会崩溃或静默丢字段。',
        ],
        accept:
          '事件 schema 有版本和兼容性规则；旧消费者能处理新增字段；回放历史事件可以重建投影；CDC 不泄露敏感列。',
      },
      {
        id: 'ops',
        title: '延迟、回放与死信运维',
        why: '事件系统的故障往往不是“全挂”，而是消费者落后、某个分区堵塞或死信堆积。没有 lag 和回放能力，问题会静默扩大。',
        how: [
          '监控每个消费者组的 lag、分区分布、处理耗时和失败率；lag 持续增长时告警，而不是只看 broker 是否存活。',
          '保留足够的事件历史以支持回放，明确回放的影响范围、幂等保障和停止条件。回放前先备份投影或使用新消费者组。',
          '为死信队列准备查看、修复、重放和丢弃流程；每条死信都要有原因和负责人。',
        ],
        accept:
          '消费者 lag 有告警；回放演练成功且没有重复副作用；死信队列有处理记录；分区热点能被发现。',
      },
    ],
    checklist: [
      {
        title: '写事件目录',
        detail: '列出事件名、生产者、消费者、schema、保留时间和顺序要求。',
      },
      {
        title: '用 Outbox 替代双写',
        detail: '业务写入和 outbox 同事务，relay 至少一次投递并记录积压。',
      },
      {
        title: '补幂等消费',
        detail: '用事件 ID 去重，验证重复投递不会重复产生业务副作用。',
      },
      {
        title: '定义版本策略',
        detail: '事件 schema 有版本号，新增字段向后兼容，删除走弃用周期。',
      },
      {
        title: '演练一次回放',
        detail: '从历史事件重建投影，记录 lag、耗时和停止条件。',
      },
    ],
    pitfalls: [
      '先写数据库再发消息，出现无法补偿的双写窗口。',
      '假设消息恰好一次，消费者没有去重。',
      '事件没有 schema 和版本，字段变更直接破坏旧消费者。',
      '没有死信队列，失败消息无限重试阻塞分区。',
      '只看 broker 存活，不看消费者 lag 和分区热点。',
    ],
    references: [
      { label: 'Debezium 文档', url: 'https://debezium.io/documentation/' },
      { label: 'Apache Kafka 文档', url: 'https://kafka.apache.org/documentation/' },
      { label: 'Transactional Outbox 模式', url: 'https://microservices.io/patterns/data/transactional-outbox.html' },
    ],
    relatedLessons: ['cache-queue', 'distributed-consistency', 'transactions'],
  },
  {
    slug: 'platform-engineering',
    order: 7,
    category: '平台',
    title: '容器、Kubernetes 与 Terraform',
    subtitle: '让部署、配置、网络和排障变成可重复的动作',
    level: '实战',
    minutes: 34,
    summary:
      '平台工程的目标不是把所有东西都塞进 Kubernetes，而是让部署、配置、网络和排障变成可重复、可审计的动作。工具只是手段，能回滚和能定位才是结果。',
    scenario:
      '镜像用 latest 标签，容器以 root 运行；探针配错导致还没启动就被重启；Terraform state 放在某个人电脑上；线上 CPU 飙高时只会重启 Pod。',
    outcomes: [
      '构建可重复、非 root、能优雅退出的容器镜像',
      '用 Deployment、探针、资源限制和滚动发布跑稳最小服务',
      '用 Terraform 管理网络和基础设施，避免手工漂移',
      '掌握 Linux 上定位 CPU、内存、磁盘和网络问题的基本命令',
    ],
    sections: [
      {
        id: 'container',
        title: '容器与运行时',
        why: '镜像不是“把代码拷进去”就完了。过大的镜像、root 用户、错误的信号处理和缺失健康检查，会让部署和排障都变困难。',
        how: [
          '使用多阶段构建，只把运行时需要的文件放进最终镜像；固定基础镜像版本，定期重建补丁。',
          '以非 root 用户运行，配置 .dockerignore，避免把 .env、测试数据和 Git 历史打进镜像。',
          '确保进程能接收 SIGTERM 并优雅关闭，容器编排配置足够的 terminationGracePeriod；不要把 PID 1 的信号处理留给错误的启动脚本。',
        ],
        accept:
          '镜像大小有基线且不含密钥；容器以非 root 运行；发送 SIGTERM 后在超时内完成在途请求；基础镜像有更新记录。',
        code: {
          lang: 'dockerfile',
          title: '多阶段构建与非 root 运行',
          code: `FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
        },
      },
      {
        id: 'k8s',
        title: 'Kubernetes 最小可用',
        why: 'Deployment、Service、探针和资源限制是跑稳服务的最小集合。探针混用、没有资源限制、直接改生产资源，都会让故障更难恢复。',
        how: [
          'liveness 只判断进程是否活着，readiness 判断是否能接流量；依赖数据库和缓存的检查放在 readiness，不要在 liveness 里做重活。',
          '设置 CPU/内存 requests 和 limits，配置滚动更新策略、最大不可用和最小可用；用 PDB 保护自愿中断。',
          '所有生产变更走 GitOps 或流水线，避免 kubectl edit 后无法追溯；保留上一版本镜像和配置以便回滚。',
        ],
        accept:
          '滚动发布过程中没有明显 5xx 峰值；依赖故障时 Pod 被摘流而不是反复重启；资源配置和 HPA 有依据；生产变更可追溯。',
        code: {
          lang: 'yaml',
          title: '探针和资源限制的最小示例',
          code: `containers:
  - name: api
    image: registry.example.com/taskflow:1.8.3
    ports:
      - containerPort: 3000
    readinessProbe:
      httpGet:
        path: /ready
        port: 3000
      periodSeconds: 5
      failureThreshold: 3
    livenessProbe:
      httpGet:
        path: /live
        port: 3000
      periodSeconds: 10
      failureThreshold: 3
    resources:
      requests:
        cpu: 200m
        memory: 256Mi
      limits:
        cpu: 1000m
        memory: 512Mi`,
        },
      },
      {
        id: 'config',
        title: '配置与密钥',
        why: '把配置硬编码进镜像，环境之间只能重新构建；把密钥放进 ConfigMap 或 Git，等于公开。配置错误往往比代码错误更常见。',
        how: [
          '普通配置用 ConfigMap 或环境变量注入，敏感信息用 Secret、External Secrets、Vault 或云密钥服务；不要把 Secret 提交到 Git。',
          '启动时校验必需配置，缺失直接失败；为配置变更准备回滚和重启策略。',
          '区分构建时配置和运行时配置。镜像应该可以在多个环境复用，环境差异通过运行时注入。',
        ],
        accept:
          '镜像中搜索不到密钥；切换环境不需要重新构建；缺少必需配置时启动失败并给出字段名；密钥有轮换记录。',
      },
      {
        id: 'iac',
        title: 'Terraform 与网络',
        why: '手工点出来的 VPC、安全组和 DNS 记录半年后没人记得。基础设施即代码能把变更变成可评审、可回滚的 diff。',
        how: [
          '使用远程 state 和锁，按环境拆分 workspace 或目录；state 里可能含敏感信息，限制访问并加密。',
          '每次变更先 plan 再 apply，plan 结果进入评审；为网络、数据库和 IAM 建立模块，避免复制粘贴。',
          '定期检测 drift，禁止在生产控制台手工修改关键资源；安全组遵循默认拒绝和最小放行。',
        ],
        accept:
          '基础设施变更通过 plan 评审；state 不存放在个人电脑；生产资源没有未记录的 drift；网络规则有负责人和到期时间。',
      },
      {
        id: 'linux',
        title: 'Linux 排障基本功',
        why: '容器里的问题最终会落到宿主机或内核：CPU 争抢、内存压力、磁盘满、文件句柄耗尽、连接队列溢出。只会看应用日志很难定位。',
        how: [
          'CPU 用 top/pidstat 看进程和线程，内存看 free、cgroup 和 OOM 记录，磁盘看 df -h、df -i、iostat，网络看 ss、tcpdump 和连接状态。',
          '系统调用和阻塞用 strace，内核和硬件错误用 dmesg；先确认是应用、容器还是宿主机的问题，再决定重启还是扩容。',
          '把常用命令和预期输出写进 runbook，避免故障时现查；为磁盘、inode、文件句柄和连接数设置告警。',
        ],
        accept:
          '值班人能用命令定位 CPU、内存、磁盘和网络四类问题；runbook 有命令和判读标准；关键资源有告警。',
      },
    ],
    checklist: [
      {
        title: '镜像非 root 且可复现',
        detail: '多阶段构建、固定基础镜像、非 root 运行，镜像中不含密钥。',
      },
      {
        title: '探针和资源限制',
        detail: 'liveness 与 readiness 分离，配置 requests/limits 和滚动发布策略。',
      },
      {
        title: '密钥不进 Git',
        detail: '敏感配置使用 Secret 或外部密钥服务，启动时校验必需变量。',
      },
      {
        title: 'Terraform 管理网络',
        detail: '远程 state、plan 评审、默认拒绝的安全组和 drift 检查。',
      },
      {
        title: '写一页 Linux runbook',
        detail: '覆盖 CPU、内存、磁盘、inode、文件句柄和网络连接的命令与判读。',
      },
    ],
    pitfalls: [
      '使用 latest 标签，无法确认线上到底是哪个版本。',
      '容器以 root 运行，镜像里还带着 .env 和构建工具。',
      'liveness 和 readiness 用同一个重接口，依赖一抖就重启。',
      'Terraform state 放在本地，团队无法协作且容易丢。',
      '线上问题只会重启 Pod，不查宿主机和内核指标。',
    ],
    references: [
      { label: 'Kubernetes 文档', url: 'https://kubernetes.io/docs/' },
      { label: 'Terraform 文档', url: 'https://developer.hashicorp.com/terraform/docs' },
      { label: 'Brendan Gregg：Linux 性能工具', url: 'https://www.brendangregg.com/linuxperf.html' },
    ],
    relatedLessons: ['deploy', 'graceful-shutdown', 'scaling'],
  },
  {
    slug: 'design-docs',
    order: 8,
    category: '架构',
    title: 'ADR、RFC 与事故复盘',
    subtitle: '把取舍、风险和行动项写下来',
    level: '进阶',
    minutes: 22,
    summary:
      '设计文档不是流程负担，而是把取舍、风险和后续验证写下来，让半年后的你和接手的人知道为什么这样做。事故复盘也不是追责，而是让系统下次更早发现问题。',
    scenario:
      '半年前为什么选了这个队列、为什么没用另一套缓存，已经没人记得；事故复盘只写了“加强监控”，没有负责人；同一类问题三个月后又发生了一次。',
    outcomes: [
      '判断什么时候需要 ADR、RFC 或一页设计文档',
      '用固定模板记录背景、决策、替代方案和后果',
      '组织一次能产出决定的设计评审',
      '把事故复盘变成有负责人和验证方式的行动项',
    ],
    sections: [
      {
        id: 'when',
        title: '什么时候值得写文档',
        why: '不是每个改动都需要 RFC。不可逆、跨团队、成本高或存在明显取舍的决策才值得留下记录；否则文档会变成负担。',
        how: [
          '用三个问题判断：这个决定以后改起来贵不贵？会影响其他团队吗？有没有两个以上合理方案需要比较？',
          '小改动写一页 ADR，大改动写 RFC。RFC 可以包含背景、目标、非目标、方案、风险、迁移和回滚。',
          '为文档设置状态：草稿、评审中、已接受、已废弃、被取代。不要让“草稿”永久留在仓库里。',
        ],
        accept:
          '团队知道哪些决策必须写 ADR；每个重要决策有状态和日期；过期文档能被标记或取代，而不是继续误导人。',
      },
      {
        id: 'adr',
        title: '一页 ADR 的结构',
        why: '只写“我们决定用 X”没有价值，半年后没人知道当时的约束和放弃了什么。好的 ADR 记录的是决策上下文。',
        how: [
          '写清背景、决策、备选方案、后果和重新评估条件。备选方案要写为什么没选，而不是列一个名字。',
          '把不可逆部分和可逆部分分开；标注风险、迁移成本和需要谁确认。',
          'ADR 放在代码仓库附近，命名带序号和日期；代码评审时链接相关 ADR。',
        ],
        accept:
          '每个 ADR 都能回答“当时为什么这样选、放弃了什么、什么情况下会重新考虑”；新成员能靠 ADR 理解关键架构。',
        code: {
          lang: 'markdown',
          title: 'ADR 模板',
          code: `# ADR-004: 使用 PostgreSQL Outbox 发布订单事件

## 状态
已接受 · 2026-06-12

## 背景
订单写入和消息发布不能出现一半成功。当前双写方案在进程崩溃时会丢事件。

## 决策
在业务事务中写入 outbox 表，由独立 relay 至少一次投递。

## 备选方案
- 先写库再发消息：简单，但存在双写窗口。
- 直接 CDC：侵入小，但团队还没有运维经验。

## 后果
增加 outbox 表和 relay 进程；消费者必须幂等；需要监控积压。

## 重新评估
当事件量超过单表清理能力，或需要跨区域复制时重新评估。`,
        },
      },
      {
        id: 'review',
        title: '设计评审怎么开',
        why: '没有预读的评审容易变成幻灯片表演；没有记录的评审结束后每个人记得的结论都不一样。',
        how: [
          '提前发文档，评审会只讨论分歧、风险和未决问题。要求参与者提前写评论，避免现场第一次读。',
          '会议结束前明确：决定了什么、没决定什么、谁负责、什么时候验证。把结论写回文档。',
          '对高风险方案安排一次“失败预演”：假设上线后出问题，最可能从哪里开始，如何发现和回滚。',
        ],
        accept:
          '每次评审有预读、决策记录、负责人和后续动作；未决问题有截止时间；方案变更会更新文档而不是只留在聊天记录里。',
      },
      {
        id: 'postmortem',
        title: '事故复盘与行动项',
        why: '复盘如果变成追责，大家会隐藏信息；如果只写“加强监控”，同样的问题会换个形式回来。',
        how: [
          '按时间线记录发现、响应、恢复和沟通；区分影响、根因和促成因素。根因通常包括技术、流程和监控多个方面。',
          '写清做对了什么，保留有效做法；行动项必须有负责人、截止时间和验证方式，优先自动化。',
          '复盘文档对团队可见，敏感信息脱敏；定期回看行动项完成率，而不是写完就归档。',
        ],
        accept:
          '最近一次事故有完整时间线和行动项；每个行动项有负责人和验证方式；同类事故的复发率下降。',
      },
      {
        id: 'maintain',
        title: '让文档不腐烂',
        why: '过期文档比没有文档更危险，因为它会让人按错误的信息操作。文档需要负责人和复查机制。',
        how: [
          '每份关键文档有负责人、最后复查时间和适用版本；架构变更时同步更新 ADR、runbook 和 README。',
          '从代码、告警和 runbook 链接到相关文档，减少“找不到”的概率；删除或标记被取代的旧文档。',
          '每季度做一次文档巡检，优先检查发布、回滚、备份恢复和值班手册。',
        ],
        accept:
          '关键文档有负责人和复查日期；发布或架构变更会触发文档更新；过期文档被标记或删除；新值班人能靠文档完成一次演练。',
      },
    ],
    checklist: [
      {
        title: '列出必须记录的决策',
        detail: '找出不可逆、跨团队或高成本的决策，为每个决策安排 ADR。',
      },
      {
        title: '写一篇 ADR',
        detail: '包含背景、决策、备选方案、后果和重新评估条件。',
      },
      {
        title: '开一次有预读的评审',
        detail: '提前发文档，记录决定、未决问题、负责人和验证时间。',
      },
      {
        title: '复盘一次事故',
        detail: '写时间线、影响、根因、促成因素和带负责人的行动项。',
      },
      {
        title: '巡检关键文档',
        detail: '检查发布、回滚、备份恢复和值班手册的负责人、日期和有效性。',
      },
    ],
    pitfalls: [
      '只写结论不写取舍，半年后没人知道为什么这样选。',
      '设计评审没有预读，现场才第一次看文档。',
      '复盘变成追责大会，大家开始隐藏信息。',
      '行动项没有负责人和截止时间，最后无人跟进。',
      '文档写完就归档，架构变了也不更新。',
    ],
    references: [
      { label: 'Architecture Decision Records', url: 'https://adr.github.io/' },
      { label: 'Google SRE：复盘文化', url: 'https://sre.google/sre-book/postmortem-culture/' },
      { label: 'Google 设计文档实践', url: 'https://www.industrialempathy.com/posts/design-docs-at-google/' },
    ],
    relatedLessons: ['deploy', 'observability', 'graceful-shutdown'],
  },
  {
    slug: 'mcp-tools',
    order: 9,
    category: '架构',
    title: 'MCP 工具服务：让 AI 安全调用你的系统',
    subtitle: '从工具边界、身份上下文到权限分级和可观测性',
    level: '进阶',
    minutes: 32,
    summary:
      'MCP 不是把 OpenAPI 全量暴露给模型，而是为模型设计一组边界清晰、身份可信、可审计的工具。工具描述决定模型何时调用，权限上下文决定它能做什么，超时、限流和评测决定它出问题时你能不能发现。',
    scenario:
      '团队把内部任务系统的几十个接口自动转成 MCP 工具，模型经常调错接口；更麻烦的是 userId 来自工具参数，改一个字段就能查到别人的任务。上线后没有调用日志，只能靠用户截图判断发生了什么。',
    outcomes: [
      '从业务流程中挑出 3–5 个高价值工具，而不是暴露全部接口',
      '用工具描述、参数 schema 和返回结构降低误调用',
      '从令牌建立用户与租户上下文，拒绝参数里的身份伪造',
      '给写操作加确认、幂等键和批量上限',
      '为 MCP 服务补上日志、指标和固定评测集',
    ],
    sections: [
      {
        id: 'tool-design',
        title: '先设计工具，不是暴露接口',
        why: '模型看不到你的数据库和代码，只能根据工具名、描述和参数 schema 判断何时调用。接口太多、名字太像，误调用几乎必然发生。',
        how: [
          '从真实任务倒推：用户会说什么、模型需要哪几步、每步需要什么数据。先做 3–5 个高价值动作，跑通后再增加。',
          '工具名用“动词_名词”，描述写清何时用、何时不用、返回什么。参数用 schema 限制枚举、长度和范围，拒绝未知字段。',
          '返回结构化、可读、可分页的结果；不要返回整页 HTML 或几 MB JSON。错误返回稳定的错误码和下一步建议。',
        ],
        accept:
          '每个工具能用一句话说明适用和不适用场景；参数拒绝未知字段和越界值；列表结果有分页或数量上限。',
        code: {
          lang: 'ts',
          title: '一个边界清晰的只读工具',
          code: `import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

const server = new McpServer({ name: 'taskflow-tools', version: '1.0.0' })

server.registerTool(
  'search_tasks',
  {
    title: '搜索任务',
    description: '按状态和关键词查询当前用户可见的任务；只读，不修改数据。',
    inputSchema: {
      status: z.enum(['pending', 'running', 'done']).optional(),
      query: z.string().min(1).max(80).optional(),
      limit: z.number().int().min(1).max(20).default(10),
    },
  },
  async ({ status, query, limit }) => {
    const tasks = await taskService.search({ status, query, limit })
    return {
      content: [{ type: 'text', text: JSON.stringify({ tasks }) }],
    }
  },
)

await server.connect(new StdioServerTransport())`,
        },
      },
      {
        id: 'identity',
        title: '身份必须来自连接，不是参数',
        why: '如果工具参数里带 userId 或 tenantId，模型只要生成另一个值就能越权。身份必须由 MCP 服务端从令牌或连接上下文解析，模型无权决定。',
        how: [
          '本地 stdio 模式从启动参数或环境变量读取最小权限令牌；远程模式校验 Authorization 头，解析出 user、tenant 和 scopes。',
          '每个查询和写入都带上服务端解析出的 tenant_id；授权条件进入 SQL，而不是查完再判断。',
          '记录审计日志：谁、通过哪个工具、做了什么、结果如何、耗时多少。日志里不要保存完整令牌和敏感字段。',
        ],
        accept:
          '工具参数里没有 userId/tenantId；伪造身份或越权访问返回 403；审计日志能还原一次完整调用。',
      },
      {
        id: 'write-safety',
        title: '读写分级，写操作要能刹车',
        why: '模型可能把“清理测试数据”理解成删除全部任务。读错只是多查一次，写错可能不可逆。',
        how: [
          '把工具分为只读、可逆写、不可逆写。只读工具默认开启；不可逆工具需要显式确认、二次调用或人工审批。',
          '为写操作设计幂等键，重复调用不产生重复数据；批量操作设置数量上限和 dry-run 模式。',
          '用 annotations 标注 readOnlyHint、destructiveHint 和 idempotentHint，让客户端能提前提示风险。',
        ],
        accept:
          '删除类工具没有确认不会执行；同一幂等键重复调用只产生一条记录；批量上限和 dry-run 生效。',
        code: {
          lang: 'ts',
          title: '不可逆工具显式标注风险',
          code: `server.registerTool(
  'delete_task',
  {
    title: '删除任务',
    description: '永久删除一个任务。不可逆，必须先获得用户确认。',
    annotations: {
      destructiveHint: true,
      idempotentHint: true,
    },
    inputSchema: {
      taskId: z.string().uuid(),
      confirm: z.literal(true),
    },
  },
  async ({ taskId }) => {
    const result = await taskService.remove(taskId, requestContext())
    return {
      content: [
        { type: 'text', text: result.deleted ? '已删除' : '任务不存在' },
      ],
    }
  },
)`,
        },
      },
      {
        id: 'transport',
        title: 'stdio 还是远程 HTTP',
        why: '本地工具用 stdio 最简单，但团队共享、远程调用和多客户端需要 HTTP。选错传输方式会把认证和运维问题留到上线后。',
        how: [
          '个人和桌面客户端优先 stdio：进程由客户端拉起，权限跟随本机用户，不需要暴露端口。',
          '团队共享用 Streamable HTTP：加认证、会话、请求体上限、超时、并发限制和健康检查；不要无认证暴露到公网。',
          '远程服务放在现有 API 网关或 Fastify 应用旁边，复用日志、指标和发布流程；重启和断线后要能重连。',
        ],
        accept:
          '远程端点未带令牌返回 401；超时、并发和请求体限制生效；服务重启后客户端能重新建立会话。',
        code: {
          lang: 'bash',
          title: '先用 Inspector 和未认证请求验证边界',
          code: `# 用官方 Inspector 检查工具描述、参数和返回
npx @modelcontextprotocol/inspector node dist/server.js

# 远程模式先确认未认证请求被拒绝
curl -i -X POST https://api.example.com/mcp \\
  -H 'content-type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
        },
      },
      {
        id: 'observability',
        title: '日志、指标和评测集',
        why: '模型调用失败时往往会重试或改写参数，没有日志就无法判断是描述不清、权限不足还是下游超时。工具描述改一个字，行为可能就变了。',
        how: [
          '为每次调用记录工具名、租户、耗时、成功与否和稳定错误码；指标至少覆盖调用量、错误率、P95 和限流次数。',
          '建立 20–50 条固定评测：该调用、不该调用、参数错误、越权、超时、空结果。每次改工具描述或 schema 后重跑。',
          '对返回内容做截断和分页；在日志里记录被截断的字段，避免模型拿到不完整数据却不知道。',
        ],
        accept:
          '仪表盘能看到每个工具的错误率和 P95；评测集覆盖只读、写入、越权和超时；改描述后会自动跑回归。',
      },
    ],
    checklist: [
      {
        title: '列出 3–5 个高价值工具',
        detail: '从真实任务倒推，写清何时用、何时不用、输入和输出。',
      },
      {
        title: '把身份移出参数',
        detail: '从令牌或连接上下文解析 user、tenant 和 scopes，越权测试返回 403。',
      },
      {
        title: '给写操作加刹车',
        detail: '不可逆工具要求确认，写操作使用幂等键，批量操作设置上限。',
      },
      {
        title: '选好传输并加防护',
        detail: '本地用 stdio，远程用带认证的 Streamable HTTP，限制超时、并发和请求体。',
      },
      {
        title: '建立调用日志和评测集',
        detail: '记录工具名、耗时和错误码，并用固定用例覆盖该调用、不该调用和越权。',
      },
    ],
    pitfalls: [
      '把 OpenAPI 全量自动转成工具，模型面对几十个相似接口。',
      'userId 或 tenantId 放在参数里，改一个字段就能越权。',
      '工具返回整页 HTML 或超长 JSON，撑爆上下文还让模型误读。',
      '只测试成功调用，不测试不该调用、参数错误和越权。',
      '远程 MCP 端点直接暴露公网，没有认证、限流和超时。',
    ],
    references: [
      { label: 'Model Context Protocol 官方文档', url: 'https://modelcontextprotocol.io/' },
      {
        label: 'MCP TypeScript SDK',
        url: 'https://github.com/modelcontextprotocol/typescript-sdk',
      },
      {
        label: 'MCP Inspector',
        url: 'https://github.com/modelcontextprotocol/inspector',
      },
    ],
    relatedLessons: ['fastify-api', 'authorization', 'oauth-oidc', 'rest-design'],
  },
]

export const topicSectionCount = engineeringTopics.reduce(
  (sum, topic) => sum + topic.sections.length,
  0,
)

export const topicActionCount = engineeringTopics.reduce(
  (sum, topic) => sum + topic.checklist.length,
  0,
)

export function findTopic(slug: string): Topic | undefined {
  return engineeringTopics.find((topic) => topic.slug === slug)
}

export function topicsForLesson(lessonSlug: string): Topic[] {
  return engineeringTopics.filter((topic) => topic.relatedLessons.includes(lessonSlug))
}

export function topicNeighbors(slug: string): { previous: Topic | null; next: Topic | null } {
  const index = engineeringTopics.findIndex((topic) => topic.slug === slug)
  if (index === -1) return { previous: null, next: null }
  return {
    previous: engineeringTopics[index - 1] ?? null,
    next: engineeringTopics[index + 1] ?? null,
  }
}
