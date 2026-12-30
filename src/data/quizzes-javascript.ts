import type { QuizQuestion } from '@/types/content'

export const javascriptQuizQuestions: QuizQuestion[] = [
  {
    id: 'j1',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '入门',
    prompt:
      '下面代码输出什么？`const input = { minPrice: 0, keyword: "" }; console.log(input.minPrice ?? 100, input.keyword || "全部")`',
    options: [
      { id: 'a', text: '`100 全部`' },
      { id: 'b', text: '`0 全部`' },
      { id: 'c', text: '`0` 和空字符串' },
      { id: 'd', text: '`100` 和空字符串' },
    ],
    correct: ['b'],
    explanation:
      '`??` 只在左侧是 `null` 或 `undefined` 时取默认值，所以 `0 ?? 100` 保留 0；`||` 会把空字符串当作假值，所以 `"" || "全部"` 得到“全部”。这也说明“有没有值”和“是不是假值”要分开判断。',
  },
  {
    id: 'j2',
    moduleId: 'javascript',
    type: 'multiple',
    difficulty: '入门',
    prompt: '关于 JavaScript 的相等比较与空值，哪些说法是正确的？（多选）',
    options: [
      { id: 'a', text: '`===` 不进行隐式类型转换，`1 === "1"` 为 false' },
      { id: 'b', text: '`NaN === NaN` 为 true' },
      { id: 'c', text: '`null == undefined` 为 true，但 `null === undefined` 为 false' },
      { id: 'd', text: '空数组 `[]` 在条件判断中是真值，空字符串 `""` 是假值' },
    ],
    correct: ['a', 'c', 'd'],
    explanation:
      '严格相等不做类型转换；`NaN` 不等于任何值，包括自身，应使用 `Number.isNaN` 判断。宽松相等把 `null` 和 `undefined` 视为相等，但严格相等仍区分类型。数组和对象都是真值，不能靠 `Boolean([])` 判断数组是否为空。',
  },
  {
    id: 'j3',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '入门',
    prompt:
      '把对象方法 `const fn = store.flush` 单独取出后传给 `setTimeout(fn, 0)`，最可能导致什么问题？',
    options: [
      { id: 'a', text: '`flush` 被调用时丢失原来的 `this`，严格模式下变为 `undefined`' },
      { id: 'b', text: '`flush` 会被自动复制成箭头函数' },
      { id: 'c', text: '`store` 会被自动冻结，后面的修改都失效' },
      { id: 'd', text: '`setTimeout` 会忽略该回调，不执行任何代码' },
    ],
    correct: ['a'],
    explanation:
      '方法的 `this` 由调用方式决定。`fn` 被当作普通函数调用时前面没有 `store.` 接收者，严格模式下 `this` 是 `undefined`，读实例字段就会报错。应写成 `() => store.flush()` 或 `store.flush.bind(store)`。',
  },
  {
    id: 'j4',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '入门',
    prompt: '下面哪个函数最符合“纯函数”的要求？',
    options: [
      { id: 'a', text: '`function bump(user) { user.age += 1; return user }`' },
      { id: 'b', text: '`function pick(list) { list.sort(); return list[0] }`' },
      { id: 'c', text: '`function logAndReturn(x) { console.log(x); return x }`' },
      { id: 'd', text: '`function add(a, b) { return a + b }`' },
    ],
    correct: ['d'],
    explanation:
      '纯函数对相同输入总是返回相同输出，并且不修改外部状态或入参。`bump` 和 `pick` 都修改了传入的对象或数组；`logAndReturn` 有打印日志的副作用；`add` 只读参数并返回值，不依赖也不改变外部状态。',
  },
  {
    id: 'j5',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '入门',
    prompt:
      '订单数组被页面和统计面板共同引用。要得到按金额从高到低的新数组且不改动原数组，哪种写法最合适？',
    options: [
      { id: 'a', text: '`orders.sort((a, b) => b.amount - a.amount)`' },
      { id: 'b', text: '`orders.reverse().sort((a, b) => b.amount - a.amount)`' },
      { id: 'c', text: '`orders.toSorted((a, b) => b.amount - a.amount)`' },
      { id: 'd', text: '`[...orders].sort()`' },
    ],
    correct: ['c'],
    explanation:
      '`sort` 和 `reverse` 会原地修改共享数组，影响页面与统计面板；`toSorted` 返回新数组且不修改原数组，并显式传入数值比较函数。`[...orders].sort()` 虽然复制了数组，但没有传入比较函数，会按字符串字典序排序数字。',
  },
  {
    id: 'j6',
    moduleId: 'javascript',
    type: 'multiple',
    difficulty: '入门',
    prompt: '关于数组的 `map`、`filter`、`reduce` 与 `sort`，哪些说法正确？（多选）',
    options: [
      { id: 'a', text: '`map` 返回等长新数组，不会修改原数组' },
      { id: 'b', text: '`filter` 返回由满足条件的元素组成的新数组，不修改原数组' },
      { id: 'c', text: '`reduce` 不传初始值且数组为空时会抛 TypeError' },
      { id: 'd', text: '`sort` 不传比较函数时按数值大小排序，也不会修改原数组' },
    ],
    correct: ['a', 'b', 'c'],
    explanation:
      '`map` 把每条映射成新值，`filter` 只保留满足条件的元素，两者都返回新数组且不修改原数组。空数组调用不带初始值的 `reduce` 会因为没有可累加的初始值而抛 `TypeError`；`sort` 会原地修改数组，默认按字符串字典序排序。',
  },
  {
    id: 'j7',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '进阶',
    prompt:
      '`for (let i = 0; i < 3; i += 1) setTimeout(() => console.log(i), 0)` 与把 `let` 换成 `var` 的版本，主要区别是什么？',
    options: [
      { id: 'a', text: '`let` 为每次迭代创建独立绑定，输出 0、1、2；`var` 共享绑定，通常输出三次 3' },
      { id: 'b', text: '`var` 会同步执行 setTimeout 回调，所以先输出 0、1、2' },
      { id: 'c', text: '两者完全一样，只是 `let` 不能用在循环里' },
      { id: 'd', text: '`let` 会让 setTimeout 取消前面的定时器，只留下最后一次' },
    ],
    correct: ['a'],
    explanation:
      '`let` 在 `for` 循环中为每次迭代创建新的绑定，三个回调各自捕获当时的 `i`，输出 0、1、2。`var` 是函数作用域，三个回调共享同一个 `i`，定时器执行时循环已经结束，`i` 为 3，因此输出三次 3。',
  },
  {
    id: 'j8',
    moduleId: 'javascript',
    type: 'multiple',
    difficulty: '进阶',
    prompt: '关于闭包、变量绑定与资源清理，哪些说法正确？（多选）',
    options: [
      { id: 'a', text: '闭包记住的是变量绑定，外层变量重新赋值后闭包也会读到新值' },
      { id: 'b', text: '`for (var i = 0; i < 3; i += 1)` 注册的多个 setTimeout 回调通常共享同一个 `i`' },
      { id: 'c', text: 'debounce 或缓存闭包应提供 `cancel()`、`clear()` 或容量上限，避免一直持有旧状态' },
      { id: 'd', text: '闭包创建时会把外层所有对象完整复制一份，因此不会造成内存滞留' },
    ],
    correct: ['a', 'b', 'c'],
    explanation:
      '闭包保存的是词法环境中的变量绑定，而不是创建瞬间的值快照；`var` 的函数作用域让循环回调共享同一个变量。闭包会延长它引用对象的生命周期，所以定时器、监听器和缓存要能取消或限制容量；闭包不会自动深拷贝外层对象。',
  },
  {
    id: 'j9',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '进阶',
    prompt: '下面哪个做法既能让上层区分“配置不是合法 JSON”，又保留原始语法错误供排查？',
    options: [
      { id: 'a', text: '`throw new ConfigError("配置不是合法 JSON", { cause: error })`' },
      { id: 'b', text: '`console.log(error); return null`' },
      { id: 'c', text: '`catch { return {} }`' },
      { id: 'd', text: '`throw "解析失败"`' },
    ],
    correct: ['a'],
    explanation:
      '抛出具名错误类型并提供 `cause`，调用方能按错误类型处理，日志也能看到原始 `SyntaxError`。只打日志返回 null 或空对象会吞掉错误并混淆“缺失”和“损坏”；抛字符串没有堆栈，也不符合统一的错误处理约定。',
  },
  {
    id: 'j10',
    moduleId: 'javascript',
    type: 'multiple',
    difficulty: '进阶',
    prompt: '关于 JSON 序列化与错误处理，哪些说法正确？（多选）',
    options: [
      { id: 'a', text: '`JSON.parse("null")` 会成功返回 null，所以解析后仍需校验对象结构' },
      { id: 'b', text: '`JSON.stringify` 会忽略对象里的 `undefined`、函数和 Symbol 属性' },
      { id: 'c', text: '遇到循环引用或 BigInt 时，`JSON.stringify` 可能抛出异常' },
      { id: 'd', text: '在 `finally` 里写 `return` 不会影响 try 中的返回值或异常' },
    ],
    correct: ['a', 'b', 'c'],
    explanation:
      '`JSON.parse` 只验证 JSON 语法，`null`、数组和缺字段都需要业务层继续校验。`JSON.stringify` 会忽略 `undefined`、函数和 Symbol 属性，遇到循环引用或 BigInt 会抛错。`finally` 中的 `return` 会覆盖 `try` 的返回值或异常，通常只应在其中做清理。',
  },
  {
    id: 'j11',
    moduleId: 'javascript',
    type: 'multiple',
    difficulty: '进阶',
    prompt: '关于 class 封装与 ESM 模块边界，哪些做法合理？（多选）',
    options: [
      { id: 'a', text: '用私有字段 `#items` 保存内部数组，对外方法返回副本' },
      { id: 'b', text: '把方法作为回调传走时，用箭头函数包装或 `bind` 保留实例 `this`' },
      { id: 'c', text: '把连接数据库、启动服务器等副作用放在模块顶层，方便 import 时自动执行' },
      { id: 'd', text: '相对导入写全 `.js` 扩展名，并用 `import.meta.dirname` 或 `fileURLToPath` 求模块目录' },
    ],
    correct: ['a', 'b', 'd'],
    explanation:
      '私有字段和返回副本能防止外部绕过校验修改内部状态；箭头函数或 `bind` 能固定方法作为回调时的 `this`。ESM 顶层只应定义导出，副作用放到显式的启动函数，否则测试 import 时也会连数据库或启动服务。ESM 相对导入不自动补扩展名，也没有 `__dirname`。',
  },
  {
    id: 'j12',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '进阶',
    prompt:
      '下面代码中第二个 `.then` 为什么收到 `undefined`？`fetchUser(id).then((user) => { fetchOrders(user.id) }).then((orders) => console.log(orders))`',
    options: [
      { id: 'a', text: '因为 `fetchOrders` 必定返回 undefined' },
      { id: 'b', text: '因为 `fetchUser` 没有 catch' },
      { id: 'c', text: '因为第一个 then 的回调没有 `return fetchOrders(user.id)`，返回新 Promise 才能交给下一环等待' },
      { id: 'd', text: '因为 Promise 不能链式调用多个 then' },
    ],
    correct: ['c'],
    explanation:
      '`.then` 回调的返回值决定下一个 Promise 的结果；返回 Promise 时会等待它完成并传递其结果，不写 `return` 时回调返回 undefined，下一环立即收到 undefined，而且 `fetchOrders` 的失败也可能变成无人处理的拒绝。',
  },
  {
    id: 'j13',
    moduleId: 'javascript',
    type: 'multiple',
    difficulty: '进阶',
    prompt: '关于 Promise 组合子与错误传播，哪些说法正确？（多选）',
    options: [
      { id: 'a', text: '`Promise.all` 中任一 Promise 拒绝，结果 Promise 就拒绝' },
      { id: 'b', text: '`Promise.allSettled` 会等待全部 Promise 落定，并逐个返回成功或失败状态' },
      { id: 'c', text: '`Promise.race` 取最先落定的结果，如果它拒绝，race 也会拒绝' },
      { id: 'd', text: '`Promise.any` 在所有输入的 Promise 都拒绝时会成功返回空数组' },
    ],
    correct: ['a', 'b', 'c'],
    explanation:
      '`Promise.all` 适合全部必需的并行依赖，任一失败就整体失败；`allSettled` 等所有结果并逐项报告；`race` 采用最先落定者的状态。`Promise.any` 取最先成功的 Promise，如果全部失败会以 `AggregateError` 拒绝，而不是成功返回空数组。',
  },
  {
    id: 'j14',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '进阶',
    prompt: '批量调用 200 个下游接口时，哪种做法最能同时控制并发、超时和失败影响？',
    options: [
      { id: 'a', text: '在 `for...of` 里逐个 `await`，不需要超时' },
      { id: 'b', text: '直接 `Promise.all(ids.map(fetchOne))`，失败时整批重试' },
      { id: 'c', text: '把所有请求包进 `Promise.race`，超时后不再等待即可' },
      { id: 'd', text: '用固定并发池限制同时请求数，每次请求带 AbortSignal 超时，并逐项记录成功或失败' },
    ],
    correct: ['d'],
    explanation:
      '逐个 `await` 会把独立任务串行化；直接 `Promise.all` 会瞬间放开全部并发，且任一失败拖垮整批；`race` 超时只是不再等待，底层任务仍在跑。固定并发池加每次请求的 `AbortSignal` 超时，并逐项收集结果，才能兼顾速度、下游容量与失败隔离。',
  },
  {
    id: 'j15',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '进阶',
    prompt:
      '`console.log("A"); setTimeout(() => console.log("B"), 0); Promise.resolve().then(() => console.log("C")); (async () => { console.log("D"); await null; console.log("E") })(); console.log("F")` 的输出顺序是什么？',
    options: [
      { id: 'a', text: '`A B C D E F`' },
      { id: 'b', text: '`A D F C E B`' },
      { id: 'c', text: '`A D F B C E`' },
      { id: 'd', text: '`A D C E F B`' },
    ],
    correct: ['b'],
    explanation:
      '同步代码先执行：打印 A；async 函数在第一个 `await` 之前同步执行，打印 D；再打印 F。同步代码结束后清空微任务：先打印 `Promise.then` 的 C，再打印 `await null` 之后的 E。最后事件循环执行定时器宏任务，打印 B。',
  },
  {
    id: 'j16',
    moduleId: 'javascript',
    type: 'single',
    difficulty: '实战',
    prompt: '给待办核心增加文件存储时，哪种做法最符合“状态一致 + 可恢复”？',
    options: [
      { id: 'a', text: '先修改内存中的任务数组，再异步 `writeFile` 覆盖文件，失败就忽略' },
      { id: 'b', text: '`list()` 直接返回内部数组，调用方修改后就能同步保存' },
      { id: 'c', text: '每次写入直接覆盖原文件，崩溃后最多重新手写一份' },
      { id: 'd', text: '返回任务副本；先写临时文件再 `rename` 原子替换，持久化成功后再提交内存状态，失败保留旧状态' },
    ],
    correct: ['d'],
    explanation:
      '返回副本能防止调用方直接污染内部状态；写临时文件再 `rename` 可以避免崩溃留下半截 JSON；先持久化成功再提交内存状态，失败时不会出现“接口报错但内存已改”的不一致。`writeFile` 直接覆盖则可能在中断时损坏文件。',
  },
]
