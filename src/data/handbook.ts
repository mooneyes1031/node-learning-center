export interface HandbookRoute {
  id: string
  label: string
  title: string
  description: string
  bestFor: string
  anchor: string
  secondary?: { label: string; to: string }
  lab?: { label: string; to: string }
}

export interface HandbookStep {
  title: string
  detail: string
  code?: string
  lang?: string
  codeTitle?: string
  expected?: string
}

export interface HandbookPhase {
  id: string
  number: string
  title: string
  goal: string
  minutes: string
  output: string
  steps: HandbookStep[]
  checkpoint: string
  links?: Array<{ label: string; to: string }>
}

export interface HandbookTrouble {
  symptom: string
  likelyCause: string
  action: string
}

export const handbookRoutes: HandbookRoute[] = [
  {
    id: 'foundation',
    label: '路线 0',
    title: '零基础：先补 JavaScript 前置',
    description:
      '先用 10 节 JS 前置课把值、函数、对象、闭包、错误、模块、Promise、异步超时和事件循环补齐，再进入 Node.js 运行时课程。',
    bestFor: '还没系统学过 JavaScript，或写 JS 总靠猜结果的人',
    anchor: '#phase-0',
    secondary: { label: '打开 JS 前置课程', to: '/learn/js-values' },
    lab: { label: '去 JS 练习场', to: '/practice' },
  },
  {
    id: 'beginner',
    label: '路线 A',
    title: '完全新手：先 JS 前置，再基础与项目',
    description:
      '先完成路线 0 的 JS 前置，再按课程顺序读完运行时、异步、HTTP、数据、安全与质量，最后回来跑 TaskFlow。不会一上来就被数据库和 WebSocket 卡住。',
    bestFor: '零基础或 JS 不牢，还没做过完整后端项目',
    anchor: '#phase-1',
    secondary: { label: '完成前置后看第一课', to: '/learn/what-is-node' },
  },
  {
    id: 'builder',
    label: '路线 B',
    title: '会 JS：直接跑 TaskFlow',
    description:
      '跳过环境焦虑，按第 1～5 阶段把 API、worker、测试和验收跑通，再回头补课程里的边界与取舍。',
    bestFor: '写过前端或脚本，想快速建立后端手感',
    anchor: '#phase-1',
    secondary: { label: '打开 TaskFlow 项目', to: '/projects/taskflow-api' },
  },
  {
    id: 'realtime',
    label: '路线 C',
    title: '只想看 Pulse 实时聊天',
    description:
      '先跑单实例 WebSocket，再加 Redis 双实例。适合已经会 Fastify 和 PostgreSQL、想专攻实时链路的人。',
    bestFor: '想理解 WebSocket 鉴权、历史补偿与跨实例广播',
    anchor: '#phase-6',
    secondary: { label: '打开 Pulse 项目', to: '/projects/realtime-chat' },
  },
]

export const handbookPhases: HandbookPhase[] = [
  {
    id: 'phase-0',
    number: '00',
    title: '先选一条路线，不要同时开四条',
    goal: '把“我要学 Node.js”缩小成今天能完成的一步。',
    minutes: '3 分钟',
    output: '一条明确的路线 + 一个空终端',
    steps: [
      {
        title: '选路线',
        detail:
          '第一次接触编程或 JavaScript 不牢，先走路线 0 补 JS 前置；完成前置、第一次学 Node.js 后端，选路线 A；已经会 JavaScript、想直接做项目，选路线 B；只关心实时聊天，选路线 C。选完先不要改。',
      },
      {
        title: '准备一个记录文件',
        detail:
          '新建 `notes.md`，每次只记录三件事：今天跑了什么命令、看到什么输出、哪里没看懂。排障时这三行比“好像报错了”有用得多。',
      },
      {
        title: '先完成第一个检查点',
        detail:
          '不要先读完全部课程。路线 0 从 `/learn/js-values` 开始；其他路线直接进入第 1 阶段，把 Node、PostgreSQL 和终端确认一遍。',
      },
    ],
    checkpoint: '你能用一句话说清：今天只完成哪一段，不碰哪一段。',
  },
  {
    id: 'phase-1',
    number: '01',
    title: '准备环境：Node、PostgreSQL、可选 Redis',
    goal: '确认工具存在、版本够用、终端知道怎么调用它们。',
    minutes: '10–20 分钟',
    output: '三个版本号，以及“有没有 Redis”的明确答案',
    steps: [
      {
        title: '检查 Node.js 和 npm',
        detail: 'Node 需要 22 或更高；项目在本机用 24.18.0 验收。',
        code: 'node -v\nnpm -v',
        lang: 'bash',
        codeTitle: 'PowerShell / Terminal',
        expected: 'v24.18.0\n11.16.0',
      },
      {
        title: '检查 PostgreSQL',
        detail:
          '需要 15 或更高。如果 `psql` 不在 PATH，先把 PostgreSQL 的 `bin` 目录加入 PATH；Windows 默认通常在 `C:\\Program Files\\PostgreSQL\\<版本>\\bin`。',
        code: 'psql --version',
        lang: 'bash',
        codeTitle: 'PowerShell / Terminal',
        expected: 'psql (PostgreSQL) 19.0',
      },
      {
        title: '检查 Redis（可选）',
        detail:
          '单实例 Pulse 不需要 Redis。只有做双实例广播和在线状态聚合时才需要。没有 Redis 就跳过，不影响 TaskFlow、JobRunner 和单机 Pulse。',
        code: 'redis-cli ping',
        lang: 'bash',
        codeTitle: 'PowerShell / Terminal',
        expected: 'PONG',
      },
      {
        title: 'Windows 用户先记住两件事',
        detail:
          'PowerShell 里的 `curl` 是 `Invoke-WebRequest` 的别名，参数和真实 curl 不一样，统一写 `curl.exe`。复制文件用 `Copy-Item .env.example .env`，不要照抄 `cp`。',
      },
    ],
    checkpoint:
      '`node -v`、`npm -v`、`psql --version` 都有输出；你能明确回答“本机有没有 Redis”。',
    links: [
      { label: '课程：运行时与工具链', to: '/learn/what-is-node' },
      { label: '命令速查：node / npm / psql', to: '/commands' },
    ],
  },
  {
    id: 'phase-2',
    number: '02',
    title: '第一次启动 node-lab：API + worker + 数据库',
    goal: '把仓库跑起来，看到健康检查返回 200。',
    minutes: '15 分钟',
    output: '两个终端：API 在 3000，worker 在轮询任务',
    steps: [
      {
        title: '进入仓库并安装依赖',
        detail: '以下命令都在 `D:\\itpy\\node-lab` 下执行；换成你自己的路径。',
        code: 'cd D:\\itpy\\node-lab\nnpm install',
        lang: 'powershell',
        codeTitle: 'PowerShell',
      },
      {
        title: '复制环境变量并修改数据库地址',
        detail:
          '先复制模板，再打开 `.env`，把 `DATABASE_URL` 改成你本机的账号、密码、端口和数据库名。',
        code: 'Copy-Item .env.example .env\nnotepad .env',
        lang: 'powershell',
        codeTitle: 'PowerShell',
        expected: 'DATABASE_URL=postgres://taskflow:taskflow@127.0.0.1:5432/taskflow',
      },
      {
        title: '创建数据库角色和两个数据库',
        detail:
          '`taskflow` 用于运行，`taskflow_test` 用于集成测试。集成测试会 TRUNCATE 表，绝对不要指向正在使用的库。',
        code: 'psql -U postgres -c "CREATE ROLE taskflow LOGIN PASSWORD \'taskflow\';"\ncreatedb -U postgres -O taskflow taskflow\ncreatedb -U postgres -O taskflow taskflow_test',
        lang: 'bash',
        codeTitle: '创建角色与数据库',
      },
      {
        title: '执行迁移',
        detail: '迁移是幂等的；重复执行只会提示已是最新。',
        code: 'npm run migrate',
        lang: 'bash',
        codeTitle: '终端',
        expected: 'Applied migrations: 001_core, 002_jobs, 003_pulse',
      },
      {
        title: '终端 A：启动 API',
        detail: '开发模式会监听源码变化并自动重启。',
        code: 'npm run dev',
        lang: 'bash',
        codeTitle: '终端 A',
        expected: 'Server listening at http://127.0.0.1:3000',
      },
      {
        title: '终端 B：启动 worker',
        detail:
          'worker 是独立进程。只启动 API 时，任务会一直停在 queued，这是新手最常见的“任务没反应”原因。',
        code: 'npm run worker',
        lang: 'bash',
        codeTitle: '终端 B',
      },
      {
        title: '检查存活与就绪',
        detail: '`/health/live` 只证明进程活着；`/health/ready` 会真实探测 PostgreSQL。',
        code: 'curl.exe -s http://127.0.0.1:3000/health/live\ncurl.exe -s http://127.0.0.1:3000/health/ready',
        lang: 'powershell',
        codeTitle: '终端 C',
        expected: '{"ok":true,...}\n{"ok":true,"database":"up",...}',
      },
    ],
    checkpoint:
      '两个终端都不报错；`/health/ready` 返回 200 且 database 为 up。此时才算真正启动成功。',
    links: [
      { label: '完整启动说明', to: '/projects/taskflow-api' },
      { label: '常见启动错误', to: '/handbook#troubleshooting' },
    ],
  },
  {
    id: 'phase-3',
    number: '03',
    title: '走通 TaskFlow：注册、创建、列表、更新',
    goal: '用真实 HTTP 请求理解会话、幂等、游标分页和乐观锁。',
    minutes: '20 分钟',
    output: '一个账号、一个任务、一次成功更新和一条 409 冲突',
    steps: [
      {
        title: '注册并保存 Cookie',
        detail:
          '`-SessionVariable session` 会把会话 Cookie 保存在内存中，后续请求用 `-WebSession $session` 带上。下面使用 PowerShell 原生请求，避免 `curl.exe` 的引号转义问题。',
        code: "$base = 'http://127.0.0.1:3000'\n$body = @{\n  email = 'demo@example.com'\n  password = 'correct horse battery staple'\n  tenantName = 'Demo Studio'\n} | ConvertTo-Json\n\n$me = Invoke-RestMethod -Method Post -Uri \"$base/api/auth/register\" `\n  -ContentType 'application/json' -Body $body -SessionVariable session\n\n$me.user.email",
        lang: 'powershell',
        codeTitle: 'PowerShell',
        expected: 'demo@example.com',
      },
      {
        title: '幂等创建任务',
        detail:
          '同一个 `Idempotency-Key` 加同一个请求体，只会创建一个任务；换请求体会返回 409。',
        code: '$taskBody = @{ title = \'Ship the release\'; priority = 1 } | ConvertTo-Json\n$created = Invoke-RestMethod -Method Post -Uri "$base/api/tasks" `\n  -Headers @{ \'Idempotency-Key\' = \'demo-task-1\' } `\n  -ContentType \'application/json\' -Body $taskBody -WebSession $session\n\n$created.task',
        lang: 'powershell',
        codeTitle: 'PowerShell',
        expected: 'id=<uuid>  version=1  replayed=False',
      },
      {
        title: '列出任务',
        detail: '分页使用不透明游标，不要自己拼 `OFFSET`。',
        code: 'Invoke-RestMethod -Method Get -Uri "$base/api/tasks?limit=10" -WebSession $session',
        lang: 'powershell',
        codeTitle: 'PowerShell',
        expected: 'items 数组 + nextCursor（没有更多数据时为 null）',
      },
      {
        title: '更新任务并制造一次版本冲突',
        detail:
          '用创建时拿到的 `id` 和 `version` 更新一次；保留同一个旧版本再执行一次，第二次应返回 409。',
        code: '$id = $created.task.id\n$patch = @{ version = $created.task.version; status = \'done\' } | ConvertTo-Json\n\nInvoke-RestMethod -Method Patch -Uri "$base/api/tasks/$id" `\n  -ContentType \'application/json\' -Body $patch -WebSession $session\n\n# 再执行一次同样的请求：应返回 409\nInvoke-RestMethod -Method Patch -Uri "$base/api/tasks/$id" `\n  -ContentType \'application/json\' -Body $patch -WebSession $session',
        lang: 'powershell',
        codeTitle: 'PowerShell',
        expected: '第一次 200，version 变为 2；第二次 409，details.currentVersion=2',
      },
    ],
    checkpoint:
      '你能解释：为什么重复提交不能创建两个任务；为什么旧版本更新必须失败；为什么列表不能用页码深分页。',
    links: [
      { label: '课程：HTTP 与 API 设计', to: '/learn/http-semantics' },
      { label: '课程：幂等与并发', to: '/learn/idempotency' },
    ],
  },
  {
    id: 'phase-4',
    number: '04',
    title: '跑 JobRunner：成功、重试、死信',
    goal: '亲眼看到任务从 queued 到 succeeded，以及失败后进入 dead。',
    minutes: '15 分钟',
    output: '一条成功任务和一条达到最大尝试次数的死信',
    steps: [
      {
        title: '入队一个成功任务',
        detail: 'worker 正常运行时，任务会在几秒内完成。',
        code: '$jobBody = @{\n  type = \'demo.echo\'\n  payload = @{ message = \'hello worker\' }\n  maxAttempts = 3\n} | ConvertTo-Json -Depth 5\n\n$job = Invoke-RestMethod -Method Post -Uri "$base/api/jobs" `\n  -ContentType \'application/json\' -Body $jobBody -WebSession $session\n$job.job',
        lang: 'powershell',
        codeTitle: 'PowerShell',
        expected: '202，返回 job.id 和 status=queued',
      },
      {
        title: '查询任务状态',
        detail: '把 `$job.job.id` 换成上一步返回值。状态应为 queued → running → succeeded。',
        code: 'Start-Sleep -Seconds 2\nInvoke-RestMethod -Method Get -Uri "$base/api/jobs/$($job.job.id)" -WebSession $session',
        lang: 'powershell',
        codeTitle: 'PowerShell',
        expected: 'status=succeeded，attempts=1',
      },
      {
        title: '故意制造重试与死信',
        detail:
          '`failTimes: 5` 会让 handler 每次失败，`maxAttempts: 2` 限制最多两次。第一次失败后退避重试，第二次失败进入 dead，并保留 lastError。',
        code: '$deadBody = @{\n  type = \'demo.echo\'\n  payload = @{ message = \'boom\'; failTimes = 5 }\n  maxAttempts = 2\n} | ConvertTo-Json -Depth 5\n\n$dead = Invoke-RestMethod -Method Post -Uri "$base/api/jobs" `\n  -ContentType \'application/json\' -Body $deadBody -WebSession $session\nStart-Sleep -Seconds 4\nInvoke-RestMethod -Method Get -Uri "$base/api/jobs/$($dead.job.id)" -WebSession $session',
        lang: 'powershell',
        codeTitle: 'PowerShell',
        expected: '最终 status=dead，attempts=2，lastError 包含 Simulated failure',
      },
    ],
    checkpoint:
      '你能解释至少一次投递、指数退避、死信和租约回收分别解决什么问题。',
    links: [
      { label: '课程：后台任务与可靠性', to: '/learn/background-jobs' },
      { label: 'JobRunner 项目', to: '/projects/job-runner' },
    ],
  },
  {
    id: 'phase-5',
    number: '05',
    title: '跑一键验收：把“能跑”变成“可证明”',
    goal: '知道一套服务要通过哪些黑盒检查，而不是只看首页能不能打开。',
    minutes: '10 分钟',
    output: '17 项验收全部通过，并能说出每类检查在防什么',
    steps: [
      {
        title: '保持 API 和 worker 运行',
        detail: '验收脚本会真实注册账号、创建任务、入队作业并建立 WebSocket 连接。',
      },
      {
        title: '运行黑盒验收',
        detail: '脚本会自动创建独立账号，不会污染你手动创建的数据。',
        code: 'npm run acceptance',
        lang: 'bash',
        codeTitle: '终端 C',
        expected: '17 acceptance checks passed.',
      },
      {
        title: '再跑完整本地门禁（可选）',
        detail:
          '`verify:local` 会自己启动一套进程，端口默认 3400，不会和 3000 的开发实例冲突。它会跑类型检查、lint、单元测试、集成测试、构建、OpenAPI 和 17 项验收。',
        code: 'npm run verify:local',
        lang: 'bash',
        codeTitle: '终端 C',
      },
    ],
    checkpoint:
      '你能把验收输出分成四组：HTTP 基础、TaskFlow、JobRunner、Pulse。每组至少说出一个失败时会暴露的问题。',
    links: [
      { label: '测试与质量课程', to: '/learn/testing-pyramid' },
      { label: '项目验收清单', to: '/projects/taskflow-api' },
    ],
  },
  {
    id: 'phase-6',
    number: '06',
    title: 'Pulse 单实例：令牌、连接、消息、历史',
    goal: '不依赖 Redis，先把 WebSocket 的完整链路跑通。',
    minutes: '30 分钟',
    output: '一个房间、一次单次令牌握手、两条消息和一次历史补偿',
    steps: [
      {
        title: '确认 API 正在运行',
        detail:
          'Pulse 与 TaskFlow 共用同一个 API。单实例模式不需要 Redis，也不影响已有任务数据。',
      },
      {
        title: '运行 Pulse 演示脚本',
        detail:
          '脚本会注册演示账号、创建房间、签发令牌、建立 WebSocket、加入房间、发送消息并打印收到的帧。',
        code: 'npm run demo:pulse',
        lang: 'bash',
        codeTitle: '终端 C',
        expected: '✓ 连接成功 / ✓ 已加入房间 / ✓ 收到消息 / ✓ 历史补偿',
      },
      {
        title: '观察 401：令牌只能使用一次',
        detail:
          '连接令牌 60 秒过期且单次使用。重复使用旧令牌会在升级阶段收到 401，不会建立 WebSocket。',
      },
      {
        title: '理解历史补偿',
        detail:
          '消息先写入 PostgreSQL，再广播。断线重连后调用 `GET /api/pulse/rooms/:id/messages?after=<lastMessageId>` 补齐缺失消息；客户端按 `message.id` 去重。',
      },
    ],
    checkpoint:
      '你能解释三件事：为什么令牌不放 URL；为什么消息先落库再广播；为什么投递是至少一次而不是恰好一次。',
    links: [
      { label: 'Pulse 项目实战', to: '/projects/realtime-chat' },
      { label: '课程：WebSocket 与实时系统', to: '/learn/websocket' },
    ],
  },
  {
    id: 'phase-7',
    number: '07',
    title: 'Redis 双实例与故障演练',
    goal: '看到跨实例广播和在线状态聚合，再亲手制造一次 Redis 故障。',
    minutes: '30–45 分钟',
    output: '8 项双实例验收通过 + 一次 Redis 中断与恢复记录',
    steps: [
      {
        title: '确认 Redis 可用',
        detail:
          'Redis 只负责 Pub/Sub 和在线状态，不是消息事实来源。消息仍然以 PostgreSQL 为准。',
        code: 'redis-cli ping',
        lang: 'bash',
        codeTitle: '终端',
        expected: 'PONG',
      },
      {
        title: '构建并运行双实例验收',
        detail:
          '脚本会自动启动两个共享同一数据库与 Redis 的实例（3601 / 3602），验证在线状态、双向广播、无重复回环和 Redis 指标。',
        code: 'npm run build\n$env:REDIS_URL="redis://127.0.0.1:6379"\nnpm run verify:pulse-redis',
        lang: 'powershell',
        codeTitle: 'PowerShell',
        expected: '8 Pulse Redis checks passed.',
      },
      {
        title: '做一次故障演练',
        detail:
          '停掉 Redis，观察跨实例广播失败与发布错误指标；恢复 Redis 后重连，用历史游标补齐消息。步骤见 `node-lab/ops/runbook.md` 的演练 E。',
      },
    ],
    checkpoint:
      '你能解释 Pub/Sub 与数据库的分工、在线状态为什么是近似值，以及 Redis 挂掉时哪些能力会降级、哪些不会。',
    links: [
      { label: 'Pulse 项目实战', to: '/projects/realtime-chat' },
      { label: '高级篇：分布式一致性', to: '/learn/distributed-consistency' },
    ],
  },
]

export const handbookTroubles: HandbookTrouble[] = [
  {
    symptom: 'ECONNREFUSED 127.0.0.1:5432',
    likelyCause: 'PostgreSQL 没启动，或端口/主机写错',
    action: '先确认服务在运行，再用 psql 直接连接；检查 .env 的 DATABASE_URL。',
  },
  {
    symptom: 'password authentication failed for user "taskflow"',
    likelyCause: '角色不存在、密码错误，或 pg_hba 认证方式不匹配',
    action: '重新创建角色并确认密码；先用 psql -U taskflow -d taskflow 独立验证。',
  },
  {
    symptom: 'database "taskflow" does not exist',
    likelyCause: '只创建了角色，没有创建数据库',
    action: '运行 createdb -U postgres -O taskflow taskflow，再执行迁移。',
  },
  {
    symptom: 'EADDRINUSE: address already in use :::3000',
    likelyCause: '已有一个 API 或别的进程占用 3000',
    action: '先找到并停止旧进程，或临时用 PORT=3100 npm run dev；注意 PUBLIC_ORIGIN 要同步。',
  },
  {
    symptom: '作业一直 queued，不变成 succeeded',
    likelyCause: 'worker 没有启动，或 worker 连错数据库',
    action: '在第二个终端运行 npm run worker，并确认它和 API 使用同一个 DATABASE_URL。',
  },
  {
    symptom: 'WebSocket 握手返回 401',
    likelyCause: '令牌过期、已使用，或没有带 pulse.v1 / pulse-token.<token> 子协议',
    action: '重新调用 /api/pulse/connection-token，并确认客户端传了两个子协议。',
  },
  {
    symptom: 'PowerShell 里 curl 参数报错',
    likelyCause: 'curl 是 Invoke-WebRequest 别名',
    action: '统一改用 curl.exe，或使用 Invoke-RestMethod。',
  },
  {
    symptom: 'npm run migrate 卡住',
    likelyCause: '另一个迁移进程持有 advisory lock，或数据库连接未释放',
    action: '检查是否有重复进程；确认数据库可达后重试，不要同时启动多个迁移。',
  },
]

export const handbookWeek: Array<{ day: string; focus: string; deliverable: string }> = [
  { day: '第 1 天', focus: '环境 + 启动', deliverable: 'health/ready 返回 200，API 与 worker 都在运行' },
  { day: '第 2 天', focus: 'TaskFlow 基础', deliverable: '完成注册、创建、列表、更新' },
  { day: '第 3 天', focus: '认证、租户与幂等', deliverable: '能解释 404 与 403 的边界，制造一次 409' },
  { day: '第 4 天', focus: 'JobRunner', deliverable: '一条成功任务 + 一条死信' },
  { day: '第 5 天', focus: '测试与验收', deliverable: 'npm run acceptance 17/17 通过' },
  { day: '第 6 天', focus: 'Pulse 单实例', deliverable: 'npm run demo:pulse 跑通，能解释令牌与历史补偿' },
  { day: '第 7 天', focus: 'Redis 与复盘', deliverable: '双实例 8/8 通过，写下一份故障演练记录' },
]
