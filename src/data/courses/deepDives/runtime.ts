import type { LessonDeepDive } from '@/types/content'

export const runtimeDeepDives: Record<string, LessonDeepDive> = {
  'what-is-node': {
    extraMinutes: 12,
    scenario:
      '一个 Node 服务负责生成 PDF 报表。上线后每当大报表开始生成，`/health/live` 就从 5ms 变成 8s，随后负载均衡把实例摘掉，但进程并没有退出。根因不是内存泄漏，而是同步 PDF 库占满主线程，事件循环无法处理健康检查。',
    troubleshooting: [
      {
        symptom: 'CPU 100%，健康检查超时，但进程仍存活',
        likelyCause: '同步计算、正则回溯或大 JSON 解析阻塞事件循环',
        action: '记录 event loop delay，使用 CPU profile 找到热点，迁移到 Worker 或拆分任务',
      },
      {
        symptom: 'RSS 持续上涨，重启后恢复',
        likelyCause: '缓存无上限、Buffer 未释放、事件监听器累积',
        action: '做 heap snapshot 对比，限制缓存容量，检查 `MaxListenersExceededWarning`',
      },
      {
        symptom: '本机很快，容器里频繁超时',
        likelyCause: 'CPU limit 过低、内存被 swap、Node 误判可用并发',
        action: '设置合理的 `--max-old-space-size`，按 CPU limit 调整 worker 数，禁用 swap 或提高内存',
      },
      {
        symptom: '原生扩展在升级 Node 后崩溃',
        likelyCause: 'N-API/ABI 不兼容或预编译二进制缺失',
        action: '固定 Node 大版本，在 CI 中重编译原生依赖，保留回滚镜像',
      },
    ],
    checklist: [
      '明确这个服务是 I/O 密集还是 CPU 密集，CPU 密集任务是否已隔离',
      '记录 Node 大版本、构建镜像 digest 和原生依赖版本',
      '为容器设置 CPU/内存 limit，并让 Node 堆上限与之匹配',
      '增加 event loop delay、RSS、heap used、活跃句柄指标',
      '健康检查区分 liveness 与 readiness，避免把慢请求误判为死进程',
      '配置 `SIGTERM` 优雅停机与最大等待时间',
      '为未捕获异常和未处理 Promise 拒绝设置统一退出策略',
      '在预发环境做一次 CPU 打满和内存逼近上限的演练',
    ],
    exercises: [
      {
        question:
          '一个接口需要把 50MB CSV 解析成对象并聚合。为什么不能直接在请求处理函数里用同步解析？给出两种可行架构。',
        hint: '事件循环、请求超时、Worker、离线任务。',
        answer:
          '同步解析会阻塞事件循环，导致同实例所有请求、健康检查和超时计时器停摆。可行方案：把解析放进 Worker Thread 并限制并发；或上传后写入对象存储，交给独立后台任务处理，接口只返回任务 ID。无论哪种，都要限制文件大小、设置超时并暴露队列深度。',
      },
      {
        question:
          '为什么“进程还活着”不能证明 Node 服务健康？liveness 和 readiness 应分别检查什么？',
        hint: '事件循环是否推进、依赖是否可用。',
        answer:
          '进程存活只说明 PID 存在，事件循环可能被阻塞或依赖已经断开。liveness 应检查进程是否能及时响应（可加 event loop delay 阈值）；readiness 应检查数据库、必要下游和启动迁移是否完成。readiness 失败只摘流量，不应触发重启；liveness 连续失败才重启。',
      },
    ],
    references: [
      { label: 'Node.js 官方文档', url: 'https://nodejs.org/docs/latest/api/' },
      { label: 'libuv 设计概览', url: 'https://docs.libuv.org/en/v1.x/design.html' },
      { label: 'Node.js Diagnostics', url: 'https://github.com/nodejs/diagnostics' },
    ],
  },
  'install-toolchain': {
    extraMinutes: 10,
    scenario:
      '本地用 Node 18 开发，CI 用 Node 20，生产镜像用 Node 22。一个依赖在本地正常，CI 却在 `npm ci` 时因 engines 和可选原生模块失败。更糟的是，`package-lock.json` 被不同 npm 版本重写，产生了无关 diff。',
    troubleshooting: [
      {
        symptom: '`EBADENGINE` 或安装后运行时报语法错误',
        likelyCause: '本地、CI、生产 Node 版本不一致',
        action: '用 `.nvmrc`/`engines` 固定版本，CI 与镜像使用同一大版本，升级走单独 PR',
      },
      {
        symptom: '`npm ci` 报 lockfile 不同步',
        likelyCause: '有人用 `npm install` 改了依赖但没提交 lockfile',
        action: 'CI 只允许 `npm ci`，依赖变更必须同时提交 `package.json` 与 lockfile',
      },
      {
        symptom: '原生模块在 CI 找不到预编译包',
        likelyCause: '平台/架构/libc 不同，或安装脚本被安全策略拦截',
        action: '在目标基础镜像中构建，显式批准必要安装脚本，缓存时区分平台',
      },
      {
        symptom: '全局安装的 CLI 版本与项目不一致',
        likelyCause: '依赖全局 PATH，缺少项目级固定版本',
        action: '把工具放进 devDependencies，用 `npx --no-install` 或 npm scripts 调用',
      },
    ],
    checklist: [
      '提交 `.nvmrc` 或 `.node-version`，并在 `engines` 中声明最低版本',
      'CI、Dockerfile、本地使用同一 Node 大版本',
      '启用 Corepack 并提交 `packageManager` 字段',
      '只使用 `npm ci` 做可复现安装',
      '定期运行 `npm audit`，但对 dev-only 漏洞单独评估',
      '锁定基础镜像 digest，避免 `latest` 漂移',
      '记录原生依赖及其构建工具链要求',
      '升级 Node 前跑完整集成测试和一次冷启动验收',
    ],
    exercises: [
      {
        question:
          '团队要把 Node 20 升到 24。列出你会检查的五个兼容性风险，并说明如何降低回滚成本。',
        hint: '原生模块、ESM、API 弃用、CI 镜像、数据库驱动。',
        answer:
          '检查原生模块是否有 Node 24 预编译包、ESM/CJS 解析行为、被移除或弃用的 API、CI 与生产镜像、数据库/缓存客户端兼容性。先在分支升级并跑集成测试，再构建可回滚镜像；数据库迁移保持向后兼容，发布时保留旧镜像和开关。',
      },
      {
        question:
          '为什么“我机器上能跑”不能作为依赖可复现的证据？`npm ci` 相比 `npm install` 约束了什么？',
        hint: 'lockfile、安装顺序、脚本。',
        answer:
          '本机可能存在全局包、缓存、不同 Node/npm 版本或未提交的 lockfile。`npm ci` 要求 lockfile 与 `package.json` 一致，删除 `node_modules` 后按 lockfile 安装，不会自动改写依赖版本，因此更适合 CI 和镜像构建。',
      },
    ],
    references: [
      { label: 'Node.js 下载与版本', url: 'https://nodejs.org/en/download' },
      { label: 'npm ci 文档', url: 'https://docs.npmjs.com/cli/v11/commands/npm-ci' },
      { label: 'Corepack', url: 'https://nodejs.org/api/corepack.html' },
    ],
  },
  modules: {
    extraMinutes: 12,
    scenario:
      '一个共享库同时被 ESM 前端工具和 CJS 旧服务引用。发布后出现 `ERR_REQUIRE_ESM`，另一个团队则遇到 `exports` 子路径找不到。代码本身没变，问题出在包的入口、扩展名和条件导出。',
    troubleshooting: [
      {
        symptom: '`ERR_REQUIRE_ESM`',
        likelyCause: 'CJS 代码 `require` 了纯 ESM 包',
        action: '改用动态 `import()`，或让库同时提供 CJS 入口；不要靠改 `type` 蒙混过关',
      },
      {
        symptom: '`Cannot find module` 但文件明明存在',
        likelyCause: 'ESM 相对导入缺少扩展名，或 `exports` 未暴露该子路径',
        action: '补全 `.js` 扩展名，检查 `exports` 映射，避免依赖深层路径',
      },
      {
        symptom: '`__dirname is not defined`',
        likelyCause: 'ESM 没有 CJS 的目录变量',
        action: '使用 `import.meta.dirname`（Node 20.11+）或 `fileURLToPath(import.meta.url)`',
      },
      {
        symptom: '测试通过，打包后运行失败',
        likelyCause: '打包器条件解析与 Node 运行时不一致',
        action: '在真实 Node 环境跑产物冒烟测试，检查 `import`/`require` 条件和外部依赖',
      },
    ],
    checklist: [
      '明确包是 ESM、CJS 还是双入口，并在 `package.json` 声明 `type`',
      '用 `exports` 暴露公开入口，阻止消费者依赖内部文件',
      'ESM 相对导入写全扩展名',
      '避免在模块顶层执行有副作用的 I/O',
      '检查循环依赖，把共享类型移到独立文件',
      '为双入口包分别跑 `import` 与 `require` 冒烟测试',
      '在 CI 中测试最低支持 Node 版本',
      '发布前用 `npm pack` 检查实际打包内容',
    ],
    exercises: [
      {
        question:
          '一个库把 `main` 指向 `dist/index.js`，但没有 `exports`。消费者开始直接引用 `dist/internal/foo.js`。这会带来什么风险？如何迁移？',
        hint: '公开 API、重构自由、条件导出。',
        answer:
          '消费者会依赖内部路径，库重构目录或改打包格式就会破坏他们，而且内部文件可能绕过校验。应在 `package.json` 增加 `exports`，只暴露 `"."` 和明确的子路径；发布 major 版本并在文档中给出迁移方式，同时保留一段过渡期。',
      },
      {
        question:
          "为什么 ESM 中 `import './util'` 在 Node 里会失败，而 TypeScript 或打包器可能不报错？",
        hint: 'Node ESM 解析规则、构建工具扩展名补全。',
        answer:
          'Node 的 ESM 解析不会自动补 `.js`，必须写完整相对路径；TypeScript 在 `moduleResolution: bundler` 或打包器下可能允许省略。应使用 `NodeNext` 检查，确保源码导入与运行时一致。',
      },
    ],
    references: [
      { label: 'Node.js ESM 文档', url: 'https://nodejs.org/api/esm.html' },
      { label: 'Node.js Packages 与 exports', url: 'https://nodejs.org/api/packages.html' },
      { label: 'TypeScript NodeNext', url: 'https://www.typescriptlang.org/tsconfig/#moduleResolution' },
    ],
  },
  'node-apis': {
    extraMinutes: 11,
    scenario:
      '一个文件导出接口偶尔返回 500。日志只有 `EMFILE: too many open files`。代码在每次请求里同步读取模板、拼接路径并没有关闭文件描述符；路径参数还被直接拼进 `fs.readFile`。',
    troubleshooting: [
      {
        symptom: '`EMFILE` 或句柄数持续上涨',
        likelyCause: '文件/套接字未关闭，流没有销毁',
        action: '使用 `fs/promises`、`pipeline` 和 `finally` 释放资源，监控活跃句柄',
      },
      {
        symptom: '读取大文件时内存暴涨',
        likelyCause: '一次性 `readFile`/`Buffer.concat`',
        action: '改用流式处理，限制大小，边读边写',
      },
      {
        symptom: '文件名包含 `../` 时读到意外目录',
        likelyCause: '路径拼接后未校验真实路径',
        action: '拒绝绝对路径与 `..`，用 `path.resolve` 后确认仍在允许根目录',
      },
      {
        symptom: '中文或二进制内容损坏',
        likelyCause: '错误使用编码或把 Buffer 转成字符串',
        action: '文本明确 `utf8`，二进制保持 Buffer/流，不经过字符串',
      },
    ],
    checklist: [
      '优先使用 `node:fs/promises` 和 `node:stream/promises`',
      '所有文件操作都校验路径是否位于允许目录',
      '为上传/下载设置大小上限和超时',
      '使用 `pipeline` 传播错误并销毁流',
      '区分文本编码与二进制 Buffer',
      '在 `finally` 中释放句柄和临时文件',
      '监控活跃句柄、文件描述符和内存',
      '为路径穿越、编码错误和空文件写测试',
    ],
    exercises: [
      {
        question:
          '实现一个下载接口时，为什么 `const data = await readFile(path); res.end(data)` 在 2GB 文件上不可接受？给出流式版本的关键点。',
        hint: '内存上限、背压、错误处理。',
        answer:
          '`readFile` 会把整个文件读进内存，几个并发就能打爆进程。应创建 `createReadStream`，用 `pipeline` 连接到响应，处理客户端中断和文件不存在，设置 `Content-Length`/`Content-Type`，并确保错误时销毁流。',
      },
      {
        question:
          '用户传入 `../../etc/passwd`。仅用 `path.join(uploadDir, filename)` 足够安全吗？还缺什么？',
        hint: '规范化、根目录边界、符号链接。',
        answer:
          '不够。应拒绝绝对路径和包含 `..` 的输入，用 `path.resolve` 得到绝对路径，确认它以允许根目录加分隔符开头；还要考虑符号链接逃逸，必要时用 `realpath` 校验。最稳妥是服务端生成存储键，不使用用户文件名作为路径。',
      },
    ],
    references: [
      { label: 'Node.js File system', url: 'https://nodejs.org/api/fs.html' },
      { label: 'Node.js Stream', url: 'https://nodejs.org/api/stream.html' },
      { label: 'Node.js Path', url: 'https://nodejs.org/api/path.html' },
    ],
  },
}
