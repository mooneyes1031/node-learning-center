import type { LessonDeepDive } from '@/types/content'

export const qualityDeepDives: Record<string, LessonDeepDive> = {
  testing: {
    extraMinutes: 14,
    scenario:
      '一个团队有 800 个单元测试，覆盖率 92%，但每次发版仍出问题。测试大量 mock 了数据库和 HTTP，只验证函数被调用；真实 SQL、事务和序列化从未被覆盖。另一个测试依赖执行顺序，单独跑通过、全量跑偶发失败。',
    troubleshooting: [
      {
        symptom: '覆盖率高但线上仍出问题',
        likelyCause: '只测实现细节，缺少集成和契约测试',
        action: '补真实数据库/HTTP 的集成测试，覆盖关键路径和错误分支',
      },
      {
        symptom: '测试偶发失败，重跑就好',
        likelyCause: '共享状态、时间依赖、端口冲突或异步未等待',
        action: '每个测试独立数据，注入时钟，随机端口，显式 await 所有异步',
      },
      {
        symptom: '测试跑得越来越慢',
        likelyCause: '每个用例重建数据库或启动完整服务',
        action: '分层测试，事务回滚或模板数据库，单元测试保持毫秒级',
      },
      {
        symptom: '重构后大量测试需要改',
        likelyCause: '测试绑定内部函数和调用次数',
        action: '面向行为断言输入输出和副作用，减少对私有实现的 mock',
      },
    ],
    checklist: [
      '测试金字塔：大量快速单元、适量集成、少量端到端',
      '关键业务路径必须有真实数据库或契约测试',
      '测试独立、可重复，不依赖执行顺序和系统时间',
      '使用工厂或固定数据构建器，避免共享可变夹具',
      '覆盖错误、超时、取消和并发冲突，不只覆盖成功路径',
      'CI 中测试与类型检查、lint 一起门禁',
      '为偶发失败建立隔离和修复机制，不靠重跑掩盖',
      '定期检查覆盖率趋势，但不用单一数字替代判断',
    ],
    exercises: [
      {
        question:
          '为什么“mock 了数据库”的单元测试不能证明事务和 SQL 正确？应补什么测试？',
        hint: '真实 SQL、约束、并发、集成。',
        answer:
          'mock 只验证调用形状，不会执行 SQL、约束、事务隔离和锁。应补集成测试：连接真实 PostgreSQL，跑迁移，验证唯一约束、回滚、并发更新和查询结果；对关键 API 再加黑盒契约测试。',
      },
      {
        question:
          '一个测试在本地稳定、CI 偶发失败。列出你会优先排查的五个原因。',
        hint: '时间、并发、端口、共享数据、资源限制。',
        answer:
          '检查系统时间/时区依赖、异步未等待、测试间共享数据、固定端口冲突、CI 资源更少导致的超时；还要看并行执行顺序和外部服务可用性。修复方式是注入时钟、隔离数据、随机端口、增加明确等待条件而不是 sleep。',
      },
    ],
    references: [
      { label: 'Vitest 文档', url: 'https://vitest.dev/guide/' },
      { label: 'Node.js 测试运行器', url: 'https://nodejs.org/api/test.html' },
      { label: '测试金字塔', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
    ],
  },
  logging: {
    extraMinutes: 13,
    scenario:
      '线上接口报错，日志里只有 `Error: failed`，没有 request id、用户、路由和输入摘要。另一个服务把完整请求体和 token 打进日志，造成敏感信息泄露。日志量在高峰期暴涨，磁盘被写满。',
    troubleshooting: [
      {
        symptom: '错误日志无法定位请求',
        likelyCause: '缺少 request id、路由、用户和错误上下文',
        action: '结构化日志统一字段，透传 request id，错误记录 code 与 cause',
      },
      {
        symptom: '日志中出现密码、token、身份证号',
        likelyCause: '直接记录完整请求体或响应',
        action: '建立脱敏规则，默认不记录敏感字段，日志审查纳入 code review',
      },
      {
        symptom: '日志量过大或重复',
        likelyCause: '在循环中打日志、重复记录同一错误、级别使用不当',
        action: '按级别采样，错误只在一处记录，聚合重复日志',
      },
      {
        symptom: '日志格式变化导致告警失效',
        likelyCause: '非结构化字符串拼接',
        action: '使用 JSON 结构化日志和稳定字段名，版本化日志契约',
      },
    ],
    checklist: [
      '日志使用 JSON 结构化输出，字段名稳定',
      '每个请求有 request id，并在下游调用中透传',
      '错误日志包含 code、message、stack、cause 和关键上下文',
      '密码、token、Cookie、个人数据默认脱敏',
      '区分 debug/info/warn/error，生产默认 info',
      '日志写入异步且有限流，避免阻塞事件循环',
      '集中收集、索引和保留策略明确',
      '为关键错误配置告警，并定期演练排查',
    ],
    exercises: [
      {
        question:
          '为什么不应该在业务代码的每一层都记录同一个错误？怎样设计错误日志边界？',
        hint: '重复、上下文、统一处理器。',
        answer:
          '每层都记录会产生重复日志、放大噪声，且可能丢失原始堆栈。应在错误产生处补充上下文并向上抛出，在请求边界或任务执行器统一记录一次，包含 request id、用户、操作和 cause；底层只抛出具名错误。',
      },
      {
        question:
          '一个日志系统要求排查延迟问题，但又不能记录用户隐私。你会记录哪些字段？',
        hint: '时间、路由、状态、耗时、依赖、脱敏标识。',
        answer:
          '记录时间戳、request id、路由模板、方法、状态码、总耗时、各依赖耗时、重试次数、队列等待、实例 ID 和脱敏后的用户/租户标识；不记录请求体、响应体、token 和原始 IP（或按合规要求哈希）。',
      },
    ],
    references: [
      { label: 'Pino 文档', url: 'https://getpino.io/' },
      { label: 'OWASP 日志备忘', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
      { label: 'OpenTelemetry 日志', url: 'https://opentelemetry.io/docs/concepts/signals/logs/' },
    ],
  },
  observability: {
    extraMinutes: 14,
    scenario:
      '团队只有 CPU 和内存告警。一次数据库连接池耗尽导致大量 500，但 CPU 很低，告警没有触发。另一个问题是用户投诉慢，团队无法判断是网络、应用还是数据库，因为日志、指标和追踪各自独立，没有共同标识。',
    troubleshooting: [
      {
        symptom: '故障发生但没有告警',
        likelyCause: '只监控资源指标，缺少业务和依赖指标',
        action: '补错误率、延迟分位、饱和度、队列深度和依赖健康指标',
      },
      {
        symptom: '无法定位慢在哪个环节',
        likelyCause: '缺少分布式追踪或 span 上下文',
        action: '接入 OpenTelemetry，透传 trace id，为数据库和下游调用建 span',
      },
      {
        symptom: '告警太多，团队麻木',
        likelyCause: '阈值过低、重复告警、缺少分级',
        action: '基于 SLO 和错误预算告警，分级路由，聚合重复事件',
      },
      {
        symptom: '指标基数爆炸',
        likelyCause: '把用户 ID、URL 全路径等高基数字段作为标签',
        action: '标签使用有限枚举，路由用模板，用户维度放日志/追踪',
      },
    ],
    checklist: [
      '定义 SLI：可用性、延迟、错误率、吞吐和饱和度',
      '用 P95/P99 而不是平均值描述用户体验',
      '指标标签保持低基数，避免用户 ID 和原始 URL',
      '日志、指标、追踪共享 request/trace id',
      '为关键依赖和队列建立健康与延迟指标',
      '告警基于症状和 SLO，附 runbook 链接',
      '建立仪表盘：RED/USE 加业务关键漏斗',
      '定期做故障演练，验证告警和排查路径',
    ],
    exercises: [
      {
        question:
          '为什么 CPU 使用率不能单独作为服务健康指标？请给出一个 CPU 低但服务不可用的例子。',
        hint: '连接池、锁等待、下游超时。',
        answer:
          'CPU 低可能意味着请求都在等待：数据库连接池耗尽、锁等待、下游超时或事件循环被少量同步任务阻塞。此时吞吐下降、延迟升高、错误率上升，但 CPU 不高。应结合延迟、错误率、饱和度和依赖指标判断。',
      },
      {
        question:
          '设计一个任务队列的告警，要求既能发现堆积又能发现处理变慢。至少给出三个指标和阈值思路。',
        hint: '队列深度、最老任务年龄、处理延迟、失败率。',
        answer:
          '监控待处理任务数、最老待处理任务年龄、任务处理延迟 P99、失败率和死信数。队列深度持续超过容量或最老任务年龄超过业务 SLA 触发告警；处理延迟上升但深度不高说明 worker 变慢；死信增长说明逻辑或依赖故障。',
      },
    ],
    references: [
      { label: 'OpenTelemetry', url: 'https://opentelemetry.io/docs/' },
      { label: 'Google SRE 书', url: 'https://sre.google/sre-book/table-of-contents/' },
      { label: 'Prometheus 最佳实践', url: 'https://prometheus.io/docs/practices/naming/' },
    ],
  },
}
