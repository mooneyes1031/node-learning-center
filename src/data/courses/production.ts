import type { Lesson } from '@/types/content'

export const productionLessons: Lesson[] = [
  {
    slug: 'graceful-shutdown',
    moduleId: 'production',
    order: 1,
    title: '优雅关闭：SIGTERM 之后发生了什么',
    summary:
      '发布、扩缩容和故障迁移都会发送停止信号。没有优雅关闭，正在处理的请求会被截断，连接池和队列也会留下脏状态。',
    minutes: 12,
    level: '实战',
    tags: ['SIGTERM', '优雅关闭', '连接排空', 'Kubernetes'],
    objectives: [
      '设计一个幂等的关闭流程',
      '在超时预算内停止接收新请求并排空旧请求',
      '避免关闭顺序错误导致请求失败或进程挂住',
    ],
    blocks: [
      {
        type: 'p',
        text: '进程收到 `SIGTERM` 时，默认行为是立即退出。生产环境不能这样：正在写的数据库事务、上传流、WebSocket 连接、任务队列都需要收尾。优雅关闭的目标是**在可接受的时间内，让已经接受的请求完成，让新请求去别的实例**。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '一个可用的关闭流程',
          code: `let shuttingDown = false

async function shutdown(signal: string) {
  if (shuttingDown) return
  shuttingDown = true
  logger.info({ signal }, 'shutdown started')

  // 1. 让 readiness 失败，负载均衡停止转发新请求
  server.setReady(false)

  // 2. 停止接受新连接，保留已有连接
  const forceTimer = setTimeout(() => {
    logger.warn('shutdown timeout, forcing exit')
    process.exit(1)
  }, 15_000)
  forceTimer.unref()

  try {
    // 3. 等待进行中的请求/任务
    await server.drain()

    // 4. 按依赖顺序关闭资源
    await queue.stop()
    await pool.end()

    clearTimeout(forceTimer)
    logger.info('shutdown complete')
    process.exit(0)
  } catch (error) {
    logger.error({ err: error }, 'shutdown failed')
    process.exit(1)
  }
}

process.once('SIGTERM', () => void shutdown('SIGTERM'))
process.once('SIGINT', () => void shutdown('SIGINT'))`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '关闭顺序很重要',
        text: '先停流量，再停后台任务，最后关数据库。反过来的话，正在执行的请求会突然发现连接池已关闭。强制退出计时器必须存在，防止某个连接永远不释放导致 Pod 卡住。',
      },
      {
        type: 'table',
        head: ['阶段', '动作', '超时建议'],
        rows: [
          ['收到信号', '标记不健康，停止接新请求', '立即'],
          ['排空', '等待进行中的 HTTP/WS/任务结束', '5–30 秒'],
          ['停止消费者', '停止取新任务，等待当前任务', '与任务时长匹配'],
          ['关闭连接', '数据库、Redis、消息队列', '几秒'],
          ['强制退出', '超时后 `exit(1)` 并告警', '总计不超过编排平台宽限期'],
        ],
      },
      {
        type: 'h2',
        text: 'Kubernetes 的宽限期不是无限',
      },
      {
        type: 'p',
        text: 'Pod 删除时，Kubernetes 会同时更新 Endpoint 和发送 `SIGTERM`。如果应用立刻退出，负载均衡可能还没收到“这个 Pod 不健康”，造成少量 502。常见做法是加一个 `preStop` 延迟，或先让 readiness 失败几秒，再开始关闭。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'yaml',
          title: '与关闭逻辑匹配的 Pod 配置',
          code: `spec:
  terminationGracePeriodSeconds: 30
  containers:
    - name: api
      lifecycle:
        preStop:
          exec:
            command: ["sh", "-c", "sleep 5"]
      readinessProbe:
        httpGet:
          path: /health/ready
          port: 3000
        periodSeconds: 2`,
        },
      },
      {
        type: 'h2',
        text: '后台任务要可中断',
      },
      {
        type: 'list',
        items: [
          '不要用 `while (true)` 直接取任务，设置 `stopping` 标志',
          '任务开始后记录心跳/锁超时，崩溃后可被回收',
          '关闭时等待当前任务，不接新任务；超时后让锁自然过期',
          '长任务定期检查取消信号，并保存可恢复的进度',
          'WebSocket 关闭时发送 close code，清理房间和订阅',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '在本地演练关闭',
          code: `node dist/server.js &
PID=$!
sleep 1
kill -TERM $PID
wait $PID
echo "exit code: $?"

# 观察是否有正在进行的请求被截断
# 用 curl 持续请求，再触发关闭测试`,
        },
      },
    ],
    exercise: {
      question:
        '发布时总有少量请求返回 502，应用日志里没有对应错误。Kubernetes 配置了 readiness，但没有 preStop。你会怎么排查和修复？',
      hint: 'Endpoint 更新与 SIGTERM 的时序，关闭流程是否先停流量。',
      answer:
        '502 很可能来自负载均衡仍把请求发给正在退出的 Pod。检查 Pod 是否有优雅关闭、收到 SIGTERM 后是否先让 readiness 失败并等待几秒再停止监听；Kubernetes 中增加 preStop 延迟或 readiness 失败后的缓冲；确认 terminationGracePeriodSeconds 大于排空时间。用滚动发布和持续压测验证 5xx 与连接重置。',
    },
  },
  {
    slug: 'deploy',
    moduleId: 'production',
    order: 2,
    title: 'Docker、CI 与零停机发布',
    summary:
      '把 Node 服务交付到生产：多阶段构建、非 root 运行、配置与密钥、数据库迁移、滚动发布和回滚。最后用一份运行手册把“会部署”变成“能运维”。',
    minutes: 14,
    level: '实战',
    tags: ['Docker', 'CI/CD', '迁移', '回滚'],
    objectives: [
      '写一个体积小、非 root、可缓存的 Node 镜像',
      '设计构建、迁移、发布和回滚的顺序',
      '知道发布失败时先看什么、怎么退',
    ],
    blocks: [
      {
        type: 'p',
        text: '能 `node index.js` 不等于能上线。生产部署要回答：依赖是否锁定、镜像是否可复现、进程是否非 root、配置从哪来、数据库迁移怎么执行、新旧版本能否并存、失败怎么回滚。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'dockerfile',
          title: '多阶段 Dockerfile',
          code: `FROM node:24-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN useradd --system --uid 10001 app
COPY --from=build --chown=app:app /app/node_modules ./node_modules
COPY --from=build --chown=app:app /app/dist ./dist
COPY --from=build --chown=app:app /app/package.json ./
USER app
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '构建阶段需要 devDependencies',
        text: '`npm prune --omit=dev` 要放在构建之后，否则 `tsc` 找不到。运行镜像只复制生产依赖和构建产物；不要把 `.env`、源码、测试和 Git 历史打进镜像。',
      },
      {
        type: 'table',
        head: ['阶段', '做什么', '失败时'],
        rows: [
          ['CI', '安装、类型检查、测试、构建镜像', '阻止合并/发布'],
          ['迁移', '向后兼容的 schema 变更', '停止发布，不要回滚已执行的数据迁移'],
          ['预发布', '冒烟、契约、关键路径', '回滚镜像'],
          ['滚动发布', '逐步替换副本，观察指标', '暂停并回滚'],
          ['发布后', '看错误率、P95、日志、队列', '按 runbook 处理'],
        ],
      },
      {
        type: 'h2',
        text: '数据库迁移要能和新旧代码共存',
      },
      {
        type: 'p',
        text: '滚动发布期间，新旧版本会同时运行。迁移不能直接删除旧代码还在用的列。常用“扩展-收缩”：先加新列/表并双写，再迁移数据，切换读，最后在后续版本删除旧结构。迁移脚本要可重复执行、有超时和回滚预案。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '迁移与发布的基本顺序',
          code: `# 1. 备份/确认可恢复
# 2. 执行向后兼容迁移（独立 job，不在每个副本启动时跑）
npm run migrate

# 3. 部署新镜像
kubectl set image deployment/api api=registry/api:\${GIT_SHA}

# 4. 观察
kubectl rollout status deployment/api
kubectl logs -f deployment/api --tail=100

# 5. 失败则回滚镜像，数据迁移按预案处理
kubectl rollout undo deployment/api`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '不要让每个副本启动时自动跑迁移',
        text: '多个副本同时执行迁移会竞争、锁表甚至半途失败。把迁移作为独立的发布步骤或 Job，并在应用启动时检查 schema 版本。',
      },
      {
        type: 'h2',
        text: '配置、密钥与环境',
      },
      {
        type: 'list',
        items: [
          '配置来自环境变量/配置中心，不写死在镜像里',
          '密钥放 Secret 管理器，镜像和日志中不出现',
          '启动时校验必需配置，缺失就失败',
          '区分开发、测试、预发、生产，禁止共用数据库和密钥',
          '记录版本号、Git SHA、构建时间和迁移版本',
          '日志输出到 stdout/stderr，由平台收集',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'yaml',
          title: '最小 Compose 运行示例',
          code: `services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DATABASE_URL: postgres://app:secret@db:5432/app
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3000/health/live').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 10s
      timeout: 3s
      retries: 3
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: app
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10

volumes:
  pgdata:`,
        },
      },
      {
        type: 'p',
        text: '生产还要考虑 TLS 终止、限流、备份、监控、告警、日志保留、容量和灾备。发布不是终点，运行手册要写清：出问题先看什么指标、谁能回滚、数据损坏怎么恢复、多久演练一次。',
      },
    ],
    exercise: {
      question:
        '新版本需要把 `users.name` 拆成 `first_name` 和 `last_name`，但服务要滚动发布、不能停机。请给出迁移顺序。',
      hint: '扩展-收缩、双写、回填、切换读、删除旧列。',
      answer:
        '第一步：新增两列（可空），部署同时写旧列和新列的版本；第二步：后台回填历史数据，校验一致性；第三步：部署优先读新列、缺失时回退旧列的版本，观察；第四步：确认无旧版本实例后，把新列设为非空；第五步：后续版本删除旧列。每一步都可独立回滚，避免一次性重命名导致新旧代码不兼容。',
    },
  },
]
