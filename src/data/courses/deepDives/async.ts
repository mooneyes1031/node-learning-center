import type { LessonDeepDive } from '@/types/content'

export const asyncDeepDives: Record<string, LessonDeepDive> = {
  'event-loop': {
    extraMinutes: 14,
    scenario:
      '一个订单服务在黑五期间 P99 从 80ms 升到 4s。CPU 只有 40%，数据库连接池也没满，但日志里所有请求都在排队。最终发现促销规则用 `JSON.parse` 解析了一个 8MB 的配置，并且每次请求都同步读取同一文件；事件循环被反复占满，I/O 完成回调没有机会执行。',
    troubleshooting: [
      {
        symptom: 'CPU 不高但延迟持续升高，健康检查间歇超时',
        likelyCause: '主线程被同步任务或大量微任务占住，I/O 回调排队',
        action: '采集 event loop delay 直方图与 CPU profile，定位同步热点，限制微任务递归',
      },
      {
        symptom: '`setTimeout(fn, 0)` 实际延迟几百毫秒',
        likelyCause: '事件循环各阶段被长任务阻塞，或定时器数量过多',
        action: '拆分长任务，使用 `setImmediate` 让出轮次，合并高频定时器',
      },
      {
        symptom: '请求处理中 `await` 之后状态被其他请求改写',
        likelyCause: '把共享可变对象放在模块级，跨越 await 产生竞态',
        action: '每次请求创建独立上下文，避免在 await 前后依赖可变全局状态',
      },
      {
        symptom: '进程退出时仍有任务未完成',
        likelyCause: '未清理的 timer、socket 或未处理的 Promise 让事件循环保持活跃',
        action: '记录活跃句柄，关闭时清理 timer 与连接，使用 `unref` 处理非关键句柄',
      },
    ],
    checklist: [
      '能画出 timers、pending callbacks、poll、check、close 五个阶段与微任务清空时机',
      '知道 `process.nextTick` 先于 Promise 微任务，且递归会饿死 I/O',
      '理解 `setTimeout(0)` 不是立即执行，`setImmediate` 在 poll 之后运行',
      '不在请求路径执行同步文件读取、同步加密和大 JSON 解析',
      '为长任务设置时间预算，超过 50ms 就考虑拆分或移入 Worker',
      '监控 event loop delay 的 P99，而不是只看平均值',
      '在测试中覆盖定时器、取消和进程关闭场景，避免悬挂句柄',
      '用 `--trace-event-categories` 或诊断报告验证阶段性阻塞',
    ],
    exercises: [
      {
        question:
          '一段代码在 `for` 循环里连续 `await` 1000 次数据库查询。它为什么会比一次性批量查询慢一个数量级？如何改写？',
        hint: '往返次数、连接占用、事件循环轮次。',
        answer:
          '每次 await 都要一次网络往返并释放/重新获取连接上下文，1000 次串行往返把延迟累加，还长期占用连接。应改为单次批量查询或 `Promise.all` 受控并发（如 10 路），并确认数据库能承受并发数；对必须串行的场景用事务或游标批处理。',
      },
      {
        question:
          '为什么在请求处理函数里写 `while (Date.now() - start < 100)` 做限流等待是危险的？给出替代方案。',
        hint: '忙等待、事件循环、定时器。',
        answer:
          '忙等待会占满主线程，期间所有请求、定时器和 I/O 回调都无法推进，等于让整个进程停摆。应使用异步 `setTimeout` 或基于时间轮的限流器，并设置队列上限；更好的做法是直接快速失败返回 429，而不是让请求排队等待。',
      },
    ],
    references: [
      { label: 'Node.js 事件循环', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick' },
      { label: 'Don’t Block the Event Loop', url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop' },
      { label: 'perf_hooks 事件循环延迟', url: 'https://nodejs.org/api/perf_hooks.html#monitoring-event-loop-delay' },
    ],
  },
  'promises-async': {
    extraMinutes: 13,
    scenario:
      '一个聚合接口并行请求用户、订单和优惠券三个下游。上线后发现偶尔返回不完整数据：某个下游超时后，代码仍然用 `Promise.all` 的结果继续渲染。另一个接口在客户端断开后仍继续跑完 30 秒的任务，浪费了大量连接和配额。',
    troubleshooting: [
      {
        symptom: '一个下游失败导致整个聚合接口 500',
        likelyCause: '使用 `Promise.all` 却没有区分必需依赖和可选依赖',
        action: '必需依赖用 `Promise.all`，可选依赖用 `allSettled` 并提供降级值',
      },
      {
        symptom: '客户端断开后任务仍在执行',
        likelyCause: '没有传递 `AbortSignal`，下游请求无法取消',
        action: '从请求上下文创建 AbortController，透传到 fetch 和数据库查询',
      },
      {
        symptom: '并发请求过多导致下游限流或连接池耗尽',
        likelyCause: '无上限 `Promise.all` 或递归并发',
        action: '使用信号量或分批并发，限制单请求与全局并发数',
      },
      {
        symptom: '未处理的 Promise 拒绝让进程崩溃',
        likelyCause: '事件回调里调用异步函数但没有 catch，或忘记 await',
        action: '统一 `unhandledRejection` 策略，事件处理器包裹错误边界，lint 检查浮动 Promise',
      },
    ],
    checklist: [
      '区分 `Promise.all`、`allSettled`、`race`、`any` 的失败语义',
      '所有外部调用都设置超时，并支持 `AbortSignal`',
      '为并发设置上限，避免瞬间打满连接池或下游配额',
      '在 `finally` 中释放资源，不依赖成功路径清理',
      '避免在循环中串行 await 可并行的独立操作',
      '为部分失败设计降级数据和可观测的失败计数',
      '确保错误对象保留 cause 和上下文，不吞掉原始堆栈',
      '测试客户端取消、下游超时和部分成功三种路径',
    ],
    exercises: [
      {
        question:
          '聚合接口需要用户信息（必需）、推荐列表（可选）、广告（可选）。请说明并发策略与失败处理。',
        hint: '必需与可选分离，超时预算，降级。',
        answer:
          '用 `Promise.all` 等待用户信息，同时用带超时的 `allSettled` 获取推荐和广告；用户失败直接返回错误，推荐或广告失败返回空数组并记录指标。整体设置一个总预算，超时后取消未完成请求，避免尾延迟拖垮接口。',
      },
      {
        question:
          '为什么 `try { await fetch(url) } catch {}` 不能保证请求被取消？如何让取消真正传播？',
        hint: 'AbortController、signal、底层连接。',
        answer:
          'catch 只是吞掉错误，请求仍在进行。需要创建 `AbortController`，把 `signal` 传给 fetch 及下游客户端，在超时或客户端断开时调用 `abort()`；底层适配器必须尊重 signal 才会真正关闭连接。还要在 finally 清理监听器。',
      },
    ],
    references: [
      { label: 'Promise 指南', url: 'https://developer.mozilla.org/docs/Web/JavaScript/Guide/Using_promises' },
      { label: 'AbortController', url: 'https://developer.mozilla.org/docs/Web/API/AbortController' },
      { label: 'Node.js fetch', url: 'https://nodejs.org/api/globals.html#fetch' },
    ],
  },
  streams: {
    extraMinutes: 14,
    scenario:
      '文件导出服务最初用 `readFile` 读取 200MB 报表再压缩返回。并发 5 个请求后 RSS 冲到 4GB，容器被 OOM kill。改成流之后，又出现下载文件末尾缺失：错误处理里直接 `res.end()`，没有等待 `pipeline` 完成，也没有处理客户端中断。',
    troubleshooting: [
      {
        symptom: '大文件导出时内存暴涨或 OOM',
        likelyCause: '一次性读取整个文件或把流 concat 成 Buffer',
        action: '使用 `pipeline` 连接读写流，保持背压，限制并发导出数',
      },
      {
        symptom: '下载文件不完整或出现截断',
        likelyCause: '未等待 pipeline 完成、错误时提前结束响应',
        action: 'await pipeline，错误时销毁流并返回明确状态，不要在半途写 JSON',
      },
      {
        symptom: '客户端断开后服务器继续读文件',
        likelyCause: '没有监听请求中断并销毁源流',
        action: '监听 `close`/`aborted`，调用 `destroy()`，在 pipeline 中传播错误',
      },
      {
        symptom: '压缩后文件损坏或编码错误',
        likelyCause: '文本流与二进制流混用，或错误设置 encoding',
        action: '二进制链路保持 Buffer，文本明确 utf8，校验 Content-Encoding 与长度',
      },
    ],
    checklist: [
      '默认为大文件使用流，只有明确小文件才整体读取',
      '使用 `stream/promises` 的 `pipeline`，不要手写 pipe 错误处理',
      '理解 highWaterMark 与背压，不把慢消费者问题掩盖成内存增长',
      '处理客户端中断、源文件不存在和目标写入失败',
      '为上传设置大小上限，为下载设置超时与并发上限',
      '需要转换时使用 `Transform`，并保留错误上下文',
      '测试空文件、超大文件、网络中断和压缩场景',
      '监控活跃流数量、句柄和 RSS，定位泄漏',
    ],
    exercises: [
      {
        question:
          '为什么 `source.pipe(gzip).pipe(res)` 在源流出错时可能让响应永久挂起？`pipeline` 如何改善？',
        hint: '错误不会自动传播、目标流未结束。',
        answer:
          '`pipe` 不会自动把源错误传给目标，也不会在所有流之间统一销毁，源出错时响应可能既不结束也不报错。`pipeline` 会监听所有流的 error 与 close，任一环节失败就销毁其余流并 reject，配合 await 可以返回统一错误。',
      },
      {
        question:
          '一个 CSV 导入接口要求逐行校验并写入数据库。怎样设计才能既有背压又不在单行失败时丢掉整批上下文？',
        hint: 'Transform、批处理、错误策略。',
        answer:
          '用 `readline` 或 CSV Transform 逐行解析，校验失败记录行号和原因；通过有界批次写入数据库，await 批次完成形成背压。定义错误策略：可跳过行累计报告，致命错误则中止并回滚当前事务。最后输出成功/失败统计，而不是静默吞掉。',
      },
    ],
    references: [
      { label: 'Node.js Stream', url: 'https://nodejs.org/api/stream.html' },
      { label: 'stream.pipeline', url: 'https://nodejs.org/api/stream.html#streampipelinesource-transforms-destination-callback' },
      { label: 'Backpressuring in Streams', url: 'https://nodejs.org/en/learn/modules/backpressuring-in-streams' },
    ],
  },
  'timers-workers': {
    extraMinutes: 13,
    scenario:
      '图片处理服务在请求里用 `sharp` 同步生成 20 张缩略图，单次耗时 1.8 秒。并发上来后所有请求互相拖慢，健康检查开始失败。团队先加机器，成本翻倍仍然不够；真正的问题是 CPU 密集任务和 Web 请求共享同一个事件循环。',
    troubleshooting: [
      {
        symptom: '图片/PDF 处理时所有接口变慢',
        likelyCause: 'CPU 密集任务占用主线程',
        action: '迁移到 Worker Thread 或独立工作进程，限制并发并设置队列',
      },
      {
        symptom: 'Worker 频繁重启或内存持续增长',
        likelyCause: '每个任务创建 Worker、未终止、未释放大 Buffer',
        action: '复用 Worker 池，任务结束转移/释放内存，设置最大任务数与回收策略',
      },
      {
        symptom: '定时任务重复执行或漏执行',
        likelyCause: '多实例各自跑 cron，或进程重启丢失内存定时器',
        action: '使用带锁的持久化调度器/队列，确保同一任务只有一个执行者',
      },
      {
        symptom: '`setInterval` 回调堆积',
        likelyCause: '回调执行时间超过间隔，异步任务未防重入',
        action: '改用递归 `setTimeout` 或加运行锁，确保上一轮结束后再调度',
      },
    ],
    checklist: [
      '区分 I/O 密集与 CPU 密集，后者不放在请求主线程',
      'Worker 池设置并发上限、任务超时和优雅退出',
      '跨进程定时任务使用数据库锁或专用调度服务',
      '`setInterval` 回调必须防重入，记录执行时长和跳过次数',
      '避免在 Worker 与主线程间传递巨大对象，优先转移 ArrayBuffer',
      '为长任务提供取消与进度，避免用户重复提交',
      '监控 Worker 利用率、队列深度和任务失败率',
      '进程关闭时停止接收新任务并等待在途任务完成',
    ],
    exercises: [
      {
        question:
          '为什么用 `cluster` 启动 8 个 Web 进程并不能自动解决 CPU 密集接口的问题？还需要做什么？',
        hint: '请求分发、单请求仍占满一个核、队列。',
        answer:
          'cluster 只是让多个进程共享端口，单个 CPU 密集请求仍会占满其中一个进程的事件循环，而且负载均衡可能把更多请求分给已经繁忙的进程。需要把重任务拆到独立 Worker/队列，限制并发，并为 Web 进程保留处理健康检查和轻请求的余量。',
      },
      {
        question:
          '设计一个每天凌晨执行的报表任务，要求多副本部署下不重复执行、失败可重试。给出关键机制。',
        hint: '持久化调度、租约、幂等。',
        answer:
          '把调度信息存入数据库或队列，使用行锁/租约选出唯一执行者，任务带唯一业务键保证幂等；执行中定期续租，进程崩溃后租约过期由其他副本接管；失败按退避重试并记录尝试次数，超过上限进入死信并告警。',
      },
    ],
    references: [
      { label: 'Worker threads', url: 'https://nodejs.org/api/worker_threads.html' },
      { label: 'Node.js timers', url: 'https://nodejs.org/api/timers.html' },
      { label: 'Cluster', url: 'https://nodejs.org/api/cluster.html' },
    ],
  },
}
