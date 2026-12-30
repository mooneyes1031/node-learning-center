export type EcosystemCategory =
  | 'Web 框架'
  | '数据与校验'
  | 'AI 与 MCP'
  | '实时与任务'
  | '工程工具'
  | '自托管产品'

export type EcosystemGoalId = 'api' | 'ai' | 'realtime' | 'jobs' | 'fullstack' | 'tooling'

export type EcosystemMaturity = '主流' | '上升' | '关注'

export interface EcosystemLink {
  label: string
  to: string
}

export interface EcosystemItem {
  name: string
  category: EcosystemCategory
  maturity: EcosystemMaturity
  /** 一句话定位，用来快速判断要不要继续看 */
  tagline: string
  /** 它到底是什么 */
  what: string
  /** 为什么现在值得关注，以及边界在哪 */
  why: string
  goals: EcosystemGoalId[]
  tags: string[]
  website: string
  /** 本站可以直接接上的课程、专题或项目 */
  related: EcosystemLink[]
}

export interface EcosystemGoal {
  id: EcosystemGoalId
  label: string
  summary: string
  detail: string
  stack: Array<{ name: string; role: string }>
  first: EcosystemLink
}

export const ecosystemCategories: EcosystemCategory[] = [
  'Web 框架',
  '数据与校验',
  'AI 与 MCP',
  '实时与任务',
  '工程工具',
  '自托管产品',
]

export const ecosystemGoals: EcosystemGoal[] = [
  {
    id: 'api',
    label: '生产 API',
    summary: '从路由、校验到数据层和遥测',
    detail:
      '先把请求边界、错误处理和授权做对，再选 ORM 和遥测。框架只是入口，真正决定可维护性的是 schema、分层和失败语义。',
    stack: [
      { name: 'Fastify', role: 'HTTP、schema 与插件' },
      { name: 'Zod', role: '运行时边界校验' },
      { name: 'Prisma', role: '数据访问与迁移' },
      { name: 'OpenTelemetry JS', role: '追踪、指标和日志' },
    ],
    first: { label: '先读 Fastify API 课程', to: '/learn/fastify-api' },
  },
  {
    id: 'ai',
    label: 'AI 工具',
    summary: '把内部系统接成模型可调用的工具',
    detail:
      '不要从全量 OpenAPI 开始。先挑 3–5 个高价值动作，再补身份上下文、写操作确认、超时和评测集。',
    stack: [
      { name: 'MCP TypeScript SDK', role: '工具协议与服务端' },
      { name: 'Vercel AI SDK', role: '模型调用与流式输出' },
      { name: 'Zod', role: '参数 schema 校验' },
    ],
    first: { label: '先读 MCP 工具服务专题', to: '/topics/mcp-tools' },
  },
  {
    id: 'realtime',
    label: '实时应用',
    summary: 'WebSocket、房间、背压和跨实例广播',
    detail:
      '先明确消息顺序、断线重连和慢客户端策略。实时功能最难的不是连上，而是连接变多、变慢、断掉之后仍然可控。',
    stack: [
      { name: 'ws', role: '贴近协议的 WebSocket' },
      { name: 'Socket.IO', role: '房间、重连与降级' },
      { name: 'ioredis', role: '跨实例 Pub/Sub' },
    ],
    first: { label: '先做 Pulse 实时项目', to: '/projects/realtime-chat' },
  },
  {
    id: 'jobs',
    label: '后台任务',
    summary: '队列、重试、死信和租约回收',
    detail:
      '先定义失败语义：哪些错误可以重试、重试多少次、任务是否幂等、worker 崩溃后谁来接管。队列选型要服从这些约束。',
    stack: [
      { name: 'BullMQ', role: 'Redis 队列与重试' },
      { name: 'pg-boss', role: 'PostgreSQL 队列' },
      { name: 'OpenTelemetry JS', role: '积压与失败指标' },
    ],
    first: { label: '先做 JobRunner 项目', to: '/projects/job-runner' },
  },
  {
    id: 'fullstack',
    label: '全栈产品',
    summary: '从页面到 API 的一体化交付',
    detail:
      '全栈框架能减少胶水代码，但不要把数据库、权限和长任务都塞进页面路由。先划清服务端边界，再决定哪些放框架内。',
    stack: [
      { name: 'Next.js', role: '页面与服务端入口' },
      { name: 'Prisma', role: '产品数据模型' },
      { name: 'Vite', role: '前端构建与开发' },
    ],
    first: { label: '先读 REST API 设计', to: '/learn/rest-design' },
  },
  {
    id: 'tooling',
    label: '工程基建',
    summary: '依赖、构建、测试和 CI 的基线',
    detail:
      '工具链的目标不是“全用新的”，而是让安装、构建、测试和格式检查在不同机器上得到相同结果，并且失败时能快速定位。',
    stack: [
      { name: 'pnpm', role: '依赖与 monorepo' },
      { name: 'Turborepo', role: '任务编排与缓存' },
      { name: 'Vitest', role: '单元与集成测试' },
      { name: 'Biome', role: '格式与 lint' },
    ],
    first: { label: '先读平台工程专题', to: '/topics/platform-engineering' },
  },
]

export const ecosystemItems: EcosystemItem[] = [
  {
    name: 'Express',
    category: 'Web 框架',
    maturity: '主流',
    tagline: '最小、最普及的 HTTP 框架',
    what: '以中间件为核心的轻量 HTTP 框架，生态、示例和兼容包最多。',
    why: '维护旧项目、理解中间件模型仍然绕不开；新项目可以拿它和 Fastify 的 schema、插件与性能做对比。',
    goals: ['api', 'fullstack'],
    tags: ['中间件', '兼容', '生态'],
    website: 'https://expressjs.com/',
    related: [
      { label: 'HTTP 基础', to: '/learn/http-basics' },
      { label: 'REST API 设计', to: '/learn/rest-design' },
    ],
  },
  {
    name: 'Fastify',
    category: 'Web 框架',
    maturity: '主流',
    tagline: 'schema-first 的生产 API 框架',
    what: '以 JSON Schema 校验和序列化、插件封装、生命周期钩子为核心的 Node HTTP 框架。',
    why: '把校验、OpenAPI、性能优化和请求生命周期放进同一套约定，适合中大型 API；代价是插件和封装需要更早设计。',
    goals: ['api', 'ai'],
    tags: ['schema', '插件', '性能'],
    website: 'https://fastify.dev/',
    related: [
      { label: 'Fastify API 课程', to: '/learn/fastify-api' },
      { label: 'TaskFlow 项目', to: '/projects/taskflow-api' },
      { label: 'MCP 工具服务', to: '/topics/mcp-tools' },
    ],
  },
  {
    name: 'NestJS',
    category: 'Web 框架',
    maturity: '主流',
    tagline: '企业级结构化后端框架',
    what: '提供模块、依赖注入、装饰器、守卫和拦截器的 TypeScript 后端框架。',
    why: '团队需要统一目录结构、测试方式和扩展点时，NestJS 的约束能减少架构分歧；小项目可能会觉得样板偏多。',
    goals: ['api', 'fullstack'],
    tags: ['依赖注入', '模块化', '企业'],
    website: 'https://nestjs.com/',
    related: [
      { label: '授权与多租户', to: '/learn/authorization' },
      { label: 'TypeScript 工程化', to: '/topics/typescript-engineering' },
    ],
  },
  {
    name: 'Hono',
    category: 'Web 框架',
    maturity: '上升',
    tagline: '跨运行时的轻量路由',
    what: '基于 Web 标准 Request/Response 的轻量框架，可运行在 Node、Bun、Deno 和边缘平台。',
    why: '同一套路由可以部署到不同运行时，适合 BFF、边缘 API 和小型服务；生态和复杂企业能力仍在补齐。',
    goals: ['api', 'fullstack'],
    tags: ['边缘', 'Web 标准', '轻量'],
    website: 'https://hono.dev/',
    related: [
      { label: 'HTTP 基础', to: '/learn/http-basics' },
      { label: '部署与发布', to: '/learn/deploy' },
    ],
  },
  {
    name: 'Next.js',
    category: 'Web 框架',
    maturity: '主流',
    tagline: 'React 全栈元框架',
    what: '把页面路由、服务端渲染、Server Actions 和 API 路由整合在一起的 React 框架。',
    why: '全栈产品常用它统一前后端入口；但不要把数据库、权限和长任务都塞进页面路由，服务端边界仍要单独设计。',
    goals: ['fullstack'],
    tags: ['React', 'SSR', '全栈'],
    website: 'https://nextjs.org/',
    related: [
      { label: 'REST API 设计', to: '/learn/rest-design' },
      { label: '部署与发布', to: '/learn/deploy' },
    ],
  },
  {
    name: 'AdonisJS',
    category: 'Web 框架',
    maturity: '关注',
    tagline: 'Laravel 风格的全栈框架',
    what: '自带 ORM、认证、校验、邮件和 CLI 的 TypeScript 全栈框架。',
    why: '独立开发者可以用较少选型成本搭出完整产品；适合和 NestJS 对比“约定优先”与“模块化”的两种组织方式。',
    goals: ['fullstack'],
    tags: ['全栈', '约定', 'ORM'],
    website: 'https://adonisjs.com/',
    related: [
      { label: 'Fastify API 课程', to: '/learn/fastify-api' },
      { label: '认证与会话', to: '/learn/auth' },
    ],
  },
  {
    name: 'Prisma',
    category: '数据与校验',
    maturity: '主流',
    tagline: '类型安全 ORM 与迁移工具',
    what: '用 schema 描述模型，生成类型安全客户端、迁移和可视化数据工具。',
    why: '大多数团队需要可读的 schema、迁移和类型提示；复杂查询和索引仍要理解生成的 SQL，不能把 ORM 当数据库。',
    goals: ['api', 'fullstack'],
    tags: ['ORM', '迁移', '类型'],
    website: 'https://www.prisma.io/',
    related: [
      { label: 'PostgreSQL 与 SQL', to: '/learn/postgres-sql' },
      { label: '事务与并发', to: '/learn/transactions' },
    ],
  },
  {
    name: 'Drizzle ORM',
    category: '数据与校验',
    maturity: '上升',
    tagline: '贴近 SQL 的 TypeScript ORM',
    what: '用 TypeScript 定义表结构，查询风格接近 SQL，运行时保持轻量。',
    why: '想保留 SQL 控制力又不想手写类型时，Drizzle 是 Prisma 之外的主要选择；迁移和团队规范仍要自己补齐。',
    goals: ['api', 'fullstack'],
    tags: ['SQL', '轻量', '类型'],
    website: 'https://orm.drizzle.team/',
    related: [
      { label: 'PostgreSQL 与 SQL', to: '/learn/postgres-sql' },
      { label: '索引与执行计划', to: '/learn/postgres-indexes' },
    ],
  },
  {
    name: 'Kysely',
    category: '数据与校验',
    maturity: '上升',
    tagline: '类型安全 SQL 查询构建器',
    what: '只做 query builder，不负责迁移、实体关系和生命周期。',
    why: '已有 SQL 和迁移体系时，可以逐步获得类型检查，而不必引入完整 ORM；复杂联表和数据库特性仍然直接可见。',
    goals: ['api'],
    tags: ['query builder', 'SQL', '渐进'],
    website: 'https://kysely.dev/',
    related: [
      { label: 'PostgreSQL 与 SQL', to: '/learn/postgres-sql' },
      { label: '索引与执行计划', to: '/learn/postgres-indexes' },
    ],
  },
  {
    name: 'Zod',
    category: '数据与校验',
    maturity: '主流',
    tagline: '运行时 schema 校验',
    what: '用 TypeScript 定义 schema，同时得到运行时校验和静态类型推导。',
    why: 'HTTP、环境变量、队列消息和 AI 工具参数都需要边界校验；schema-first 能避免类型和校验规则各维护一份。',
    goals: ['api', 'ai'],
    tags: ['校验', '类型', '边界'],
    website: 'https://zod.dev/',
    related: [
      { label: 'TypeScript 工程化', to: '/topics/typescript-engineering' },
      { label: 'Fastify API 课程', to: '/learn/fastify-api' },
    ],
  },
  {
    name: 'ioredis',
    category: '数据与校验',
    maturity: '主流',
    tagline: 'Node 的 Redis 客户端',
    what: '支持集群、哨兵、Lua 脚本、管道和 Pub/Sub 的 Redis 客户端。',
    why: '缓存、限流、锁和实时广播都常用 Redis；客户端选择会影响重连、错误处理和集群行为。',
    goals: ['api', 'realtime', 'jobs'],
    tags: ['缓存', '限流', 'Pub/Sub'],
    website: 'https://github.com/redis/ioredis',
    related: [
      { label: '缓存与任务队列', to: '/learn/cache-queue' },
      { label: '事件驱动专题', to: '/topics/event-driven' },
    ],
  },
  {
    name: 'MCP TypeScript SDK',
    category: 'AI 与 MCP',
    maturity: '上升',
    tagline: '给 AI 客户端暴露工具的标准协议',
    what: '实现 MCP 服务端和客户端的 TypeScript SDK，支持 stdio 与 Streamable HTTP 传输。',
    why: '把内部系统包装成 AI 可调用工具时，工具描述、参数 schema、身份、权限和传输都需要统一约定，不能靠临时接口。',
    goals: ['ai'],
    tags: ['MCP', '工具', '协议'],
    website: 'https://github.com/modelcontextprotocol/typescript-sdk',
    related: [
      { label: 'MCP 工具服务专题', to: '/topics/mcp-tools' },
      { label: '授权与多租户', to: '/learn/authorization' },
    ],
  },
  {
    name: 'Vercel AI SDK',
    category: 'AI 与 MCP',
    maturity: '主流',
    tagline: '多模型流式 AI 应用工具包',
    what: '统一模型调用、流式响应、工具调用和前端交互的 TypeScript SDK。',
    why: '做 AI 产品时，流式输出、工具调用和取消是常见需求，SDK 能减少胶水代码；模型供应商差异仍要单独验证。',
    goals: ['ai', 'fullstack'],
    tags: ['流式', '工具调用', '多模型'],
    website: 'https://ai-sdk.dev/',
    related: [
      { label: 'MCP 工具服务专题', to: '/topics/mcp-tools' },
      { label: '流与背压', to: '/learn/streams' },
    ],
  },
  {
    name: 'LangChain.js',
    category: 'AI 与 MCP',
    maturity: '主流',
    tagline: 'LLM 应用编排框架',
    what: '提供链、工具、检索、记忆和 agent 抽象的 JavaScript/TypeScript 框架。',
    why: '适合快速验证 RAG 和 agent 流程；生产前要评估抽象层带来的调试成本，并保留直接调用模型和数据库的能力。',
    goals: ['ai'],
    tags: ['RAG', 'Agent', '编排'],
    website: 'https://js.langchain.com/',
    related: [
      { label: 'MCP 工具服务专题', to: '/topics/mcp-tools' },
      { label: 'Promise 与异步', to: '/learn/promises-async' },
    ],
  },
  {
    name: 'LlamaIndex.TS',
    category: 'AI 与 MCP',
    maturity: '上升',
    tagline: '面向数据检索的 LLM 框架',
    what: '聚焦文档索引、检索、查询引擎和 RAG 管线的 TypeScript 框架。',
    why: '知识库和文档问答需要处理切分、嵌入、召回和重排，不能只靠一次 prompt；数据质量和评测比框架选择更重要。',
    goals: ['ai'],
    tags: ['RAG', '检索', '知识库'],
    website: 'https://ts.llamaindex.ai/',
    related: [
      { label: 'MCP 工具服务专题', to: '/topics/mcp-tools' },
      { label: '流与背压', to: '/learn/streams' },
    ],
  },
  {
    name: 'MCP Inspector',
    category: 'AI 与 MCP',
    maturity: '关注',
    tagline: '调试 MCP 服务的官方工具',
    what: '在浏览器里检查 MCP 服务的工具列表、参数 schema 和调用结果。',
    why: '上线前用它验证工具描述和错误返回，比只看日志更快发现“模型为什么不用这个工具”；它不能替代自动化评测。',
    goals: ['ai', 'tooling'],
    tags: ['调试', 'MCP', '验收'],
    website: 'https://github.com/modelcontextprotocol/inspector',
    related: [{ label: 'MCP 工具服务专题', to: '/topics/mcp-tools' }],
  },
  {
    name: 'Socket.IO',
    category: '实时与任务',
    maturity: '主流',
    tagline: '带降级和房间的实时通信库',
    what: '在 WebSocket 之上提供房间、广播、自动重连和 HTTP 降级。',
    why: '需要快速做聊天、通知和在线状态时，房间和重连语义能省很多工作；也要理解它的协议开销和跨实例扩展方式。',
    goals: ['realtime', 'fullstack'],
    tags: ['WebSocket', '房间', '重连'],
    website: 'https://socket.io/',
    related: [
      { label: 'Pulse 实时项目', to: '/projects/realtime-chat' },
      { label: '流与背压', to: '/learn/streams' },
    ],
  },
  {
    name: 'ws',
    category: '实时与任务',
    maturity: '主流',
    tagline: '轻量 WebSocket 实现',
    what: 'Node 生态常用的 WebSocket 服务端和客户端库。',
    why: '想要更贴近协议、直接控制连接、心跳和背压时，ws 比完整实时框架更直接；房间和重连需要自己设计。',
    goals: ['realtime'],
    tags: ['WebSocket', '背压', '轻量'],
    website: 'https://github.com/websockets/ws',
    related: [
      { label: 'Pulse 实时项目', to: '/projects/realtime-chat' },
      { label: '流与背压', to: '/learn/streams' },
    ],
  },
  {
    name: 'BullMQ',
    category: '实时与任务',
    maturity: '主流',
    tagline: '基于 Redis 的任务队列',
    what: '提供队列、延迟任务、重试、并发和 worker 的 Redis 队列。',
    why: '后台任务需要重试、退避、并发控制和失败可见性；已有 Redis 的团队接入成本低，但要处理持久化和内存上限。',
    goals: ['jobs'],
    tags: ['队列', '重试', 'Redis'],
    website: 'https://docs.bullmq.io/',
    related: [
      { label: 'JobRunner 项目', to: '/projects/job-runner' },
      { label: '缓存与任务队列', to: '/learn/cache-queue' },
    ],
  },
  {
    name: 'pg-boss',
    category: '实时与任务',
    maturity: '上升',
    tagline: '用 PostgreSQL 做任务队列',
    what: '把任务、重试和调度存进 PostgreSQL 的 Node 队列。',
    why: '不想为队列再引入 Redis 时，可以用现有数据库的事务和运维能力；吞吐量、清理策略和锁竞争要提前评估。',
    goals: ['jobs'],
    tags: ['PostgreSQL', '队列', '事务'],
    website: 'https://github.com/timgit/pg-boss',
    related: [
      { label: 'JobRunner 项目', to: '/projects/job-runner' },
      { label: '缓存与任务队列', to: '/learn/cache-queue' },
    ],
  },
  {
    name: 'OpenTelemetry JS',
    category: '实时与任务',
    maturity: '主流',
    tagline: '统一 traces、metrics 和 logs',
    what: 'Node 的开放遥测 SDK，支持自动埋点和 OTLP 导出。',
    why: '服务一多，单靠日志很难定位跨服务问题；标准化遥测能接进现有可观测平台，但采样和埋点成本要提前规划。',
    goals: ['api', 'jobs', 'tooling'],
    tags: ['追踪', '指标', 'OTLP'],
    website: 'https://opentelemetry.io/docs/languages/js/',
    related: [
      { label: '可观测性课程', to: '/learn/observability' },
      { label: 'SLO 与可观测性专题', to: '/topics/slo-observability' },
    ],
  },
  {
    name: 'Vite',
    category: '工程工具',
    maturity: '主流',
    tagline: '前端构建与开发服务器',
    what: '基于 ESM 的开发服务器和 Rollup 生产构建工具。',
    why: '现代前端和 Vue/React 项目的默认选择；理解构建产物、代码分割和缓存策略，对部署和性能排查很有帮助。',
    goals: ['fullstack', 'tooling'],
    tags: ['构建', 'HMR', 'Rollup'],
    website: 'https://vite.dev/',
    related: [
      { label: '工具链安装', to: '/learn/install-toolchain' },
      { label: '测试策略', to: '/learn/testing' },
    ],
  },
  {
    name: 'Vitest',
    category: '工程工具',
    maturity: '主流',
    tagline: '与 Vite 同源的测试框架',
    what: '支持单元、集成和浏览器测试的 Vite 原生测试框架。',
    why: '配置少、反馈快，适合 TypeScript 和前端项目；后端测试仍要补真实数据库、进程和网络场景，不能只靠 mock。',
    goals: ['api', 'tooling'],
    tags: ['测试', 'Vite', '快速'],
    website: 'https://vitest.dev/',
    related: [
      { label: '测试策略', to: '/learn/testing' },
      { label: 'TypeScript 工程化', to: '/topics/typescript-engineering' },
    ],
  },
  {
    name: 'pnpm',
    category: '工程工具',
    maturity: '主流',
    tagline: '节省磁盘的包管理器',
    what: '用内容寻址存储和严格依赖隔离管理 Node 包。',
    why: 'monorepo 和 CI 中能减少重复安装、暴露幽灵依赖；团队要统一版本和 lockfile，否则“我这里能跑”仍会发生。',
    goals: ['tooling'],
    tags: ['包管理', 'monorepo', 'CI'],
    website: 'https://pnpm.io/',
    related: [
      { label: '工具链安装', to: '/learn/install-toolchain' },
      { label: '平台工程专题', to: '/topics/platform-engineering' },
    ],
  },
  {
    name: 'Turborepo',
    category: '工程工具',
    maturity: '主流',
    tagline: 'monorepo 任务编排',
    what: '根据依赖图和缓存执行 build、test、lint 等任务。',
    why: '多包仓库最容易把时间浪费在重复构建；任务图和远程缓存能缩短 CI，但缓存键和输入范围必须设计正确。',
    goals: ['tooling'],
    tags: ['monorepo', '缓存', 'CI'],
    website: 'https://turbo.build/',
    related: [
      { label: '平台工程专题', to: '/topics/platform-engineering' },
      { label: 'TypeScript 工程化', to: '/topics/typescript-engineering' },
    ],
  },
  {
    name: 'Biome',
    category: '工程工具',
    maturity: '上升',
    tagline: '格式化与 lint 一体化',
    what: '用 Rust 实现的 formatter 和 linter，可替代 ESLint + Prettier 的部分组合。',
    why: '启动快、配置少，适合新项目评估；规则覆盖和插件生态还不如 ESLint，迁移前要确认关键规则是否齐全。',
    goals: ['tooling'],
    tags: ['lint', '格式化', 'Rust'],
    website: 'https://biomejs.dev/',
    related: [
      { label: 'TypeScript 工程化', to: '/topics/typescript-engineering' },
      { label: '测试策略', to: '/learn/testing' },
    ],
  },
  {
    name: 'tsx',
    category: '工程工具',
    maturity: '主流',
    tagline: '直接运行 TypeScript',
    what: '基于 esbuild 的 TypeScript 执行器，常用于脚本和开发环境。',
    why: 'Node 原生类型剥离在演进，但脚本、路径别名和旧项目仍常用 tsx；生产构建不要依赖它替代类型检查和正式构建。',
    goals: ['tooling'],
    tags: ['TypeScript', '脚本', 'esbuild'],
    website: 'https://tsx.is/',
    related: [
      { label: '工具链安装', to: '/learn/install-toolchain' },
      { label: '模块系统', to: '/learn/modules' },
    ],
  },
  {
    name: 'Immich',
    category: '自托管产品',
    maturity: '主流',
    tagline: '自托管照片与视频备份',
    what: '用 TypeScript/NestJS 构建的自托管相册，支持移动端备份、相册和人脸识别。',
    why: '想读一个真实中等规模 Node 服务的目录结构、数据库和任务处理，可以从它开始；先看架构，再挑一个子系统深入。',
    goals: ['fullstack'],
    tags: ['自托管', 'NestJS', '媒体'],
    website: 'https://immich.app/',
    related: [
      { label: 'PostgreSQL 与 SQL', to: '/learn/postgres-sql' },
      { label: 'FileVault 文件项目', to: '/projects/file-vault' },
    ],
  },
  {
    name: 'n8n',
    category: '自托管产品',
    maturity: '主流',
    tagline: '可视化工作流自动化',
    what: '用节点编排 API、数据库和 AI 工具的自托管自动化平台。',
    why: '它把触发器、重试、凭据和节点执行做成了完整系统，适合研究任务编排、插件边界和失败恢复。',
    goals: ['jobs', 'ai'],
    tags: ['自动化', '工作流', '自托管'],
    website: 'https://n8n.io/',
    related: [
      { label: 'JobRunner 项目', to: '/projects/job-runner' },
      { label: '事件驱动专题', to: '/topics/event-driven' },
    ],
  },
  {
    name: 'Cal.com',
    category: '自托管产品',
    maturity: '主流',
    tagline: '开源自托管预约系统',
    what: '基于 Next.js 和 PostgreSQL 的日程预约产品。',
    why: '可以观察全栈产品如何处理认证、时区、Webhook 和多租户；代码量大，建议带着具体问题去读。',
    goals: ['fullstack'],
    tags: ['Next.js', '预约', '多租户'],
    website: 'https://cal.com/',
    related: [
      { label: 'TaskFlow 项目', to: '/projects/taskflow-api' },
      { label: 'REST API 设计', to: '/learn/rest-design' },
    ],
  },
  {
    name: 'Ghost',
    category: '自托管产品',
    maturity: '主流',
    tagline: 'Node 内容发布平台',
    what: '用 Node 构建的博客、会员订阅和内容管理平台。',
    why: '内容站、订阅和主题系统的完整实现，适合研究服务端渲染、缓存和发布流程；不建议把它当成通用应用框架。',
    goals: ['fullstack'],
    tags: ['CMS', '内容', '订阅'],
    website: 'https://ghost.org/',
    related: [
      { label: 'REST API 设计', to: '/learn/rest-design' },
      { label: '部署与发布', to: '/learn/deploy' },
    ],
  },
  {
    name: 'Strapi',
    category: '自托管产品',
    maturity: '主流',
    tagline: '可自托管的 Headless CMS',
    what: '用 Node/TypeScript 提供内容建模、REST/GraphQL 和管理后台。',
    why: '需要快速给内容团队一个后台时很实用；要评估插件质量、权限模型和升级成本，避免把业务逻辑全塞进 CMS。',
    goals: ['api', 'fullstack'],
    tags: ['CMS', 'REST', '管理后台'],
    website: 'https://strapi.io/',
    related: [
      { label: 'REST API 设计', to: '/learn/rest-design' },
      { label: 'PostgreSQL 与 SQL', to: '/learn/postgres-sql' },
    ],
  },
  {
    name: 'Joplin',
    category: '自托管产品',
    maturity: '主流',
    tagline: 'Node + Electron 笔记应用',
    what: '支持端到端加密和同步的跨平台笔记应用，桌面端基于 Electron。',
    why: '想了解 Node 在桌面端的进程模型、文件同步和加密，可以读它的桌面实现；它和 Web 后端的关注点完全不同。',
    goals: ['fullstack', 'tooling'],
    tags: ['Electron', '桌面', '同步'],
    website: 'https://joplinapp.org/',
    related: [
      { label: '模块系统', to: '/learn/modules' },
      { label: '工具链安装', to: '/learn/install-toolchain' },
    ],
  },
]

export const ecosystemItemCount = ecosystemItems.length
