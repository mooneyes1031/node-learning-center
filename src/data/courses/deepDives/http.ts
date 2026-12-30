import type { LessonDeepDive } from '@/types/content'

export const httpDeepDives: Record<string, LessonDeepDive> = {
  'http-basics': {
    extraMinutes: 13,
    scenario:
      '一个上传接口上线后偶发 502。Nginx 日志显示上游超时，Node 进程却没有任何错误。排查发现请求体超过 1MB 时客户端收到 413，但反向代理仍在等待；另一个问题是 keep-alive 连接被代理复用，服务端关闭连接时没有发送正确的 `Connection: close`，导致少量请求打到已关闭的 socket。',
    troubleshooting: [
      {
        symptom: '客户端收到 502/504，Node 没有对应错误日志',
        likelyCause: '代理与上游超时不匹配，或 Node 已关闭连接但代理仍复用',
        action: '统一代理与服务的超时，配置 keep-alive 与 `Connection: close` 行为，保留访问日志关联 request id',
      },
      {
        symptom: '413 响应后连接被重置',
        likelyCause: '请求体未读完就返回，未正确关闭或排空连接',
        action: '限制 body 大小时读取并丢弃剩余数据，设置 `Connection: close`，避免 keep-alive 污染下一个请求',
      },
      {
        symptom: '中文响应乱码',
        likelyCause: '缺少 charset 或 Content-Type 不一致',
        action: '统一 `application/json; charset=utf-8` 或文本 UTF-8，避免中间层猜测编码',
      },
      {
        symptom: '高并发下大量 TIME_WAIT 或连接耗尽',
        likelyCause: '客户端未复用连接、服务端 keep-alive 配置不当',
        action: '启用连接池与 keep-alive，合理设置超时和最大连接数，监控 socket 状态',
      },
    ],
    checklist: [
      '明确请求行、头、体、响应状态与连接复用的完整生命周期',
      '为请求体设置大小上限，并正确处理超限后的连接',
      '服务端设置 request timeout、headers timeout 和 keep-alive timeout',
      '代理层与服务层的超时按“外层大于内层”配置并留出余量',
      '正确设置 Content-Type、Content-Length 与字符集',
      '用 request id 关联代理日志和应用日志',
      '处理客户端提前断开，停止无意义的后续计算',
      '用真实代理拓扑做一次上传、超时和断连演练',
    ],
    exercises: [
      {
        question:
          '为什么在 Nginx 后面部署 Node 时，Node 的 `keepAliveTimeout` 通常要大于代理的 idle timeout？配置反了会发生什么？',
        hint: '谁先关闭连接、复用已关闭 socket、502。',
        answer:
          '如果 Node 先关闭空闲连接，代理可能刚好把新请求写到这个连接上，产生 502。让代理先回收空闲连接、Node 略晚关闭，可以避免竞态。还需让代理感知上游关闭，并设置重试策略，但不能对非幂等请求盲目重试。',
      },
      {
        question:
          '一个接口返回 204，但代码仍然写了 JSON body。客户端或代理可能遇到什么问题？',
        hint: '状态码语义、Content-Length、连接复用。',
        answer:
          '204 表示无响应体，写入 body 会造成协议歧义：客户端可能忽略内容，代理可能因 Content-Length 与实际不符而报错，keep-alive 连接上的剩余字节还可能污染下一个响应。应使用 204 且不写 body，或改为 200 并明确返回 JSON。',
      },
    ],
    references: [
      { label: 'Node.js HTTP', url: 'https://nodejs.org/api/http.html' },
      { label: 'RFC 9110 HTTP 语义', url: 'https://www.rfc-editor.org/rfc/rfc9110' },
      { label: 'Node.js HTTP 超时指南', url: 'https://nodejs.org/en/learn/http/server-timeouts' },
    ],
  },
  'fastify-api': {
    extraMinutes: 14,
    scenario:
      '团队用 Fastify 重写 API，压测时发现所有请求都带上了同一个用户。原因是认证插件把用户对象挂在模块级变量上，而 Fastify 实例被多个请求共享。另一个问题是 schema 校验失败时返回了 500，因为自定义错误处理器没有识别校验错误，日志里也没有请求上下文。',
    troubleshooting: [
      {
        symptom: '并发请求互相串用户或串租户',
        likelyCause: '把请求状态放在模块级变量或插件闭包中',
        action: '使用 `request` 装饰器或 `AsyncLocalStorage` 保存请求上下文，禁止共享可变全局',
      },
      {
        symptom: '参数校验失败返回 500',
        likelyCause: '错误处理器未区分 Fastify validation error 与业务错误',
        action: '按 `error.validation` 映射 400，业务错误使用领域错误码，未知错误才 500',
      },
      {
        symptom: '插件注册后路由找不到或钩子重复执行',
        likelyCause: '未理解 `fastify-plugin` 的封装边界与注册顺序',
        action: '明确插件是否打破封装，认证/数据库插件用 `fastify-plugin`，按依赖顺序注册',
      },
      {
        symptom: '响应序列化慢或字段泄漏',
        likelyCause: '没有 response schema，直接返回数据库行',
        action: '为响应定义 schema，显式挑选字段，避免把密码哈希、内部标记返回给客户端',
      },
    ],
    checklist: [
      '请求级状态只放在 request 上，不使用模块级可变对象',
      '为 body、query、params 和 response 定义 schema',
      '统一错误响应结构，区分 400/401/403/404/409/422/500',
      '认证、数据库、限流插件明确封装边界与注册顺序',
      '为每个请求生成或透传 request id，并写入日志',
      '设置 bodyLimit、connectionTimeout 和路由级速率限制',
      '使用 `onClose` 钩子释放连接池与后台任务',
      '为路由写注入式测试，覆盖校验失败和错误映射',
    ],
    exercises: [
      {
        question:
          '为什么 Fastify 的 response schema 不只是文档，还能影响安全？举例说明。',
        hint: '序列化白名单、字段泄漏、性能。',
        answer:
          'response schema 会按定义序列化字段，未声明字段不会输出，能防止不小心把密码哈希、内部状态或租户 ID 返回给客户端；同时序列化更快、契约更稳定。但 schema 必须覆盖所有分支，否则可能把错误结构也过滤掉，需要配合测试。',
      },
      {
        question:
          '一个认证插件在 `onRequest` 里 `await` 数据库查询，压测时连接池耗尽。你会如何优化？',
        hint: '缓存、连接预算、快速失败。',
        answer:
          '先确认是否每个请求都需要查库：会话可缓存短 TTL，或使用签名令牌减少查询；为认证查询设置独立超时和连接预算，避免拖垮业务查询；连接池按实例数和数据库上限计算，过载时快速失败并返回 503，而不是无限排队。',
      },
    ],
    references: [
      { label: 'Fastify 文档', url: 'https://fastify.dev/docs/latest/' },
      { label: 'Fastify 插件封装', url: 'https://fastify.dev/docs/latest/Reference/Plugins/' },
      { label: 'Fastify 校验与序列化', url: 'https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/' },
    ],
  },
  'rest-design': {
    extraMinutes: 13,
    scenario:
      '移动端列表接口使用 offset 分页，用户翻到第 200 页时越来越慢，而且新数据插入后出现重复和漏项。另一个写接口在超时重试时创建了两条订单。团队还把所有错误都返回 200，用 `{ success: false }` 表示失败，导致监控无法区分故障。',
    troubleshooting: [
      {
        symptom: '深分页越来越慢',
        likelyCause: '大 offset 需要扫描并丢弃大量行',
        action: '改用基于稳定排序键的游标分页，返回 nextCursor',
      },
      {
        symptom: '翻页时数据重复或遗漏',
        likelyCause: '使用非唯一排序键或 offset 在并发写入下漂移',
        action: '游标包含唯一键（如 createdAt + id），排序稳定且可复现',
      },
      {
        symptom: '重试导致重复创建',
        likelyCause: '写接口没有幂等键，客户端对超时请求盲目重试',
        action: '要求 Idempotency-Key，服务端持久化请求指纹与响应，重复请求返回原结果',
      },
      {
        symptom: '监控看不到真实错误率',
        likelyCause: '业务失败用 200 返回，或错误码混乱',
        action: '按 HTTP 语义使用 4xx/5xx，业务错误使用稳定错误码，监控按状态码和错误码聚合',
      },
    ],
    checklist: [
      '资源命名使用名词复数，动作通过 HTTP 方法表达',
      '列表默认游标分页，限制最大页大小，返回稳定排序',
      '写接口支持幂等键，冲突时返回明确 409',
      '区分 401 未认证、403 无权限、404 不存在、409 冲突、422 语义错误',
      '错误响应包含稳定 code、message 和 requestId，不暴露堆栈',
      '为破坏性变更设计版本策略和弃用窗口',
      '用 OpenAPI 或类型 schema 固化契约并纳入 CI',
      '为超时、重试和并发写设计客户端契约',
    ],
    exercises: [
      {
        question:
          '为什么 `updatedAt DESC` 单独作为游标不稳定？应该怎样构造游标？',
        hint: '同值排序、唯一键、并发更新。',
        answer:
          '多个记录可能有相同 updatedAt，数据库返回顺序不确定，翻页会重复或漏项；记录更新后还会跳到列表前面。应使用 `(updatedAt, id)` 组合排序，游标编码这两个值，查询使用严格小于的条件；或使用不变的自增序列/创建时间作为排序键。',
      },
      {
        question:
          '一个创建订单接口要求幂等。请说明幂等键的存储、并发和过期策略。',
        hint: '唯一索引、请求指纹、响应重放、TTL。',
        answer:
          '客户端生成 Idempotency-Key，服务端以租户+键建唯一索引，保存请求体哈希、状态和响应。首次请求加锁执行，重复请求若指纹一致则返回已存响应，若不一致返回 409；执行中的重复请求返回 409 或 425。键设置合理 TTL，避免无限增长，并定期清理。',
      },
    ],
    references: [
      { label: 'RFC 9110 方法与状态码', url: 'https://www.rfc-editor.org/rfc/rfc9110' },
      { label: 'Idempotency-Key 草案', url: 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/' },
      { label: 'OpenAPI 规范', url: 'https://spec.openapis.org/oas/latest.html' },
    ],
  },
}
