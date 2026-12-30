import type { LessonDeepDive } from '@/types/content'

export const productionDeepDives: Record<string, LessonDeepDive> = {
  'graceful-shutdown': {
    extraMinutes: 14,
    scenario:
      '每次发布都有少量 502。排查发现 Pod 收到 SIGTERM 后立即退出，正在处理的请求被截断；worker 也被同时杀死，队列任务停在 running 状态再也没人处理。另一个服务在关闭时数据库连接池已释放，但后台定时器还在查询，产生大量错误日志。',
    troubleshooting: [
      {
        symptom: '发布时出现少量 502/连接重置',
        likelyCause: '进程退出前没有停止接收流量和排空请求',
        action: '先 readiness 失败，等待负载均衡更新，再关闭服务器并等待在途请求',
      },
      {
        symptom: '队列任务永久停留在 running',
        likelyCause: 'worker 被强制杀死，没有租约或恢复机制',
        action: '任务带租约与心跳，崩溃后过期重领；关闭时停止领取并等待在途任务',
      },
      {
        symptom: '关闭过程中报连接池已关闭',
        likelyCause: '关闭顺序错误，后台任务仍在使用连接',
        action: '按依赖逆序关闭：停止新任务、等待在途、关闭服务器、关闭数据库/队列',
      },
      {
        symptom: '关闭时间超过平台宽限期被 SIGKILL',
        likelyCause: '没有超时预算或长任务未取消',
        action: '设置关闭截止时间，取消可取消任务，超时后记录并强制退出',
      },
    ],
    checklist: [
      '区分 liveness 与 readiness，关闭时先让 readiness 失败',
      '配置 preStop 或传播延迟，给负载均衡更新时间',
      '跟踪在途请求，停止接收后等待完成',
      'worker 停止领取新任务，等待或安全释放在途任务',
      '按依赖逆序关闭数据库、缓存和消息连接',
      '设置关闭总预算，超时记录未完成任务并退出',
      '重复信号只触发一次关闭流程',
      '在预发环境演练滚动发布和强制终止',
    ],
    exercises: [
      {
        question:
          '为什么只监听 SIGTERM 并调用 `server.close()` 还不够？还需要处理哪些连接和任务？',
        hint: 'keep-alive、WebSocket、后台任务、连接池。',
        answer:
          '`server.close()` 只停止新连接并等待普通 HTTP 连接，keep-alive 空闲连接、WebSocket、流式响应和后台任务仍可能存活。需要主动关闭空闲连接、通知实时连接、停止定时器和队列领取、等待在途任务，最后关闭数据库与缓存，并设置总超时。',
      },
      {
        question:
          'Kubernetes 中 preStop 与应用优雅关闭如何配合？如果 preStop 时间太短会发生什么？',
        hint: 'Endpoint 更新、SIGTERM、排空、宽限期。',
        answer:
          'preStop 先给 Endpoint/负载均衡时间停止转发，随后发送 SIGTERM，应用再停止接收并排空。preStop 太短会导致流量尚未切换完成就关闭，出现 502；太长会拖慢发布。两者之和应小于 terminationGracePeriodSeconds，并留出排空余量。',
      },
    ],
    references: [
      { label: 'Kubernetes Pod 生命周期', url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/' },
      { label: 'Node.js server.close', url: 'https://nodejs.org/api/http.html#serverclosecallback' },
      { label: '优雅停机模式', url: 'https://learn.microsoft.com/azure/architecture/patterns/graceful-shutdown' },
    ],
  },
  deploy: {
    extraMinutes: 15,
    scenario:
      '一次发布把数据库列改名，新旧 Pod 同时运行，旧代码写入失败，错误率飙升。回滚镜像后仍然失败，因为迁移已经删除了旧列。另一个团队把 `.env` 打进镜像，密钥随镜像层泄露；构建还依赖 `latest` 基础镜像，某天构建结果突然变化。',
    troubleshooting: [
      {
        symptom: '滚动发布期间新旧版本都报错',
        likelyCause: '数据库迁移不向后兼容，旧代码无法读写',
        action: '采用扩展-收缩：先加新列/双写，再切读，最后删除旧列',
      },
      {
        symptom: '回滚镜像后服务仍不可用',
        likelyCause: '数据库已做破坏性变更',
        action: '迁移与代码解耦，保留回滚窗口，破坏性变更延迟到下个版本',
      },
      {
        symptom: '镜像包含密钥或构建不可复现',
        likelyCause: '复制 `.env`、使用 latest 标签、未锁定依赖',
        action: '密钥运行时注入，基础镜像锁 digest，`npm ci` 并使用 lockfile',
      },
      {
        symptom: '发布后配置错误导致启动失败',
        likelyCause: '启动时未校验配置，或环境变量缺失',
        action: '启动即校验必需配置并 fail fast，发布前做配置差异检查',
      },
    ],
    checklist: [
      '构建可复现：锁定 Node、依赖、基础镜像 digest',
      '镜像多阶段构建，运行阶段非 root、只含产物和生产依赖',
      '密钥通过 Secret 注入，不进入镜像和 Git',
      '启动时校验配置，缺失或非法立即失败',
      '迁移作为独立步骤，向后兼容，采用扩展-收缩',
      '发布策略支持滚动/蓝绿，并有明确回滚开关',
      '健康检查、指标、日志和告警在发布前就绪',
      '每次发布有 checklist、影响评估和事后复盘',
    ],
    exercises: [
      {
        question:
          '为什么“先删旧列再部署新代码”在滚动发布中必然出问题？请给出安全的列改名步骤。',
        hint: '新旧并存、双写、回填、切换、清理。',
        answer:
          '滚动期间旧实例仍在写旧列，删除后旧代码失败。安全步骤：先加新列并双写，回填历史数据，切换读路径到新列，确认无旧版本后再停止写旧列，最后在后续版本删除旧列。每一步都可独立回滚。',
      },
      {
        question:
          '一个服务启动时读取 12 个环境变量。怎样设计配置校验和密钥注入，避免“配置错误导致一半实例启动失败”？',
        hint: 'schema、fail fast、预检、Secret、分环境。',
        answer:
          '用 schema 在启动时校验类型、范围和必填项，缺失即失败并输出明确字段名；CI/CD 在部署前做配置预检和差异对比；密钥由 Secret 管理器注入，不写入镜像；分环境模板化并限制权限，发布时逐步放量观察。',
      },
    ],
    references: [
      { label: 'Docker 多阶段构建', url: 'https://docs.docker.com/build/building/multi-stage/' },
      { label: 'Twelve-Factor 配置', url: 'https://12factor.net/config' },
      { label: 'Kubernetes 滚动更新', url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-update-deployment' },
    ],
  },
}
