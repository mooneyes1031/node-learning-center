import type { LessonDeepDive } from '@/types/content'

export const performanceDeepDives: Record<string, LessonDeepDive> = {
  profiling: {
    extraMinutes: 15,
    scenario:
      '一个 API 的 P99 突然从 120ms 升到 2s，但平均延迟只有 150ms。团队先加了缓存，没效果；又升级了机器，仍然周期性抖动。CPU profile 显示一半时间在 JSON 序列化和 GC，heap snapshot 显示缓存对象只增不减。',
    troubleshooting: [
      {
        symptom: '平均延迟正常但 P99 很高',
        likelyCause: '少量慢请求、GC 暂停、连接池等待或锁竞争',
        action: '看延迟直方图和分位，按路由/依赖拆分，采集 profile 与 GC 日志',
      },
      {
        symptom: 'CPU 高但没有明显热点',
        likelyCause: 'GC 频繁、序列化、加密或大量小对象',
        action: '用 CPU profile 看调用栈，结合 `--trace-gc` 区分计算与 GC',
      },
      {
        symptom: '内存缓慢上涨最终 OOM',
        likelyCause: '无界缓存、监听器泄漏、闭包持有大对象',
        action: '间隔采集 heap snapshot 对比 retained size，限制缓存并清理监听器',
      },
      {
        symptom: '压测结果与生产差异大',
        likelyCause: '数据规模、网络、TLS、冷启动或依赖延迟不同',
        action: '在接近生产的拓扑和数据量下压测，区分冷/热路径',
      },
    ],
    checklist: [
      '先定义目标：吞吐、P95/P99、错误率和资源预算',
      '用真实或等比数据压测，避免只测健康检查',
      '采集 CPU profile、heap snapshot、GC 和事件循环延迟',
      '区分应用 CPU、GC、I/O 等待和下游延迟',
      '一次只改一个变量，保留基线对比',
      '优化后回归正确性与尾延迟，不只看平均 QPS',
      '为压测环境准备监控和火焰图，记录版本与配置',
      '把性能预算纳入 CI 或定期基准，防止回退',
    ],
    exercises: [
      {
        question:
          'P99 高但平均正常，为什么不能通过“增加缓存”直接解决？你会先收集哪些证据？',
        hint: '分布、GC、连接池、锁、慢依赖。',
        answer:
          '平均值掩盖了少数慢请求，缓存可能只覆盖部分路径或引入新的失效抖动。先看按路由和依赖拆分的延迟分位、事件循环延迟、GC 暂停、连接池等待和慢查询，再用 profile 定位；确认瓶颈后再决定缓存、批处理或隔离。',
      },
      {
        question:
          '两个 heap snapshot 对比时，应该看什么来判断泄漏？为什么只看总内存不够？',
        hint: '对象类型、retained size、增长路径。',
        answer:
          '比较对象数量与 retained size 的增长，按构造函数和保留路径定位谁持有它们；总内存受 GC 时机和缓存预热影响，可能掩盖泄漏。还要区分合法缓存与无界增长，结合业务生命周期判断。',
      },
    ],
    references: [
      { label: 'Node.js 性能分析', url: 'https://nodejs.org/en/learn/diagnostics/memory' },
      { label: 'Chrome DevTools CPU profile', url: 'https://developer.chrome.com/docs/devtools/performance/' },
      { label: ' clinic.js', url: 'https://clinicjs.org/' },
    ],
  },
  scaling: {
    extraMinutes: 14,
    scenario:
      '服务从 2 个实例扩到 10 个后，数据库连接数爆掉，限流器也失效，因为计数存在进程内存。WebSocket 用户被随机分配到不同实例，房间消息丢失。团队发现“加实例”并没有线性提升吞吐，反而让尾延迟更差。',
    troubleshooting: [
      {
        symptom: '扩容后数据库连接耗尽',
        likelyCause: '每实例连接池独立计算，总连接数超过数据库上限',
        action: '按实例数重算连接池，使用外部连接池或限制总连接',
      },
      {
        symptom: '限流/会话/房间状态不一致',
        likelyCause: '状态存在单进程内存',
        action: '迁移到 Redis/数据库或使用粘性会话与共享广播',
      },
      {
        symptom: '扩容后吞吐不升反降',
        likelyCause: '共享瓶颈在数据库、锁或下游，实例只是增加竞争',
        action: '先定位瓶颈，优化查询/批处理/缓存，再做水平扩展',
      },
      {
        symptom: '滚动发布时大量 5xx',
        likelyCause: '没有优雅停机、readiness 或连接排空',
        action: '配置 preStop、readiness、优雅关闭和连接 draining',
      },
    ],
    checklist: [
      '明确应用是无状态还是有状态，状态存在哪里',
      '按实例数计算数据库、Redis 和下游连接预算',
      '限流、会话、任务锁使用共享存储或网关能力',
      'WebSocket/实时功能设计广播与房间路由',
      '扩容前先确认没有单点共享瓶颈',
      '配置 readiness、preStop、优雅停机和连接排空',
      '用多实例压测验证会话、限流和任务不重复',
      '监控每实例与全局的吞吐、延迟和错误率',
    ],
    exercises: [
      {
        question:
          '为什么把连接池从 20 调到 100 可能让系统更慢？应如何计算总连接预算？',
        hint: '数据库并发、上下文切换、内存、排队。',
        answer:
          '数据库能有效并行执行的查询有限，过多连接会增加上下文切换、内存和锁竞争，反而降低吞吐。总预算 = 每实例池大小 × 实例数 + 迁移/运维连接，必须小于数据库 max_connections 并留余量；再通过压测找最佳值。',
      },
      {
        question:
          '一个多实例 WebSocket 服务要保证同一房间消息送达所有成员，需要哪些组件？',
        hint: '共享发布订阅、房间路由、断线重连、幂等。',
        answer:
          '需要共享的发布订阅（如 Redis Pub/Sub 或消息队列）把消息广播到所有实例，实例维护本地连接与房间映射；客户端断线重连后重新订阅并拉取遗漏消息。还要处理重复投递、顺序和实例故障，消息应带 id 便于去重。',
      },
    ],
    references: [
      { label: 'Node.js cluster', url: 'https://nodejs.org/api/cluster.html' },
      { label: 'PostgreSQL 连接与并发', url: 'https://www.postgresql.org/docs/current/runtime-config-connection.html' },
      { label: 'Twelve-Factor 进程', url: 'https://12factor.net/processes' },
    ],
  },
}
