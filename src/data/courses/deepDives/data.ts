import type { LessonDeepDive } from '@/types/content'

export const dataDeepDives: Record<string, LessonDeepDive> = {
  'postgres-sql': {
    extraMinutes: 14,
    scenario:
      '任务列表接口在数据量到 300 万后从 30ms 变成 3s。开发环境只有几千行，所以一直没发现。`EXPLAIN` 显示全表扫描加外部排序；另一个查询因为类型不匹配导致索引失效，参数是字符串而列是整数。',
    troubleshooting: [
      {
        symptom: '查询随数据量线性变慢',
        likelyCause: '缺少合适索引、索引失效或全表扫描',
        action: '用 `EXPLAIN (ANALYZE, BUFFERS)` 看实际计划，按过滤和排序键建立复合索引',
      },
      {
        symptom: '建了索引但查询仍不走',
        likelyCause: '类型不匹配、函数包裹列、隐式转换或统计信息过期',
        action: '保持参数类型一致，避免 `WHERE lower(col) = ...`，更新统计信息并检查索引定义',
      },
      {
        symptom: '连接池耗尽或等待飙升',
        likelyCause: '慢查询长期占用连接，或连接数超过数据库承载',
        action: '设置语句超时，优化慢查询，按实例数计算连接预算并加监控',
      },
      {
        symptom: '分页查询越来越慢',
        likelyCause: '大 offset 扫描，或排序字段无索引',
        action: '使用游标分页并为排序键建立索引，避免深 offset',
      },
    ],
    checklist: [
      '所有高频过滤、排序和连接字段都有明确索引策略',
      '用 `EXPLAIN (ANALYZE, BUFFERS)` 验证真实执行计划',
      '避免在索引列上使用函数或隐式类型转换',
      '为查询设置 statement timeout，防止慢查询拖垮连接池',
      '连接池大小按实例数和数据库上限计算，不是越大越好',
      '监控慢查询、连接等待、锁等待和缓存命中率',
      '写迁移时为大数据表考虑并发建索引和回填策略',
      '用真实规模数据做查询验收，不能只看开发库',
    ],
    exercises: [
      {
        question:
          '一个查询按 `tenant_id` 过滤、按 `created_at DESC` 排序并取 20 条。应该建什么索引？为什么单列索引不够？',
        hint: '复合索引、选择性、排序。',
        answer:
          '建 `(tenant_id, created_at DESC)` 复合索引，让过滤和排序在同一个索引内完成。单列 `tenant_id` 索引仍需排序，单列 `created_at` 索引则要扫描大量其他租户数据。若还有稳定分页需求，可加入 `id` 作为第三列。',
      },
      {
        question:
          '为什么 `WHERE id = $1` 在 `id` 是整数时传入字符串可能导致索引失效？如何避免？',
        hint: '参数类型、驱动转换、执行计划。',
        answer:
          'PostgreSQL 可能把列隐式转换为文本进行比较，导致无法使用整数索引。应在应用层把参数转换为整数，或在 SQL 中显式 `$1::int`，并检查执行计划确认使用 Index Scan；同时用类型化查询层减少这类错误。',
      },
    ],
    references: [
      { label: 'PostgreSQL 索引', url: 'https://www.postgresql.org/docs/current/indexes.html' },
      { label: 'EXPLAIN 文档', url: 'https://www.postgresql.org/docs/current/sql-explain.html' },
      { label: 'PostgreSQL 性能提示', url: 'https://www.postgresql.org/docs/current/performance-tips.html' },
    ],
  },
  transactions: {
    extraMinutes: 15,
    scenario:
      '库存扣减接口在并发下出现超卖。代码先 `SELECT` 库存，再在应用里判断，最后 `UPDATE`。两个请求同时读到 1，都判断可以扣减，最终库存变成 -1。另一个事务因为等待锁太久被数据库终止，但应用仍然继续执行后续写操作。',
    troubleshooting: [
      {
        symptom: '并发下超卖或丢失更新',
        likelyCause: '读后写没有锁或版本检查，隔离级别不足',
        action: '使用 `UPDATE ... WHERE stock >= n` 原子扣减，或行锁/乐观锁版本号',
      },
      {
        symptom: '死锁频繁出现',
        likelyCause: '多个事务以不同顺序锁定多行',
        action: '统一加锁顺序，缩短事务，捕获死锁并按幂等策略重试',
      },
      {
        symptom: '事务超时后仍继续写',
        likelyCause: '错误被吞掉，或未在失败后回滚并停止后续语句',
        action: '检查每条语句结果，异常立即 rollback，事务边界内不做慢外部调用',
      },
      {
        symptom: '长事务导致 vacuum 延迟和锁等待',
        likelyCause: '事务中调用外部 API、等待用户输入或处理大文件',
        action: '缩短事务，只包住必要的数据库操作，外部调用移到事务外',
      },
    ],
    checklist: [
      '明确每个事务的边界，只包含必要的数据库操作',
      '优先使用原子 SQL 或行锁，不依赖应用层读后判断',
      '为乐观锁保存版本号并在更新时检查影响行数',
      '统一多行加锁顺序，捕获死锁并安全重试',
      '事务失败必须回滚，且停止后续依赖该事务的写操作',
      '不在事务中调用外部 HTTP、发消息或等待用户',
      '为隔离级别和重试策略写并发测试',
      '监控锁等待、死锁、事务时长和回滚率',
    ],
    exercises: [
      {
        question:
          '库存扣减如何用一条 SQL 保证不超卖？如果更新影响 0 行，应用应返回什么？',
        hint: '条件更新、影响行数、409。',
        answer:
          '使用 `UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1`，数据库在行锁下原子判断并扣减。影响 0 行说明库存不足或商品不存在，应返回 409 或 422 的明确业务错误，而不是静默成功。',
      },
      {
        question:
          '为什么“先查询余额，再插入扣款记录”在默认隔离级别下仍可能出错？给出两种修复方式。',
        hint: '竞态、行锁、条件更新、串行化。',
        answer:
          '两个事务可能同时读到相同余额并各自插入扣款。可以用 `SELECT ... FOR UPDATE` 锁住账户行，或使用条件更新 `UPDATE accounts SET balance = balance - n WHERE balance >= n` 检查影响行数。更高隔离级别可减少竞态，但仍需处理序列化失败重试。',
      },
    ],
    references: [
      { label: 'PostgreSQL 事务隔离', url: 'https://www.postgresql.org/docs/current/transaction-iso.html' },
      { label: 'PostgreSQL 显式锁', url: 'https://www.postgresql.org/docs/current/explicit-locking.html' },
      { label: 'MVCC 介绍', url: 'https://www.postgresql.org/docs/current/mvcc-intro.html' },
    ],
  },
  'cache-queue': {
    extraMinutes: 14,
    scenario:
      '商品详情接口加了 Redis 缓存，热点失效瞬间数据库被打到 100% CPU。另一个后台任务用 `SELECT ... LIMIT 10` 轮询，多个 worker 经常拿到同一批任务，导致重复发邮件。缓存和数据库的一致性也让客服看到旧价格。',
    troubleshooting: [
      {
        symptom: '缓存失效瞬间数据库被打满',
        likelyCause: '热点 key 同时失效，大量请求回源',
        action: '使用互斥锁/单飞、逻辑过期、随机 TTL 和预热，限制回源并发',
      },
      {
        symptom: '多个 worker 重复处理同一任务',
        likelyCause: '普通 SELECT 没有行锁，或任务状态更新非原子',
        action: '使用 `FOR UPDATE SKIP LOCKED` 原子领取，更新状态时检查 worker 与租约',
      },
      {
        symptom: '缓存与数据库数据不一致',
        likelyCause: '更新数据库后删除缓存失败，或并发读写顺序错乱',
        action: '先写数据库再删缓存，使用版本号/事件补偿，接受短暂不一致并设置 TTL',
      },
      {
        symptom: '缓存内存持续增长或命中率下降',
        likelyCause: '无上限写入、key 设计不合理、TTL 过长',
        action: '设置 maxmemory 与淘汰策略，按业务分层 TTL，监控命中率和 eviction',
      },
    ],
    checklist: [
      '明确缓存是读穿、写穿还是旁路，接受何种一致性',
      '热点 key 使用单飞/互斥，避免缓存击穿',
      'TTL 加随机抖动，防止大量 key 同时过期',
      '缓存值带版本或时间戳，便于失效和排查',
      '队列任务领取使用行锁或原子操作，保证只有一个执行者',
      '任务处理必须幂等，失败可重试，超过上限进入死信',
      '限制队列深度和重试次数，避免无限堆积',
      '监控缓存命中率、回源 QPS、队列延迟和死信数量',
    ],
    exercises: [
      {
        question:
          '为什么“更新数据库后删除缓存”仍可能读到旧值？描述一个竞态并给出缓解方案。',
        hint: '读写交错、删除失败、延迟双删、版本号。',
        answer:
          '读请求在数据库更新前读到旧值，更新事务提交并删除缓存后，读请求才把旧值写回缓存，形成长期脏数据。可延迟双删、用版本号拒绝旧值回填、通过 binlog/事件补偿删除，并设置 TTL 兜底；关键是承认短暂不一致并让它可收敛。',
      },
      {
        question:
          '`FOR UPDATE SKIP LOCKED` 为什么适合任务队列？它不能解决什么问题？',
        hint: '并发领取、锁范围、任务幂等、长任务。',
        answer:
          '它让每个 worker 跳过已被锁定的行，原子领取不同任务，避免重复。它不能保证任务只执行一次：worker 崩溃后任务可能被重新领取，因此处理逻辑必须幂等；也不能解决长任务租约续期、队列公平性和死信策略，需要额外设计。',
      },
    ],
    references: [
      { label: 'PostgreSQL SKIP LOCKED', url: 'https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE' },
      { label: 'Redis 缓存模式', url: 'https://redis.io/docs/latest/develop/clients/patterns/' },
      { label: 'AWS 缓存最佳实践', url: 'https://aws.amazon.com/caching/best-practices/' },
    ],
  },
}
