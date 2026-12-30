import type { Lesson } from '@/types/content'

export const javascriptLessons: Lesson[] = [
  {
    slug: 'js-values',
    moduleId: 'javascript',
    order: 1,
    title: '变量、类型与相等：先学会预测结果',
    summary:
      '先别背语法表：从原始值与引用、let/const、=== 与 ==、null/undefined 和真值规则入手，训练看到一段代码就能先说出结果的直觉。',
    minutes: 13,
    level: '入门',
    tags: ['变量', '类型', '相等判断', '空值处理'],
    objectives: [
      '区分原始类型和对象引用，解释赋值后为什么一边修改会带动另一边',
      '用 === 和显式转换替代 == 的隐式规则，预测常见比较结果',
      '分清 null、undefined 与假值，用 ?? 和 ?. 安全读取可选数据',
    ],
    blocks: [
      {
        type: 'p',
        text: 'JavaScript 的值分成**原始类型**和**对象**两大家族，赋值和比较的很多“怪现象”都来自这个区别：原始值像把内容抄一份，对象像把同一个储物柜的钥匙再配一把。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '先预测，再运行',
          code: `const config = { retries: 0, label: '', note: null }
const alias = config
alias.retries = 3
console.log(config.retries) // 3：同一个对象的两个引用

const snapshot = { ...config }
snapshot.label = 'changed'
console.log(config.label) // ''：只复制第一层，互不影响

console.log(typeof null) // 'object'：历史遗留特例
console.log(0 || 10) // 10
console.log(0 ?? 10) // 0`,
        },
      },
      {
        type: 'h2',
        text: 'let、const 与块级作用域',
      },
      {
        type: 'p',
        text: '`let` 和 `const` 都是块级作用域：花括号结束后就访问不到；`const` 阻止的是“重新给变量赋值”，不是把对象冻住。默认写 `const`，确实要重新赋值时才换成 `let`，这样读代码的人一眼就知道哪些变量会变化。',
      },
      {
        type: 'list',
        items: [
          '**const**：默认选择；不能指向新值，但对象属性、数组元素仍然可以修改。',
          '**let**：只在计数器、循环变量、状态切换等确实需要重新赋值时使用，作用域限制在最近的代码块。',
          '**var**：函数作用域并会提升声明，现代业务代码基本不用，读旧代码时知道它会带来循环闭包问题即可。',
        ],
      },
      {
        type: 'table',
        head: ['写法', '结果', '怎么理解'],
        rows: [
          ['`1 == "1"`', '`true`', '`==` 会先做隐式类型转换再比较'],
          ['`1 === "1"`', '`false`', '`===` 不转换类型，数字和字符串直接不相等'],
          ['`NaN === NaN`', '`false`', '`NaN` 不等于任何值，应使用 `Number.isNaN` 判断'],
          ['`null == undefined`', '`true`', '宽松相等把两者视为同一类“空值”'],
          ['`null === undefined`', '`false`', '类型不同，严格相等不成立'],
          ['`[] == false`', '`true`', '两边被强制转成原始值再比较，不要依赖这种规则'],
        ],
      },
      {
        type: 'h2',
        text: 'null、undefined 与默认值',
      },
      {
        type: 'p',
        text: '“假值”只有 `false`、`0`、`-0`、`0n`、`""`、`null`、`undefined` 和 `NaN`；空数组和空对象都是真值。检查“有没有值”时要区分“缺失”和“合法的 0、false、空字符串”。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '默认值不等于“假值就替换”',
          code: `function readPage(input) {
  const page = input.page ?? 1        // 只有 null/undefined 才用默认值
  const keyword = input.keyword ?? '' // 空字符串是合法输入，保留
  const limit = input.limit || 20     // 如果 limit 可以是 0，就会被误改成 20
  return { page, keyword, limit }
}

const user = { profile: null }
console.log(user.profile?.name) // undefined，不会抛错
const city = user.profile?.address?.city ?? '未填写'`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '空字符串、0、false 都是合法值',
        text: '用 `||` 给默认值时，它们都会被当成“假”而被覆盖。先问自己：这个字段允许 0、空字符串或 false 吗？如果允许，就用 `??` 或显式判断 `=== undefined`。',
      },
      {
        type: 'p',
        text: '空值处理的关键是区分**缺失**和**合法值**：`??` 只在左侧是 `null` 或 `undefined` 时取右边，`||` 会在左侧是任何假值时取右边。输入边界上还要把字符串数字显式转换，再用 `Number.isFinite` 排除 `NaN` 和无限值。',
      },
      {
        type: 'quote',
        text: '写代码前先问一句：这个值可能是 0、空字符串或 false 吗？如果可能，默认值就不能随手写 `||`。',
      },
    ],
    exercise: {
      question:
        '下面代码在 `input.price` 分别为 `0`、`undefined`、`null`、字符串 `"0"` 时会打印什么？如果希望价格允许 0、只有缺失时才用 100，应怎么改？`const price = input.price || 100; console.log(price)`',
      hint: '先列出哪些值会被 `||` 当成假值，再区分缺失、0 和字符串数字。',
      answer:
        '`0` 会打印 100，因为 0 是假值；`undefined` 和 `null` 打印 100；字符串 `"0"` 是真值，所以打印 `"0"`。若 0 合法，应使用 `const raw = input.price; const price = raw == null ? 100 : Number(raw)`，再用 `Number.isFinite(price)` 拒绝 NaN 和非数字。不要用 `||` 把“缺失”和“合法 0”混在一起。',
    },
    deepDive: undefined,
  },
  {
    slug: 'js-functions',
    moduleId: 'javascript',
    order: 2,
    title: '函数、参数与作用域：把逻辑装进可复用的盒子',
    summary:
      '搞清函数声明、函数表达式和箭头函数的差别，掌握默认参数、rest/spread、参数传递与 this 的第一层直觉，并把重复逻辑拆成有名字、可测试的小函数。',
    minutes: 12,
    level: '入门',
    tags: ['函数', '参数', '作用域', '纯函数'],
    objectives: [
      '用函数封装重复逻辑，并区分声明、表达式和箭头函数的适用场景',
      '正确使用默认参数、rest 参数与展开语法，避开 arguments 和隐式全局变量',
      '写出不修改外部状态、同样输入得到同样输出的纯函数',
    ],
    blocks: [
      {
        type: 'p',
        text: '函数把一段逻辑封进一个有名字的盒子，输入参数、输出结果、必要时修改外部状态。封装的意义不是“代码变短”，而是让这段逻辑可以单独命名、复用和测试。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '三种常见写法',
          code: `// 函数声明：会提升，适合作模块内入口
function formatPrice(amount, currency = 'CNY') {
  return currency + ' ' + amount.toFixed(2)
}

// 函数表达式：把函数当作值使用
const double = function (value) {
  return value * 2
}

// 箭头函数：适合回调和单表达式转换，没有自己的 this
const toCents = (yuan) => Math.round(yuan * 100)

console.log(formatPrice(12.5), double(4), toCents(12.5))`,
        },
      },
      {
        type: 'h2',
        text: '参数是怎么传进去的',
      },
      {
        type: 'p',
        text: '调用函数时，参数按值传入：原始值复制一份，对象复制的是“指向同一个对象的引用”。所以函数里改参数的属性会影响外部对象，但重新给参数赋值不会影响外部变量。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '对象参数：改属性与重新赋值不一样',
          code: `function rename(user) {
  user.name = 'B'             // 修改共享对象，外面看得到
  user = { name: 'C' }        // 只是让局部变量指向新对象
}

const person = { name: 'A' }
rename(person)
console.log(person.name) // 'B'

function renamePure(user, name) {
  return { ...user, name }    // 返回新对象，不修改入参
}`,
        },
      },
      {
        type: 'p',
        text: '箭头函数没有自己的 `this`、`arguments` 和 `prototype`，它会从外层词法环境捕获；普通函数和对象方法的 `this` 取决于调用方式。初学阶段最稳的策略是：需要动态 `this` 才不用箭头，否则优先箭头函数和显式参数。',
      },
      {
        type: 'table',
        head: ['写法', '适合用在哪', '要注意'],
        rows: [
          ['函数声明', '需要提升、作为模块内主要逻辑', '同名声明会互相覆盖'],
          ['函数表达式', '把函数作为值传递、按条件创建', '赋值前调用会得到 undefined'],
          ['箭头函数', '数组回调、短工具函数、保留外层 this', '不能当构造函数，没有自己的 arguments'],
          ['对象方法简写', '对象或 class 的行为', '方法被单独传走时 this 会丢失'],
        ],
      },
      {
        type: 'h2',
        text: '用纯函数隔离变化',
      },
      {
        type: 'p',
        text: '纯函数指同样输入总得到同样输出、且不修改外部状态；它不是“数学洁癖”，而是让函数可缓存、可并发、可测试。副作用（写文件、发请求、记日志）应尽量集中到边界，核心逻辑保持纯。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '默认配置别共享，rest 参数收集变长输入',
          code: `// 默认参数是对象时，别把同一个对象直接拿来改
function createRetryOptions(input) {
  const { maxAttempts = 3, baseDelayMs = 200 } = input ?? {}
  return { maxAttempts, baseDelayMs }
}

// rest 参数把所有剩余实参收进新数组
function sum(...numbers) {
  return numbers.reduce((total, value) => total + value, 0)
}

// spread 展开数组，避免 apply 写法
console.log(Math.max(...[3, 9, 4]), sum(1, 2, 3))`,
        },
      },
      {
        type: 'callout',
        tone: 'tip',
        title: '先命名，再拆小',
        text: '一个函数只做一件事：名字能说明“输入什么、做什么、返回什么”。当一个函数需要写三段注释才能解释清楚时，通常可以拆成三个有名字的小函数。',
      },
      {
        type: 'quote',
        text: '函数的价值是隔离变化：让调用方只关心契约，让测试只验证一件确定的事。',
      },
    ],
    exercise: {
      question:
        '写一个 `createRetryOptions(input)`：输入可能是 `undefined`，可能只传 `maxAttempts`，也可能两个字段都传；返回 `{ maxAttempts, baseDelayMs }`，默认值分别是 3 和 200。要求不修改 input，并且空字符串或 0 等非法尝试次数要能被拒绝或修正。',
      hint: '用解构默认值处理缺失，但校验要单独写；先判断 `input` 是否为空。',
      answer:
        '可以先 `const { maxAttempts = 3, baseDelayMs = 200 } = input ?? {}`，再校验：`maxAttempts` 必须是正整数，`baseDelayMs` 必须是非负有限数字，不合法就抛出 `RangeError` 或业务错误。返回新的对象字面量，不修改 `input`。调用 `createRetryOptions()`、`createRetryOptions({ maxAttempts: 5 })` 和 `createRetryOptions({ maxAttempts: 0 })` 分别验证默认、覆盖与非法边界。',
    },
    deepDive: undefined,
  },
  {
    slug: 'js-arrays-objects',
    moduleId: 'javascript',
    order: 3,
    title: '数组与对象方法：用声明式写法处理列表',
    summary:
      '把手写 for 循环升级成 map/filter/reduce/find/some/every，理解浅拷贝与不可变更新，分清 sort/toSorted 和对象展开的边界，写出更短也更容易测试的数据转换。',
    minutes: 14,
    level: '入门',
    tags: ['数组', '对象', 'map/filter/reduce', '不可变更新'],
    objectives: [
      '根据目标选择 map、filter、reduce、find、some、every，而不是所有场景都写 for',
      '用展开、slice/toSorted 和对象展开完成不可变更新',
      '说清浅拷贝的边界，知道嵌套对象修改为什么仍会共享引用',
    ],
    blocks: [
      {
        type: 'p',
        text: '数组方法的价值是**声明式**：你写“要什么”，而不是写“第几个下标、循环几次”。`map` 转换、`filter` 筛选、`reduce` 汇总、`find` 查找、`some/every` 判断，先选对语义，再少写手写循环。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '订单列表：筛选、转换与汇总',
          code: `const orders = [
  { id: 'A1', status: 'paid', amount: 120 },
  { id: 'A2', status: 'cancelled', amount: 80 },
  { id: 'A3', status: 'paid', amount: 60 },
]

const paidIds = orders.filter((order) => order.status === 'paid').map((order) => order.id)
const total = orders
  .filter((order) => order.status === 'paid')
  .reduce((sum, order) => sum + order.amount, 0)
const allPaid = orders.every((order) => order.status === 'paid')
const hasCancelled = orders.some((order) => order.status === 'cancelled')

console.log(paidIds, total, allPaid, hasCancelled)`,
        },
      },
      {
        type: 'table',
        head: ['方法', '返回什么', '典型用途', '会改原数组吗'],
        rows: [
          ['`map`', '等长新数组', '把每条数据转换成展示结构', '不会'],
          ['`filter`', '满足条件的新数组', '按状态、权限或关键字筛选', '不会'],
          ['`reduce`', '任意累计结果', '求和、分组、建立索引对象', '不会'],
          ['`find`', '第一个匹配项或 undefined', '按 id 查一条记录', '不会'],
          ['`some` / `every`', '布尔值', '是否存在 / 是否全部满足', '不会'],
          ['`sort` / `reverse` / `splice`', '通常返回原数组或被删元素', '原地修改', '会'],
          ['`toSorted` / `toReversed` / `toSpliced`', '新数组', '需要副本时使用（Node 20+）', '不会'],
        ],
      },
      {
        type: 'h2',
        text: '更新数据时，复制到哪一层',
      },
      {
        type: 'p',
        text: '对象和数组是引用类型。展开语法 `{ ...obj }`、`[...list]` 和 `slice` 只复制第一层，嵌套对象仍然共享引用；只改最外层属性没问题，要改第二层必须逐层复制。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '不可变更新：只复制要改的路径',
          code: `const order = {
  id: 'A1',
  status: 'pending',
  address: { city: '杭州', street: '文三路' },
}

// 新的最外层对象，但 address 仍然共享
const brokenCopy = { ...order, address: { city: '上海' } }
console.log(order.address.street) // 仍然是 '文三路'，但 brokenCopy 丢了 street

// 正确的不可变更新：每一层都复制
const moved = {
  ...order,
  status: 'shipped',
  address: { ...order.address, city: '上海' },
}

const sorted = orders.toSorted((a, b) => b.amount - a.amount)
console.log(sorted.map((item) => item.id)) // 原 orders 顺序不变`,
        },
      },
      {
        type: 'p',
        text: '`sort()`、`reverse()`、`splice()` 会修改原数组；`toSorted()`、`toReversed()`、`toSpliced()`（Node 20+ / 现代浏览器）返回新数组。优先使用不改原数组的方法，除非你在写明确以“原地修改”为目的的性能代码。',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '排序前先问：这个数组还有谁在用？',
        text: '共享状态里的数组直接 `sort()`，另一个页面或统计面板的顺序会一起变。改用 `toSorted()` 或 `[...list].sort()`，并给比较函数写出返回值，避免默认按字符串排序。',
      },
      {
        type: 'h2',
        text: 'forEach、map 与异步遍历',
      },
      {
        type: 'p',
        text: '`forEach` 只负责遍历，不返回新数组，也不会等待 async 回调里的 Promise；当你要“产出结果”时用 map/filter/reduce，当你要“等待每一步”时用 `for...of` 或 `Promise` 组合子。',
      },
      {
        type: 'list',
        items: [
          '**解构**：`const { id, amount } = order` 明确读取字段；数组解构可以配合默认值。',
          '**展开**：`{ ...order, status: "paid" }` 适合覆盖少量字段；层级深时逐层展开，别指望自动深拷贝。',
          '**reduce 可读性**：先给初始值，再写清楚的累加器；逻辑太长时拆成有名字的辅助函数。',
          '**空数组边界**：`find` 可能返回 `undefined`，`reduce` 无初始值在空数组上会抛错，`every` 对空数组返回 true。',
        ],
      },
    ],
    exercise: {
      question:
        '给定订单数组 `orders`，返回一个新数组：只保留 `status === "paid"` 且金额大于 0 的订单，按金额从高到低排序，并把每项转换成 `{ id, amount, label }`（`label` 为 `"¥" + amount`）。要求不修改原数组，并说明空数组时返回什么。',
      hint: 'filter → toSorted（或复制后 sort）→ map；每一步都返回新数组。',
      answer:
        '`return orders.filter((o) => o.status === "paid" && Number.isFinite(o.amount) && o.amount > 0).toSorted((a, b) => b.amount - a.amount).map((o) => ({ id: o.id, amount: o.amount, label: "¥" + o.amount }))`。空数组经过每一步仍返回空数组，不会报错；若要兼容较老运行时，用 `const copy = [...orders].sort(...)` 代替 `toSorted`。测试时断言原 `orders` 顺序和字段未被修改。',
    },
    deepDive: undefined,
  },
  {
    slug: 'js-closures',
    moduleId: 'javascript',
    order: 4,
    title: '闭包与高阶函数：让函数记住上下文',
    summary:
      '从词法作用域出发读懂闭包：为什么内部函数在外部函数返回后还能访问变量，怎样用闭包封装私有状态、做工厂函数和记忆化，同时避开循环变量与内存滞留的坑。',
    minutes: 13,
    level: '进阶',
    tags: ['闭包', '作用域', '高阶函数', '记忆化'],
    objectives: [
      '解释闭包保存的是变量环境而不是某次调用时的值副本',
      '用闭包实现计数器、一次性初始化、防抖/节流或记忆化等私有状态',
      '识别循环变量共享与闭包持有大对象的问题，并知道如何隔离和清理',
    ],
    blocks: [
      {
        type: 'p',
        text: '闭包是函数和它创建时所在词法环境的组合：内部函数在外部函数返回后，仍然能访问外部函数里的变量。JS 里几乎所有回调都在用闭包，只是你平时没给它起名字。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '两个计数器互不影响',
          code: `function createCounter(initial = 0) {
  let count = initial
  return {
    increment(step = 1) {
      count += step
      return count
    },
    read() {
      return count
    },
  }
}

const a = createCounter()
const b = createCounter(10)
console.log(a.increment(), a.increment(), b.increment()) // 1 2 11
console.log(a.read(), b.read()) // 2 11

function once(fn) {
  let done = false
  let result
  return (...args) => {
    if (!done) {
      done = true
      result = fn(...args)
    }
    return result
  }
}`,
        },
      },
      {
        type: 'h2',
        text: '闭包到底记住了什么',
      },
      {
        type: 'p',
        text: '闭包保存的是变量绑定，不是创建那一刻的值快照。外层变量后来被重新赋值，闭包读到的也会变；要让每次迭代拥有独立值，就用 `let` 或把当前值作为参数传进去。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '循环绑定：var 和 let 的差别',
          code: `// var：函数作用域，三个回调共享同一个 i
for (var i = 1; i <= 3; i += 1) {
  setTimeout(() => console.log('var', i)) // 4 4 4
}

// let：每次迭代都有独立绑定
for (let j = 1; j <= 3; j += 1) {
  setTimeout(() => console.log('let', j)) // 1 2 3
}

// 也可以显式把当前值固定为参数
for (var k = 1; k <= 3; k += 1) {
  const capture = (value) => () => console.log('capture', value)
  setTimeout(capture(k), 0)
}`,
        },
      },
      {
        type: 'p',
        text: '高阶函数是接收函数作为参数或返回函数的函数。工厂函数用闭包保存私有状态，`once`、`memoize`、`debounce` 都靠闭包记住上一次调用或计时器；也会让被引用的变量无法被 GC 回收，所以缓存、监听器和定时器要有上限与清理。',
      },
      {
        type: 'table',
        head: ['用途', '闭包记住了什么', '要写的边界'],
        rows: [
          ['工厂函数 / 计数器', '私有状态变量与操作方法', '每个实例独立，提供重置或读取方法'],
          ['once 一次性执行', '是否已执行、缓存的结果', '首次失败是否允许重试要明确'],
          ['debounce / throttle', '定时器 id、上次执行时间', '提供 cancel，组件/页面卸载时清理'],
          ['memoize 缓存', '参数到结果的映射', '缓存上限、失效策略、clear 方法'],
          ['事件监听器', '外层状态与 DOM 引用', '移除监听，避免持有已经销毁的节点'],
        ],
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '闭包会延长变量的寿命',
        text: '闭包一直可达，它引用的对象就不会被垃圾回收。给缓存加容量上限、给 debounce 加 `cancel()`、在停止使用时移除事件监听器和定时器，都是闭包使用者要负的责任。',
      },
      {
        type: 'h2',
        text: '用参数隔离每次调用',
      },
      {
        type: 'p',
        text: '当多个闭包需要各自的状态时，让工厂函数为每个闭包创建独立变量，而不是让所有闭包共享一个模块级变量。需要把循环中的当前值带进异步回调时，显式传入参数通常比“猜作用域”更清楚。',
      },
      {
        type: 'quote',
        text: '闭包不是高级语法，它是 JS 保存上下文的方式；把它用对，状态就有了边界。',
      },
    ],
    exercise: {
      question:
        '实现 `once(fn)`：返回一个新函数，第一次调用时执行 `fn(...args)` 并返回结果，之后无论传什么参数都直接返回第一次的结果，不再执行 `fn`。再说明如果 `fn` 第一次执行时抛错，应该怎么设计。',
      hint: '在闭包里记录“是否已成功执行”和结果；异常路径不应该把 done 永久设为 true，否则后续无法重试。',
      answer:
        '可以用闭包保存 `let executed = false; let result`，返回 `(...args) => { if (!executed) { result = fn(...args); executed = true } return result }`。如果要求抛错后允许重试，不要在调用 fn 之前设置 `executed = true`，而是成功返回后再设置；若业务要求失败也算执行过，则明确文档并测试该分支。异步 `fn` 返回 Promise 时，需要保存同一个 Promise 或处理拒绝，避免并发调用重复执行。',
    },
    deepDive: undefined,
  },
  {
    slug: 'js-errors-json',
    moduleId: 'javascript',
    order: 5,
    title: '错误处理与 JSON：坏输入也要有出口',
    summary:
      '区分可恢复错误和程序 bug，掌握 throw、try/catch/finally、Error.cause 与自定义错误；安全地解析和序列化 JSON，给外部输入设结构校验与大小边界，不把异常悄悄吞掉。',
    minutes: 13,
    level: '入门',
    tags: ['异常', 'try/catch', 'JSON', '输入校验'],
    objectives: [
      '用 try/catch/finally 处理可预期失败，并让不可恢复错误继续暴露',
      '区分 Error、TypeError、RangeError 与业务错误，保留 cause 和上下文',
      '安全解析 JSON、处理序列化陷阱，并校验反序列化后的业务结构',
    ],
    blocks: [
      {
        type: 'p',
        text: '错误处理的目标不是“消灭所有报错”，而是让失败在正确的层被发现、带上足够的上下文，然后以调用方看得懂的方式结束。`throw` 抛出的不一定是 `Error`，但应始终抛 `Error` 或它的子类，才能保留堆栈。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '自定义业务错误并保留底层原因',
          code: `class ValidationError extends Error {
  constructor(message, options) {
    super(message, options)
    this.name = 'ValidationError'
  }
}

function parseOrder(raw) {
  if (typeof raw !== 'string' || raw.length === 0) {
    throw new ValidationError('订单文本不能为空')
  }
  if (raw.length > 100_000) {
    throw new ValidationError('订单文本过大')
  }

  let data
  try {
    data = JSON.parse(raw)
  } catch (cause) {
    throw new ValidationError('订单不是合法 JSON', { cause })
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ValidationError('订单必须是对象')
  }
  if (typeof data.id !== 'string' || !Number.isFinite(data.amount) || data.amount < 0) {
    throw new ValidationError('订单字段 id 或 amount 不合法')
  }
  return { id: data.id, amount: data.amount }
}`,
        },
      },
      {
        type: 'table',
        head: ['错误类型', '常见触发', '建议处理'],
        rows: [
          ['`SyntaxError`', '`JSON.parse` 遇到空串、单引号或尾逗号', '转成输入校验错误，补充请求上下文'],
          ['`TypeError`', '读取 null/undefined 的属性、调用非函数', '通常是程序 bug，不应吞掉，应修复调用方'],
          ['`RangeError`', '数组长度、数字范围或递归深度越界', '在输入边界校验范围和大小'],
          ['`ValidationError`', '业务字段缺失或格式不对', '返回 400/422，说明哪个字段不合法'],
          ['`AggregateError`', '`Promise.any` 全部失败等情况', '逐项记录子错误，保留排查线索'],
        ],
      },
      {
        type: 'h2',
        text: 'try/catch 不是万能胶',
      },
      {
        type: 'p',
        text: '`try` 里的错误会跳到 `catch`；`finally` 无论是否抛错都会执行（除非进程被强制终止）。`catch` 里如果决定不了如何恢复，就补上上下文后重新抛出，最糟的写法是空 catch 把错误吞掉。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: 'finally 只做清理，不要覆盖错误',
          code: `async function loadConfig(file) {
  let handle
  try {
    handle = await openFile(file)
    return await handle.readText()
  } catch (error) {
    // 只处理“文件不存在”这种可预期情况，其余继续向上抛
    if (error?.code === 'ENOENT') {
      throw new ValidationError('配置文件不存在', { cause: error })
    }
    throw error
  } finally {
    await handle?.close() // 清理不能因为提前 return 被跳过
  }
}

// 不要这样：catch 里只打印一句模糊日志然后返回 undefined
// catch (error) { console.log('出错了') }
// 也不要写：catch { return null }，调用方无法区分“没有配置”和“读坏了”`,
        },
      },
      {
        type: 'h2',
        text: 'JSON 的能说与不能说',
      },
      {
        type: 'p',
        text: '`JSON.parse` 能解析成功的文本不代表业务结构正确：它可以是 `null`、数组、字符串，也可以缺字段或类型不对。解析只证明“语法像 JSON”，结构校验要自己写，或交给 schema 库。',
      },
      {
        type: 'p',
        text: '`JSON.stringify` 会丢掉对象里的 `undefined`、函数和 Symbol，把 `Date` 变成字符串，把 `Map/Set` 变成空对象，遇到循环引用或 `BigInt` 直接抛错。发送前确认字段能安全序列化。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '序列化前后的类型变化',
          code: `const payload = {
  id: 'A1',
  note: undefined,
  createdAt: new Date('2026-01-02T03:04:05Z'),
  tags: new Map([['urgent', true]]),
}

console.log(JSON.stringify(payload))
// {"id":"A1","createdAt":"2026-01-02T03:04:05.000Z","tags":{}}

// 循环引用会直接抛错
const loop = {}
loop.self = loop
try {
  JSON.stringify(loop)
} catch (error) {
  console.log(error.name) // TypeError
}

// 日志里不要直接 stringify 整个 req / 连接对象，先挑字段
const logSafe = (value) => JSON.stringify(value, (_key, item) =>
  typeof item === 'bigint' ? item.toString() : item)`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'catch 里只记录还不够',
        text: '捕获后要么恢复并返回明确的替代值，要么补充上下文后重新抛出。不要让调用方以为操作成功了，也不要在 `finally` 里写 `return`，那会覆盖 `try` 中的返回值或异常。',
      },
      {
        type: 'list',
        items: [
          '**输入入口**：先限制文本大小和类型，再 `JSON.parse`，最后校验字段结构。',
          '**业务错误**：自定义 `Error` 子类，带稳定 `name` 或 `code`，上层按类型分支处理。',
          '**日志**：记录操作名、请求 ID、错误 `name`/`message` 和 `cause`，不要把整个大对象或密钥打进去。',
          '**测试**：至少覆盖空串、非法 JSON、`null`、缺字段、类型不对和超长输入。',
        ],
      },
    ],
    exercise: {
      question:
        '写一个 `safeParseOrder(raw)`：输入必须是长度不超过 10 万字符的字符串，用 `JSON.parse` 解析后必须是对象且包含字符串 `id` 和非负有限数字 `amount`；失败时抛 `ValidationError` 并保留原始 `cause` 或其他上下文。说明为什么不能只写 `try { return JSON.parse(raw) } catch { return null }`。',
      hint: '分三层：类型/大小检查 → JSON 语法解析 → 业务结构校验；每一层失败给不同但清楚的错误信息。',
      answer:
        '先检查 `typeof raw === "string"`、非空和长度上限；`try { data = JSON.parse(raw) } catch (cause) { throw new ValidationError("不是合法 JSON", { cause }) }`；然后检查 `data` 是非 null 的普通对象、`typeof data.id === "string"`、`Number.isFinite(data.amount) && data.amount >= 0`，否则抛带字段名的 `ValidationError`。只返回 `null` 会把“语法错误、空输入、字段缺失”混成一种结果，调用方无法给出正确错误，日志也丢了原始 cause；如果只是可选配置，至少要区分“缺失”和“损坏”。',
    },
    deepDive: undefined,
  },
  {
    slug: 'js-classes-modules',
    moduleId: 'javascript',
    order: 6,
    title: 'class 与 ESM 模块：把边界画清楚',
    summary:
      '用 class 组织有状态的对象，理解字段、构造函数、私有成员、静态方法与 this 绑定；再用 ESM 的 import/export 把代码拆成可测试的模块，掌握命名导出、默认导出和模块顶层副作用问题。',
    minutes: 14,
    level: '进阶',
    tags: ['class', 'ESM', 'import/export', '模块边界'],
    objectives: [
      '用 class 字段、构造函数和方法封装状态，知道什么时候不该用 class',
      '正确使用命名导出、默认导出和导入路径，理解 ESM 的顶层执行规则',
      '避免 this 丢失和模块顶层副作用，能识别循环依赖的早期信号',
    ],
    blocks: [
      {
        type: 'p',
        text: '`class` 本质上是构造函数和原型链的语法糖，但让“有状态对象 + 行为”更好读：字段声明数据、构造函数校验初始状态、方法提供行为。只有确实需要封装状态时才用 class，纯数据转换仍优先普通函数。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '一个有边界的状态对象',
          code: `export class TaskStore {
  #tasks = []

  constructor(initialTasks = []) {
    for (const task of initialTasks) this.add(task.title)
  }

  get size() {
    return this.#tasks.length
  }

  add(title) {
    const trimmed = String(title ?? '').trim()
    if (!trimmed) throw new ValidationError('标题不能为空')
    const task = { id: crypto.randomUUID(), title: trimmed, done: false }
    this.#tasks = [...this.#tasks, task]
    return task
  }

  toggle(id) {
    let found = false
    this.#tasks = this.#tasks.map((task) => {
      if (task.id !== id) return task
      found = true
      return { ...task, done: !task.done }
    })
    if (!found) throw new ValidationError('任务不存在')
  }

  list() {
    return this.#tasks.map((task) => ({ ...task }))
  }
}

class ValidationError extends Error {}`,
        },
      },
      {
        type: 'table',
        head: ['概念', '作用', '常见坑'],
        rows: [
          ['构造函数', '初始化实例状态并校验输入', '在构造函数里做网络/数据库等慢操作'],
          ['`#private` 字段', '真正私有，外部无法直接读写', '外部仍可通过返回的引用修改内部对象'],
          ['`get` / 方法', '暴露受控行为', '方法被单独取出当回调时 this 丢失'],
          ['`static`', '属于类本身的工具或常量', '依赖实例状态时误写成 static'],
          ['命名导出', '一个模块公开多个明确名字', '导出过多导致模块职责不清'],
          ['默认导出', '模块只有一个主要入口', '导入方可任意改名，重构时不易追踪'],
        ],
      },
      {
        type: 'h2',
        text: 'this 属于调用方式，不属于函数本身',
      },
      {
        type: 'p',
        text: '方法的 `this` 由调用方式决定，而不是定义时决定；把方法单独取出来当回调传走，`this` 就会丢失。用箭头函数字段、`bind` 或箭头包装回调可以固定它。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '把方法传出去时保住 this',
          code: `class TaskStore {
  constructor() {
    this.tasks = []
    // 箭头函数字段捕获构造时的 this
    this.flush = () => console.log('flushing', this.tasks.length)
  }

  add(title) {
    this.tasks.push({ title, done: false })
  }
}

const store = new TaskStore()
store.add('写测试')
setTimeout(store.flush, 0)          // OK：箭头字段绑定 this
// setTimeout(store.list, 0)        // 错误：普通方法被单独调用，this 是 undefined
// 需要延迟调用普通方法时：
setTimeout(() => store.flush(), 0)  // 或 store.flush.bind(store)`,
        },
      },
      {
        type: 'h2',
        text: '模块是边界，不是文件摆放',
      },
      {
        type: 'p',
        text: 'ESM 模块是静态结构：`import`/`export` 在顶层声明依赖，Node 会先解析模块图再执行。模块顶层只应该做定义，连接数据库、启动服务器这类副作用应放到显式的 `start()` 里，否则测试一 import 就启动服务。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '模块导出与显式启动',
          code: `// src/task-store.js：只导出定义，不连接外部系统
export class TaskStore {
  constructor(storage) {
    this.storage = storage
    this.items = []
  }

  async load() {
    this.items = await this.storage.load()
    return this.list()
  }

  list() {
    return [...this.items]
  }
}

// src/server.js：在显式启动函数里才产生副作用
import { TaskStore } from './task-store.js'
import { createFileStorage } from './file-storage.js'

export async function start() {
  const store = new TaskStore(createFileStorage('tasks.json'))
  await store.load()
  console.log('loaded', store.list().length, 'tasks')
}

// 只有直接运行这个文件时才启动
// node src/server.js 时 process.argv[1] 指向它
if (process.argv[1]?.endsWith('server.js')) {
  await start()
}`,
        },
      },
      {
        type: 'list',
        items: [
          '**命名导出优先**：`export function/const/class` 名字稳定，重构和自动补全更可靠。',
          '**默认导出**适合确实只有一个入口的模块，比如某个组件或配置对象。',
          '**Node ESM 路径**：相对导入要写扩展名（`./task-store.js`），目录索引不会自动补；`package.json` 需要 `"type": "module"` 或使用 `.mjs`。',
          '**没有 CJS 变量**：ESM 没有 `__dirname` 和 `require`，需要目录时用 `import.meta.dirname` 或 `fileURLToPath(import.meta.url)`。',
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: '默认导出不是“更高级”',
        text: '`import X from "./mod.js"` 中 `X` 的名字由导入方决定，同一个默认导出在不同文件里可能叫三个名字。团队库和业务模块通常优先命名导出；只有明确“这模块就一个主对象”时才用默认导出。',
      },
      {
        type: 'p',
        text: '默认导出 `export default` 强调“这个模块主要就一个东西”，导入方可以任意改名；命名导出 `export function/const` 更利于自动补全、重构和 tree-shaking。团队一般优先命名导出，只有单入口才用默认导出。',
      },
      {
        type: 'quote',
        text: 'class 管的是对象内部的边界，模块管的是文件之间的边界；两个边界都清楚，代码才拆得开、测得动。',
      },
    ],
    exercise: {
      question:
        '写一个 `Counter` 类：构造时接受初始值（默认 0，必须是有限整数），提供 `increment(step = 1)`、`reset()`、`value` 只读属性和 `static fromJSON(text)`（解析 `{"value": 3}` 并返回实例，字段不合法抛 `ValidationError`）。要求内部值不能被外部直接修改。',
      hint: '用 `#value` 私有字段；`reset` 回到构造时的初始值；`fromJSON` 要处理 JSON.parse 失败和字段校验。',
      answer:
        '在构造函数中用 `#initial` 和 `#value` 私有字段保存状态，并校验 `Number.isInteger(initial)`；`increment` 校验 step 为有限数字后更新 `#value`；`value` getter 只返回数字；`reset()` 把 `#value` 设回 `#initial`；`static fromJSON(text)` 内用 try/catch 把 `JSON.parse` 错误转换为 `ValidationError` 并保留 cause，再检查 `Number.isInteger(data.value)`。外部拿不到 `#value` 的引用，只能通过方法修改，因此状态可控且可测试。',
    },
    deepDive: undefined,
  },
  {
    slug: 'js-promises',
    moduleId: 'javascript',
    order: 7,
    title: 'Promise：把“稍后才有结果”变成可控对象',
    summary:
      'Promise 只有 pending、fulfilled、rejected 三种状态；理解 then/catch/finally 的返回值规则、错误传播方式，以及 Promise.all、allSettled、race、any 的差别，避开忘记 return 和未处理拒绝。',
    minutes: 14,
    level: '进阶',
    tags: ['Promise', '异步', '错误传播', '组合子'],
    objectives: [
      '说出 Promise 状态转换和 then/catch/finally 的返回值规则',
      '根据业务选择 all、allSettled、race、any，并知道各自何时成功或失败',
      '不在链式回调里丢 return，能识别并处理未处理的 Promise 拒绝',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Promise 代表一个“现在还没有、以后会有”的结果，并且只有三种状态：pending、fulfilled、rejected。一旦从 pending 变成成功或失败，状态和结果就不能再改；这正是它比回调更可控的原因。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '链式调用：每一步都在交出下一个结果',
          code: `function fetchUser(id) {
  return Promise.resolve({ id, name: 'Ada' })
}

function fetchOrders(userId) {
  return Promise.resolve([{ userId, total: 120 }])
}

// 正确：每个 then 都 return 下一个 Promise 或值
fetchUser('u1')
  .then((user) => fetchOrders(user.id))
  .then((orders) => {
    console.log('订单数', orders.length)
    return orders.length
  })
  .catch((error) => {
    console.error('加载失败', error)
    throw error // 处理不了就继续抛给上层
  })
  .finally(() => {
    console.log('请求结束，无论成功失败都执行')
  })`,
        },
      },
      {
        type: 'table',
        head: ['组合子', '什么时候成功', '什么时候失败', '典型场景'],
        rows: [
          ['`Promise.all`', '所有都成功', '任意一个 reject 就立即 reject', '首页必须拿齐的强依赖数据'],
          ['`Promise.allSettled`', '等所有都结束，永不因某一项失败而 reject', '只有迭代本身出错等异常才 reject', '部分可选下游、批量任务逐项报告'],
          ['`Promise.race`', '最先落定的那个是成功', '最先落定的是失败就失败', '超时竞争、取最快镜像'],
          ['`Promise.any`', '至少一个成功，返回最先成功', '全部失败时以 AggregateError 失败', '多个备用服务，有一个能用就行'],
        ],
      },
      {
        type: 'h2',
        text: 'return 决定下一个 then 收到什么',
      },
      {
        type: 'p',
        text: '`.then()` 会返回一个新的 Promise；回调里返回普通值会作为下一个 then 的结果，返回 Promise 则会等它完成。忘记 `return` 是链式调用的头号 bug：下一个 then 会立刻拿到 undefined，而不是等待。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '漏掉 return 的典型故障',
          code: `// 错误：回调里创建了 Promise，却没有 return
fetchUser('u1')
  .then((user) => {
    fetchOrders(user.id) // 这里的 Promise 被丢掉了
  })
  .then((orders) => {
    console.log(orders) // undefined，而且订单错误没人接
  })

// 正确：显式 return，下一棒会等它完成
fetchUser('u1')
  .then((user) => fetchOrders(user.id))
  .then((orders) => console.log(orders))

// catch 里再次 throw，错误会继续传给后面的 catch
Promise.reject(new Error('下游超时'))
  .catch((error) => {
    throw new Error('加载推荐失败', { cause: error })
  })
  .catch((error) => console.error(error.message, error.cause?.message))`,
        },
      },
      {
        type: 'p',
        text: '四个组合子解决四种问题：`all` 全部成功才成功、任一失败立刻失败；`allSettled` 等全部结束并逐个报告成功/失败；`race` 取最先完成的结果（无论成败）；`any` 取第一个成功的结果，全部失败才失败。',
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'race 超时不会自动取消任务',
        text: '用 `Promise.race([work(), timeout(3000)])` 只是让等待提前结束，`work()` 仍在后台运行并可能占用连接。如果任务支持取消，应传入 `AbortSignal`，并在 `finally` 中清理超时定时器。',
      },
      {
        type: 'h2',
        text: '不要留下未处理的拒绝',
      },
      {
        type: 'p',
        text: '`catch` 放在链尾只能捕获它前面的错误；如果 catch 里再次 throw，错误会继续传给下一个 catch。没有 `.catch` 也没有被 `await` 的 Promise 会触发 `unhandledRejection`，Node 进程可能因此直接退出。',
      },
      {
        type: 'list',
        items: [
          '**火忘型调用**：事件回调里调用异步函数要加 `void run().catch(handle)` 或显式 `await`，不要让它悬空。',
          '**已有 Promise 直接用**：只有包装回调式 API 时才手写 `new Promise`；手写时先 `reject` 后 `resolve` 不会覆盖已落定状态。',
          '**catch 要有出口**：恢复成替代值、返回明确业务错误，或者补充上下文后重新抛出。',
          '**聚合按重要性选**：核心依赖用 `all` 快速失败；可选依赖用 `allSettled` 逐项降级。',
        ],
      },
      {
        type: 'quote',
        text: 'Promise 的可靠性来自返回值：每一棒都明确交出去，错误才有地方可去。',
      },
    ],
    exercise: {
      question:
        '首页需要并行加载用户 `user`、订单 `orders` 和推荐 `recommendations`：用户和订单必须成功，推荐失败时返回空数组即可。请选择 Promise 组合方式并写出关键代码；如果推荐服务超时 2 秒，这个超时应该怎么处理？',
      hint: '必要时可以分别等待：核心用 all，推荐用 catch 降级或 allSettled；超时要清理定时器并尽量传取消信号。',
      answer:
        '可以把三个任务先同时启动：`const userP = fetchUser(); const ordersP = fetchOrders(); const recP = fetchRecommendations({ signal })`，核心用 `await Promise.all([userP, ordersP])`，推荐单独 `recP.catch((error) => { log(error); return [] })`，最后 `const [user, orders, recommendations] = await Promise.all([...])` 一起等结果；或者一次 `Promise.allSettled` 后分别检查。推荐超时可用 AbortController 配合定时器（`setTimeout(() => controller.abort(), 2000)`），在 `finally` 中 `clearTimeout`，超时或失败都把推荐降级为空数组，且不要让可选推荐的失败导致核心 all 失败。',
    },
    deepDive: undefined,
  },
  {
    slug: 'js-async-timeout',
    moduleId: 'javascript',
    order: 8,
    title: 'async/await、并发与超时：让等待可控',
    summary:
      'async 函数总是返回 Promise；await 让代码像同步，但写在循环里会串行。学会区分串行、并行与并发池，用 AbortController 和超时取消任务，在 finally 清理资源，并只对可重试的临时失败做有限退避。',
    minutes: 15,
    level: '进阶',
    tags: ['async/await', '并发池', '超时', 'AbortController'],
    objectives: [
      '区分串行 await、并行 Promise.all 与受限并发池，估算总耗时与风险',
      '用 AbortController 传递取消信号，并在 finally 清理超时定时器和资源',
      '对临时失败设计有限重试与退避，不重试确定性错误',
    ],
    blocks: [
      {
        type: 'p',
        text: '`async` 函数一定返回 Promise；`await` 会暂停当前 async 函数的执行，等 Promise 结束后再继续，但不会阻塞事件循环。这让异步代码读起来像同步，却也容易让人把并行写成串行。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '串行、并行与并发池',
          code: `const ids = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6']

// 1) 串行：一条等完再发下一条，6 条各 100ms => 约 600ms
async function loadSerial(fetchOne) {
  const results = []
  for (const id of ids) results.push(await fetchOne(id))
  return results
}

// 2) 全并行：同时创建全部 Promise，6 条 => 约 100ms
// 但如果 ids 有 1 万个，会瞬间打满下游连接
async function loadAll(fetchOne) {
  return Promise.all(ids.map((id) => fetchOne(id)))
}

// 3) 并发池：同时最多 2 条，一批完成再补下一批
async function mapLimit(items, limit, worker) {
  const results = new Array(items.length)
  let nextIndex = 0
  async function run() {
    while (nextIndex < items.length) {
      const index = nextIndex
      nextIndex += 1
      results[index] = await worker(items[index], index)
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => run())
  await Promise.all(workers)
  return results
}`,
        },
      },
      {
        type: 'table',
        head: ['写法', '6 个 100ms 任务耗时', '并发上限', '适用场景'],
        rows: [
          ['`for...of` + `await`', '约 600ms', '1', '后一步依赖前一步结果'],
          ['`Promise.all(map)`', '约 100ms', 'items.length', '数量小且下游容量充足'],
          ['并发池 `mapLimit`', '约 300ms（limit=2）', 'limit', '批量同步、抓取、写入外部系统'],
          ['`forEach(async ...)`', '约 0ms 返回，结果不可用', '失控', '不要用于需要等待的异步任务'],
        ],
      },
      {
        type: 'h2',
        text: '取消不是自动发生的',
      },
      {
        type: 'p',
        text: '取消在 JS 里靠协作：`AbortController` 发出取消信号，底层 `fetch`、数据库驱动或你自己的任务必须监听 `signal` 才会停止。仅仅 `Promise.race` 一个超时 Promise 只是不再等待结果，任务本身可能还在后台跑。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '超时、取消与清理',
          code: `async function fetchJson(url, timeoutMs = 3000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new Error('HTTP ' + response.status)
    }
    return await response.json()
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error('请求超时', { cause: error })
    }
    throw error
  } finally {
    clearTimeout(timer) // 成功或失败都不能留下悬挂定时器
  }
}

// 自定义异步任务也要检查 signal
async function waitForJob(signal, check) {
  while (!signal.aborted) {
    if (await check()) return
    await new Promise((resolve) => {
      const t = setTimeout(resolve, 500)
      signal.addEventListener('abort', () => { clearTimeout(t); resolve() }, { once: true })
    })
  }
  throw new Error('任务已取消')
}`,
        },
      },
      {
        type: 'p',
        text: '批量异步任务先判断依赖关系：彼此独立才能并行。并行也要有上限，因为 `Promise.all(items.map(...))` 会瞬间创建所有 Promise，把下游连接池和限流打满；并发池用固定数量的 worker 从队列取任务。',
      },
      {
        type: 'h2',
        text: '重试要有边界',
      },
      {
        type: 'p',
        text: '重试只适合临时故障和可安全重放的操作：限制次数、指数退避加随机抖动、尊重取消信号。401/403/404 这类确定性错误再试也不会好，不如快速失败。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '有上限、有退避、可取消的重试',
          code: `function isRetryable(error) {
  return error?.status === 429 || error?.status === 503 || error?.code === 'ETIMEDOUT'
}

async function withRetry(task, { attempts = 3, baseMs = 200, signal } = {}) {
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await task(attempt)
    } catch (error) {
      lastError = error
      if (!isRetryable(error) || attempt === attempts) throw error
      const delay = baseMs * 2 ** (attempt - 1) + Math.random() * 100
      await new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, delay)
        signal?.addEventListener('abort', () => {
          clearTimeout(timer)
          reject(new Error('重试已取消'))
        }, { once: true })
      })
    }
  }
  throw lastError
}`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: 'forEach 不会等待 async 回调',
        text: '`items.forEach(async (item) => { await save(item) })` 会在第一轮就返回，既不等待保存完成，也接不到错误。需要顺序执行用 `for...of`，需要并行用 `Promise.all(items.map(...))` 或并发池。',
      },
      {
        type: 'quote',
        text: '异步代码的性能问题通常不是“慢”，而是并发失控或取消没有传下去。先决定并发度和时间预算，再写 await。',
      },
    ],
    exercise: {
      question:
        '有 500 个任务需要调用下游 API，每个任务允许重试一次。请给出 `runBatch` 的关键设计：如何限制并发、如何超时取消、如何保证某个任务失败不会让整批结果全部丢失，并说明为什么不能直接 `Promise.all(items.map(task))`。',
      hint: '并发池 + 每任务 AbortController 超时 + 用 allSettled 或逐项收集成功/失败，重试只针对可重试错误。',
      answer:
        '`Promise.all(items.map(task))` 会瞬间创建 500 个请求，占满连接池并可能触发下游 429；而且任意一个失败会让 overall reject，丢失其他成功结果。可以用 `mapLimit(items, 10, worker)`，worker 内部给每次调用创建 AbortController 和 `setTimeout` 超时，在 `finally` 清理定时器；对 429/503/超时这类临时错误做一次有限重试并加退避与抖动，其他错误直接失败。`mapLimit` 的每个任务返回 `{ ok: true, value }` 或 `{ ok: false, error }`（或在外层用 allSettled），这样单个失败不会丢掉整批结果，同时把失败列表记录到日志/指标。',
    },
    deepDive: undefined,
  },
  {
    slug: 'js-event-loop',
    moduleId: 'javascript',
    order: 9,
    title: '事件循环直觉：为什么同步代码会堵住所有人',
    summary:
      '不靠死记阶段名称，先建立调用栈、宏任务与微任务的排队直觉：同步代码先跑完，微任务在当前任务后清空，定时器与 I/O 回调排在后面。理解这套规则，就能解释 await 顺序和 Node 为什么怕同步阻塞。',
    minutes: 13,
    level: '进阶',
    tags: ['事件循环', '微任务', '宏任务', '阻塞'],
    objectives: [
      '用调用栈、微任务队列和宏任务队列预测常见输出顺序',
      '解释 async/await 在 await 前后的执行时机以及 Promise 与 setTimeout 的先后',
      '识别会长时间占住主线程的同步计算，并知道应该拆分或移到 Worker/后台任务',
    ],
    blocks: [
      {
        type: 'p',
        text: 'JavaScript 是单线程执行的：同一时刻只有一个调用栈在跑。事件循环负责在调用栈清空后，把排队的任务依次送进去执行；异步 I/O 由运行时在后台完成后把回调排回队列。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '先写出你的预测，再运行',
          code: `console.log('A')

setTimeout(() => console.log('B'), 0)

Promise.resolve().then(() => console.log('C'))

async function run() {
  console.log('D')
  await null
  console.log('E')
}

run()
console.log('F')

// 输出顺序：A D F C E B
// 同步代码先跑完（A D F），再清空 Promise 微任务（C E），最后才是定时器 B`,
        },
      },
      {
        type: 'h2',
        text: '记住三条排队规则就够了',
      },
      {
        type: 'p',
        text: '每执行完一个宏任务（一段同步代码或一个定时器回调），事件循环会先清空所有微任务（Promise.then、queueMicrotask、await 之后的代码，Node 里还有 process.nextTick），然后取下一个宏任务。',
      },
      {
        type: 'table',
        head: ['类型', '常见来源', '什么时候执行', '会不会插队'],
        rows: [
          ['同步代码', '当前脚本、函数调用栈', '立刻执行，直到栈清空', '不会，先跑完再说'],
          ['微任务', '`Promise.then`、`await` 后续、`queueMicrotask`', '当前宏任务结束后立即清空', '会排在下一个宏任务前'],
          ['宏任务', '`setTimeout`、`setInterval`、I/O 回调、`setImmediate`', '每轮事件循环取一个执行', '排在所有微任务之后'],
          ['阻塞任务', '长循环、大 JSON.parse、同步加密/排序', '占住当前调用栈直到结束', '期间所有队列都停摆'],
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: 'async/await 在等什么',
          code: `async function load() {
  console.log('1')   // 同步执行
  await null        // 暂停 load，把后续排成微任务
  console.log('3')   // 当前同步代码结束后执行
}

console.log('0')
load()
console.log('2')
// 输出：0 1 2 3

// 微任务递归会饿死宏任务和定时器
let count = 0
function spin() {
  if (count++ < 3) Promise.resolve().then(spin)
  else console.log('微任务链结束')
}
spin()
setTimeout(() => console.log('定时器终于执行'), 0)`,
        },
      },
      {
        type: 'h2',
        text: '阻塞发生在调用栈上',
      },
      {
        type: 'p',
        text: '定时器 `setTimeout(fn, 0)` 只是“最早 0ms 后排队”，不是立刻执行；主线程被同步循环占住时，定时器和 I/O 回调都得等。Promise.resolve().then 递归会不断产生微任务，饿死定时器。',
      },
      {
        type: 'p',
        text: 'async 函数在第一个 await 之前的代码是同步执行的；await 后面的代码会排成微任务，在当前同步代码结束后继续。记住“同步 → 微任务 → 宏任务 → 再微任务”，大多数输出顺序题都能推出来。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '同步循环如何拖慢所有请求',
          code: `// 在请求处理函数里做这种计算，会占住调用栈
function handleReport(rows) {
  const started = Date.now()
  let total = 0
  for (let i = 0; i < 2_000_000_000; i += 1) {
    total += i % 7
  }
  return { total, ms: Date.now() - started }
}

// 结果：这段时间里 setTimeout、I/O 回调和健康检查都无法执行
// 正确方向：拆分成分批任务用 setImmediate 让出，或把 CPU 计算放进 Worker`,
        },
      },
      {
        type: 'callout',
        tone: 'warn',
        title: '定时器不是精确闹钟',
        text: '`setTimeout(fn, 100)` 只保证“至少 100ms 后、且主线程空闲时”执行，不保证恰好 100ms。需要精确耗时应记录时间戳；需要避免重复触发用递归 setTimeout 或检查上一次是否完成。',
      },
      {
        type: 'list',
        items: [
          '**微任务队列**：在刚结束的同步代码后，会一直清空到队空，包括清空过程中新产生的微任务。',
          '**宏任务队列**：定时器、I/O、setImmediate 各阶段排队，一轮通常只取一个来处理，然后再清微任务。',
          '**await 不是阻塞线程**：它只是暂停当前 async 函数，事件循环还能处理别的请求。',
          '**Node 的补充**：后续 Node 课程会再讲 `process.nextTick`、阶段顺序和 `setImmediate`；先掌握同步/微任务/宏任务的主干。',
        ],
      },
    ],
    exercise: {
      question:
        '不运行代码，写出下面片段的输出顺序并解释：`console.log(1); setTimeout(() => console.log(2), 0); Promise.resolve().then(() => console.log(3)); (async () => { console.log(4); await null; console.log(5) })(); console.log(6)`。',
      hint: '先找出哪些是同步代码，哪些会排进微任务、哪些是宏任务；async 函数在第一个 await 之前同步执行。',
      answer:
        '输出顺序是 `1 4 6 3 5 2`。同步阶段先执行 `1`，立即执行 async 函数并打印 `4`，遇到 `await null` 后把后续打印 `5` 排成微任务；继续同步打印 `6`。同步代码结束后清空微任务：先注册的 Promise.then 打印 `3`，随后 await 后续打印 `5`；最后事件循环取定时器宏任务打印 `2`。如果代码先打印 `2` 再出现 `3`，说明把定时器误当成同步，或把 Promise 微任务和宏任务的顺序记反了。',
    },
    deepDive: undefined,
  },
  {
    slug: 'js-capstone',
    moduleId: 'javascript',
    order: 10,
    title: '综合实战：写一个可测试的待办核心',
    summary:
      '把前九节的知识组合成一个不依赖框架的待办任务核心：数据校验、业务错误、不可变更新、class 封装、Promise 异步存储适配、超时保护与单元测试，为接下来的 Node.js 课程建立动手基线。',
    minutes: 18,
    level: '实战',
    tags: ['综合实战', '待办核心', '测试', '存储适配器'],
    objectives: [
      '把需求拆成数据校验、业务规则、状态管理和存储适配四层',
      '实现 add/toggle/remove/rename 与清晰的错误处理，不修改外部传入的数据',
      '用 Node 内置 test 运行器或 Vitest 为正常路径与边界写测试',
    ],
    blocks: [
      {
        type: 'p',
        text: '一个能长期维护的小程序，不是把所有代码写进一个文件，而是把**校验**、**业务规则**、**状态管理**和**存储适配**分开。待办核心不依赖 DOM、网络或数据库，才能用测试快速验证每条规则。',
      },
      {
        type: 'steps',
        items: [
          {
            title: '先定数据形状和错误类型',
            text: '任务固定为 `{ id, title, done }`；所有业务失败统一抛 `TodoError`，并带稳定的 `code`（如 `EMPTY_TITLE`、`NOT_FOUND`）。',
          },
          {
            title: '把纯规则从状态里拿出来',
            text: '`normalizeTitle` 只负责 trim 与长度校验；`createTodo` 生成新任务；它们不读全局变量，测试时直接传值。',
          },
          {
            title: '封装状态，只暴露方法',
            text: '`TodoStore` 用私有数组保存任务，`add/toggle/remove/rename` 返回新状态或新任务，`list()` 返回副本。',
          },
          {
            title: '把异步存储做成适配器',
            text: '核心只认识 `storage.load()` 和 `storage.save(todos)`；测试用内存适配器，真实项目再换文件或数据库实现。',
          },
          {
            title: '写测试并故意制造失败',
            text: '至少覆盖空标题、未知 ID、修改返回值不污染内部、保存失败不提交内存状态；每个测试重新创建实例，不共享全局数组。',
          },
        ],
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: 'todo-core.js：完整的最小核心',
          code: `export class TodoError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'TodoError'
    this.code = code
  }
}

export function normalizeTitle(input) {
  if (typeof input !== 'string') {
    throw new TodoError('INVALID_TITLE', '标题必须是字符串')
  }
  const title = input.trim()
  if (title.length === 0) {
    throw new TodoError('EMPTY_TITLE', '标题不能为空')
  }
  if (title.length > 120) {
    throw new TodoError('TITLE_TOO_LONG', '标题不能超过 120 个字符')
  }
  return title
}

export class TodoStore {
  #items = []
  #storage
  #nextId = 1

  constructor(storage = null) {
    this.#storage = storage
  }

  async load() {
    if (!this.#storage) return this.list()
    const rows = await this.#storage.load()
    if (!Array.isArray(rows)) {
      throw new TodoError('CORRUPT_STORAGE', '存储内容不是数组')
    }
    this.#items = rows.map((row) => ({
      id: String(row.id),
      title: normalizeTitle(row.title),
      done: Boolean(row.done),
    }))
    this.#nextId = this.#items.length + 1
    return this.list()
  }

  list() {
    return this.#items.map((item) => ({ ...item }))
  }

  add(rawTitle) {
    const title = normalizeTitle(rawTitle)
    const todo = { id: 't' + this.#nextId++, title, done: false }
    this.#items = [...this.#items, todo]
    return { ...todo }
  }

  toggle(id) {
    const index = this.#items.findIndex((item) => item.id === id)
    if (index === -1) throw new TodoError('NOT_FOUND', '任务不存在')
    this.#items = this.#items.map((item, i) =>
      i === index ? { ...item, done: !item.done } : item,
    )
    return { ...this.#items[index] }
  }

  remove(id) {
    const exists = this.#items.some((item) => item.id === id)
    if (!exists) throw new TodoError('NOT_FOUND', '任务不存在')
    this.#items = this.#items.filter((item) => item.id !== id)
  }

  async save() {
    if (!this.#storage) return
    await this.#storage.save(this.list())
  }
}`,
        },
      },
      {
        type: 'h2',
        text: '为什么先把边界写清楚',
      },
      {
        type: 'p',
        text: '先定义数据形状和错误类型，再写操作：`add` 只负责校验并生成新任务，`toggle`/`remove` 找不到 ID 时抛同一类业务错误，`list` 返回副本防止调用方改坏内部数组。每个操作都不直接改外部传入的数据。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: 'todo-core.test.js：用 node:test 验证关键边界',
          code: `import test from 'node:test'
import assert from 'node:assert/strict'
import { TodoError, TodoStore, normalizeTitle } from './todo-core.js'

test('add 校验标题并返回副本', () => {
  const store = new TodoStore()
  const created = store.add('  写测试  ')
  assert.equal(created.title, '写测试')
  created.title = '被调用方改了'
  assert.equal(store.list()[0].title, '写测试')
})

test('空标题和未知 ID 给出稳定错误码', () => {
  const store = new TodoStore()
  assert.throws(() => store.add('   '), (error) =>
    error instanceof TodoError && error.code === 'EMPTY_TITLE')
  assert.throws(() => store.toggle('missing'), (error) =>
    error instanceof TodoError && error.code === 'NOT_FOUND')
})

test('存储失败不会污染已有任务', async () => {
  const storage = {
    load: async () => [],
    save: async () => { throw new Error('disk full') },
  }
  const store = new TodoStore(storage)
  await store.load()
  store.add('保留这条')
  await assert.rejects(store.save(), /disk full/)
  assert.equal(store.list().length, 1)
})`,
        },
      },
      {
        type: 'p',
        text: '异步存储通过适配器注入：核心只调用 `storage.load()`/`storage.save(todos)`，内存适配器用于测试，文件或数据库适配器用于真实运行。需要超时和失败回滚时，先让持久化成功，再提交内存状态，或保留回滚快照。',
      },
      {
        type: 'code',
        snippet: {
          lang: 'js',
          title: '文件存储适配器与保存顺序',
          code: `import { readFile, writeFile, rename } from 'node:fs/promises'

export function createFileStorage(file) {
  return {
    async load() {
      try {
        return JSON.parse(await readFile(file, 'utf8'))
      } catch (error) {
        if (error?.code === 'ENOENT') return []
        throw error
      }
    },
    async save(todos) {
      const temp = file + '.tmp'
      await writeFile(temp, JSON.stringify(todos, null, 2), 'utf8')
      await rename(temp, file) // 写完再原子替换，避免半截文件
    },
  }
}

// 更新内存前先持久化，失败就不提交新状态
const next = [...store.list(), { id: 't99', title: '先保存', done: false }]
await storage.save(next)
// 确认保存成功后再替换 store 内部状态（可把 replaceAll 作为 store 方法）`,
        },
      },
      {
        type: 'table',
        head: ['测试用例', '输入 / 操作', '期望结果'],
        rows: [
          ['空标题', '`store.add("   ")`', '抛 `TodoError`，`code === "EMPTY_TITLE"`'],
          ['修改返回值', '修改 `store.list()[0].title`', 'store 内数据不受影响'],
          ['未知 ID', '`store.toggle("missing")`', '抛 `NOT_FOUND`，任务列表不变'],
          ['持久化失败', '`save()` 抛错', '内存任务不会被误标为已保存或丢失'],
          ['加载脏数据', 'storage.load 返回对象而非数组', '抛 `CORRUPT_STORAGE`，不静默吞掉'],
        ],
      },
      {
        type: 'callout',
        tone: 'tip',
        title: '先让它可测试，再让它好看',
        text: '核心层不需要 DOM、Fastify 或 PostgreSQL 就能跑测试；等核心稳定，再套命令行或 HTTP 接口只是换一层入口。接下来的 Node.js 课程会在这个边界感上继续加 HTTP、数据库与部署。',
      },
      {
        type: 'p',
        text: '测试不需要很复杂：正常添加、空标题、未知 ID、原数组未被修改、存储失败后状态不脏，这五类用例就能挡住大多数回归。能说清这些边界，再进入 Node.js 的真实 HTTP 与数据库，会轻松很多。',
      },
      {
        type: 'quote',
        text: '小项目也能有清楚的边界：核心只讲规则，入口负责交互，存储适配器负责落地。',
      },
    ],
    exercise: {
      question:
        '在 `TodoStore` 中增加 `rename(id, rawTitle)`：找不到 ID 抛 `NOT_FOUND`，标题非法复用 `normalizeTitle` 的错误码，成功返回更新后的任务副本且不修改旧数组。再写出至少 3 条测试用例（不必写完整实现）。',
      hint: '参考 `toggle` 的 findIndex + map 更新；测试覆盖成功改名、未知 ID、空标题和返回值是否影响内部状态。',
      answer:
        '实现思路：`const title = normalizeTitle(rawTitle); const index = this.#items.findIndex((item) => item.id === id); if (index === -1) throw new TodoError("NOT_FOUND", "任务不存在"); this.#items = this.#items.map((item, i) => i === index ? { ...item, title } : item); return { ...this.#items[index] }`。注意先校验标题还是先查 ID 要和文档一致，避免错误码混乱。测试至少包括：`rename` 成功返回新标题且任务 id/done 不变；修改返回对象的 title 后再 `list()` 仍是新标题、内部不被外部反向修改；未知 ID 抛 `NOT_FOUND`；空白标题抛 `EMPTY_TITLE` 且原列表不变。',
    },
    deepDive: undefined,
  },
]
