import type { Lesson } from '@/types/content'

export const securityLessons: Lesson[] = [
  {
    slug: 'auth',
    moduleId: 'security',
    order: 1,
    title: '认证：密码、Session 与 JWT',
    summary:
      '认证不是“发个 token”。密码如何存、会话如何失效、JWT 该放哪里、刷新如何轮换，决定了账号体系能不能经得起真实攻击。',
    minutes: 15,
    level: '实战',
    tags: ['认证', '密码哈希', 'JWT', 'Cookie'],
    objectives: [
      '用 Argon2/bcrypt 正确存储密码',
      '根据场景选择服务端 Session 或无状态 JWT',
      '设计安全的 Cookie、刷新和注销策略',
    ],
    blocks: [
      {
        type: 'p',
        text: '认证回答“你是谁”，授权回答“你能做什么”。很多项目把两者混成一个 `role` 字段，结果一旦需要“只能看自己的订单”就到处补 if。先把身份和权限拆开，再谈 token 格式。',
      },
      {
        type: 'h2',
        text: '密码只能存哈希',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'Argon2id 哈希与校验',
          code: `import argon2 from 'argon2'

const hash = await argon2.hash(password, {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
})

const ok = await argon2.verify(hash, candidate)

if (!ok) throw new Error('INVALID_CREDENTIALS')`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '不要自己发明密码哈希',
        text: 'MD5、SHA-256 加盐都不是密码哈希。使用 Argon2id、scrypt 或 bcrypt，并按照当前硬件调整成本。登录失败信息统一为“账号或密码错误”，避免枚举账号。',
      },
      {
        type: 'table',
        head: ['方案', '状态存在哪', '优点', '代价'],
        rows: [
          ['服务端 Session', '数据库/Redis + Cookie 里的 session id', '可立即注销、权限变更立刻生效', '需要共享存储，水平扩展要多一步'],
          ['JWT（短期）', '客户端保存签名 token', '无状态、跨服务方便', '注销困难，权限变更要等过期'],
          ['JWT + 刷新令牌', '短期 access + 可轮换 refresh', '兼顾体验与撤销', '实现复杂，刷新令牌必须安全存储'],
        ],
      },
      {
        type: 'h2',
        text: '浏览器里放哪里',
      },
      {
        type: 'p',
        text: '把长期 token 放进 `localStorage`，任何 XSS 都能直接读走。更稳妥的是 `HttpOnly`、`Secure`、`SameSite=Lax/Strict` 的 Cookie，配合 CSRF 防护。API 客户端（非浏览器）可以使用 Authorization header，但要接受它被日志或代理记录的风险。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '安全 Cookie 与刷新轮换',
          code: `reply.setCookie('session', sessionId, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 7,
})

// 刷新令牌使用一次性轮换：旧 token 使用后立即失效
// 如果旧 token 被再次使用，判定为泄露并注销整个会话家族`,
        },
      },
      {
        type: 'h2',
        text: 'JWT 不是加密的',
      },
      {
        type: 'p',
        text: 'JWT 的 payload 只是 Base64URL 编码，任何人都能解码。不要放密码、身份证号、内部权限列表等敏感信息。签名保证未被篡改，不保证保密。验证时必须固定算法、校验 `iss`/`aud`/`exp`，不要相信 `alg: none`。',
      },
      {
        type: 'list',
        items: [
          '短期 access token（5–15 分钟）+ 可撤销 refresh token',
          '刷新令牌轮换，检测重放并注销会话家族',
          '注销时删除服务端 session 或把 refresh token 加入黑名单',
          '密码修改、角色变更、账号禁用要能主动失效会话',
          '登录、重置密码、改邮箱等敏感操作要限流并记录审计日志',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '登录失败的统一响应',
          code: `const user = await users.findByEmail(email)
const valid = user ? await argon2.verify(user.passwordHash, password) : false

if (!user || !valid) {
  await audit.record('login_failed', { email, ip: request.ip })
  throw new AppError(401, 'INVALID_CREDENTIALS', 'email or password is incorrect')
}`,
        },
      },
    ],
    exercise: {
      question:
        '一个后台管理系统把 7 天有效的 JWT 放在 localStorage，用户被禁用后仍然可以继续调用接口。请指出至少三个问题并给出改造方案。',
      hint: 'XSS、撤销、权限变更、刷新。',
      answer:
        '问题：长期 token 放 localStorage 易被 XSS 窃取；JWT 无状态导致禁用后无法立即撤销；7 天有效期过长；权限变更不会生效。改造：改用 HttpOnly/Secure/SameSite Cookie 存短期会话或短期 access token；引入服务端 session 或 refresh token 轮换与撤销列表；在敏感操作时校验账号状态和权限版本；缩短 access 有效期，提供注销全部会话能力。',
    },
  },
  {
    slug: 'authorization',
    moduleId: 'security',
    order: 2,
    title: '授权：RBAC、对象级权限与多租户',
    summary:
      '“有权限进入后台”不等于“有权限看这条数据”。对象级授权、租户隔离和默认拒绝，是后端最容易漏掉、也最容易被利用的一层。',
    minutes: 13,
    level: '实战',
    tags: ['RBAC', 'IDOR', '多租户', '最小权限'],
    objectives: [
      '区分功能权限与数据权限',
      '在查询层实现对象级授权，避免 IDOR',
      '设计租户隔离和默认拒绝策略',
    ],
    blocks: [
      {
        type: 'p',
        text: 'RBAC（基于角色的访问控制）适合“管理员能删除项目、普通成员只能编辑”这类功能权限。但真实业务还需要数据权限：同一个 `GET /tasks/:id`，A 能看，B 不能看。只在路由上检查角色，往往会留下 IDOR（不安全的直接对象引用）。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '错误：只检查登录，不检查归属',
          code: `app.get('/tasks/:id', async (request) => {
  return db.query('select * from tasks where id = $1', [request.params.id])
})`,
        },
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '正确：把授权条件放进查询',
          code: `app.get('/tasks/:id', async (request) => {
  const userId = request.user.id
  const tenantId = request.user.tenantId

  const result = await db.query(
    'select * from tasks where id = $1 and tenant_id = $2 and (owner_id = $3 or $4 = true)',
    [request.params.id, tenantId, userId, request.user.role === 'admin'],
  )

  if (result.rowCount === 0) {
    // 不要区分“不存在”和“无权限”，避免枚举
    throw new AppError(404, 'TASK_NOT_FOUND', 'task not found')
  }

  return result.rows[0]
})`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '先查出来再在内存里判断，容易漏',
        text: '如果查询已经返回了整行数据，后续任何日志、序列化或异常都可能泄露。把租户和权限条件写进 SQL，做到“查不到即无权”。',
      },
      {
        type: 'table',
        head: ['模型', '适合', '注意'],
        rows: [
          ['RBAC', '角色稳定、权限集合清晰', '角色爆炸时考虑权限组合'],
          ['ABAC', '按属性动态判断（部门、地区、时间）', '规则要可测试、可审计'],
          ['ReBAC', '文档共享、组织层级', '关系查询成本高，需缓存'],
          ['行级安全（RLS）', '多租户数据库', '连接池要正确设置会话变量'],
        ],
      },
      {
        type: 'h2',
        text: '多租户隔离',
      },
      {
        type: 'list',
        items: [
          '每个业务表都带 `tenant_id`，并建立复合索引',
          '所有查询默认带租户条件，最好由 repository 统一封装',
          '后台管理接口也要校验租户，不能因为“管理员”就跨租户',
          '文件和对象存储路径按租户隔离，签名 URL 也要绑定租户',
          '测试用例覆盖“A 租户访问 B 租户资源”必须失败',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '默认拒绝的权限函数',
          code: `type Action = 'task:read' | 'task:write' | 'task:delete'

function can(user: User, action: Action, task: Task): boolean {
  if (task.tenantId !== user.tenantId) return false
  if (user.role === 'owner') return true
  if (user.role === 'admin') return action !== 'task:delete'
  if (user.role === 'member') return task.ownerId === user.id && action !== 'task:delete'
  return false
}`,
        },
      },
      {
        type: 'p',
        text: '权限函数要小、纯、可单测，输入是用户、动作和资源。不要在函数里偷偷查数据库，否则测试和审计都会变难。需要额外数据时，由 service 显式加载并传入。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '必须有的越权测试',
          code: `# 用户 A 的 token 访问用户 B 的任务，应返回 404/403
curl -i http://127.0.0.1:3000/tasks/$B_TASK_ID \\
  -H "authorization: Bearer $A_TOKEN"

# 普通成员删除任务，应返回 403
curl -i -X DELETE http://127.0.0.1:3000/tasks/$A_TASK_ID \\
  -H "authorization: Bearer $MEMBER_TOKEN"`,
        },
      },
    ],
    exercise: {
      question:
        '一个 SaaS 项目的 `GET /invoices/:id` 只检查了登录，没有检查发票归属。攻击者能做什么？请给出修复和测试方案。',
      hint: 'IDOR、租户、查询条件、404 与 403。',
      answer:
        '攻击者可以遍历发票 ID，读取其他租户的金额、地址和业务数据。修复：从会话中取 `tenant_id` 和用户 ID，在 SQL 中加入归属/租户条件，查不到返回 404；对管理员也要限制跨租户访问。测试：创建 A、B 两个租户和各自的发票，用 A 的 token 访问 B 的发票必须失败；同时覆盖列表、导出和附件下载等所有入口。',
    },
  },
  {
    slug: 'hardening',
    moduleId: 'security',
    order: 3,
    title: '输入、依赖与运行时加固',
    summary:
      '安全不是最后加一个 helmet。输入校验、输出编码、CORS、CSRF、限流、SSRF、密钥管理和依赖供应链，都要落到代码与流程里。',
    minutes: 14,
    level: '实战',
    tags: ['OWASP', 'CORS', 'CSRF', 'SSRF', '供应链'],
    objectives: [
      '在边界处校验所有外部输入',
      '正确配置 CORS、CSRF 和安全响应头',
      '识别 SSRF、路径穿越和依赖供应链风险',
    ],
    blocks: [
      {
        type: 'p',
        text: '后端安全的第一原则是**永远不信任外部输入**。外部包括 HTTP 请求、数据库里的历史数据、第三方 API、文件内容、环境变量和消息队列。校验要发生在使用之前，而不是出错之后。',
      },
      {
        type: 'table',
        head: ['威胁', '典型入口', '控制'],
        rows: [
          ['SQL 注入', '拼接查询', '参数化查询 + 白名单'],
          ['XSS', '用户内容直接进 HTML', '输出编码、CSP、避免 `v-html` 渲染不可信内容'],
          ['CSRF', 'Cookie 自动携带', 'SameSite、CSRF token、校验 Origin'],
          ['SSRF', '服务端代请求 URL', '协议/域名白名单、禁止内网地址、DNS 重绑定防护'],
          ['路径穿越', '文件名、下载路径', '服务端存储键、`path.relative` 校验'],
          ['暴力破解', '登录、验证码、查询接口', '限流、账户锁定、验证码、审计'],
          ['依赖投毒', '安装来源不明的包', '锁文件、审计、最小依赖、私有 registry'],
        ],
      },
      {
        type: 'h2',
        text: 'CORS 不是认证',
      },
      {
        type: 'p',
        text: 'CORS 是浏览器的跨域读取策略，不是服务端访问控制。`Access-Control-Allow-Origin: *` 配合 Cookie 通常不可用，也不代表接口安全。需要跨域时使用明确白名单，校验 `Origin`，并区分简单请求与预检请求。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'Fastify 的安全中间件',
          code: `import helmet from '@fastify/helmet'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'

await app.register(helmet)
await app.register(cors, {
  origin: ['https://app.example.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
})
await app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
})

app.post('/login', {
  config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
}, loginHandler)`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '限流要按正确的维度',
        text: '只按 IP 限流会误伤 NAT 后的用户，也容易被代理头伪造。登录按账号 + IP，API 按用户/租户，公开接口按 IP；信任 `X-Forwarded-For` 前必须确认只有可信代理能设置它。',
      },
      {
        type: 'h2',
        text: 'SSRF：服务端不要随便替用户访问 URL',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: 'URL 白名单与内网拦截',
          code: `import { URL } from 'node:url'
import { isIP } from 'node:net'

const ALLOWED_HOSTS = new Set(['images.example.com', 'cdn.example.com'])

export function assertSafeUrl(raw: string): URL {
  const url = new URL(raw)
  if (url.protocol !== 'https:') throw new Error('HTTPS only')
  if (!ALLOWED_HOSTS.has(url.hostname)) throw new Error('host not allowed')
  if (isIP(url.hostname)) throw new Error('IP literals not allowed')
  return url
}`,
        },
      },
      {
        type: 'p',
        text: '仅检查字符串里有没有 `127.0.0.1` 不够，DNS 可以解析到内网，重定向也可能跳到内网。生产要使用固定的出口代理、解析后校验 IP、禁止重定向，或直接只允许预配置的上游。',
      },
      {
        type: 'h2',
        text: '密钥与依赖',
      },
      {
        type: 'list',
        items: [
          '密钥只放环境变量或密钥管理服务，不提交到 Git',
          '不同环境使用不同密钥，定期轮换，支持双密钥过渡',
          '日志中脱敏 Authorization、Cookie、密码、身份证、银行卡',
          '`npm ci` + lockfile + `npm audit`，但审计结果要人工判断可利用性',
          '生产镜像使用最小基础镜像、非 root 用户、只读文件系统（可行时）',
          '依赖升级前看维护状态、下载来源、install scripts 和权限',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '提交前与 CI 中的基本检查',
          code: `npm ci
npm audit --omit=dev
npm run typecheck
npm test
git diff --check
# 使用 gitleaks / trufflehog 等工具扫描密钥
`,
        },
      },
    ],
    exercise: {
      question:
        '一个“图片抓取”接口接受用户传入 URL，服务端用 fetch 下载后返回。攻击者可能如何利用？至少给出三层防护。',
      hint: 'SSRF、内网、重定向、协议、响应大小。',
      answer:
        '攻击者可以请求云元数据地址、内网管理端口、localhost 服务，或利用重定向和 DNS 重绑定绕过字符串检查。防护：只允许 HTTPS 和预配置域名白名单；解析后校验 IP 不属于私有/保留地址；禁止或手动校验重定向；限制响应大小、超时和 Content-Type；使用独立出口网络和最小权限凭据。',
    },
  },
]
