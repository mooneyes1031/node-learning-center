import type { LessonDeepDive } from '@/types/content'

export const advancedDeepDives: Record<string, LessonDeepDive> = {
  'v8-memory': {
    extraMinutes: 16,
    scenario:
      '一个图片处理服务运行 12 小时后被 Kubernetes OOMKill，但 `heapUsed` 一直稳定在 120MB。容器限制是 512MB，RSS 却涨到 500MB。另一个订单服务则是堆持续上涨，heap snapshot 显示全局 Map 里保存了每个请求的响应体。两个团队都先尝试调大堆上限，结果一个更早被内核杀死，另一个只是把崩溃时间推迟。',
    troubleshooting: [
      {
        symptom: '容器 OOMKill，但 heapUsed 不高',
        likelyCause: 'Buffer/ArrayBuffer 外部内存、原生模块或分配器碎片推高 RSS',
        action: '对比 `external`、`arrayBuffers` 与 RSS，检查大文件流、图片/压缩模块和缓存中的 Buffer',
      },
      {
        symptom: 'GC 后 heapUsed 不回落，阶梯式上涨',
        likelyCause: '全局缓存、闭包、监听器或未清理定时器持有对象',
        action: '间隔抓两次 heap snapshot，按 retained size 和 retainer path 定位持有者',
      },
      {
        symptom: '调大 `--max-old-space-size` 后停顿更长',
        likelyCause: '堆越大，Mark-Compact 扫描和整理成本越高',
        action: '先修泄漏与分配速率，再按容器额度和延迟目标设置堆上限',
      },
      {
        symptom: '快照期间请求超时或进程被杀',
        likelyCause: 'heap snapshot 会暂停并产生接近堆大小的额外内存',
        action: '在预发或低峰抓取，预留内存，必要时先摘流量',
      },
    ],
    checklist: [
      '同时监控 RSS、heapUsed、external 和 arrayBuffers，而不是只看一个数',
      '为所有进程内缓存设置 max 和 TTL，并记录淘汰指标',
      '事件监听器、定时器、流和连接都在关闭路径上清理',
      '用 `--trace-gc` 确认老生代回收频率和停顿趋势',
      'heap snapshot 在预发或低峰抓取，避免压垮生产',
      '容器堆上限加外部内存留出安全余量，不超过 cgroup 限制',
      '`AsyncLocalStorage` 只存小标识，不存请求体或大对象',
      '修复后用相同流量运行足够久，验证 GC 后堆能回落',
    ],
    exercises: [
      {
        question:
          '`heapUsed` 稳定但 RSS 持续上涨，为什么抓 heap snapshot 可能找不到原因？你会补看哪些指标？',
        hint: '外部内存、Buffer、原生模块、分配器。',
        answer:
          'heap snapshot 主要展示 V8 堆中的 JavaScript 对象，Buffer 和原生模块分配的内存通常在堆外，只能通过引用它的对象间接观察。应补看 `process.memoryUsage().external`、`arrayBuffers`、容器 RSS、活跃流数量、原生模块指标和分配器行为；同时检查是否有大 Buffer 被闭包或缓存持有。',
      },
      {
        question:
          '为什么“把 `--max-old-space-size` 调大”可能让容器更早崩溃？应该怎样确定合理值？',
        hint: 'cgroup、RSS、GC 停顿、外部内存。',
        answer:
          '堆上限只是 V8 老生代的上限，进程总内存还包括新生代、Buffer、原生内存、代码段和线程栈。堆上限调得接近容器限制，外部内存一涨就会触发 OOMKill；同时更大的堆会让单次 GC 停顿更长。应根据容器额度减去外部内存和安全余量来设定，并用真实流量验证 GC 停顿、RSS 峰值和错误率。',
      },
    ],
    references: [
      { label: 'Node.js 内存诊断', url: 'https://nodejs.org/en/learn/diagnostics/memory' },
      { label: 'V8 垃圾回收', url: 'https://v8.dev/blog/trash-talk' },
      { label: 'Node.js `process.memoryUsage()`', url: 'https://nodejs.org/api/process.html#processmemoryusage' },
    ],
  },
  'postgres-indexes': {
    extraMinutes: 17,
    scenario:
      '多租户任务列表在 300 万行后从 40ms 变成 2.8s。已有 `(tenant_id)` 和 `(created_at)` 两个单列索引，但 `EXPLAIN` 显示先扫描租户全部任务再排序。另一个支付服务在高峰期频繁出现锁等待，根因是一个事务在调用第三方支付接口时一直持有账户行锁。团队加了索引却让写入更慢，因为新索引与已有索引高度重复。',
    troubleshooting: [
      {
        symptom: '建了索引但查询仍全表扫描',
        likelyCause: '列顺序不匹配、函数包裹列、隐式类型转换或统计信息过期',
        action: '对照查询的等值/范围/排序顺序检查索引，`ANALYZE` 后重新看实际计划',
      },
      {
        symptom: '过滤很快但排序仍然很慢',
        likelyCause: '索引只覆盖过滤列，没有覆盖 `ORDER BY` 列',
        action: '把等值列放前、排序列放后，并用 `id` 做稳定分页的 tie-breaker',
      },
      {
        symptom: '高峰期锁等待和超时',
        likelyCause: '事务中调用外部 API、批量更新顺序不一致或长事务',
        action: '缩短事务、统一加锁顺序、设置 `lock_timeout` 和 `statement_timeout`',
      },
      {
        symptom: '写入延迟随索引数量上升',
        likelyCause: '过多重复索引或低选择性索引增加维护成本',
        action: '用 `pg_stat_user_indexes` 找未使用索引，合并重复索引，评估部分索引',
      },
    ],
    checklist: [
      '高频查询都有明确的索引策略，写清过滤、排序和分页键',
      '用真实数据量执行 `EXPLAIN (ANALYZE, BUFFERS)`，不只看开发库',
      '检查估算行数与实际行数是否差一个数量级',
      '避免在索引列上使用函数、隐式转换和前导通配符',
      '在线建索引使用 `CONCURRENTLY`，并处理 invalid 索引',
      '事务只包住必要的数据库操作，不调用外部服务',
      '为语句和锁设置超时，死锁/序列化失败按幂等策略重试',
      '监控慢查询、锁等待、索引使用率、膨胀和 vacuum 延迟',
    ],
    exercises: [
      {
        question:
          '查询按 `tenant_id` 和 `status` 过滤、按 `created_at DESC, id DESC` 排序。已有 `(tenant_id)` 索引，为什么仍可能慢？请给出新索引并解释。',
        hint: '过滤后排序、复合索引、tie-breaker。',
        answer:
          '`(tenant_id)` 只能缩小到一个租户，租户内仍要过滤 status 并对大量行排序。建 `(tenant_id, status, created_at DESC, id DESC)`，让等值条件在前、排序在后，索引本身就能按所需顺序返回数据；`id` 保证同一时间戳下分页稳定。若只查未完成任务，可用带 `WHERE status = \'open\'` 的部分索引进一步缩小体积。',
      },
      {
        question:
          '一个事务先锁账户 A 再锁账户 B，另一个事务先锁 B 再锁 A，为什么容易死锁？应用应如何设计重试？',
        hint: '加锁顺序、40P01、幂等。',
        answer:
          '两个事务各持有一把锁并等待对方释放，形成循环等待，PostgreSQL 会检测到并终止其中一个。应统一按主键排序后加锁，缩短事务，避免在事务中做外部调用；捕获 `40P01`（死锁）和 `40001`（序列化失败）后，用有上限的退避重试，并确保事务可重复执行、副作用幂等。',
      },
    ],
    references: [
      { label: 'PostgreSQL 索引', url: 'https://www.postgresql.org/docs/current/indexes.html' },
      { label: 'EXPLAIN 文档', url: 'https://www.postgresql.org/docs/current/sql-explain.html' },
      { label: 'PostgreSQL 显式锁', url: 'https://www.postgresql.org/docs/current/explicit-locking.html' },
    ],
  },
  'distributed-consistency': {
    extraMinutes: 17,
    scenario:
      '订单服务在数据库提交后调用消息队列，某次网络抖动导致消息未发出，库存服务永远没有扣减。另一个团队改成先发消息再写库，结果消费者在事务提交前就查不到订单。支付重试又造成同一笔订单被扣两次。缓存层则因为更新数据库后删除缓存失败，继续返回旧价格。',
    troubleshooting: [
      {
        symptom: '数据库有记录，下游却没收到事件',
        likelyCause: '双写：提交成功后发布失败或进程崩溃',
        action: '改为事务性 Outbox，让业务写入和事件记录同事务提交，再由 relay 投递',
      },
      {
        symptom: '同一条消息被处理多次，产生重复扣款',
        likelyCause: '至少一次投递，消费者没有幂等保护',
        action: '用 `(consumer, message_id)` 唯一键在业务事务内去重，副作用使用幂等键',
      },
      {
        symptom: 'Saga 某一步失败后数据停在中间状态',
        likelyCause: '缺少补偿、补偿失败未告警或状态未持久化',
        action: '持久化 Saga 状态，按逆序执行幂等补偿，失败进入死信并人工介入',
      },
      {
        symptom: '更新后仍读到旧缓存',
        likelyCause: '先删缓存后提交、删除失败或并发读回填旧值',
        action: '提交后再删缓存，失败重试，配合版本号/TTL，必要时延迟双删',
      },
    ],
    checklist: [
      '跨服务写操作不依赖“数据库 + 消息”双写成功',
      'Outbox 与业务数据在同一事务提交，relay 可安全重复投递',
      '消费者用 inbox/唯一键去重，副作用本身幂等',
      'Saga 每一步都有补偿，状态持久化且可重试',
      '补偿失败有死信、告警和人工处理入口',
      '缓存删除发生在数据库提交之后，失败不静默',
      '为缓存穿透、击穿和雪崩准备互斥重建、TTL 与预热',
      '监控 outbox 积压、消费 lag、重复率和端到端延迟',
    ],
    exercises: [
      {
        question:
          '为什么“数据库提交后发消息，失败就重试”仍不能保证一致？Outbox 解决了哪一段问题？',
        hint: '崩溃窗口、原子性、至少一次。',
        answer:
          '如果进程在数据库提交后、消息发布前崩溃，重试代码不会执行；如果发布成功但标记失败，又会重复发布。Outbox 把“业务写入”和“待发送事件”放进同一个数据库事务，消除了提交后丢失事件的窗口；relay 可以重复投递，因此消费者仍需幂等。它保证事件最终会被发送，不保证只发送一次。',
      },
      {
        question:
          '一个 Saga 的退款补偿失败了，应该如何处理？为什么不能简单地把整个流程回滚？',
        hint: '已生效的外部副作用、重试、人工介入。',
        answer:
          '退款是已经对外生效的动作，无法像数据库事务一样回滚，只能重试补偿或人工处理。应持久化失败状态、进入死信队列、告警并保留上下文，提供幂等的补偿重试和人工操作入口。简单“整体回滚”会假装外部副作用不存在，导致账目和库存不一致。',
      },
    ],
    references: [
      { label: 'Transactional Outbox 模式', url: 'https://microservices.io/patterns/data/transactional-outbox.html' },
      { label: 'Saga 模式', url: 'https://microservices.io/patterns/data/saga.html' },
      { label: 'PostgreSQL `SKIP LOCKED`', url: 'https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE' },
    ],
  },
  'oauth-oidc': {
    extraMinutes: 15,
    scenario:
      '一个管理后台把 OIDC 的 access token 存在 `localStorage`，前端只解码 payload 读取邮箱。XSS 漏洞出现后，攻击者直接带走 token；另一个回调接口没有校验 `state`，攻击者把 victim 的授权码换成自己的账号。头像抓取功能还允许任意 URL，攻击者让服务器访问云元数据地址，拿到了临时凭证。',
    troubleshooting: [
      {
        symptom: '用户登录后偶尔变成别人的账号',
        likelyCause: '回调未校验 `state` 或会话固定，授权码被注入',
        action: '一次性 state 绑定会话，回调先校验再换 token，登录后轮换会话标识',
      },
      {
        symptom: '伪造的 ID Token 被接受',
        likelyCause: '只解码不验签，或未校验 `iss`、`aud`、`exp`、`nonce`',
        action: '从可信 JWKS 验签，校验 issuer/audience/时间/算法白名单/nonce',
      },
      {
        symptom: 'XSS 后 token 被直接窃取',
        likelyCause: '长期 token 存在 `localStorage` 或可从 JavaScript 读取',
        action: '改用 BFF + HttpOnly/Secure/SameSite Cookie，缩短会话并支持撤销',
      },
      {
        symptom: '服务器访问了内网或云元数据地址',
        likelyCause: 'SSRF：直接请求用户提供的 URL',
        action: '协议/域名白名单、解析后拦截私网地址、关闭重定向并限制出口',
      },
    ],
    checklist: [
      '浏览器和移动端默认使用授权码 + PKCE，不使用 implicit/密码模式',
      '`state`、`nonce` 一次性生成并与会话绑定',
      'ID Token 校验签名、iss、aud、exp、nonce 和算法白名单',
      '不在 URL、日志、Referer 中暴露 token 或授权码',
      '浏览器会话使用 HttpOnly、Secure、SameSite Cookie',
      '修改状态的请求有 CSRF token 或严格 Origin 校验',
      '外部 URL 抓取限制协议、域名、端口和私网地址',
      '密钥可轮换、最小权限、审计登录与授权变更',
    ],
    exercises: [
      {
        question:
          '为什么 CORS 不能防止 CSRF？在 Cookie 会话下，你会怎样组合防护？',
        hint: '简单请求、跨域写、SameSite、CSRF token、Origin。',
        answer:
          'CORS 限制的是浏览器能否读取跨域响应，不阻止表单或简单请求被发出；攻击者不需要读取响应，只要请求产生副作用即可。Cookie 会话下应使用 `SameSite=Lax/Strict`，对非 GET 请求校验 CSRF token，并校验 Origin/Referer；高风险操作可要求重新认证。',
      },
      {
        question:
          '实现“抓取远程头像”时，怎样把 SSRF 风险降到可接受？还有哪些残余风险？',
        hint: '协议、DNS、私网、重定向、出口。',
        answer:
          '只允许 https 和白名单域名/端口，解析 DNS 后拒绝回环、私有、链路本地和云元数据地址，关闭自动重定向或逐跳复验，限制响应大小和超时，并通过固定出口/代理访问。残余风险包括 DNS 重绑定、白名单域名被攻陷、IPv6 特殊地址和网络层绕过，需要出口策略与日志告警兜底。',
      },
    ],
    references: [
      { label: 'OAuth 2.1 草案', url: 'https://oauth.net/2.1/' },
      { label: 'OpenID Connect Core', url: 'https://openid.net/specs/openid-connect-core-1_0.html' },
      { label: 'OWASP SSRF 防护', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html' },
    ],
  },
}
