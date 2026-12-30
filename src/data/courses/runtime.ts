import type { Lesson } from '@/types/content'

export const runtimeLessons: Lesson[] = [
  {
    slug: 'what-is-node',
    moduleId: 'runtime',
    order: 1,
    title: 'Node.js 是什么，什么时候该用它',
    summary:
      '先把 Node.js 放回正确的位置：它是 JavaScript 运行时，不是语言、框架或“后端银弹”。理解 V8、libuv 和标准库的分工，才能判断一个需求该不该交给它。',
    minutes: 12,
    level: '入门',
    tags: ['运行时', 'V8', 'libuv', '技术选型'],
    objectives: [
      '说清 Node.js、JavaScript、V8 和 npm 的关系',
      '理解“单线程事件循环”与“底层线程池”并不矛盾',
      '判断 I/O 密集与 CPU 密集任务分别该怎么处理',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Node.js 是一个把 **V8 引擎、libuv 事件循环和一组标准库**打包在一起的 JavaScript 运行时。它让 JavaScript 离开浏览器，能够读写文件、建立网络连接、启动进程。Express、Fastify、NestJS 都只是跑在它上面的框架，不是 Node.js 本身。',
      },
      {
        type: 'table',
        head: ['场景', '适合程度', '原因'],
        rows: [
          ['API 网关、BFF、SSR', '很适合', '大量并发 I/O，业务逻辑以编排为主'],
          ['实时聊天、协作、推送', '很适合', '长连接和事件驱动是天然优势'],
          ['文件上传、流式处理', '适合', 'Stream 能把内存占用控制在常量级'],
          ['视频转码、图像识别', '不适合直接做', 'CPU 密集任务会占住事件循环，应交给 worker 或独立服务'],
          ['复杂报表、批量计算', '谨慎', '需要拆分任务、限流，或换更适合的计算运行时'],
        ],
      },
      {
        type: 'h2',
        text: '三个部件，各管一件事',
      },
      {
        type: 'list',
        items: [
          '**V8**：执行 JavaScript，负责解析、优化、垃圾回收。它不知道文件系统和网络。',
          '**libuv**：提供事件循环、线程池、文件 I/O、DNS、定时器等跨平台能力。',
          '**标准库**：`node:fs`、`node:http`、`node:stream`、`node:crypto` 等模块，把操作系统能力包装成 JavaScript API。',
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '先确认运行时版本',
          code: `node --version
# v24.x.x（以团队锁定的 LTS 为准）

node -e "console.log(process.platform, process.arch)"
# linux x64`,
        },
      },
      {
        type: 'h2',
        text: '“单线程”到底单在哪',
      },
      {
        type: 'p',
        text: 'JavaScript 代码在一个主线程上执行，所以一段死循环会阻塞所有请求。但文件读取、DNS 查询、加密计算等操作可以交给 libuv 线程池或操作系统完成，完成后通过回调把结果送回事件循环。**业务代码是单线程的，底层 I/O 不是。** 真正的 CPU 密集计算仍需要 `worker_threads` 或独立进程。',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '不要把“非阻塞”理解成“不会慢”',
        text: '一个 800ms 的同步 JSON 解析、正则回溯或大数组排序，会让事件循环停 800ms。并发再高也没用。Node 的性能问题首先看事件循环有没有被占住。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '最小的 HTTP 服务：只用标准库',
          code: `import { createServer } from 'node:http'

const server = createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify({ ok: true, path: req.url }))
})

server.listen(3000, '127.0.0.1', () => {
  console.log('http://127.0.0.1:3000')
})`,
        },
      },
      {
        type: 'p',
        text: '真实项目通常不会直接手写 `node:http`，但理解这一层很重要：框架只是帮你处理路由、解析、错误和生命周期。出现 431、请求体过大、连接泄漏时，最终仍要回到 HTTP 层排查。',
      },
      {
        type: 'quote',
        text: '选 Node.js 的理由应该是“这段业务主要是 I/O 编排，并且团队愿意维护异步代码”，而不是“听说它快”。',
      },
    ],
    exercise: {
      question:
        '团队要做一个“上传视频后立即转码并生成 10 张缩略图”的服务，接口需要在上传完成后 2 秒内返回。你会如何拆分 Node.js 的职责？',
      hint: '先区分 I/O 与 CPU，再考虑队列、worker 和超时。',
      answer:
        'Node.js 负责接收上传、校验、写入对象存储、创建转码任务并立即返回 202；转码和缩略图交给独立 worker（可以是带 `worker_threads` 的进程，也可以是专门的计算服务）。用任务表或消息队列记录状态，客户端轮询或通过 WebSocket 获取进度。不要把 FFmpeg 同步跑在 API 进程的事件循环里。',
    },
  },
  {
    slug: 'install-toolchain',
    moduleId: 'runtime',
    order: 2,
    title: '版本、npm 与 TypeScript 工具链',
    summary:
      '把“能跑”升级成“可复现”：锁定 Node 版本、理解 package.json 与 lockfile、区分 dependencies 和 devDependencies，并建立类型检查、开发热重载和构建的最小闭环。',
    minutes: 13,
    level: '入门',
    tags: ['npm', 'LTS', 'TypeScript', 'lockfile'],
    objectives: [
      '用 LTS 和版本文件固定运行时',
      '说清 package.json、package-lock.json 和 node_modules 的关系',
      '配置 typecheck、dev、build、test 四个基本脚本',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Node.js 的偶数版本进入 LTS 后更适合生产。团队至少要多固定三样东西：**Node 主版本、包管理器版本、依赖锁文件**。否则“我本地能跑”迟早会变成线上事故。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '初始化一个可复现的项目',
          code: `mkdir hello-node && cd hello-node
npm init -y

# 写入 .nvmrc / .node-version，按团队使用的版本管理工具二选一
node --version > .nvmrc

npm install fastify
npm install -D typescript tsx vitest @types/node
npx tsc --init`,
        },
      },
      {
        type: 'h2',
        text: 'package.json 里最该看懂的字段',
      },
      {
        type: 'table',
        head: ['字段', '作用', '常见错误'],
        rows: [
          ['`type`', '决定 `.js` 按 ESM 还是 CommonJS 解释', '复制了 ESM 代码却忘了 `"type": "module"`'],
          ['`scripts`', '团队统一命令入口', '依赖全局安装的 `tsx`，换机器就失败'],
          ['`dependencies`', '运行时真正需要的包', '把测试框架、类型包塞进生产依赖'],
          ['`devDependencies`', '只在开发/构建/测试时使用', '生产镜像执行 `npm ci --omit=dev` 后构建失败'],
          ['`engines`', '声明支持的 Node 版本', '只写“>=18”，实际用了 22 才有的 API'],
          ['`packageManager`', '声明包管理器及版本', '团队成员混用 npm/pnpm/yarn，锁文件互相覆盖'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'json',
          title: '一个够用的起步 package.json',
          code: `{
  "name": "hello-node",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22" },
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "typecheck": "tsc --noEmit",
    "build": "tsc -p tsconfig.build.json",
    "start": "node dist/server.js",
    "test": "vitest run"
  },
  "dependencies": {
    "fastify": "^5.0.0"
  },
  "devDependencies": {
    "typescript": "~5.7.0",
    "tsx": "^4.19.0",
    "vitest": "^3.0.0",
    "@types/node": "^22.10.0"
  }
}`,
        },
      },
      {
        type: 'callout',
        tone: 'info',
        title: '`npm install` 和 `npm ci` 不是同一条命令',
        text: '`npm install` 会根据 package.json 解析依赖并可能更新 lockfile；`npm ci` 严格按锁文件安装，先删除 node_modules，适合 CI 和 Docker。提交 lockfile，别把它当缓存文件。',
      },
      {
        type: 'h2',
        text: 'TypeScript 只负责“检查”，不负责“运行”',
      },
      {
        type: 'p',
        text: 'Node 运行的是 JavaScript。`tsx` 或 `tsc` 把 TypeScript 变成可运行的代码；类型检查本身不会让运行时更安全。较新的 Node 已支持类型擦除，但擦除不等于类型检查，生产仍要保留 `tsc --noEmit` 或构建步骤。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'json',
          title: 'tsconfig.json 的关键选项',
          code: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "outDir": "dist",
    "rootDir": "src",
    "sourceMap": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts"]
}`,
        },
      },
      {
        type: 'steps',
        items: [
          {
            title: '写代码前先跑 typecheck',
            text: '把 `npm run typecheck` 放进编辑器和 CI，避免把类型错误拖到运行时。',
          },
          {
            title: '开发用 watch，生产用构建',
            text: '`tsx watch` 提供即时反馈；生产用 `tsc` 或打包工具输出，再由 `node dist/server.js` 启动。',
          },
          {
            title: '依赖升级要可回滚',
            text: '升级前看 changelog，跑测试，保留 lockfile diff。不要在生产环境执行 `npm update`。',
          },
        ],
      },
    ],
    exercise: {
      question:
        'CI 里执行 `npm ci --omit=dev` 后，`npm run build` 报错找不到 `typescript`。问题出在哪里？应该怎么改？',
      hint: '构建工具属于运行时依赖吗？',
      answer:
        '`typescript` 是 `devDependencies`，`--omit=dev` 会跳过它，但构建阶段又需要它。正确做法是分阶段：构建镜像/CI 任务先安装完整依赖并构建，运行阶段再只安装生产依赖；或者使用多阶段 Docker 构建，把 `dist` 和 production node_modules 复制到运行镜像。不要为了省事把构建工具塞进 dependencies。',
    },
  },
  {
    slug: 'modules',
    moduleId: 'runtime',
    order: 3,
    title: 'ESM、CommonJS 与模块边界',
    summary:
      '模块系统决定代码如何加载、如何共享状态、如何发布。掌握 ESM 与 CommonJS 的差异、package exports 和路径解析，能避免“本地能跑、发布后找不到文件”的常见问题。',
    minutes: 12,
    level: '入门',
    tags: ['ESM', 'CommonJS', 'package exports', '路径'],
    objectives: [
      '在 ESM 与 CommonJS 之间做出明确选择',
      '正确使用 import.meta、文件 URL 和路径解析',
      '用 package exports 控制库的公开入口',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Node.js 同时支持 ESM（`import`/`export`）和 CommonJS（`require`/`module.exports`）。新项目默认选 ESM，生态兼容时再局部使用 CommonJS。最怕的是同一个项目里两种模块互相猜测，导致 `ERR_REQUIRE_ESM`、`__dirname is not defined` 这类问题。',
      },
      {
        type: 'table',
        head: ['维度', 'ESM', 'CommonJS'],
        rows: [
          ['语法', '`import` / `export`', '`require` / `module.exports`'],
          ['加载时机', '静态分析，支持顶层 await', '运行时同步加载'],
          ['文件扩展名', '需要写 `.js` / `.mjs`', '可省略 `.js`'],
          ['目录变量', '`import.meta.url` / `import.meta.dirname`', '`__dirname` / `__filename`'],
          ['缓存', '按 URL 缓存', '按解析后的路径缓存'],
          ['互操作', '可 import CJS', '较新 Node 可 require ESM，但有条件'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: 'ESM 中读取同目录文件',
          code: `import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

// Node 20.11+ 可直接用 import.meta.dirname
const here = import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url))
const file = path.join(here, 'data', 'seed.json')

const seed = JSON.parse(await readFile(file, 'utf8'))
console.log(seed.length)`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '不要用 `process.cwd()` 拼项目文件',
        text: '`cwd` 是启动进程时的工作目录，可能随部署方式变化。读取随代码发布的资源，应基于模块文件位置；读取用户配置，才用显式配置路径或环境变量。',
      },
      {
        type: 'h2',
        text: '发布一个库时，入口由 exports 决定',
      },
      {
        type: 'code',
        snippet: {
          lang: 'json',
          title: 'package.json 的 exports',
          code: `{
  "name": "@acme/orders",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    },
    "./testing": {
      "types": "./dist/testing.d.ts",
      "import": "./dist/testing.js"
    }
  },
  "files": ["dist"]
}`,
        },
      },
      {
        type: 'p',
        text: '`exports` 会限制外部能访问的文件。没有它，使用者可能直接 import `dist/internal/whatever.js`，把你的内部结构当成契约。发布库时同时提供 `types`、`import`（需要时再加 `require`）和 `files`，并用 `npm pack --dry-run` 检查包里到底有什么。',
      },
      {
        type: 'h2',
        text: '循环依赖不是语法错误，但通常是设计信号',
      },
      {
        type: 'p',
        text: 'A 引 B、B 又引 A 时，ESM 的行为取决于绑定何时被访问，容易出现“运行时某个导出是 undefined”。解决方式通常不是调 import 顺序，而是抽出共享接口、把副作用移到入口，或者重新划分模块职责。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'bash',
          title: '检查包内容和模块类型',
          code: `npm pack --dry-run
node --input-type=module -e "import('./src/config.js').then(console.log)"
node --check src/server.js`,
        },
      },
    ],
    exercise: {
      question:
        '一个 ESM 项目在本地 `npm start` 正常，部署到容器后读取 `templates/email.html` 报 ENOENT。最可能的原因是什么？给出修复方案。',
      hint: '容器的工作目录、构建产物的位置、文件和代码是否一起发布。',
      answer:
        '代码很可能用 `process.cwd()` 或相对路径读取模板，容器启动目录与本地不同，或者构建时没有把 `templates` 复制进镜像。修复：把模板视为随包发布的资源，基于 `import.meta.dirname` 解析路径，并在 Dockerfile 中显式 `COPY`；同时增加启动时的资源存在性检查。',
    },
  },
  {
    slug: 'node-apis',
    moduleId: 'runtime',
    order: 4,
    title: '文件、Buffer、进程与内置 fetch',
    summary:
      '标准库是 Node.js 的基本功。把 fs/promises、Buffer、path、URL、process 和 fetch 用对，能少装很多依赖，也能避免路径穿越、编码错误和未处理的进程退出。',
    minutes: 13,
    level: '入门',
    tags: ['fs', 'Buffer', 'path', 'fetch', '环境变量'],
    objectives: [
      '用 promises API 安全读写文件',
      '理解 Buffer、编码和大小限制',
      '校验环境变量并在进程退出前释放资源',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Node 标准库覆盖了大多数后端基础能力。判断要不要装包的标准不是“有没有现成轮子”，而是**这个轮子是否处理了你没时间处理的边界**。比如路径安全、流式解析、重试和超时。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '避免路径穿越的文件读取',
          code: `import { readFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve('storage/uploads')

export async function readUpload(relative: string): Promise<Buffer> {
  const target = path.resolve(ROOT, relative)
  const relativeToRoot = path.relative(ROOT, target)

  if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
    throw new Error('invalid path')
  }

  return readFile(target)
}`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '`path.join` 不会自动阻止 `../`',
        text: '用户传入 `../../etc/passwd` 时，路径仍可能跳出根目录。必须用 `path.resolve` + `path.relative` 校验，或者把文件 ID 映射到服务端生成的存储键，绝不直接拼接用户输入。',
      },
      {
        type: 'h2',
        text: 'Buffer 与编码',
      },
      {
        type: 'table',
        head: ['API', '用途', '注意'],
        rows: [
          ['`Buffer.from(string, encoding)`', '字符串转字节', '默认 UTF-8，不是所有协议都用 UTF-8'],
          ['`buffer.toString(encoding)`', '字节转字符串', '二进制内容不要当文本打印'],
          ['`Buffer.concat(list)`', '合并分片', '大文件不要全部读进内存'],
          ['`crypto.randomUUID()`', '生成标识', '不是加密安全的密码或密钥'],
          ['`crypto.randomBytes(n)`', '生成随机字节', 'Token 至少 16–32 字节'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: 'Hash、随机 Token 与内置 fetch',
          code: `import { createHash, randomBytes } from 'node:crypto'

const digest = createHash('sha256').update('hello').digest('hex')
const token = randomBytes(32).toString('base64url')

const response = await fetch('https://api.example.com/health', {
  signal: AbortSignal.timeout(3000),
  headers: { accept: 'application/json' },
})

if (!response.ok) throw new Error('upstream ' + response.status)
const body = await response.json()
console.log({ digest, token, body })`,
        },
      },
      {
        type: 'p',
        text: '`fetch` 内置在 Node 18+，但默认不会无限等待。生产代码要显式设置超时、限制响应体大小，并区分“网络失败”“非 2xx”“JSON 解析失败”。重试只对幂等请求和瞬时错误有意义。',
      },
      {
        type: 'h2',
        text: 'process：进程的边界',
      },
      {
        type: 'code',
        snippet: {
          lang: 'ts',
          title: '环境变量在启动时校验',
          code: `function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error('missing env: ' + name)
  return value
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: required('DATABASE_URL'),
  nodeEnv: process.env.NODE_ENV ?? 'development',
}

process.on('unhandledRejection', (reason) => {
  console.error('unhandled rejection', reason)
  process.exitCode = 1
})`,
        },
      },
      {
        type: 'callout',
        tone: 'tip',
        title: '配置失败要在启动时失败',
        text: '不要等到第一个请求才发现 `DATABASE_URL` 没配。启动时集中解析、校验、冻结配置，服务要么完整可用，要么明确退出。',
      },
    ],
    exercise: {
      question:
        '一个下载接口把用户传入的 `file` 参数直接拼到 `storage/` 后面，攻击者能做什么？至少给出两层修复。',
      hint: '路径解析、白名单、存储键、权限。',
      answer:
        '攻击者可以用 `../../` 读取任意可读文件，甚至通过符号链接越界。修复：一，不直接使用用户路径，改为数据库中的文件 ID 映射到服务端存储键；二，使用 `path.resolve` 后校验 `path.relative(ROOT, target)` 不以 `..` 开头且不是绝对路径；三，限制文件权限和运行用户，必要时用对象存储的短时签名 URL。',
    },
  },
]
