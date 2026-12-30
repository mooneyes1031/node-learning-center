import type { JsLabPack, JsLabTask } from '@/types/content'

export const jsLabPacks: JsLabPack[] = [
  {
    id: 'values-functions',
    label: 'PACK 01',
    title: '值、函数与闭包',
    description: '先把类型判断、默认值、组合函数和闭包状态写顺，后面的异步和对象都建立在这上面。',
    accent: '#8a6b1f',
    lessonSlugs: ['js-values', 'js-functions', 'js-closures'],
  },
  {
    id: 'arrays-objects',
    label: 'PACK 02',
    title: '数组与不可变数据',
    description: '用 map / filter / reduce 和不修改原数据的写法，完成去重、分组、更新和分页。',
    accent: '#2f6f5e',
    lessonSlugs: ['js-arrays-objects'],
  },
  {
    id: 'errors-json-objects',
    label: 'PACK 03',
    title: '错误、JSON 与对象建模',
    description: '把外部输入当不可信数据：解析、校验、抛错、序列化，再用闭包和 class 封装任务。',
    accent: '#9a4a2f',
    lessonSlugs: ['js-errors-json', 'js-classes-modules'],
  },
  {
    id: 'promises-async',
    label: 'PACK 04',
    title: 'Promise 与异步控制',
    description: '从延迟、超时、重试到并发限制，把“等结果”写成能解释、能取消、不会漏错的代码。',
    accent: '#3f5f95',
    lessonSlugs: ['js-promises', 'js-async-timeout'],
  },
  {
    id: 'event-loop-capstone',
    label: 'PACK 05',
    title: '事件循环与综合挑战',
    description: '预测调度顺序，再完成防抖、单飞、事件总线和两个贴近真实业务的小项目。',
    accent: '#6b4d8f',
    lessonSlugs: ['js-event-loop', 'js-capstone'],
  },
  {
    id: 'js-advanced',
    label: 'PACK 06',
    title: 'JS 进阶加餐',
    description:
      '补齐工程里常见但基础课不展开的进阶工具：Generator 与迭代器协议、Proxy/Reflect、WeakMap/WeakSet 和正则高级用法。',
    accent: '#7a3e65',
    lessonSlugs: [
      'js-functions',
      'js-arrays-objects',
      'js-async-timeout',
      'js-classes-modules',
      'js-closures',
      'js-errors-json',
    ],
  },
]

export const jsLabTasks: JsLabTask[] = [
  // PACK 01 · 值、函数与闭包
  {
    id: 'describe-value',
    packId: 'values-functions',
    lessonSlug: 'js-values',
    title: '给任意值起对名字',
    level: '入门',
    minutes: 5,
    prompt:
      '写一个 describeValue(value)，把任意值归成准确的类型标签。它专门解决三个常见坑：typeof null 是 "object"，数组的 typeof 也是 "object"，NaN 的 typeof 是 "number"。',
    requirements: [
      'null 返回 "null"，数组返回 "array"。',
      'NaN 返回 "nan"；其余数字（包括 0、-1.5）返回 "number"。',
      '其他值直接返回 typeof 的结果（如 "string"、"function"、"undefined"）。',
    ],
    entry: 'describeValue',
    starter: `function describeValue(value) {
  // 先处理 null、数组和 NaN，再交给 typeof
}`,
    hint: '顺序很重要：先判断 value === null，再用 Array.isArray，再用 typeof value === "number" && Number.isNaN(value) 单独拦 NaN，最后 return typeof value。不要用 || 判断，0 和空字符串会被吞掉。',
    solution: `function describeValue(value) {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  if (typeof value === 'number' && Number.isNaN(value)) return 'nan'
  return typeof value
}`,
    explanation:
      'typeof null 是历史遗留的 "object"，数组和普通对象也都返回 "object"，NaN 又属于 number。分类函数要按特例优先、通用兜底写，这样以后再加类型也知道该插在哪。',
    tests: [
      { name: 'null 不能被 typeof 骗成 object', code: 'return entry(null)', expected: 'null' },
      { name: '数组优先于 object', code: 'return entry([1, 2])', expected: 'array' },
      { name: 'NaN 单独归类', code: 'return [entry(NaN), entry(0), entry(-1.5)]', expected: ['nan', 'number', 'number'] },
      { name: '函数、对象和 undefined 走 typeof', code: 'return [entry(() => {}), entry({}), entry(undefined)]', expected: ['function', 'object', 'undefined'] },
      { name: '字符串、布尔、bigint、symbol 也准确', code: 'return [entry(""), entry(false), entry(1n), entry(Symbol("x"))]', expected: ['string', 'boolean', 'bigint', 'symbol'] },
    ],
  },
  {
    id: 'to-number-or',
    packId: 'values-functions',
    lessonSlug: 'js-values',
    title: '把表单数字安全转成 number',
    level: '入门',
    minutes: 6,
    prompt:
      '查询参数和表单送来的数字经常是字符串。写 toNumberOr(raw, fallback)：能解析成有限数字时返回 number，否则返回 fallback。空字符串、纯空白、null、undefined、布尔值、对象、数组、Infinity 和 NaN 都算无效。',
    requirements: [
      '数字 0 和字符串 "0" 都是合法值，返回 0。',
      '"12.5" 返回 12.5，"1e3" 返回 1000；"12px"、"abc"、"Infinity" 返回 fallback。',
      '只接受 typeof 为 number 或 string 的输入；其他类型一律返回 fallback。',
      '空字符串和纯空白字符串返回 fallback，不能靠 Number(raw) 自己判断。',
    ],
    entry: 'toNumberOr',
    starter: `function toNumberOr(raw, fallback) {
  // 空串要单独当成无效，不要直接 Number(raw)
}`,
    hint: '先分支 typeof raw === "number" 与 typeof raw === "string"。字符串先 trim()，为空直接 fallback；再 Number(trimmed)，最后用 Number.isFinite 过滤 NaN 和 Infinity。',
    solution: `function toNumberOr(raw, fallback) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : fallback
  if (typeof raw !== 'string') return fallback
  const trimmed = raw.trim()
  if (!trimmed) return fallback
  const value = Number(trimmed)
  return Number.isFinite(value) ? value : fallback
}`,
    explanation:
      'Number("") 和 Number("   ") 都等于 0，Number(true) 等于 1，Number([]) 也等于 0。直接 Number(raw) 会把“没填”悄悄变成合法的 0 或 1，所以入口必须先把类型和空串管住。',
    tests: [
      { name: '0 和 "0" 都是合法值', code: 'return [entry("0", 5), entry(0, 5)]', expected: [0, 0] },
      { name: '小数、科学计数法和负数', code: 'return [entry("12.5", 0), entry("1e3", 0), entry("-3", 0)]', expected: [12.5, 1000, -3] },
      { name: '空串、空白和带单位字符串', code: 'return [entry("", 7), entry("   ", 7), entry("12px", 7)]', expected: [7, 7, 7] },
      { name: '非字符串非数字直接拒绝', code: 'return [entry(null, 9), entry(undefined, 9), entry(true, 9), entry([], 9)]', expected: [9, 9, 9, 9] },
      { name: 'Infinity 和 NaN 都无效', code: 'return [entry(Infinity, 1), entry("Infinity", 1), entry(NaN, 1)]', expected: [1, 1, 1] },
    ],
  },
  {
    id: 'apply-defaults',
    packId: 'values-functions',
    lessonSlug: 'js-values',
    title: '只为空值补默认值',
    level: '入门',
    minutes: 6,
    prompt:
      '接口收到 { page, limit, keyword, minPrice, active }，前端可能传 null 或干脆不传。写 applyDefaults(input)，返回只包含这五个字段的新对象，只把 null / undefined 替换为默认值，已有的合法假值 0、false、"" 必须原样保留。',
    requirements: [
      '默认值：page = 1、limit = 20、keyword = ""、minPrice = 0、active = true。',
      '只处理 null 和 undefined 缺省，不能用 || 把 0、false、"" 替换掉。',
      '返回新对象，不能修改 input；测试会冻结 input。',
      '返回对象只包含这五个字段。',
    ],
    entry: 'applyDefaults',
    starter: `const DEFAULTS = { page: 1, limit: 20, keyword: '', minPrice: 0, active: true }

function applyDefaults(input) {
  // 用 ?? 而不是 ||，并返回新对象
}`,
    hint: '用空值合并 ?? 逐个字段取值，例如 input.page ?? DEFAULTS.page。input 里的多余字段不要带进返回对象，直接构造一个新对象字面量最清楚。',
    solution: `const DEFAULTS = { page: 1, limit: 20, keyword: '', minPrice: 0, active: true }

function applyDefaults(input) {
  return {
    page: input.page ?? DEFAULTS.page,
    limit: input.limit ?? DEFAULTS.limit,
    keyword: input.keyword ?? DEFAULTS.keyword,
    minPrice: input.minPrice ?? DEFAULTS.minPrice,
    active: input.active ?? DEFAULTS.active,
  }
}`,
    explanation:
      '?? 只在左边是 null 或 undefined 时取右边；|| 会把 0、false、"" 也当成“没有”。返回新对象而不是改入参，调用方就不会出现“填完默认值，原请求对象也变了”的副作用。',
    tests: [
      { name: '完全缺省时填满五个默认值', code: 'return entry({})', expected: { page: 1, limit: 20, keyword: '', minPrice: 0, active: true } },
      { name: '合法假值必须保留', code: 'return entry({ page: 0, limit: 0, keyword: "", minPrice: 0, active: false })', expected: { page: 0, limit: 0, keyword: '', minPrice: 0, active: false } },
      { name: 'null 和 undefined 才触发默认值', code: 'return entry({ page: null, limit: undefined, keyword: null, active: undefined })', expected: { page: 1, limit: 20, keyword: '', minPrice: 0, active: true } },
      { name: '冻结的输入不能被修改', code: 'const input = Object.freeze({ page: 2, keyword: "book" }); return entry(input)', expected: { page: 2, limit: 20, keyword: 'book', minPrice: 0, active: true } },
      { name: '返回的是新对象', code: 'const input = { page: 3 }; const out = entry(input); out.page = 99; return input.page', expected: 3 },
    ],
  },
  {
    id: 'compose-functions',
    packId: 'values-functions',
    lessonSlug: 'js-functions',
    title: '从右到左组合函数',
    level: '进阶',
    minutes: 8,
    prompt:
      '写 compose(...fns)，把多个函数组合成一个新函数，执行顺序从右到左，比如 compose(f, g)(x) 等价于 f(g(x))。没有传入任何函数时，返回一个原样返回输入的函数。',
    requirements: [
      '最右边（最先执行）的函数接收调用时的全部参数；之后每个函数只接收上一个函数的返回值。',
      'compose() 返回的函数把第一个参数原样返回。',
      '不执行任何函数时不要报错。',
      '组合结果是新函数，不改动传入的函数。',
    ],
    entry: 'compose',
    starter: `function compose(...fns) {
  // 返回一个新函数；用 reduceRight 或手写循环
}`,
    hint: '先处理 fns.length === 0。否则取 fns 最后一个函数，用 call 时收到的 args 调用它，得到第一次结果；然后从倒数第二个开始往前循环，把结果依次传给每个函数。',
    solution: `function compose(...fns) {
  return (...args) => {
    if (fns.length === 0) return args[0]
    let result = fns[fns.length - 1](...args)
    for (let index = fns.length - 2; index >= 0; index -= 1) {
      result = fns[index](result)
    }
    return result
  }
}`,
    explanation:
      '组合函数把“先清洗、再转换、最后格式化”拆成独立小函数，再拼成一条可复用的管线。注意执行顺序和书写顺序相反：最右边的先跑，因此它拿到的才是全部原始参数。',
    tests: [
      { name: 'compose(f, g)(x) 等于 f(g(x))', code: 'const fn = entry((x) => x + 1, (x) => x * 2); return fn(3)', expected: 7 },
      { name: '只有最右边的函数拿到全部参数', code: 'const fn = entry(String, Math.max); return fn(1, 3, 2)', expected: '3' },
      { name: '没有函数时原样返回输入', code: 'return entry()("abc")', expected: 'abc' },
      { name: '三个函数按从右到左执行', code: 'const fn = entry((x) => x + "!", (s) => s.trim(), (s) => s.toLowerCase()); return fn("  Hi ")', expected: 'hi!' },
      { name: '组合不会改动原函数', code: 'const f = (x) => x * 2; const g = (x) => x + 1; const h = entry(f, g); return [h(4), f(5), g(4)]', expected: [10, 10, 5] },
    ],
  },
  {
    id: 'memoize-function',
    packId: 'values-functions',
    lessonSlug: 'js-closures',
    title: '用闭包缓存函数结果',
    level: '进阶',
    minutes: 8,
    prompt:
      '写 memoize(fn)，返回一个带缓存的函数：同一组参数第二次调用时直接返回第一次的结果，不再执行 fn。缓存用 Map，key 用 JSON.stringify(args)（约定参数都可被 JSON 序列化）。fn 抛错时不要把失败写进缓存。',
    requirements: [
      '相同参数只真正执行一次 fn，后续直接返回缓存值。',
      'fn 返回 0、false、"" 或 undefined 时也算有效缓存。',
      'fn 抛错时不写缓存，下一次调用要重新执行。',
      '不同参数（包括类型不同，如 2 和 "2"）必须是不同的缓存项。',
    ],
    entry: 'memoize',
    starter: `function memoize(fn) {
  // 缓存命中判断要用 map.has(key)，不是 if (map.get(key))
}`,
    hint: 'cache 用 Map 放在闭包里。每次调用先算 key = JSON.stringify(args)，用 cache.has(key) 判命中；未命中时再执行 fn，把返回值 set 进去并返回。fn 抛错会直接跳出，不会执行 set。',
    solution: `function memoize(fn) {
  const cache = new Map()
  return (...args) => {
    const key = JSON.stringify(args)
    if (cache.has(key)) return cache.get(key)
    const value = fn(...args)
    cache.set(key, value)
    return value
  }
}`,
    explanation:
      '缓存存在闭包里，每个 memoized 函数各自独立，外部改不到。用 has 而不是 get 的真假值判断，是因为 0、false、空字符串本来就是合法返回值；先执行 fn 再 set，抛错自然不会被缓存。',
    tests: [
      { name: '同样参数只执行一次', code: 'let calls = 0; const fast = entry((n) => { calls += 1; return n * 2 }); return [fast(3), fast(3), calls]', expected: [6, 6, 1] },
      { name: '多参数按参数列表区分', code: 'let calls = 0; const fast = entry((a, b) => { calls += 1; return a + b }); return [fast(1, 2), fast(1, 3), fast(1, 2), calls]', expected: [3, 4, 3, 2] },
      { name: '0 和 false 也能正常缓存', code: 'let calls = 0; const fast = entry((v) => { calls += 1; return v }); return [fast(0), fast(0), fast(false), fast(false), calls]', expected: [0, 0, false, false, 2] },
      { name: '抛错的结果不进缓存', code: 'let calls = 0; const fast = entry((n) => { calls += 1; if (n < 0) throw new Error("negative"); return n }); try { fast(-1) } catch {} try { fast(-1) } catch {} return calls', expected: 2 },
      { name: '数字 2 与字符串 "2" 不混淆', code: 'const fast = entry((a, b) => a + b); return [fast(2, 3), fast("2", "3")]', expected: [5, '23'] },
    ],
  },
  {
    id: 'make-counter',
    packId: 'values-functions',
    lessonSlug: 'js-closures',
    title: '闭包计数器',
    level: '入门',
    minutes: 7,
    prompt:
      '写 makeCounter(start = 0, step = 1)，返回一个计数器对象，包含三个方法：next() 把当前值加上 step 并返回新值；current() 返回当前值；reset() 把当前值恢复为 start 并返回 start。每个计数器状态独立，外部只能通过这三个方法操作。',
    requirements: [
      'next、current、reset 三个方法共享同一个闭包状态。',
      'reset() 恢复为 start，但保留原来的 step；reset 之后 next() 仍按 step 往后加。',
      'step 可以是负数；start 缺省为 0、step 缺省为 1。',
      '返回对象只暴露 next / current / reset 三个方法，不能把状态存成可直接改的属性。',
      '两次调用 makeCounter 得到的计数器互不影响。',
    ],
    entry: 'makeCounter',
    starter: `function makeCounter(start = 0, step = 1) {
  // 用闭包保存当前值，只返回方法
}`,
    hint: '在函数里声明 let value = start，并在返回对象里的三个方法中读写 value。reset 里写 value = start。不要用 this.value，那样调用者可以绕过方法直接改属性。',
    solution: `function makeCounter(start = 0, step = 1) {
  let value = start
  return {
    next() {
      value += step
      return value
    },
    current() {
      return value
    },
    reset() {
      value = start
      return value
    },
  }
}`,
    explanation:
      '闭包让 value 留在函数作用域里：三个方法都能访问它，外部却改不到。如果在工厂函数里用 var 或者把状态挂在 this 上，多个计数器或外部赋值就容易串状态、被篡改。',
    tests: [
      { name: '按 step 递增并返回新值', code: 'const c = entry(10, 2); return [c.next(), c.next(), c.current()]', expected: [12, 14, 14] },
      { name: '默认从 0 每次加 1，reset 回到起点', code: 'const c = entry(); return [c.current(), c.next(), c.current(), c.reset(), c.current()]', expected: [0, 1, 1, 0, 0] },
      { name: '两个计数器状态独立', code: 'const a = entry(0, 1); const b = entry(100, 10); a.next(); a.next(); b.next(); return [a.current(), b.current()]', expected: [2, 110] },
      { name: '负数 step 和 reset 后继续按原 step 走', code: 'const c = entry(5, -1); return [c.next(), c.next(), c.reset(), c.next()]', expected: [4, 3, 5, 4] },
      { name: '只暴露三个方法，不暴露状态字段', code: 'const c = entry(); c.next(); return Object.keys(c).sort()', expected: ['current', 'next', 'reset'] },
    ],
  },

  // PACK 02 · 数组与不可变数据
  {
    id: 'unique-by',
    packId: 'arrays-objects',
    lessonSlug: 'js-arrays-objects',
    title: '按 key 去重且保持顺序',
    level: '入门',
    minutes: 6,
    prompt:
      '写 uniqueBy(items, keyFn)，按 keyFn(item, index) 的返回值去重：保留第一次出现的元素和原顺序，返回新数组，不修改原数组。',
    requirements: [
      'keyFn 接收 (item, index)，返回用来判重的字符串或数字。',
      '重复项保留第一次出现的那一个，后面的丢弃。',
      '返回新数组；不修改 items。',
      '空数组返回空数组。',
    ],
    entry: 'uniqueBy',
    starter: `function uniqueBy(items, keyFn) {
  // 用 Set 记住见过的 key
}`,
    hint: '在闭包里创建一个 new Set()，用 items.filter((item, index) => { ... })：算出 key，seen.has(key) 就 return false，否则 seen.add(key) 并 return true。',
    solution: `function uniqueBy(items, keyFn) {
  const seen = new Set()
  return items.filter((item, index) => {
    const key = keyFn(item, index)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}`,
    explanation:
      'filter 总是返回新数组，Set 的查找是常数时间。相比在循环里用 indexOf 或 find 比较整个对象，按 key 去重既能保留第一次出现的对象，也不会改动原数组。',
    tests: [
      { name: '对象按 id 去重保留第一个', code: 'return entry([{ id: 1, name: "a" }, { id: 2, name: "b" }, { id: 1, name: "c" }], (item) => item.id)', expected: [{ id: 1, name: 'a' }, { id: 2, name: 'b' }] },
      { name: '原始值直接按自身去重', code: 'return entry([3, 1, 3, 2, 1], (n) => n)', expected: [3, 1, 2] },
      { name: '空数组返回空数组', code: 'return entry([], (n) => n)', expected: [] },
      { name: 'keyFn 能拿到下标', code: 'return entry(["a", "b", "c"], (item, index) => index % 2)', expected: ['a', 'b'] },
      { name: '不修改冻结的原数组', code: 'const input = Object.freeze([{ id: "x" }, { id: "x" }, { id: "y" }]); return entry(input, (item) => item.id)', expected: [{ id: 'x' }, { id: 'y' }] },
    ],
  },
  {
    id: 'group-by',
    packId: 'arrays-objects',
    lessonSlug: 'js-arrays-objects',
    title: '把列表按 key 分组',
    level: '入门',
    minutes: 7,
    prompt:
      '写 groupBy(items, keyFn)，按 keyFn(item, index) 的返回值分组，返回普通对象：每个 key 对应一个数组，组内元素保持原顺序，原数组不被修改。',
    requirements: [
      '返回值是普通对象（不是 Map），键是 keyFn 返回的字符串或数字。',
      '组内元素顺序与原数组一致；空数组返回 {}。',
      '不修改原数组；测试会冻结输入。',
      '键名是 "toString" 这类对象自带属性名时也要正常工作，不能被原型上的函数干扰。',
    ],
    entry: 'groupBy',
    starter: `function groupBy(items, keyFn) {
  // 用 Map 收集，最后用 Object.fromEntries 转成普通对象
}`,
    hint: '别直接 const groups = {} 然后 groups[key].push(...)，因为 key 为 "toString" 时会撞到原型上的函数。可以用 new Map()，取值时 map.get(key) ?? []，最后 return Object.fromEntries(map)。',
    solution: `function groupBy(items, keyFn) {
  const groups = new Map()
  items.forEach((item, index) => {
    const key = keyFn(item, index)
    const list = groups.get(key) ?? []
    list.push(item)
    groups.set(key, list)
  })
  return Object.fromEntries(groups)
}`,
    explanation:
      '普通对象继承自 Object.prototype，键名恰好是 toString、constructor 时容易读到函数而不是数组。Map 的键不跟原型链混在一起，最后再转普通对象，既安全又方便返回。',
    tests: [
      { name: '按 type 分组', code: 'return entry([{ type: "bug", id: 1 }, { type: "feat", id: 2 }, { type: "bug", id: 3 }], (item) => item.type)', expected: { bug: [{ type: 'bug', id: 1 }, { type: 'bug', id: 3 }], feat: [{ type: 'feat', id: 2 }] } },
      { name: '空数组返回空对象', code: 'return entry([], (item) => item)', expected: {} },
      { name: '数字 key 会变成对象属性名', code: 'return entry(["a", "bb", "c", "dd"], (s) => s.length)', expected: { 1: ['a', 'c'], 2: ['bb', 'dd'] } },
      { name: '组内保持原顺序', code: 'return entry([5, 1, 3, 2, 4], (n) => (n % 2 === 0 ? "even" : "odd"))', expected: { odd: [5, 1, 3], even: [2, 4] } },
      { name: 'key 撞到原型属性也不出错', code: 'const input = Object.freeze(["x", "y"]); return entry(input, (s) => (s === "x" ? "toString" : "y"))', expected: { toString: ['x'], y: ['y'] } },
    ],
  },
  {
    id: 'update-task',
    packId: 'arrays-objects',
    lessonSlug: 'js-arrays-objects',
    title: '不可变地更新一个任务',
    level: '进阶',
    minutes: 8,
    prompt:
      '写 updateTask(tasks, id, patch)，在任务列表里更新指定 id 的任务。返回新数组：命中的任务返回合并了 patch 的新对象，未命中的任务保持原引用；即使 patch 里带了 id，也不能改掉任务原来的 id。不要修改原数组、任务对象或 patch。',
    requirements: [
      '永远返回新数组；没有命中时元素引用保持不变。',
      '命中的任务返回新对象，未命中的任务保持原对象引用。',
      'patch 不能覆盖原 task.id。',
      '不修改 tasks、task 或 patch；测试会冻结它们。',
    ],
    entry: 'updateTask',
    starter: `function updateTask(tasks, id, patch) {
  // map 返回新数组，命中的元素展开成新对象
}`,
    hint: '用 tasks.map：命中 task.id === id 时返回 { ...task, ...patch, id: task.id }，否则原样返回 task。展开只会复制顶层字段，所以冻结顶层对象也不会报错。',
    solution: `function updateTask(tasks, id, patch) {
  return tasks.map((task) =>
    task.id === id ? { ...task, ...patch, id: task.id } : task,
  )
}`,
    explanation:
      '不可变更新不是“把所有东西深拷贝一遍”，而是只复制发生变化的那条路径：数组是新数组，命中的任务是新对象，其余元素复用。把 id 放在展开之后，是防止外部 patch 把身份字段改坏。',
    tests: [
      { name: '只更新命中的任务', code: 'return entry([{ id: 1, title: "A", done: false }, { id: 2, title: "B", done: false }], 2, { done: true })', expected: [{ id: 1, title: 'A', done: false }, { id: 2, title: 'B', done: true }] },
      { name: '冻结输入下仍能生成新数组和新任务', code: 'const tasks = Object.freeze([Object.freeze({ id: 1, title: "A", done: false }), Object.freeze({ id: 2, title: "B", done: false })]); const patch = Object.freeze({ done: true }); const out = entry(tasks, 1, patch); return { out, original: tasks[0], sameRef: out[1] === tasks[1], newArray: out !== tasks }', expected: { out: [{ id: 1, title: 'A', done: true }, { id: 2, title: 'B', done: false }], original: { id: 1, title: 'A', done: false }, sameRef: true, newArray: true } },
      { name: 'patch 里带 id 也不能改名', code: 'return entry([{ id: "t1", title: "A" }], "t1", { id: "hacked", title: "B" })', expected: [{ id: 't1', title: 'B' }] },
      { name: '没有命中时返回新数组、元素复用', code: 'const tasks = [{ id: 1 }]; const out = entry(tasks, 9, { done: true }); return { sameArray: out === tasks, sameItem: out[0] === tasks[0], length: out.length }', expected: { sameArray: false, sameItem: true, length: 1 } },
    ],
  },
  {
    id: 'sort-by-price',
    packId: 'arrays-objects',
    lessonSlug: 'js-arrays-objects',
    title: '按价格排序但不改原列表',
    level: '入门',
    minutes: 6,
    prompt:
      '写 sortByPrice(products)，把商品按 price 从低到高排序并返回新数组，不修改原数组。price 不是有限数字（null、undefined、NaN、Infinity）的商品统一排到最后；这些“没有有效价格”的商品之间保持原来的相对顺序，价格相同的也保持稳定。',
    requirements: [
      '返回新数组，products 本身和里面的对象都不被修改。',
      '有限数字价格升序排列，价格相同保持原相对顺序。',
      '非有限数字价格排在所有有效价格之后，彼此保持原顺序。',
      '使用复制后的数组再 sort，不能直接 products.sort(...)。',
    ],
    entry: 'sortByPrice',
    starter: `function sortByPrice(products) {
  // [...products].sort(...) 才是新数组
}`,
    hint: '先写 hasPrice(p) = typeof p.price === "number" && Number.isFinite(p.price)。比较函数里：两边都没价格返回 0，左边没有返回 1，右边没有返回 -1，否则返回 a.price - b.price。',
    solution: `function sortByPrice(products) {
  const hasPrice = (product) =>
    typeof product.price === 'number' && Number.isFinite(product.price)
  return [...products].sort((a, b) => {
    const aOk = hasPrice(a)
    const bOk = hasPrice(b)
    if (!aOk && !bOk) return 0
    if (!aOk) return 1
    if (!bOk) return -1
    return a.price - b.price
  })
}`,
    explanation:
      'Array.prototype.sort 会直接改原数组，并返回同一个数组；先展开复制是最小成本的不可变做法。比较函数返回 0 时保留原顺序，现代 JavaScript 的排序是稳定的，所以同价商品的原有顺序不会乱。',
    tests: [
      { name: '按价格升序', code: 'const items = [{ name: "b", price: 20 }, { name: "a", price: 10 }, { name: "c", price: 30 }]; return entry(items).map((p) => p.name)', expected: ['a', 'b', 'c'] },
      { name: '同价保持原相对顺序', code: 'const items = [{ name: "a", price: 10 }, { name: "b", price: 5 }, { name: "c", price: 10 }, { name: "d", price: 5 }]; return entry(items).map((p) => p.name)', expected: ['b', 'd', 'a', 'c'] },
      { name: '缺失或非法的价格排最后', code: 'const items = [{ name: "x", price: null }, { name: "y", price: 20 }, { name: "z", price: 5 }, { name: "w" }]; return entry(items).map((p) => p.name)', expected: ['z', 'y', 'x', 'w'] },
      { name: '冻结输入时原顺序不变', code: 'const items = Object.freeze([Object.freeze({ name: "b", price: 2 }), Object.freeze({ name: "a", price: 1 })]); const out = entry(items); return { names: out.map((p) => p.name), original: items.map((p) => p.name), newArray: out !== items }', expected: { names: ['a', 'b'], original: ['b', 'a'], newArray: true } },
      { name: 'NaN 和 Infinity 也算无效价格', code: 'return entry([{ name: "nan", price: NaN }, { name: "ok", price: 1 }, { name: "inf", price: Infinity }]).map((p) => p.name)', expected: ['ok', 'nan', 'inf'] },
    ],
  },
  {
    id: 'paginate-list',
    packId: 'arrays-objects',
    lessonSlug: 'js-arrays-objects',
    title: '越界也能兜住的分页',
    level: '进阶',
    minutes: 7,
    prompt:
      '写 paginate(items, page, pageSize)，page 从 1 开始，返回 { items, page, pageSize, total, totalPages, hasPrev, hasNext }。totalPages 至少为 1（空列表也是 1）；page 小于 1 时按 1 处理，大于 totalPages 时按 totalPages 处理；最后再按夹取后的页码切片。',
    requirements: [
      'pageSize 按传入的正整数使用；返回值里的 page 必须是夹取后的实际页码。',
      'totalPages = Math.max(1, Math.ceil(total / pageSize))，total 是原数组长度。',
      'hasPrev 表示当前页之前是否还有页，hasNext 表示之后是否还有页。',
      'items 是新数组，不修改原数组；空列表 items 为 []。',
    ],
    entry: 'paginate',
    starter: `function paginate(items, page, pageSize) {
  // 先算 totalPages，再把 page 夹到合法范围
}`,
    hint: '先 totalPages，再 const current = Math.min(Math.max(1, Math.trunc(Number(page)) || 1), totalPages)；start = (current - 1) * pageSize；items.slice(start, start + pageSize)。',
    solution: `function paginate(items, page, pageSize) {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(Math.max(1, Math.trunc(Number(page)) || 1), totalPages)
  const start = (current - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    pageSize,
    total,
    totalPages,
    hasPrev: current > 1,
    hasNext: current < totalPages,
  }
}`,
    explanation:
      '分页边界出错通常是因为先 slice 再判断页码：0 会产生负下标，99 会得到空列表但状态还显示第 99 页。先算出夹取后的当前页，再切数据，返回的页码和列表才会一致。',
    tests: [
      { name: '中间页', code: 'return entry([1, 2, 3, 4, 5], 2, 2)', expected: { items: [3, 4], page: 2, pageSize: 2, total: 5, totalPages: 3, hasPrev: true, hasNext: true } },
      { name: 'page 小于 1 按第 1 页处理', code: 'return entry(["a", "b", "c"], 0, 2)', expected: { items: ['a', 'b'], page: 1, pageSize: 2, total: 3, totalPages: 2, hasPrev: false, hasNext: true } },
      { name: 'page 超过总页数按最后一页处理', code: 'return entry([1, 2, 3], 99, 2)', expected: { items: [3], page: 2, pageSize: 2, total: 3, totalPages: 2, hasPrev: true, hasNext: false } },
      { name: '空列表 totalPages 为 1', code: 'return entry([], 1, 5)', expected: { items: [], page: 1, pageSize: 5, total: 0, totalPages: 1, hasPrev: false, hasNext: false } },
      { name: '切片是新数组，不修改原数组', code: 'const input = Object.freeze([1, 2, 3]); const out = entry(input, 1, 2); return [out.items, input, out.items !== input]', expected: [[1, 2], [1, 2, 3], true] },
    ],
  },
  {
    id: 'partition-list',
    packId: 'arrays-objects',
    lessonSlug: 'js-arrays-objects',
    title: '一次遍历分成两组',
    level: '入门',
    minutes: 5,
    prompt:
      '写 partition(items, predicate)，一次遍历把数组分成满足条件和不满足条件两组，返回 [matched, rest]，两个数组都保持原来的相对顺序，不修改原数组。predicate 接收 (item, index)。',
    requirements: [
      '返回 [满足条件的元素数组, 不满足条件的元素数组]。',
      '按原顺序放入各自数组，predicate(item, index) 使用真值判断。',
      '空数组返回 [[], []]；不修改输入。',
    ],
    entry: 'partition',
    starter: `function partition(items, predicate) {
  // 准备两个数组，遍历一次分别 push
}`,
    hint: '先声明 const matched = [] 和 const rest = []，用 items.forEach((item, index) => { if (predicate(item, index)) matched.push(item); else rest.push(item) })，最后 return [matched, rest]。',
    solution: `function partition(items, predicate) {
  const matched = []
  const rest = []
  items.forEach((item, index) => {
    if (predicate(item, index)) matched.push(item)
    else rest.push(item)
  })
  return [matched, rest]
}`,
    explanation:
      '两次 filter 也能写出同样的结果，但要遍历两遍、判断两次。一次遍历加两个输出数组更直接，也方便以后在同一个循环里顺便累计数量或总和。',
    tests: [
      { name: '奇偶分组', code: 'return entry([1, 2, 3, 4, 5, 6], (n) => n % 2 === 0)', expected: [[2, 4, 6], [1, 3, 5]] },
      { name: '空数组分成两个空数组', code: 'return entry([], (n) => n)', expected: [[], []] },
      { name: 'predicate 能拿到下标', code: 'return entry(["a", "b", "c", "d"], (item, index) => index < 2)', expected: [['a', 'b'], ['c', 'd']] },
      { name: '按真值判断，不要求布尔值', code: 'return entry([0, 1, "", "x", null, false], (v) => v)', expected: [[1, 'x'], [0, '', null, false]] },
      { name: '冻结输入下正常工作', code: 'const input = Object.freeze([3, 1, 2]); const out = entry(input, (n) => n > 1); return { out, input }', expected: { out: [[3, 2], [1]], input: [3, 1, 2] } },
    ],
  },

  // PACK 03 · 错误、JSON 与对象建模
  {
    id: 'safe-json-parse',
    packId: 'errors-json-objects',
    lessonSlug: 'js-errors-json',
    title: '不抛异常的 JSON 解析',
    level: '入门',
    minutes: 5,
    prompt:
      '写 safeJsonParse(text)：JSON 解析成功时返回 { ok: true, value }，失败时返回 { ok: false, error: "INVALID_JSON" }，永远不要抛异常。成功解析出 null、false、0、"" 也是合法结果，不能当成失败。',
    requirements: [
      'text 不是字符串、空字符串或非法 JSON 都返回 { ok: false, error: "INVALID_JSON" }。',
      '成功时 ok 为 true，value 是 JSON.parse 的结果。',
      'JSON 顶层是 null、false、0 或字符串时必须正常成功。',
      '函数内部用 try / catch 包住 JSON.parse，不让异常外泄。',
    ],
    entry: 'safeJsonParse',
    starter: `function safeJsonParse(text) {
  // 非法输入不要抛出去，用返回值表示失败
}`,
    hint: '先判断 typeof text !== "string" 直接返回失败对象。然后 try { return { ok: true, value: JSON.parse(text) } } catch { return { ok: false, error: "INVALID_JSON" } }。',
    solution: `function safeJsonParse(text) {
  if (typeof text !== 'string') return { ok: false, error: 'INVALID_JSON' }
  try {
    return { ok: true, value: JSON.parse(text) }
  } catch {
    return { ok: false, error: 'INVALID_JSON' }
  }
}`,
    explanation:
      '把“失败”变成返回值后，调用方可以用 if (!result.ok) 统一走兜底逻辑，而不会在循环或请求处理中间被异常打断。注意不能靠 value 的真假值判断成功与否，否则合法 JSON null 会被误判。',
    tests: [
      { name: '解析对象', code: 'return entry("{\\"a\\":1}")', expected: { ok: true, value: { a: 1 } } },
      { name: 'null、false、0 都是合法 JSON', code: 'return [entry("null"), entry("false"), entry("0"), entry("[1,2]")]', expected: [{ ok: true, value: null }, { ok: true, value: false }, { ok: true, value: 0 }, { ok: true, value: [1, 2] }] },
      { name: '非法输入返回失败对象而不是抛错', code: 'return [entry("{bad"), entry(""), entry(undefined), entry(null)]', expected: [{ ok: false, error: 'INVALID_JSON' }, { ok: false, error: 'INVALID_JSON' }, { ok: false, error: 'INVALID_JSON' }, { ok: false, error: 'INVALID_JSON' }] },
      { name: 'JSON 字符串也正常解析', code: 'return entry("\\"hello\\"")', expected: { ok: true, value: 'hello' } },
      { name: '坏 JSON 不会让 try 外泄', code: 'try { return entry("{") } catch (error) { return "threw" }', expected: { ok: false, error: 'INVALID_JSON' } },
    ],
  },
  {
    id: 'parse-tags',
    packId: 'errors-json-objects',
    lessonSlug: 'js-errors-json',
    title: '清洗 JSON 字符串里的标签',
    level: '进阶',
    minutes: 7,
    prompt:
      '配置里的 tags 字段是一段 JSON 字符串，例如 \'["node"," api ","", "node", 42, null]\'。写 parseTags(raw)：解析失败或结果不是数组时返回 []；只保留字符串项，trim 后去掉空串，按第一次出现顺序去重，忽略其他类型，永远不抛异常。',
    requirements: [
      'raw 不是合法 JSON 或解析结果不是数组时返回 []。',
      '只保留 typeof item === "string"，数字、null、对象、嵌套数组全部忽略。',
      '每个字符串 trim()；空串丢弃；去重并保持第一次出现的顺序。',
      '返回新数组；空输入或空数组返回 []。',
    ],
    entry: 'parseTags',
    starter: `function parseTags(raw) {
  // 先安全解析，再逐项校验类型，最后 trim + 去重
}`,
    hint: '可以自己 try / catch JSON.parse，也可以复用上一题的思路。解析后用 Array.isArray 检查；遍历时 typeof item === "string" 才处理，trim 后非空且没在 Set 里才 push。',
    solution: `function parseTags(raw) {
  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(parsed)) return []
  const result = []
  const seen = new Set()
  for (const item of parsed) {
    if (typeof item !== 'string') continue
    const tag = item.trim()
    if (!tag || seen.has(tag)) continue
    seen.add(tag)
    result.push(tag)
  }
  return result
}`,
    explanation:
      '外部 JSON 是不可信输入，要一层层验证：先保证能解析，再保证是数组，最后保证每一项是字符串。只做第一层 try/catch 就假设里面都是字符串，遇到 42 或 null 时调用 trim() 仍会让整批请求失败。',
    tests: [
      { name: '过滤非字符串、空串和重复项', code: 'return entry("[\\"node\\",\\" api \\",\\"\\", \\"node\\", 42, null]")', expected: ['node', 'api'] },
      { name: '非法 JSON 和非数组都返回空数组', code: 'return [entry("not json"), entry("{\\"a\\":1}"), entry(null), entry("[1, 2]")]', expected: [[], [], [], []] },
      { name: 'trim 后再判重', code: 'return entry("[\\"  a \\", \\"a\\", \\"b\\", \\" a \\"]")', expected: ['a', 'b'] },
      { name: '对象、数组和空白项都忽略', code: 'return entry("[\\"ok\\", {\\"x\\":1}, [\\"nested\\"], \\"  \\", \\"ok2\\"]")', expected: ['ok', 'ok2'] },
      { name: '空数组', code: 'return entry("[]")', expected: [] },
    ],
  },
  {
    id: 'normalize-task',
    packId: 'errors-json-objects',
    lessonSlug: 'js-errors-json',
    title: '校验并规范化任务输入',
    level: '进阶',
    minutes: 9,
    prompt:
      '写 normalizeTask(input) 校验并规范化任务对象，返回只含 { id, title, done, tags } 的新对象，不修改输入。校验规则见右侧要求，错误类型和信息必须完全一致。',
    requirements: [
      'input 不是普通对象（null、数组、字符串等）抛 TypeError("任务必须是对象")。',
      'id 必须是非空字符串（trim 后不能为空），否则抛 Error("缺少任务 ID")。',
      'title 必须是字符串且 trim 后非空，否则抛 Error("标题不能为空")。',
      'done 可缺省为 false；传入时必须为布尔值，否则抛 TypeError("done 必须是布尔值")。',
      'tags 可缺省为 []；传入时必须是字符串数组，否则抛 TypeError("tags 必须是字符串数组")。',
      '返回的 tags 要去掉每项首尾空白、空串和重复项，保持首次出现顺序；返回的 title 要 trim。',
    ],
    entry: 'normalizeTask',
    starter: `function normalizeTask(input) {
  // 先校验对象与字段类型，再构造只含四个字段的新对象
}`,
    hint: '用 if (...) throw new TypeError(...) / new Error(...) 逐项拦截。tags 先检查 Array.isArray 和 every(typeof === "string")，再循环 trim、过滤空串并用 Set 去重。最后用 input.done ?? false 保留合法的 false。',
    solution: `function normalizeTask(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('任务必须是对象')
  }
  if (typeof input.id !== 'string' || input.id.trim() === '') {
    throw new Error('缺少任务 ID')
  }
  if (typeof input.title !== 'string' || input.title.trim() === '') {
    throw new Error('标题不能为空')
  }
  if (input.done !== undefined && typeof input.done !== 'boolean') {
    throw new TypeError('done 必须是布尔值')
  }
  if (
    input.tags !== undefined &&
    (!Array.isArray(input.tags) || input.tags.some((tag) => typeof tag !== 'string'))
  ) {
    throw new TypeError('tags 必须是字符串数组')
  }
  const tags = []
  const seen = new Set()
  for (const tag of input.tags ?? []) {
    const value = tag.trim()
    if (!value || seen.has(value)) continue
    seen.add(value)
    tags.push(value)
  }
  return {
    id: input.id,
    title: input.title.trim(),
    done: input.done ?? false,
    tags,
  }
}`,
    explanation:
      '入口校验的目的是尽早失败并说清楚哪里不对，而不是把脏数据带进业务层。区分 TypeError（结构/类型不对）与 Error（内容不合法）能让调用方和日志更容易定位；构造新对象则避免把外部对象原样传进内部状态。',
    tests: [
      { name: '最小输入补默认值并 trim 标题', code: 'return entry({ id: "t1", title: "  写测试  " })', expected: { id: 't1', title: '写测试', done: false, tags: [] } },
      { name: '完整输入清洗 tags', code: 'return entry({ id: "t2", title: "发布", done: true, tags: [" api ", "", "api", "docs"] })', expected: { id: 't2', title: '发布', done: true, tags: ['api', 'docs'] } },
      { name: '空标题抛 Error', code: 'try { entry({ id: "t1", title: "   " }) } catch (error) { return [error.name, error.message] } return "no error"', expected: ['Error', '标题不能为空'] },
      { name: '非对象输入抛 TypeError', code: 'const results = []; for (const value of [null, [], "x"]) { try { entry(value); results.push("ok") } catch (error) { results.push(error.name) } } return results', expected: ['TypeError', 'TypeError', 'TypeError'] },
      { name: 'done 和 tags 类型错误信息准确', code: 'const results = []; for (const patch of [{ id: "t", title: "a", done: "yes" }, { id: "t", title: "a", tags: "x" }, { id: "t", title: "a", tags: ["ok", 1] }]) { try { entry(patch); results.push("ok") } catch (error) { results.push(error.message) } } return results', expected: ['done 必须是布尔值', 'tags 必须是字符串数组', 'tags 必须是字符串数组'] },
      { name: '缺少 id', code: 'try { entry({ title: "a" }) } catch (error) { return error.message } return "no error"', expected: '缺少任务 ID' },
      { name: '冻结输入也能返回干净的新对象', code: 'const input = Object.freeze({ id: "t", title: "  hi ", tags: Object.freeze([" a ", "a", "b"]) }); return entry(input)', expected: { id: 't', title: 'hi', done: false, tags: ['a', 'b'] } },
    ],
  },
  {
    id: 'create-task',
    packId: 'errors-json-objects',
    lessonSlug: 'js-classes-modules',
    title: '用闭包工厂创建任务',
    level: '进阶',
    minutes: 7,
    prompt:
      '写工厂函数 createTask(title)：title 不是字符串或 trim 后为空时抛 Error("标题不能为空")。返回对象包含 getTitle()、isDone()、toggle()、toJSON() 四个方法；状态只能通过方法改变。toggle() 切换完成状态并返回新的完成状态，toJSON() 返回 { title, done } 普通对象，供 JSON.stringify 自动调用。',
    requirements: [
      '校验在创建时完成；返回的 title 是 trim 后的值。',
      '初始 done 为 false；toggle() 每次切换并返回切换后的 boolean。',
      '对象上只暴露 getTitle、isDone、toggle、toJSON 四个方法，不暴露 done/title 字段。',
      'toJSON() 返回新对象，改它不会影响内部状态。',
      '多个 createTask 返回的对象状态互不影响。',
    ],
    entry: 'createTask',
    starter: `function createTask(title) {
  // 用闭包保存标题和完成状态，只通过方法读写
}`,
    hint: '在函数里校验 title 后转成 cleanTitle，再声明 let done = false。返回对象里的 toggle 用箭头函数或方法简写修改 done；toJSON() { return { title: cleanTitle, done } }。',
    solution: `function createTask(title) {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new Error('标题不能为空')
  }
  const cleanTitle = title.trim()
  let done = false
  return {
    getTitle: () => cleanTitle,
    isDone: () => done,
    toggle() {
      done = !done
      return done
    },
    toJSON() {
      return { title: cleanTitle, done }
    },
  }
}`,
    explanation:
      '工厂函数加闭包适合“小状态、少实例”的场景：外部只拿到方法，改不到内部变量。toJSON 是 JSON.stringify 的约定钩子，返回普通对象后序列化结果完全可控，不会把整个闭包实例的字段都暴露出去。',
    tests: [
      { name: '初始状态与 toggle 返回值', code: 'const t = entry("  写测试 "); return [t.getTitle(), t.isDone(), t.toggle(), t.isDone()]', expected: ['写测试', false, true, true] },
      { name: 'toJSON 被 JSON.stringify 自动调用', code: 'const t = entry("a"); t.toggle(); return JSON.stringify(t)', expected: '{"title":"a","done":true}' },
      { name: '非法标题统一报错', code: 'const results = []; for (const value of ["  ", "", 42, null]) { try { entry(value); results.push("ok") } catch (error) { results.push(error.message) } } return results', expected: ['标题不能为空', '标题不能为空', '标题不能为空', '标题不能为空'] },
      { name: '每个任务状态独立，且只暴露四个方法', code: 'const a = entry("a"); const b = entry("b"); a.toggle(); return [a.isDone(), b.isDone(), Object.keys(a).sort()]', expected: [true, false, ['getTitle', 'isDone', 'toJSON', 'toggle']] },
      { name: 'toJSON 返回副本，不影响内部状态', code: 'const t = entry("x"); const data = t.toJSON(); data.done = true; return [t.isDone(), t.toJSON()]', expected: [false, { title: 'x', done: false }] },
    ],
  },
  {
    id: 'task-class',
    packId: 'errors-json-objects',
    lessonSlug: 'js-classes-modules',
    title: '用 class 写可序列化任务',
    level: '进阶',
    minutes: 8,
    prompt:
      '用 class 写 Task：constructor(id, title) 校验 id 是非空字符串、title 是 trim 后非空的字符串，否则抛 TypeError("任务参数不合法")；保存 this.id、this.title（trim 后）和 this.done = false。提供 toggle() 切换 this.done 并返回 this；toJSON() 返回 { id, title, done } 普通对象；静态方法 Task.fromJSON(text) 解析 JSON 并返回 new Task(...)，任何失败都抛 Error("无法恢复任务")。',
    requirements: [
      'constructor 两个参数任一不合法都抛 TypeError("任务参数不合法")。',
      'toggle() 必须返回 this，支持链式调用。',
      'toJSON() 返回新的普通对象，修改它不影响实例。',
      'Task.fromJSON 能解析 JSON 并构造实例；坏 JSON 或字段不合法都转换成 Error("无法恢复任务")。',
    ],
    entry: 'Task',
    starter: `class Task {
  constructor(id, title) {
    // 校验参数并保存状态
  }
  // toggle / toJSON / static fromJSON
}`,
    hint: '静态方法里用 try { const data = JSON.parse(text); return new Task(data.id, data.title) } catch { throw new Error("无法恢复任务") }。注意 constructor 里的校验被 static 方法复用时，catch 会把 TypeError 统一转成 Error("无法恢复任务")。',
    solution: `class Task {
  constructor(id, title) {
    if (typeof id !== 'string' || id.trim() === '') {
      throw new TypeError('任务参数不合法')
    }
    if (typeof title !== 'string' || title.trim() === '') {
      throw new TypeError('任务参数不合法')
    }
    this.id = id
    this.title = title.trim()
    this.done = false
  }

  toggle() {
    this.done = !this.done
    return this
  }

  toJSON() {
    return { id: this.id, title: this.title, done: this.done }
  }

  static fromJSON(text) {
    try {
      const data = JSON.parse(text)
      return new Task(data.id, data.title)
    } catch {
      throw new Error('无法恢复任务')
    }
  }
}`,
    explanation:
      'class 适合有明确身份和可变状态的实体，多个实例共享方法但各有字段。toJSON 让实例和序列化格式解耦；静态工厂 fromJSON 把“解析外部文本”与“新建对象”分开，外部 JSON 坏了也只会得到统一的业务错误。',
    tests: [
      { name: '构造与 toJSON', code: 'const t = new entry("t1", "  写测试 "); return { id: t.id, title: t.title, done: t.done, json: t.toJSON() }', expected: { id: 't1', title: '写测试', done: false, json: { id: 't1', title: '写测试', done: false } } },
      { name: 'toggle 支持链式调用', code: 'const t = new entry("t1", "a"); const returned = t.toggle(); return [returned === t, t.done, t.toggle() === t, t.done]', expected: [true, true, true, false] },
      { name: 'fromJSON 恢复实例', code: 'const t = entry.fromJSON("{\\"id\\":\\"t9\\",\\"title\\":\\" 恢复 \\"}"); return [t instanceof entry, t.id, t.title, t.done]', expected: [true, 't9', '恢复', false] },
      { name: 'fromJSON 的所有失败都统一报错', code: 'const results = []; for (const raw of ["bad", "{\\"id\\":\\"\\",\\"title\\":\\"x\\"}", "{\\"id\\":\\"t\\",\\"title\\":\\"  \\"}", "null"]) { try { entry.fromJSON(raw); results.push("ok") } catch (error) { results.push([error.name, error.message]) } } return results', expected: [['Error', '无法恢复任务'], ['Error', '无法恢复任务'], ['Error', '无法恢复任务'], ['Error', '无法恢复任务']] },
      { name: 'constructor 参数不合法抛 TypeError', code: 'const results = []; for (const args of [["", "x"], ["id", "   "], [1, "x"]]) { try { new entry(...args); results.push("ok") } catch (error) { results.push(error.name) } } return results', expected: ['TypeError', 'TypeError', 'TypeError'] },
      { name: 'toJSON 返回副本', code: 'const t = new entry("t", "a"); const data = t.toJSON(); data.done = true; return [t.done, t.toJSON()]', expected: [false, { id: 't', title: 'a', done: false }] },
    ],
  },
  {
    id: 'safe-stringify',
    packId: 'errors-json-objects',
    lessonSlug: 'js-errors-json',
    title: '序列化 JSON 也要有兜底',
    level: '入门',
    minutes: 6,
    prompt:
      '写 safeStringify(value, fallback = "null")：尝试用 JSON.stringify(value) 得到字符串；如果得到的结果不是字符串（例如顶层是 undefined、函数或 Symbol），或者序列化过程中抛错（循环引用、BigInt），就返回 fallback。',
    requirements: [
      '成功时返回 JSON.stringify 的结果。',
      'JSON.stringify 返回 undefined 时返回 fallback。',
      '循环引用、BigInt 等抛错情况返回 fallback，不能向外抛异常。',
      'fallback 默认为 "null"；如果传入自定义 fallback 要返回它。',
    ],
    entry: 'safeStringify',
    starter: `function safeStringify(value, fallback = 'null') {
  // JSON.stringify 不一定返回字符串，也可能抛错
}`,
    hint: 'try { const text = JSON.stringify(value); return typeof text === "string" ? text : fallback } catch { return fallback }。注意 typeof text === "string" 能同时挡住 undefined 和函数返回值。',
    solution: `function safeStringify(value, fallback = 'null') {
  try {
    const text = JSON.stringify(value)
    return typeof text === 'string' ? text : fallback
  } catch {
    return fallback
  }
}`,
    explanation:
      'JSON.stringify 并不总是返回字符串：顶层是 undefined、函数、Symbol 时返回 undefined，循环引用和 BigInt 则直接抛错。日志、缓存或存库前必须兜底，否则一个坏值就能让整条请求失败。',
    tests: [
      { name: '普通对象正常序列化', code: 'return entry({ a: 1 })', expected: '{"a":1}' },
      { name: 'undefined、函数、Symbol 用 fallback', code: 'return [entry(undefined), entry(() => {}), entry(Symbol("x"))]', expected: ['null', 'null', 'null'] },
      { name: '自定义 fallback', code: 'return [entry(undefined, "\\"empty\\""), entry(() => {}, "{}")]', expected: ['"empty"', '{}'] },
      { name: 'BigInt 抛错时被兜住', code: 'return entry(10n, "\\"too-big\\"")', expected: '"too-big"' },
      { name: '循环引用被兜住', code: 'const value = { a: 1 }; value.self = value; return entry(value)', expected: 'null' },
      { name: '嵌套 undefined 按 JSON 规则被忽略', code: 'return entry({ a: 1, b: undefined })', expected: '{"a":1}' },
    ],
  },

  // PACK 04 · Promise 与异步控制
  {
    id: 'delay-promise',
    packId: 'promises-async',
    lessonSlug: 'js-promises',
    title: '手写会返回值的 delay',
    level: '入门',
    minutes: 4,
    prompt:
      '写 delay(ms, value)，返回一个 Promise：ms 毫秒后以 value 兑现。ms 小于等于 0 也要通过定时器异步兑现，不能同步阻塞或同步执行后续逻辑。',
    requirements: [
      '返回 Promise，ms 毫秒后 resolve(value)。',
      '不传 value 时 resolve(undefined)。',
      '不要用忙等循环；调用后后面的同步代码必须先执行。',
    ],
    entry: 'delay',
    starter: `function delay(ms, value) {
  // 返回 Promise，用 setTimeout 在 ms 后 resolve
}`,
    hint: 'return new Promise((resolve) => { setTimeout(() => resolve(value), ms) })。不需要 try/catch，setTimeout 的回调天然在之后的事件循环里执行。',
    solution: `function delay(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms)
  })
}`,
    explanation:
      'Promise 的 executor 会同步执行，但 resolve 发生在定时器回调里，所以后续代码先跑。delay 是异步测试、重试退避和超时控制的基础积木。',
    tests: [
      { name: '等到指定时间并返回值', code: 'const start = Date.now(); const result = await entry(25, "ok"); return { result, elapsed: Date.now() - start >= 15 }', expected: { result: 'ok', elapsed: true } },
      { name: '值为 0 或数组也能返回', code: 'return [await entry(5, 0), await entry(5, [1, 2])]', expected: [0, [1, 2]] },
      { name: '不传 value 时兑现为 undefined', code: 'const result = await entry(5); return result === undefined', expected: true },
      { name: '异步执行：同步代码先入数组', code: 'const order = []; const p = entry(10).then(() => order.push("timer")); order.push("sync"); await p; return order', expected: ['sync', 'timer'] },
    ],
  },
  {
    id: 'with-timeout',
    packId: 'promises-async',
    lessonSlug: 'js-async-timeout',
    title: '给 Promise 加超时',
    level: '进阶',
    minutes: 8,
    prompt:
      '写 withTimeout(promise, ms)：promise 在 ms 毫秒内兑现就返回它的值；如果超时仍未落定，就以 Error("TIMEOUT") 拒绝。原始 promise 提前成功或失败后，要清掉定时器；之后原始 promise 再拒绝也不能产生未处理的拒绝。',
    requirements: [
      '成功：在超时前 resolve，返回原始值；在超时前 reject，原样抛出原错误。',
      '超时：以 Error("TIMEOUT") 拒绝（name 为 "Error"，message 为 "TIMEOUT"）。',
      '不要直接丢弃原 promise：Promise.race 会自动给原 promise 挂上处理函数，避免之后拒绝变成 unhandled rejection。',
      '用 finally 清理定时器。',
    ],
    entry: 'withTimeout',
    starter: `function withTimeout(promise, ms) {
  // 用 Promise.race 竞速，并在 finally 里 clearTimeout
}`,
    hint: '先创建一个只会拒绝的超时 Promise，在它的 executor 里把 timer = setTimeout(() => reject(new Error("TIMEOUT")), ms) 存下来。然后 return Promise.race([Promise.resolve(promise), timeout]).finally(() => clearTimeout(timer))。',
    solution: `function withTimeout(promise, ms) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('TIMEOUT')), ms)
  })
  return Promise.race([Promise.resolve(promise), timeout]).finally(() => clearTimeout(timer))
}`,
    explanation:
      '超时不是取消原任务，只是不再等它。Promise.race 同时监听两个 Promise，谁先落定就用谁；在原 Promise 上挂好拒绝处理，可以避免超时后它再失败时出现 unhandled rejection。真正取消网络请求还需要 AbortController，这是两件事。',
    tests: [
      { name: '超时前成功返回原值', code: 'return await entry(Promise.resolve("ok"), 50)', expected: 'ok' },
      { name: '超时前失败原样抛出原错误', code: 'const failed = Promise.reject(new Error("boom")); failed.catch(() => {}); try { await entry(failed, 50) } catch (error) { return error.message } return "no error"', expected: 'boom' },
      { name: '超时以 Error("TIMEOUT") 拒绝', code: 'const never = new Promise(() => {}); const start = Date.now(); try { await entry(never, 20) } catch (error) { return { name: error.name, message: error.message, waited: Date.now() - start >= 10 } } return "no error"', expected: { name: 'Error', message: 'TIMEOUT', waited: true } },
      { name: '超时后原 Promise 再拒绝也不会漏错', code: 'const late = new Promise((_, reject) => setTimeout(() => reject(new Error("late")), 30)); late.catch(() => {}); try { await entry(late, 10) } catch (error) { await new Promise((resolve) => setTimeout(resolve, 60)); return error.message } return "no error"', expected: 'TIMEOUT' },
      { name: '接受 thenable 或非 Promise 值', code: 'return [await entry({ then: (resolve) => resolve("thenable") }, 30), await entry(42, 30)]', expected: ['thenable', 42] },
    ],
  },
  {
    id: 'retry-async',
    packId: 'promises-async',
    lessonSlug: 'js-async-timeout',
    title: '带次数和退避等待的重试',
    level: '进阶',
    minutes: 9,
    prompt:
      '写 retry(task, { attempts = 3, delayMs = 0 } = {})：反复执行返回 Promise 的函数 task(attempt)，attempt 从 1 开始。成功就返回结果；每次失败后等待 delayMs 毫秒再试；第 attempts 次仍失败就抛出最后一次的错误。attempts 小于 1 时按 1 次处理。',
    requirements: [
      'task 接收当前尝试序号（从 1 开始），可以是普通函数或 async 函数。',
      '成功后立即返回，不再继续尝试；成功后也不再等待。',
      '失败达到 attempts 次后抛出最后一次的错误对象本身。',
      '失败后且还有下一次尝试时才等待 delayMs；delayMs 为 0 不必额外 sleep。',
      'attempts <= 0 也至少执行一次。',
    ],
    entry: 'retry',
    starter: `async function retry(task, { attempts = 3, delayMs = 0 } = {}) {
  // for 循环 + try / catch + 最后抛出最后一次错误
}`,
    hint: '先 const maxAttempts = Math.max(1, attempts)，声明 let lastError。用 for (let attempt = 1; attempt <= maxAttempts; attempt += 1) 包 try { return await task(attempt) } catch (error) { lastError = error; if (attempt < maxAttempts && delayMs > 0) await new Promise((r) => setTimeout(r, delayMs)) }。循环后 throw lastError。',
    solution: `function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function retry(task, { attempts = 3, delayMs = 0 } = {}) {
  const maxAttempts = Math.max(1, attempts)
  let lastError
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await task(attempt)
    } catch (error) {
      lastError = error
      if (attempt < maxAttempts && delayMs > 0) await sleep(delayMs)
    }
  }
  throw lastError
}`,
    explanation:
      '重试要明确三件事：最多几次、失败后等多久、最后抛哪个错误。成功后直接 return 才不会白等；只在还有下一次时才 sleep；保留最后一次错误能避免把真实原因吞成笼统的“重试失败”。',
    tests: [
      { name: '第一次成功就不再调用', code: 'let calls = 0; const result = await entry(async () => { calls += 1; return "ok" }); return [result, calls]', expected: ['ok', 1] },
      { name: '第三次成功，attempt 从 1 递增', code: 'let calls = 0; const result = await entry(async (attempt) => { calls += 1; if (attempt < 3) throw new Error("fail-" + attempt); return attempt }, { attempts: 3, delayMs: 5 }); return [result, calls]', expected: [3, 3] },
      { name: '全部失败时抛出最后一次错误', code: 'let calls = 0; try { await entry(async (attempt) => { calls += 1; throw new Error("fail-" + attempt) }, { attempts: 3, delayMs: 1 }) } catch (error) { return [error.message, calls] } return "no error"', expected: ['fail-3', 3] },
      { name: 'attempts 为 0 也至少执行一次', code: 'let calls = 0; try { await entry(async () => { calls += 1; throw new Error("nope") }, { attempts: 0, delayMs: 0 }) } catch (error) { return [error.message, calls] } return "no error"', expected: ['nope', 1] },
      { name: '失败后确实等待了 delayMs', code: 'const start = Date.now(); let calls = 0; try { await entry(async () => { calls += 1; throw new Error("x") }, { attempts: 2, delayMs: 20 }) } catch {} return { calls, waited: Date.now() - start >= 12 }', expected: { calls: 2, waited: true } },
    ],
  },
  {
    id: 'map-limit',
    packId: 'promises-async',
    lessonSlug: 'js-async-timeout',
    title: '限制并发的异步 map',
    level: '实战',
    minutes: 10,
    prompt:
      '写 mapLimit(items, limit, worker)：对每个元素调用异步 worker(item, index)，但任意时刻最多同时运行 limit 个；返回结果数组，顺序与 items 一致。limit 小于 1 按 1 处理。任一 worker 拒绝时整体立即以该错误拒绝，并且此后不要再启动新的任务。',
    requirements: [
      '空数组直接返回 []，不调用 worker。',
      '结果顺序必须与输入顺序一致，即使 worker 完成顺序不同。',
      '最大并发不超过 limit；limit < 1 时按 1 处理。',
      '任一 worker 同步抛错或返回拒绝的 Promise，都要让整体 Promise 以同一个错误拒绝。',
      '失败后不再启动新 worker；已经在跑的 worker 可以自然结束，但后续结果不再影响已拒绝的整体。',
    ],
    entry: 'mapLimit',
    starter: `function mapLimit(items, limit, worker) {
  // 维护 nextIndex、active、results；某个完成后补位，失败时 reject
}`,
    hint: '在一个返回 new Promise 的函数里维护 nextIndex、active、completed、failed。写 launch()，在 while (!failed && active < concurrency && nextIndex < items.length) 里取 index、active++，并用 Promise.resolve().then(() => worker(items[index], index)) 调 worker；成功就存结果、active--、completed++，全部完成 resolve，否则 launch() 补位；失败就 failed = true; reject(error)。',
    solution: `function mapLimit(items, limit, worker) {
  return new Promise((resolve, reject) => {
    if (items.length === 0) {
      resolve([])
      return
    }
    const results = new Array(items.length)
    const concurrency = Math.max(1, Math.floor(limit) || 1)
    let nextIndex = 0
    let active = 0
    let completed = 0
    let failed = false

    const launch = () => {
      while (!failed && active < concurrency && nextIndex < items.length) {
        const index = nextIndex
        nextIndex += 1
        active += 1
        Promise.resolve()
          .then(() => worker(items[index], index))
          .then(
            (value) => {
              results[index] = value
              active -= 1
              completed += 1
              if (failed) return
              if (completed === items.length) resolve(results)
              else launch()
            },
            (error) => {
              active -= 1
              if (failed) return
              failed = true
              reject(error)
            },
          )
      }
    }

    launch()
  })
}`,
    explanation:
      '并发控制的核心是“同时只放行 limit 个，哪个完成哪个补位”。提前把结果写到对应 index，能保证完成顺序乱了结果顺序也不乱；失败时设置 failed 并立刻 reject，可以阻止 while 循环继续启动新任务，避免请求已经失败边界却还在发下一批。',
    tests: [
      { name: '并发不超过 2 且结果顺序正确', code: 'let active = 0; let peak = 0; const result = await entry([1, 2, 3, 4, 5], 2, async (n) => { active += 1; peak = Math.max(peak, active); await new Promise((r) => setTimeout(r, 5)); active -= 1; return n * 2 }); return { result, peak }', expected: { result: [2, 4, 6, 8, 10], peak: 2 } },
      { name: '空数组不调用 worker', code: 'let calls = 0; const result = await entry([], 3, async () => { calls += 1; return "x" }); return { result, calls }', expected: { result: [], calls: 0 } },
      { name: 'limit 小于 1 按 1 处理', code: 'let active = 0; let peak = 0; const result = await entry([1, 2, 3], 0, async (n) => { active += 1; peak = Math.max(peak, active); await new Promise((r) => setTimeout(r, 5)); active -= 1; return n }); return { result, peak }', expected: { result: [1, 2, 3], peak: 1 } },
      { name: '结果顺序不随完成顺序改变', code: 'const result = await entry(["a", "b", "c"], 3, async (item, index) => { await new Promise((r) => setTimeout(r, (2 - index) * 10)); return item.toUpperCase() }); return result', expected: ['A', 'B', 'C'] },
      { name: '失败后不再启动新任务并拒绝原错误', code: 'let started = 0; try { await entry([1, 2, 3, 4], 2, async (n) => { started += 1; if (n === 1) { await new Promise((r) => setTimeout(r, 5)); throw new Error("boom") } await new Promise((r) => setTimeout(r, 30)); return n }) } catch (error) { await new Promise((r) => setTimeout(r, 60)); return [error.message, started] } return "no error"', expected: ['boom', 2] },
      { name: 'worker 同步抛错也会被捕获', code: 'try { await entry([1], 1, () => { throw new Error("sync-bad") }) } catch (error) { return error.message } return "no error"', expected: 'sync-bad' },
    ],
  },
  {
    id: 'promisify-callback',
    packId: 'promises-async',
    lessonSlug: 'js-promises',
    title: '把 Node 回调函数 Promise 化',
    level: '进阶',
    minutes: 7,
    prompt:
      'Node 风格回调函数形如 fn(a, b, (err, result) => {})：成功时 err 为 null/undefined，失败时 err 是错误对象。写 promisify(fn)，返回一个新函数：调用后返回 Promise，成功时 resolve 回调的第二个参数，失败时以 err 拒绝。返回的函数要保留调用时的 this。',
    requirements: [
      '返回的新函数接收任意参数，并把这些参数原样传给 fn，最后追加回调函数。',
      '回调的 err 为真值（通常是非 null 的错误对象）时 reject(err)；否则 resolve(result)。',
      '回调没有 result 参数时 resolve(undefined)；result 为 0、false、"" 时正常 resolve。',
      '调用时要保留 this，例如 obj.method = promisify(fn) 后 obj.method() 内 fn 的 this 应指向 obj。',
      '回调只处理第一次调用，Promise 落定后不会重复 resolve/reject（Promise 本身保证）。',
    ],
    entry: 'promisify',
    starter: `function promisify(fn) {
  // 返回 function (...args) { return new Promise(...) }
}`,
    hint: '用普通 function 而不是箭头函数返回包装函数，内部 new Promise((resolve, reject) => { fn.call(this, ...args, (err, result) => { if (err) reject(err); else resolve(result) }) })。',
    solution: `function promisify(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (err, result) => {
        if (err) reject(err)
        else resolve(result)
      })
    })
  }
}`,
    explanation:
      '回调和 Promise 是两种错误传递约定，桥接时最容易漏掉 this 和假值结果。用 fn.call(this, ...) 保留上下文，用 if (err) 判断错误（而不是用 result 是否存在），就能与 Node 标准回调约定兼容。',
    tests: [
      { name: '成功时 resolve 第二个参数', code: 'const fn = entry((a, b, cb) => cb(null, a + b)); return await fn(2, 3)', expected: 5 },
      { name: '失败时 reject 原错误', code: 'const fn = entry((cb) => cb(new Error("boom"))); try { await fn() } catch (error) { return error.message } return "no error"', expected: 'boom' },
      { name: '保留调用时的 this', code: 'const obj = { base: 10, compute: entry(function (n, cb) { cb(null, this.base + n) }) }; return await obj.compute(5)', expected: 15 },
      { name: '结果为 0 和 undefined 都正常', code: 'const zero = entry((cb) => cb(null, 0)); const empty = entry((cb) => cb()); return [await zero(), (await empty()) === undefined]', expected: [0, true] },
      { name: 'err 为 undefined 视为成功', code: 'const fn = entry((x, cb) => cb(undefined, x)); return await fn("ok")', expected: 'ok' },
    ],
  },
  {
    id: 'first-fulfilled',
    packId: 'promises-async',
    lessonSlug: 'js-promises',
    title: '等待第一个成功的 Promise',
    level: '进阶',
    minutes: 8,
    prompt:
      '写 firstFulfilled(promises)：等待第一个兑现的 Promise 并返回它的值；先拒绝的 Promise 不会让整体提前失败，只要还有可能兑现就继续等。如果全部都被拒绝，或传入空数组，则抛出 AggregateError，其 errors 属性按输入顺序保存所有失败原因（空数组时为空数组）。',
    requirements: [
      '任意一个 Promise 兑现时，立即以它的值 resolve。',
      '拒绝的 Promise 先记下原因，不影响其他仍在等待的 Promise。',
      '全部拒绝时 reject 一个 AggregateError，errors 按输入顺序排列（不是按拒绝时间）。',
      '空数组立即以 AggregateError 拒绝，errors 为 []。',
      '接受普通值或 thenable，内部可用 Promise.resolve 包装；每个输入都要挂上拒绝处理，避免出现 unhandled rejection。',
    ],
    entry: 'firstFulfilled',
    starter: `function firstFulfilled(promises) {
  // 统计剩余数量，全部拒绝时用 AggregateError 汇总
}`,
    hint: 'new Promise((resolve, reject) => { const errors = new Array(promises.length); let remaining = promises.length; if (remaining === 0) { reject(new AggregateError([], "All promises were rejected")); return } promises.forEach((promise, index) => Promise.resolve(promise).then(resolve, (error) => { errors[index] = error; remaining -= 1; if (remaining === 0) reject(new AggregateError(errors, "All promises were rejected")) })) })。',
    solution: `function firstFulfilled(promises) {
  return new Promise((resolve, reject) => {
    const errors = new Array(promises.length)
    let remaining = promises.length
    if (remaining === 0) {
      reject(new AggregateError([], 'All promises were rejected'))
      return
    }
    promises.forEach((promise, index) => {
      Promise.resolve(promise).then(
        (value) => resolve(value),
        (error) => {
          errors[index] = error
          remaining -= 1
          if (remaining === 0) {
            reject(new AggregateError(errors, 'All promises were rejected'))
          }
        },
      )
    })
  })
}`,
    explanation:
      'Promise.race 是“第一个落定（成功或失败）”，firstFulfilled 更接近 Promise.any：只认第一个成功，失败要等到全军覆没才汇总。按 index 保存错误，可以保证不管拒绝先后，拿到的原因顺序始终与输入一致。',
    tests: [
      { name: '忽略先拒绝的，返回第一个成功值', code: 'const failed = Promise.reject(new Error("a")); failed.catch(() => {}); return await entry([failed, new Promise((r) => setTimeout(() => r("second"), 15)), new Promise((r) => setTimeout(() => r("third"), 30))])', expected: 'second' },
      { name: '按完成速度返回，而不是输入顺序', code: 'return await entry([new Promise((r) => setTimeout(() => r("slow"), 30)), Promise.resolve("fast")])', expected: 'fast' },
      { name: '全部拒绝时汇总所有原因', code: 'const errors = [new Error("a"), new Error("b")]; const first = Promise.reject(errors[0]); first.catch(() => {}); const second = Promise.reject(errors[1]); second.catch(() => {}); try { await entry([first, second]) } catch (error) { return { name: error.name, messages: error.errors.map((item) => item.message) } } return "no error"', expected: { name: 'AggregateError', messages: ['a', 'b'] } },
      { name: '错误顺序按输入而不是按拒绝时间', code: 'const slow = new Promise((_, reject) => setTimeout(() => reject(new Error("slow")), 20)); const fast = Promise.reject(new Error("fast")); slow.catch(() => {}); fast.catch(() => {}); try { await entry([slow, fast]) } catch (error) { return error.errors.map((item) => item.message) } return "no error"', expected: ['slow', 'fast'] },
      { name: '空数组以 AggregateError 拒绝', code: 'try { await entry([]) } catch (error) { return { name: error.name, count: error.errors.length } } return "no error"', expected: { name: 'AggregateError', count: 0 } },
      { name: '普通值也能被当作已兑现结果', code: 'const failed = Promise.reject(new Error("x")); failed.catch(() => {}); return await entry([failed, 42])', expected: 42 },
    ],
  },

  // PACK 05 · 事件循环与综合挑战
  {
    id: 'schedule-order',
    packId: 'event-loop-capstone',
    lessonSlug: 'js-event-loop',
    title: '亲手安排一次事件循环顺序',
    level: '进阶',
    minutes: 7,
    prompt:
      '写 scheduleOrder()，返回一个 Promise，最终兑现为顺序数组 ["sync-1", "sync-2", "micro-1", "micro-2", "macro-1", "macro-2"]。要求：同步阶段放入 sync-1、sync-2；用两个微任务（Promise.resolve().then 或 queueMicrotask）依次放入 micro-1、micro-2；用两个 setTimeout(..., 0) 依次放入 macro-1、macro-2；全部放完后 resolve 这个数组的新副本。',
    requirements: [
      '返回值必须是 Promise（有 then 方法），最终结果是六个字符串组成的数组。',
      '同步代码先执行，然后按顺序执行两个微任务，最后执行两个宏任务。',
      '每次调用都返回新的结果数组，改一次的结果不影响下一次调用。',
      '不要直接 resolve 一个手写好的数组，要用微任务和定时器实际安排。',
    ],
    entry: 'scheduleOrder',
    starter: `function scheduleOrder() {
  // 返回 new Promise；依次安排同步、微任务和 setTimeout
}`,
    hint: '在 new Promise((resolve) => { ... }) 里创建 order 和 add(label)（push 后当 length === 6 时 resolve([...order])）。先 add 两个 sync，再 Promise.resolve().then(() => add("micro-1"))、queueMicrotask(() => add("micro-2"))，最后两个 setTimeout(..., 0)。',
    solution: `function scheduleOrder() {
  return new Promise((resolve) => {
    const order = []
    const add = (label) => {
      order.push(label)
      if (order.length === 6) resolve([...order])
    }
    add('sync-1')
    add('sync-2')
    Promise.resolve().then(() => add('micro-1'))
    queueMicrotask(() => add('micro-2'))
    setTimeout(() => add('macro-1'), 0)
    setTimeout(() => add('macro-2'), 0)
  })
}`,
    explanation:
      '一次事件循环里，同步代码先把当前调用栈跑完；之后清空微任务队列（Promise.then、queueMicrotask 都算）；最后才轮到定时器这类宏任务。两个 setTimeout 在时间相同的情况下按注册顺序执行。这个顺序解释了为什么 await 之后的代码总比 setTimeout 先跑。',
    tests: [
      { name: '返回 Promise，顺序为同步→微任务→宏任务', code: 'const promise = entry(); return { isPromise: typeof promise?.then === "function", order: await promise }', expected: { isPromise: true, order: ['sync-1', 'sync-2', 'micro-1', 'micro-2', 'macro-1', 'macro-2'] } },
      { name: '重复调用结果一致且数组是新的', code: 'const first = await entry(); const second = await entry(); return [first === second, second]', expected: [false, ['sync-1', 'sync-2', 'micro-1', 'micro-2', 'macro-1', 'macro-2']] },
      { name: '外部修改第一次的结果不影响下一次', code: 'const first = await entry(); first.push("mutated"); const second = await entry(); return second.length', expected: 6 },
    ],
  },
  {
    id: 'debounce',
    packId: 'event-loop-capstone',
    lessonSlug: 'js-async-timeout',
    title: '防抖：连续触发只跑最后一次',
    level: '进阶',
    minutes: 8,
    prompt:
      '写 debounce(fn, wait)：返回一个新函数。连续调用返回的函数时，每次调用都会重新开始计时，只有最后一次调用后安静等待 wait 毫秒，才用最后一次调用的参数和 this 调用 fn。每个 debounced 函数各自维护自己的定时器。',
    requirements: [
      '等待期间再次调用要取消上一次定时器并重新计时。',
      '真正执行时使用最后一次调用的全部参数。',
      '真正执行时保留调用返回函数时的 this。',
      '两次调用 debounce 得到的实例互不影响。',
    ],
    entry: 'debounce',
    starter: `function debounce(fn, wait) {
  // 闭包保存 timer，每次调用先 clearTimeout 再重设
}`,
    hint: '在 debounce 里 let timer；返回普通 function (...args) { clearTimeout(timer); timer = setTimeout(() => fn.apply(this, args), wait) }。用普通 function 是为了让 apply 的 this 指向调用返回函数时的对象。',
    solution: `function debounce(fn, wait) {
  let timer
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
    }, wait)
  }
}`,
    explanation:
      '防抖适合搜索框联想、表单保存按钮这类“停手了才需要结果”的场景。每次调用先 clearTimeout 旧定时器，就实现了重新计时；用闭包保存 timer，保证每个 debounced 函数彼此不干扰。',
    tests: [
      { name: '快速连续调用只执行最后一次', code: 'const calls = []; const debounced = entry((value) => { calls.push(value) }, 20); debounced("a"); debounced("b"); debounced("c"); await new Promise((r) => setTimeout(r, 60)); return calls', expected: ['c'] },
      { name: '等待期间再调用会重新计时', code: 'const calls = []; const debounced = entry((value) => { calls.push(value) }, 30); debounced("first"); await new Promise((r) => setTimeout(r, 15)); debounced("second"); await new Promise((r) => setTimeout(r, 15)); debounced("third"); await new Promise((r) => setTimeout(r, 60)); return calls', expected: ['third'] },
      { name: '传递最后一次的全部参数并保留 this', code: 'const debounced = entry(function (a, b) { this.total = (this.total ?? 0) + a + b }, 10); const ctx = { total: 1 }; const runner = debounced.bind(ctx); runner(2, 3); await new Promise((r) => setTimeout(r, 50)); return ctx.total', expected: 6 },
      { name: '两个 debounced 实例互不影响', code: 'let a = 0; let b = 0; const da = entry(() => { a += 1 }, 15); const db = entry(() => { b += 1 }, 15); da(); db(); await new Promise((r) => setTimeout(r, 50)); return [a, b]', expected: [1, 1] },
    ],
  },
  {
    id: 'once-async',
    packId: 'event-loop-capstone',
    lessonSlug: 'js-promises',
    title: '单飞：同一时刻只允许一个请求',
    level: '进阶',
    minutes: 8,
    prompt:
      '写 onceAsync(fn)：同一时刻只允许一个在途调用。第一次调用执行 fn 并返回它的 Promise；在它还没成功或失败之前，后续任意参数的调用都直接复用同一个 Promise，不再次执行 fn。这次调用结束（无论成功还是失败）后，下一次调用才会重新执行 fn。',
    requirements: [
      '在途期间的并发调用返回同一个 Promise 实例，fn 只执行一次（不区分参数）。',
      '在途调用成功后，后续新调用会重新执行 fn。',
      '在途调用失败后也清除在途状态，允许下一次调用重试；并发的调用共享同一个拒绝错误。',
      '保留调用时传入的 this 和参数给真正执行的那一次 fn。',
      'fn 同步抛错也要变成拒绝的 Promise，且不能留下坏的在途状态。',
    ],
    entry: 'onceAsync',
    starter: `function onceAsync(fn) {
  // 用闭包保存 inFlight，结束时清空
}`,
    hint: 'let inFlight = null。返回 function (...args) { if (inFlight) return inFlight; const promise = Promise.resolve().then(() => fn.apply(this, args)); const tracked = promise.finally(() => { if (inFlight === tracked) inFlight = null }); inFlight = tracked; return tracked }。先包成异步 Promise，finally 才能在 fn 同步抛错后也清空。',
    solution: `function onceAsync(fn) {
  let inFlight = null
  return function (...args) {
    if (inFlight) return inFlight
    const promise = Promise.resolve().then(() => fn.apply(this, args))
    const tracked = promise.finally(() => {
      if (inFlight === tracked) inFlight = null
    })
    inFlight = tracked
    return tracked
  }
}`,
    explanation:
      '单飞模式常用于缓存即将过期的数据、防止重复提交订单或重复拉取同一份资料。关键点有两个：inFlight 里存的是 Promise 而不是布尔值，调用者才能 await 到同一个结果；用 finally 在成功和失败后都清空，否则一次失败会永久卡住后续请求。',
    tests: [
      { name: '在途期间的并发调用复用同一个 Promise', code: 'let calls = 0; let release; const pending = new Promise((r) => { release = r }); const run = entry(async (value) => { calls += 1; await pending; return value * 2 }); const p1 = run(2); const p2 = run(2); const p3 = run(3); release(); return { same: p1 === p2 && p2 === p3, results: await Promise.all([p1, p2, p3]), calls }', expected: { same: true, results: [4, 4, 4], calls: 1 } },
      { name: '成功结束后下一次会重新执行', code: 'let calls = 0; const run = entry(async (value) => { calls += 1; return value * 2 }); const first = await run(2); const second = await run(5); return [first, second, calls]', expected: [4, 10, 2] },
      { name: '失败结束后允许重试', code: 'let calls = 0; const run = entry(async () => { calls += 1; if (calls === 1) throw new Error("first"); return "ok" }); let message = ""; try { await run() } catch (error) { message = error.message } const second = await run(); return [message, second, calls]', expected: ['first', 'ok', 2] },
      { name: '并发调用共享同一个拒绝错误', code: 'let calls = 0; let rejectGate; const gate = new Promise((_, reject) => { rejectGate = reject }); gate.catch(() => {}); const run = entry(async () => { calls += 1; await gate; return "never" }); const p1 = run(); const p2 = run(); rejectGate(new Error("boom")); const results = await Promise.allSettled([p1, p2]); return { calls, statuses: results.map((r) => r.status), messages: results.map((r) => r.reason?.message) }', expected: { calls: 1, statuses: ['rejected', 'rejected'], messages: ['boom', 'boom'] } },
      { name: '同步抛错也变拒绝且可再次调用', code: 'let calls = 0; const run = entry((value) => { calls += 1; if (calls === 1) throw new Error("sync"); return value }); let message = ""; try { await run(1) } catch (error) { message = error.message } const result = await run(7); return [message, result, calls]', expected: ['sync', 7, 2] },
      { name: '保留 this 和参数', code: 'const obj = { base: 10, load: entry(async function (n) { return this.base + n }) }; return await obj.load(5)', expected: 15 },
    ],
  },
  {
    id: 'event-bus',
    packId: 'event-loop-capstone',
    lessonSlug: 'js-capstone',
    title: '闭包事件总线',
    level: '实战',
    minutes: 10,
    prompt:
      '写 createEventBus()，返回 { on, off, once, emit }：on(event, handler) 订阅并返回取消订阅函数；off(event, handler) 取消该事件下这个 handler 的所有订阅；once(event, handler) 只触发一次；emit(event, payload) 按订阅顺序调用当前仍然有效的 handler，传入 payload，并返回实际调用的 handler 数量。',
    requirements: [
      'on 可以给同一个事件订阅多个 handler；emit 按订阅顺序调用它们。',
      'once 的 handler 只被调用一次；并且在调用之前就从订阅列表移除，所以它在回调里重新订阅或再次 emit 都不会重复触发自己。',
      'off 或 on 返回的取消函数都能移除对应订阅；一次订阅内部用过的 handler 也要能通过 off 移除。',
      'emit 过程中如果 handler 又添加了新订阅，新订阅不会在同一次 emit 里被调用。',
      '不同事件互不影响；没有订阅者的事件 emit 返回 0。',
    ],
    entry: 'createEventBus',
    starter: `function createEventBus() {
  // 用 Map 或对象保存每个事件的订阅列表
}`,
    hint: '用 Map 存事件到数组的映射，每项写成 { handler, once }。emit 时先复制一份当前列表，逐项检查它是否还在当前列表里（防止在回调中被 off），若 once 则先从列表删除再调用；每次只对仍然存在的订阅计数。on 返回一个函数，按 handler 过滤；off 直接做同样过滤。',
    solution: `function createEventBus() {
  const handlers = new Map()

  const removeHandler = (event, handler) => {
    const list = handlers.get(event)
    if (!list) return
    const next = list.filter((item) => item.handler !== handler)
    if (next.length === 0) handlers.delete(event)
    else handlers.set(event, next)
  }

  return {
    on(event, handler) {
      const list = handlers.get(event) ?? []
      list.push({ handler, once: false })
      handlers.set(event, list)
      return () => removeHandler(event, handler)
    },
    once(event, handler) {
      const list = handlers.get(event) ?? []
      const entry = { handler, once: true }
      list.push(entry)
      handlers.set(event, list)
      return () => {
        const current = handlers.get(event)
        if (!current) return
        const next = current.filter((item) => item !== entry)
        if (next.length === 0) handlers.delete(event)
        else handlers.set(event, next)
      }
    },
    off(event, handler) {
      removeHandler(event, handler)
    },
    emit(event, payload) {
      const snapshot = handlers.get(event)
      if (!snapshot) return 0
      let called = 0
      for (const entry of [...snapshot]) {
        const current = handlers.get(event)
        if (!current || !current.includes(entry)) continue
        if (entry.once) {
          const next = current.filter((item) => item !== entry)
          if (next.length === 0) handlers.delete(event)
          else handlers.set(event, next)
        }
        entry.handler(payload)
        called += 1
      }
      return called
    },
  }
}`,
    explanation:
      '事件总线把“谁触发”和“谁关心”分开，是插件系统、埋点和任务状态通知的基础模型。实现时先复制一份订阅快照，再检查每个订阅是否仍然有效，能安全处理回调里 off、once 重新订阅等边界；先移除 once 再调用，则避免重入时执行第二次。',
    tests: [
      { name: '订阅、触发与取消订阅函数', code: 'const bus = entry(); const seen = []; const off = bus.on("job", (p) => seen.push("a:" + p.id)); bus.on("job", (p) => seen.push("b:" + p.id)); const count = bus.emit("job", { id: 1 }); off(); const count2 = bus.emit("job", { id: 2 }); return { seen, count, count2 }', expected: { seen: ['a:1', 'b:1', 'b:2'], count: 2, count2: 1 } },
      { name: 'once 按订阅顺序只触发一次', code: 'const bus = entry(); const seen = []; bus.once("ready", (n) => seen.push("once:" + n)); bus.on("ready", (n) => seen.push("on:" + n)); bus.emit("ready", 1); bus.emit("ready", 2); return seen', expected: ['once:1', 'on:1', 'on:2'] },
      { name: 'off 移除指定 handler', code: 'const bus = entry(); const seen = []; const handler = (n) => seen.push(n); bus.on("x", handler); bus.off("x", handler); bus.emit("x", 1); return seen', expected: [] },
      { name: 'once 先移除再调用，回调里重新订阅不会重复', code: 'const bus = entry(); const seen = []; bus.once("tick", () => { seen.push("tick"); bus.on("tick", () => seen.push("extra")) }); bus.emit("tick", null); bus.emit("tick", null); return seen', expected: ['tick', 'extra'] },
      { name: 'emit 期间新增的订阅本次不触发', code: 'const bus = entry(); const seen = []; bus.on("evt", () => { seen.push("a"); bus.on("evt", () => seen.push("late")) }); const count = bus.emit("evt", null); return { seen, count }', expected: { seen: ['a'], count: 1 } },
      { name: '不同总线实例互不影响', code: 'const a = entry(); const b = entry(); let x = 0; let y = 0; a.on("e", () => { x += 1 }); b.on("e", () => { y += 1 }); a.emit("e", null); return [x, y]', expected: [1, 0] },
    ],
  },
  {
    id: 'todo-report',
    packId: 'event-loop-capstone',
    lessonSlug: 'js-capstone',
    title: '待办报告：综合数组与对象统计',
    level: '实战',
    minutes: 9,
    prompt:
      '写 buildTodoReport(tasks)，把任务数组汇总成一份报告对象（纯函数，不修改输入）。每个任务形如 { id, title, done, priority, tags }，其中 priority 是 "low" | "medium" | "high"，tags 可省略。返回 { total, done, open, completionRate, byPriority, topTags }。',
    requirements: [
      'total 是任务总数，done 是已完成数，open = total - done。',
      'completionRate：total 为 0 时是 0，否则是 Math.round(done / total * 100) 的整数。',
      'byPriority 固定包含 low、medium、high 三个键，缺失的优先级数量为 0。',
      'topTags：统计所有任务 tags 里出现过的标签次数；每个标签先 trim，忽略空串，同一个任务内重复标签只计一次；返回 [标签, 次数] 数组，按次数从高到低排序，次数相同按标签字母升序，最多取前 3 个。',
      'tags 缺省当空数组；不修改 tasks 或任务对象。',
    ],
    entry: 'buildTodoReport',
    starter: `function buildTodoReport(tasks) {
  // 一次遍历统计数量与标签，再排序取前 3
}`,
    hint: '用 byPriority = { low: 0, medium: 0, high: 0 } 和 Map 存标签计数。遍历 task：done 累加；byPriority[task.priority] 存在才加；用 new Set() 收集 trim 后非空的 tags 再逐个累加到 Map。最后把 map entries 按 b[1]-a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0) 排序并 slice(0, 3)。',
    solution: `function buildTodoReport(tasks) {
  const byPriority = { low: 0, medium: 0, high: 0 }
  const tagCounts = new Map()
  let done = 0

  for (const task of tasks) {
    if (task.done) done += 1
    if (Object.prototype.hasOwnProperty.call(byPriority, task.priority)) {
      byPriority[task.priority] += 1
    }
    const uniqueTags = new Set()
    for (const rawTag of task.tags ?? []) {
      if (typeof rawTag !== 'string') continue
      const tag = rawTag.trim()
      if (tag) uniqueTags.add(tag)
    }
    for (const tag of uniqueTags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1)
    }
  }

  const total = tasks.length
  const topTags = [...tagCounts.entries()]
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1]
      if (a[0] < b[0]) return -1
      if (a[0] > b[0]) return 1
      return 0
    })
    .slice(0, 3)

  return {
    total,
    done,
    open: total - done,
    completionRate: total === 0 ? 0 : Math.round((done / total) * 100),
    byPriority,
    topTags,
  }
}`,
    explanation:
      '这是待办项目里的“汇总视图”：先用一次遍历累计计数器，再统一排序，避免每统计一次就重新扫全表。固定三个 priority 键让前端不用到处判 undefined；标签先按任务去重再全局计数，能防止同一任务写两遍同名标签把热度刷高。',
    tests: [
      { name: '空数组返回完整零值结构', code: 'return entry([])', expected: { total: 0, done: 0, open: 0, completionRate: 0, byPriority: { low: 0, medium: 0, high: 0 }, topTags: [] } },
      { name: '混合任务的统计与标签 Top 3', code: 'const tasks = [{ id: "1", title: "A", done: true, priority: "high", tags: ["api", "docs"] }, { id: "2", title: "B", done: false, priority: "low", tags: ["api"] }, { id: "3", title: "C", done: true, priority: "high", tags: ["api", "docs", "ops"] }, { id: "4", title: "D", done: false, priority: "medium" }]; return entry(tasks)', expected: { total: 4, done: 2, open: 2, completionRate: 50, byPriority: { low: 1, medium: 1, high: 2 }, topTags: [['api', 3], ['docs', 2], ['ops', 1]] } },
      { name: '完成率四舍五入，同次数按标签字母排序', code: 'const tasks = [{ id: "1", title: "A", done: true, priority: "low", tags: ["b", "a"] }, { id: "2", title: "B", done: false, priority: "low", tags: ["c", "b", "a"] }, { id: "3", title: "C", done: false, priority: "low", tags: ["d", "c"] }]; return entry(tasks)', expected: { total: 3, done: 1, open: 2, completionRate: 33, byPriority: { low: 3, medium: 0, high: 0 }, topTags: [['a', 2], ['b', 2], ['c', 2]] } },
      { name: '同一任务内重复标签只算一次并 trim', code: 'const tasks = Object.freeze([Object.freeze({ id: "1", title: "A", done: false, priority: "high", tags: Object.freeze([" api ", "api", ""]) }), Object.freeze({ id: "2", title: "B", done: true, priority: "high" })]); return entry(tasks)', expected: { total: 2, done: 1, open: 1, completionRate: 50, byPriority: { low: 0, medium: 0, high: 2 }, topTags: [['api', 1]] } },
    ],
  },
  {
    id: 'task-store',
    packId: 'event-loop-capstone',
    lessonSlug: 'js-capstone',
    title: '综合项目：内存任务仓库',
    level: '实战',
    minutes: 14,
    prompt:
      '实现内存任务仓库 createTaskStore(initialTasks = [])，返回 { list, add, toggle, remove, stats }。仓库自动分配递增 id："t1"、"t2"……；所有返回给外部的任务对象和数组都必须是副本，外部修改不能影响仓库内部状态。初始任务可只传 title，可选 priority（默认 "medium"）、done（默认 false）、tags（默认 []，字符串去重去空）。',
    requirements: [
      'list(filter = "all")：filter 支持 "all"、"open"、"done"；返回任务副本数组（含 tags 副本），外部修改不影响仓库；未知 filter 抛 Error("未知筛选条件")。',
      'add(title, priority = "medium")：title 必须是 trim 后非空字符串，否则抛 Error("标题不能为空")；priority 必须是 "low"、"medium"、"high"，否则抛 Error("优先级不合法")；校验失败不能占用新 id。新增任务 done 为 false、tags 为 []，返回新任务副本。',
      'toggle(id)：找不到抛 Error("任务不存在")；切换 done 并返回更新后的任务副本。',
      'remove(id)：存在则删除并返回 true，不存在返回 false。',
      'stats()：返回 { total, open, done }。',
      '初始任务也要按 title 规则校验，priority 缺省 medium；传入的 initialTasks、tags 或任务对象之后被修改，不能影响仓库。',
    ],
    entry: 'createTaskStore',
    starter: `function createTaskStore(initialTasks = []) {
  // 内部数组 + 递增 id；每次返回任务/数组的副本
}`,
    hint: '用一个内部数组 tasks 和 let nextId = 1。写 cloneTask(task) 返回 { ...task, tags: [...task.tags] }。初始化时按顺序用 add 的内部逻辑建任务（或先写 createTask 再初始化）。list 先按 filter 过滤再 map(cloneTask)；add/toggle 返回 cloneTask；remove 用 findIndex + splice；stats 直接统计 done。',
    solution: `function createTaskStore(initialTasks = []) {
  let nextId = 1
  const tasks = []

  const cloneTask = (task) => ({ ...task, tags: [...task.tags] })

  const normalizePriority = (priority) => {
    if (priority !== 'low' && priority !== 'medium' && priority !== 'high') {
      throw new Error('优先级不合法')
    }
    return priority
  }

  const createTask = (title, priority, done) => {
    if (typeof title !== 'string' || title.trim() === '') {
      throw new Error('标题不能为空')
    }
    const cleanPriority = normalizePriority(priority)
    const task = {
      id: 't' + nextId,
      title: title.trim(),
      done: Boolean(done),
      priority: cleanPriority,
      tags: [],
    }
    nextId += 1
    return task
  }

  for (const input of initialTasks) {
    const task = createTask(input.title, input.priority ?? 'medium', input.done ?? false)
    if (Array.isArray(input.tags)) {
      const unique = new Set()
      for (const rawTag of input.tags) {
        if (typeof rawTag !== 'string') continue
        const tag = rawTag.trim()
        if (tag) unique.add(tag)
      }
      task.tags = [...unique]
    }
    tasks.push(task)
  }

  return {
    list(filter = 'all') {
      if (filter !== 'all' && filter !== 'open' && filter !== 'done') {
        throw new Error('未知筛选条件')
      }
      return tasks
        .filter((task) => {
          if (filter === 'open') return !task.done
          if (filter === 'done') return task.done
          return true
        })
        .map(cloneTask)
    },
    add(title, priority = 'medium') {
      const task = createTask(title, priority, false)
      tasks.push(task)
      return cloneTask(task)
    },
    toggle(id) {
      const index = tasks.findIndex((task) => task.id === id)
      if (index === -1) throw new Error('任务不存在')
      tasks[index] = { ...tasks[index], done: !tasks[index].done }
      return cloneTask(tasks[index])
    },
    remove(id) {
      const index = tasks.findIndex((task) => task.id === id)
      if (index === -1) return false
      tasks.splice(index, 1)
      return true
    },
    stats() {
      const done = tasks.filter((task) => task.done).length
      return { total: tasks.length, open: tasks.length - done, done }
    },
  }
}`,
    explanation:
      '这个小项目把闭包、数组不可变更新、对象副本和入口校验串在了一起。真正的边界不是“能增删改查”，而是外部拿到返回值后怎么改都污染不了仓库：每次进出都复制数组和任务（含 tags），校验失败不消耗 id，删除和切换共享同一份内部真相。',
    tests: [
      { name: '初始化并规范化初始任务', code: 'const initial = [{ title: "  A ", priority: "high", done: true, tags: ["x"] }, { title: "B" }]; const store = entry(initial); return { all: store.list(), stats: store.stats(), initialTitle: initial[0].title }', expected: { all: [{ id: 't1', title: 'A', done: true, priority: 'high', tags: ['x'] }, { id: 't2', title: 'B', done: false, priority: 'medium', tags: [] }], stats: { total: 2, open: 1, done: 1 }, initialTitle: '  A ' } },
      { name: 'add 校验失败不占用 id', code: 'const store = entry([{ title: "A" }]); const added = store.add("  B  ", "low"); const results = []; for (const [title, priority] of [["  ", "low"], ["C", "urgent"]]) { try { store.add(title, priority); results.push("ok") } catch (error) { results.push(error.message) } } return { added, results, ids: store.list().map((t) => t.id) }', expected: { added: { id: 't2', title: 'B', done: false, priority: 'low', tags: [] }, results: ['标题不能为空', '优先级不合法'], ids: ['t1', 't2'] } },
      { name: 'toggle、remove 与 stats 联动', code: 'const store = entry([{ title: "A" }, { title: "B" }]); const toggled = store.toggle("t1"); let missing = ""; try { store.toggle("nope") } catch (error) { missing = error.message } const removed = store.remove("t2"); const removedAgain = store.remove("t2"); return { toggled, missing, removed, removedAgain, list: store.list(), stats: store.stats() }', expected: { toggled: { id: 't1', title: 'A', done: true, priority: 'medium', tags: [] }, missing: '任务不存在', removed: true, removedAgain: false, list: [{ id: 't1', title: 'A', done: true, priority: 'medium', tags: [] }], stats: { total: 1, open: 0, done: 1 } } },
      { name: 'list 支持 all / open / done 和未知筛选报错', code: 'const store = entry([{ title: "A", done: true }, { title: "B" }, { title: "C", done: true }]); const names = (items) => items.map((t) => t.title); let bad = ""; try { store.list("archived") } catch (error) { bad = error.message } return { all: names(store.list()), open: names(store.list("open")), done: names(store.list("done")), bad }', expected: { all: ['A', 'B', 'C'], open: ['B'], done: ['A', 'C'], bad: '未知筛选条件' } },
      { name: '外部修改返回值或入参都污染不了仓库', code: 'const initial = [{ title: "A", tags: ["x"] }]; const store = entry(initial); const list = store.list(); const after = store.list(); list.push({ id: "fake", title: "hack", done: false, priority: "low", tags: [] }); list[0].title = "hacked"; list[0].tags.push("y"); const added = store.add("B"); added.title = "changed"; const toggled = store.toggle("t1"); toggled.title = "changed"; initial[0].title = "mutated outside"; return { after, final: store.list(), stats: store.stats() }', expected: { after: [{ id: 't1', title: 'A', done: false, priority: 'medium', tags: ['x'] }], final: [{ id: 't1', title: 'A', done: true, priority: 'medium', tags: ['x'] }, { id: 't2', title: 'B', done: false, priority: 'medium', tags: [] }], stats: { total: 2, open: 1, done: 1 } } },
    ],
  },
  // PACK 06 · JS 进阶加餐
  {
    id: 'lazy-take',
    packId: 'js-advanced',
    lessonSlug: 'js-functions',
    title: '生成器：按需拉取的 lazyTake',
    level: '进阶',
    minutes: 8,
    prompt:
      '写一个生成器函数 lazyTake(source, transform, limit)：从可迭代对象 source 中逐个取值，调用 transform(value, index) 得到新值并用 yield 产出，最多产出 limit 个。它要能处理无限序列，消费方要多少才拉多少。',
    requirements: [
      'limit 先向下取整；小于 1 时直接结束，不拉取 source，也不调用 transform。',
      'index 从 0 开始，按实际取到的值递增；source 可以是数组、Set、字符串或生成器。',
      '消费方提前停止（只调用前几次 next() 或在 for...of 里 break）时，不能多拉 source 的下一个值，也不能多调用 transform。',
      'transform 抛出的错误原样传给消费方，并且不再继续拉取 source。',
    ],
    entry: 'lazyTake',
    starter: `function* lazyTake(source, transform, limit) {
  // 用 for...of 按需取 source，yield 之后立刻检查上限，避免多拉一个
}`,
    hint: '在生成器函数里先算 const max = Math.max(0, Math.floor(limit))，max 为 0 直接 return。用 for (const value of source) 遍历，yield transform(value, index) 之后再把 index 加 1，并立刻判断 index >= max 就 return——检查放在 yield 恢复之后、下一次迭代之前，for...of 才不会多拉一个值。',
    solution: `function* lazyTake(source, transform, limit) {
  const max = Math.max(0, Math.floor(limit))
  if (max === 0) return
  let index = 0
  for (const value of source) {
    yield transform(value, index)
    index += 1
    if (index >= max) return
  }
}`,
    explanation:
      '生成器函数调用后不会马上执行函数体，而是返回一个迭代器；每次 next() 才运行到下一个 yield。把上限检查放在 yield 之后，就能在产出最后一个结果后立即结束，不提前拉取 source。对无限生成器来说这不是小优化，而是能否安全消费的前提。',
    tests: [
      { name: '按顺序变换并截断到 limit', code: 'return [...entry([1, 2, 3, 4], (n) => n * 2, 3)]', expected: [2, 4, 6] },
      { name: '只拉取需要的数量并传入 index', code: 'const pulls = []; const source = { *[Symbol.iterator]() { for (let i = 1; i <= 10; i += 1) { pulls.push(i); yield i } } }; const transformCalls = []; const values = [...entry(source, (value, index) => { transformCalls.push([value, index]); return value + index }, 3)]; return { values, pulls, transformCalls }', expected: { values: [1, 3, 5], pulls: [1, 2, 3], transformCalls: [[1, 0], [2, 1], [3, 2]] } },
      { name: '无限生成器可以只取前两个并手动 return', code: 'function* naturals() { let n = 0; while (true) yield n++ } const gen = entry(naturals(), (n) => n * 10, 50); const first = gen.next(); const second = gen.next(); const sameIterator = gen[Symbol.iterator]() === gen; gen.return(); const after = gen.next(); return { sameIterator, first: [first.value, first.done], second: [second.value, second.done], afterDone: after.done }', expected: { sameIterator: true, first: [0, false], second: [10, false], afterDone: true } },
      { name: 'limit 向下取整，非正数不拉取也不调用', code: 'let pulls = 0; const source = { *[Symbol.iterator]() { pulls += 1; yield 1 } }; const calls = []; const zero = [...entry(source, (n) => { calls.push(n); return n }, 0.9)]; const negative = [...entry(source, (n) => { calls.push(n); return n }, -2)]; const floored = [...entry([1, 2, 3], (n) => n, 2.9)]; return { zero, negative, floored, pulls, calls }', expected: { zero: [], negative: [], floored: [1, 2], pulls: 0, calls: [] } },
      { name: '支持 Set 和字符串，transform 报错立即停止', code: 'const setResult = [...entry(new Set([3, 1]), (n, i) => n * 10 + i, 5)]; const strResult = [...entry("abc", (ch) => ch.toUpperCase(), 2)]; let pulled = 0; const failing = { *[Symbol.iterator]() { pulled += 1; yield 1; pulled += 1; yield 2; pulled += 1; yield 3 } }; let message = ""; try { [...entry(failing, (n) => { if (n === 2) throw new Error("boom"); return n }, 5)] } catch (error) { message = error.message } return { setResult, strResult, message, pulled }', expected: { setResult: [30, 11], strResult: ['A', 'B'], message: 'boom', pulled: 2 } },
    ],
  },
  {
    id: 'create-pager',
    packId: 'js-advanced',
    lessonSlug: 'js-arrays-objects',
    title: '迭代器协议：可重复遍历的分页器',
    level: '进阶',
    minutes: 10,
    prompt:
      '实现 createPager(items, pageSize = 2)，返回一个可迭代对象：每次 for...of 或展开都按页产出数组，例如 [1, 2, 3, 4, 5] 配 pageSize=2 会产出 [1, 2]、[3, 4]、[5]。返回的对象要能反复遍历，也要支持手动调用 iterator.next()。',
    requirements: [
      'items 必须是数组，pageSize 必须是正整数，否则抛 RangeError；创建时复制 items，之后修改原数组不影响分页结果。',
      '返回对象实现 [Symbol.iterator]()，每次调用都返回一个全新的迭代器；两个迭代器互不干扰，可以重复 for...of。',
      '迭代器的 next() 返回 { value, done }：value 是当前页的新数组，取完后返回 { value: undefined, done: true } 且可重复调用。',
      '空数组产出 0 页；修改某一页返回值或任意迭代器状态，都不能污染其他页和后续遍历。',
    ],
    entry: 'createPager',
    starter: `function createPager(items, pageSize = 2) {
  // 校验并复制 items；返回带 [Symbol.iterator]() 的对象
}`,
    hint: '先校验 Array.isArray(items) 和 Number.isInteger(pageSize) && pageSize > 0，不合法就 throw new RangeError(...)。保存 const data = [...items]。返回对象的 [Symbol.iterator]() 里定义 let index = 0 并 return 一个迭代器对象：next() 在 index >= data.length 时返回 { value: undefined, done: true }，否则用 data.slice(index, index + pageSize) 产出新页并推进 index；迭代器也要有 [Symbol.iterator]() { return this }。',
    solution: `function createPager(items, pageSize = 2) {
  if (!Array.isArray(items)) throw new RangeError('items 必须是数组')
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new RangeError('pageSize 必须是正整数')
  }
  const data = [...items]

  return {
    [Symbol.iterator]() {
      let index = 0
      return {
        next() {
          if (index >= data.length) return { value: undefined, done: true }
          const page = data.slice(index, index + pageSize)
          index += pageSize
          return { value: page, done: false }
        },
        [Symbol.iterator]() {
          return this
        },
      }
    },
  }
}`,
    explanation:
      '可迭代对象和迭代器是两个角色：可迭代对象的 [Symbol.iterator]() 每次返回新的迭代器，所以可以反复 for...of；迭代器自己也有 [Symbol.iterator]() 返回 this，所以能直接被 for...of 消费。把 index 放在每次新建的迭代器闭包里，多个遍历就不会互相抢进度；每页用 slice 生成新数组，外部改一页不会影响内部数据。',
    tests: [
      { name: '按 pageSize 分页', code: 'return [...entry([1, 2, 3, 4, 5], 2)]', expected: [[1, 2], [3, 4], [5]] },
      { name: '默认每页 2 条，空数组不产出页', code: 'return { defaultSize: [...entry([1, 2, 3])], empty: [...entry([], 3)] }', expected: { defaultSize: [[1, 2], [3]], empty: [] } },
      { name: '每次遍历拿到独立迭代器，可手动 next', code: 'const pager = entry([1, 2, 3], 2); const first = [...pager]; const a = pager[Symbol.iterator](); const b = pager[Symbol.iterator](); const same = a[Symbol.iterator]() === a; const a1 = a.next(); const b1 = b.next(); const a2 = a.next(); const a3 = a.next(); const a4 = a.next(); const second = [...pager]; return { first, second, distinct: a !== b, same, a1, b1, a2, a3, a4 }', expected: { first: [[1, 2], [3]], second: [[1, 2], [3]], distinct: true, same: true, a1: { value: [1, 2], done: false }, b1: { value: [1, 2], done: false }, a2: { value: [3], done: false }, a3: { value: undefined, done: true }, a4: { value: undefined, done: true } } },
      { name: '创建时复制输入，修改页数组不影响后续遍历', code: 'const input = [1, 2, 3, 4]; const pager = entry(input, 2); input.push(5); input[0] = 99; const iterator = pager[Symbol.iterator](); const page1 = iterator.next().value; page1.push(100); const page2 = iterator.next().value; return { all: [...pager], page2, page1 }', expected: { all: [[1, 2], [3, 4]], page2: [3, 4], page1: [1, 2, 100] } },
      { name: '非法 items 或 pageSize 抛 RangeError', code: 'const results = []; for (const [items, size] of [[null, 2], [[1], 0], [[1], 2.5], [[1], -1], ["12", 1]]) { try { entry(items, size); results.push("ok") } catch (error) { results.push(error instanceof RangeError ? error.name : "wrong") } } return results', expected: ['RangeError', 'RangeError', 'RangeError', 'RangeError', 'RangeError'] },
    ],
  },
  {
    id: 'fetch-pages',
    packId: 'js-advanced',
    lessonSlug: 'js-async-timeout',
    title: '异步生成器：逐页拉取结果',
    level: '进阶',
    minutes: 10,
    prompt:
      '写一个异步生成器 fetchPages(fetchPage, pageSize = 2)：从第 1 页开始调用 fetchPage(page, pageSize)，它返回 Promise<数组>。每页结果作为一次 yield 产出；遇到空数组立即结束；某页数量少于 pageSize 时产出该页后结束；否则继续请求下一页。',
    requirements: [
      'fetchPage(page, pageSize) 的 page 从 1 开始递增，每页都传入同一个 pageSize。',
      '空页不产出并直接结束；非空但长度小于 pageSize 的页要产出后再结束；刚好等于 pageSize 时还要再请求下一页确认是否结束。',
      '消费方 break 或不再调用 next() 后不再请求后续页面；返回对象必须是异步可迭代对象，支持 for await...of 和手动 await iterator.next()。',
      'fetchPage 抛错或返回的 Promise 被 reject 时，错误原样传给消费方，并且不再请求后续页面。',
    ],
    entry: 'fetchPages',
    starter: `async function* fetchPages(fetchPage, pageSize = 2) {
  // 从 page = 1 开始 await fetchPage(page, pageSize)，再决定 yield 还是 return
}`,
    hint: 'async function* 内部可以 await。设 let page = 1，在 while (true) 里 const batch = await fetchPage(page, pageSize)；batch.length === 0 就 return；先 yield batch，再判断 batch.length < pageSize 就 return；否则 page += 1 继续。yield 会暂停在请求下一批之前，所以消费方 break 后不会再调用 fetchPage。',
    solution: `async function* fetchPages(fetchPage, pageSize = 2) {
  let page = 1
  while (true) {
    const batch = await fetchPage(page, pageSize)
    if (batch.length === 0) return
    yield batch
    if (batch.length < pageSize) return
    page += 1
  }
}`,
    explanation:
      '异步生成器把 async 和 function* 合在一起：每次 next() 返回 Promise，await 拉取下一页，yield 把这一页交给 for await...of。请求下一页发生在 yield 恢复之后，所以 break 会让生成器直接收尾，不会偷偷多发请求；和一次性 Promise.all 全部页相比，它适合不知道总页数或页数很大的分页接口。',
    tests: [
      { name: '逐页请求并传对 page 和 pageSize', code: 'const calls = []; const pages = [[1, 2], [3, 4], [5]]; const result = []; for await (const batch of entry(async (page, size) => { calls.push([page, size]); return pages[page - 1] ?? [] }, 2)) { result.push(batch) } return { result, calls }', expected: { result: [[1, 2], [3, 4], [5]], calls: [[1, 2], [2, 2], [3, 2]] } },
      { name: '刚好满页时再请求空页确认结束', code: 'const calls = []; const pages = [[1, 2], [3, 4]]; const result = []; for await (const batch of entry(async (page, size) => { calls.push([page, size]); return pages[page - 1] ?? [] }, 2)) { result.push(batch) } return { result, calls }', expected: { result: [[1, 2], [3, 4]], calls: [[1, 2], [2, 2], [3, 2]] } },
      { name: '消费方 break 后不再请求下一页', code: 'let calls = 0; const first = []; const iterable = entry(async (page) => { calls += 1; return [page * 10, page * 10 + 1] }, 2); for await (const batch of iterable) { first.push(batch); if (first.length === 2) break } return { first, calls }', expected: { first: [[10, 11], [20, 21]], calls: 2 } },
      { name: '支持手动 await next()，空首页立即完成', code: 'const empty = entry(async () => [], 3); const same = empty[Symbol.asyncIterator]() === empty; const finished = await empty.next(); const paged = entry(async (page) => (page === 1 ? ["a", "b"] : []), 2); const first = await paged.next(); const second = await paged.next(); return { same, finished, first, second }', expected: { same: true, finished: { value: undefined, done: true }, first: { value: ['a', 'b'], done: false }, second: { value: undefined, done: true } } },
      { name: 'fetchPage reject 时原样抛错且不再请求', code: 'const calls = []; const seen = []; let message = ""; try { for await (const batch of entry(async (page) => { calls.push(page); if (page === 2) throw new Error("page failed"); return [page, page] }, 2)) { seen.push(batch) } } catch (error) { message = error.message } return { seen, calls, message }', expected: { seen: [[1, 1]], calls: [1, 2], message: 'page failed' } },
    ],
  },
  {
    id: 'create-reactive',
    packId: 'js-advanced',
    lessonSlug: 'js-classes-modules',
    title: 'Proxy + Reflect：可观察的响应式对象',
    level: '进阶',
    minutes: 10,
    prompt:
      '实现 createReactive(target, onChange)：用 Proxy 包装一个普通对象并返回代理。读取、赋值、删除仍然作用在原对象 target 上；通过代理赋值或删除并且真的改变了数据时，调用 onChange 并传入事件对象。要求拦截 get、set、deleteProperty，并在陷阱里用 Reflect 完成默认行为。',
    requirements: [
      'get 用 Reflect.get(target, key, receiver) 返回属性值；读取不存在的键返回 undefined，不触发 onChange。',
      'set 用 Reflect.set 写入：新增属性，或已有属性值按 Object.is 比较真的变化时才通知，事件为 { type: "set", key, oldValue, newValue }；重复写相同值不通知。',
      'Reflect.set 返回 false（例如只读属性）时，陷阱返回 false 且不通知；deleteProperty 用 Reflect.deleteProperty，删除成功且原本存在该属性时通知 { type: "delete", key, oldValue }，删除不存在的属性返回 true 且不通知。',
      'key 可以是字符串或 Symbol；Object.keys(proxy)、in、展开、原型上的属性等默认行为保持正常；直接改 target 不触发 onChange。',
    ],
    entry: 'createReactive',
    starter: `function createReactive(target, onChange) {
  // 返回 new Proxy(target, { get, set, deleteProperty })，每个陷阱用 Reflect 完成默认行为
}`,
    hint: 'const handler = { get(t, key, receiver) { return Reflect.get(t, key, receiver) }, set(t, key, value, receiver) { const had = Reflect.has(t, key); const oldValue = Reflect.get(t, key, receiver); const ok = Reflect.set(t, key, value, receiver); if (ok && (!had || !Object.is(oldValue, value))) onChange({ type: "set", key, oldValue: had ? oldValue : undefined, newValue: value }); return ok }, deleteProperty(t, key) { const had = Reflect.has(t, key); const oldValue = Reflect.get(t, key); const ok = Reflect.deleteProperty(t, key); if (ok && had) onChange({ type: "delete", key, oldValue }); return ok } }；最后 return new Proxy(target, handler)。',
    solution: `function createReactive(target, onChange) {
  return new Proxy(target, {
    get(t, key, receiver) {
      return Reflect.get(t, key, receiver)
    },
    set(t, key, value, receiver) {
      const had = Reflect.has(t, key)
      const oldValue = Reflect.get(t, key, receiver)
      const ok = Reflect.set(t, key, value, receiver)
      if (ok && (!had || !Object.is(oldValue, value))) {
        onChange({
          type: 'set',
          key,
          oldValue: had ? oldValue : undefined,
          newValue: value,
        })
      }
      return ok
    },
    deleteProperty(t, key) {
      const had = Reflect.has(t, key)
      const oldValue = Reflect.get(t, key)
      const ok = Reflect.deleteProperty(t, key)
      if (ok && had) {
        onChange({ type: 'delete', key, oldValue })
      }
      return ok
    },
  })
}`,
    explanation:
      'Proxy 的陷阱负责“拦下来”，Reflect 负责“按语言默认规则继续做”，两者配对能保住 receiver、原型链、属性描述符和返回值语义，也避免手写 target[key] = value 时丢掉 setter 或严格模式行为。通知前比较 oldValue/newValue 并检查 Reflect 的返回值，能避免重复渲染，也能在只读属性写入失败时保持诚实。',
    tests: [
      { name: '读取、赋值、新增和删除都作用在原对象并产生事件', code: 'const target = { count: 1, name: "A" }; const events = []; const proxy = entry(target, (event) => events.push(event)); const before = [proxy.count, proxy.missing]; proxy.count = 2; proxy.extra = "new"; const removed = delete proxy.name; const removedAgain = delete proxy.missing; return { before, removed, removedAgain, unchangedTarget: target.count === 2 && target.extra === "new" && !("name" in target), events, keys: Object.keys(proxy) }', expected: { before: [1, undefined], removed: true, removedAgain: true, unchangedTarget: true, events: [{ type: 'set', key: 'count', oldValue: 1, newValue: 2 }, { type: 'set', key: 'extra', oldValue: undefined, newValue: 'new' }, { type: 'delete', key: 'name', oldValue: 'A' }], keys: ['count', 'extra'] } },
      { name: '相同值重复赋值与直接改 target 不通知', code: 'const target = { n: 1 }; const events = []; const proxy = entry(target, (event) => events.push(event)); proxy.n = 1; target.n = 5; const seenThroughProxy = proxy.n; target.n = 1; proxy.n = 2; proxy.n = 2; return { events, seenThroughProxy }', expected: { events: [{ type: 'set', key: 'n', oldValue: 1, newValue: 2 }], seenThroughProxy: 5 } },
      { name: 'Symbol 键可观察，删除一次后再次删除不通知', code: 'const token = Symbol("token"); const target = { [token]: "old" }; const events = []; const proxy = entry(target, (event) => events.push([event.type, event.key === token ? "symbol" : String(event.key), event.oldValue ?? null, event.newValue ?? null])); proxy[token] = "new"; proxy[token] = "new"; const hasBefore = token in proxy; const removed = delete proxy[token]; const removedAgain = delete proxy[token]; return { hasBefore, removed, removedAgain, events, keys: Reflect.ownKeys(proxy) }', expected: { hasBefore: true, removed: true, removedAgain: true, events: [['set', 'symbol', 'old', 'new'], ['delete', 'symbol', 'new', null]], keys: [] } },
      { name: 'Object.keys、in 和原型属性等默认行为保持正常', code: 'const proto = { inherited: 7 }; const target = Object.create(proto); target.own = 1; const events = []; const proxy = entry(target, (event) => events.push(event)); return { inherited: proxy.inherited, own: proxy.own, hasInherited: "inherited" in proxy, keys: Object.keys(proxy), events }', expected: { inherited: 7, own: 1, hasInherited: true, keys: ['own'], events: [] } },
      { name: '只读属性 Reflect.set 失败时返回 false 且不通知', code: 'const target = {}; Object.defineProperty(target, "locked", { value: 1, writable: false, enumerable: true }); const events = []; const proxy = entry(target, (event) => events.push(event)); const ok = Reflect.set(proxy, "locked", 2); return { ok, locked: proxy.locked, events }', expected: { ok: false, locked: 1, events: [] } },
    ],
  },
  {
    id: 'create-session-vault',
    packId: 'js-advanced',
    lessonSlug: 'js-closures',
    title: 'WeakMap + WeakSet：会话保险库',
    level: '进阶',
    minutes: 9,
    prompt:
      '实现 createSessionVault()，返回 { create, read, revoke, isRevoked }。create(user) 为用户创建并返回一个全新的会话令牌对象（普通空对象）；用户数据只保存在 WeakMap 里，撤销的令牌只记在 WeakSet 里。read(token) 在令牌有效时返回用户对象，撤销或未知令牌返回 null。',
    requirements: [
      'create(user)：user 必须是非 null 对象（数组也算）否则抛 TypeError；每次调用返回新的空对象 token，不复用；同一用户多次 create 得到不同 token，互不影响。',
      'read(token)：有效令牌返回当初传入的 user 原对象（不复制）；未知令牌、非对象或已撤销令牌返回 null；读取未知令牌不能让它变有效。',
      'revoke(token)：存在且有效的令牌标记为已撤销并返回 true；再次撤销、未知令牌或非对象返回 false，不抛错。',
      'isRevoked(token)：已撤销返回 true，其他情况（含未知或非对象）返回 false；token 本身保持空对象，不挂任何属性。',
    ],
    entry: 'createSessionVault',
    starter: `function createSessionVault() {
  // WeakMap 存 token -> user，WeakSet 存已撤销的 token
}`,
    hint: '定义 const users = new WeakMap()、const revoked = new WeakSet()，以及 const isObject = (value) => typeof value === "object" && value !== null。create 里先 if (!isObject(user)) throw new TypeError("user 必须是对象")，然后 const token = {}; users.set(token, user); return token。read 与 revoke 先用 !isObject(token) || !users.has(token) 拦截未知令牌；read 再看 revoked.has(token)，有效时返回 users.get(token)；revoke 若已撤销返回 false，否则 revoked.add(token) 并返回 true。',
    solution: `function createSessionVault() {
  const users = new WeakMap()
  const revoked = new WeakSet()
  const isObject = (value) => typeof value === 'object' && value !== null

  return {
    create(user) {
      if (!isObject(user)) throw new TypeError('user 必须是对象')
      const token = {}
      users.set(token, user)
      return token
    },
    read(token) {
      if (!isObject(token) || !users.has(token) || revoked.has(token)) return null
      return users.get(token)
    },
    revoke(token) {
      if (!isObject(token) || !users.has(token) || revoked.has(token)) return false
      revoked.add(token)
      return true
    },
    isRevoked(token) {
      return isObject(token) && revoked.has(token)
    },
  }
}`,
    explanation:
      'WeakMap 的键和 WeakSet 的值都是弱引用：令牌对象不再被业务代码持有时，它关联的用户数据可以一起被垃圾回收，不需要像 Map 那样手动删除。WeakMap 不可迭代也没有 size，所以适合放私有数据或元数据而不是当缓存列表；令牌本身是空对象，外部既看不到内部状态，也不能通过改属性绕过撤销检查。',
    tests: [
      { name: 'create 返回空令牌，read 返回原用户对象', code: 'const vault = entry(); const user = { id: "u1" }; const t1 = vault.create(user); const t2 = vault.create(user); const arrayUser = ["role", "admin"]; const t3 = vault.create(arrayUser); return { sameUser: vault.read(t1) === user, sameArray: vault.read(t3) === arrayUser, distinct: t1 !== t2 && t1 !== t3, tokenKeys: [Object.keys(t1).length, Object.keys(t2).length], tokenJson: JSON.stringify(t1) }', expected: { sameUser: true, sameArray: true, distinct: true, tokenKeys: [0, 0], tokenJson: '{}' } },
      { name: '撤销只影响对应令牌，重复撤销与未知令牌返回 false', code: 'const vault = entry(); const user = { id: "u2" }; const t1 = vault.create(user); const t2 = vault.create(user); const unknown = {}; const before = [vault.read(t1) === user, vault.read(unknown), vault.isRevoked(t1), vault.isRevoked(unknown)]; const revoked = [vault.revoke(t1), vault.revoke(t1), vault.revoke(unknown)]; const after = [vault.read(t1), vault.isRevoked(t1), vault.read(t2) === user, vault.isRevoked(t2), Object.keys(t1)]; return { before, revoked, after }', expected: { before: [true, null, false, false], revoked: [true, false, false], after: [null, true, true, false, []] } },
      { name: 'create 拒绝非对象，read/revoke/isRevoked 对非对象安全', code: 'const vault = entry(); const badCreate = []; for (const value of [null, undefined, 1, "x", true, Symbol("s")]) { try { vault.create(value); badCreate.push("ok") } catch (error) { badCreate.push(error instanceof TypeError) } } const safe = [vault.read(null), vault.read(42), vault.revoke("x"), vault.revoke(null), vault.isRevoked(undefined), vault.isRevoked(7)]; return { badCreate, safe }', expected: { badCreate: [true, true, true, true, true, true], safe: [null, null, false, false, false, false] } },
    ],
  },
  {
    id: 'parse-log-line',
    packId: 'js-advanced',
    lessonSlug: 'js-errors-json',
    title: '正则进阶：解析结构化日志',
    level: '进阶',
    minutes: 10,
    prompt:
      '写 parseLogLine(line)，用正则解析一行结构化日志，成功返回 { timestamp, level, service, message, meta }，不合法返回 null。格式固定为：YYYY-MM-DDTHH:mm:ssZ LEVEL [service] message key=value key2=value2，例如 "2026-12-18T09:30:00Z WARN [auth-api] login failed retry=3 ms=250"。',
    requirements: [
      'timestamp 只校验形如 YYYY-MM-DDTHH:mm:ssZ 的 19 位时间格式（不校验真实日历）；level 只能是 DEBUG / INFO / WARN / ERROR；service 必须是小写字母开头，只含小写字母、数字和连字符。',
      '整行必须严格匹配：不允许多余前后空格、连续空格或缺失方括号；message 非空、不含 =，首尾不能有空格，中间可以包含空格和中文。',
      'meta 可选：零个或多个 " key=value" 片段，key 为小写字母开头后跟字母或数字，value 非空且不含空白与 =；返回的 meta 是普通对象，值的类型仍是字符串，重复 key 以后出现的为准；没有 meta 返回 {}。',
      'line 不是字符串或任一格式不合法时返回 null；提示：可用命名捕获组 (?<name>...) 和非捕获组 (?:...) 把各段写进一个锚定整行的正则。',
    ],
    entry: 'parseLogLine',
    starter: `function parseLogLine(line) {
  // 用命名捕获组解析 timestamp / level / service / message / meta，非法返回 null
}`,
    hint: '先判断 typeof line === "string"，否则直接返回 null。正则用整行锚点：timestamp 段是四位数字、两位数字等固定格式，level 用 DEBUG|INFO|WARN|ERROR 分支，service 放在转义的方括号里并用小写字母开头的字符类，message 用排除空格和等号的字符类并保证首尾不是空白，meta 用可重复的非捕获组匹配“空格 + key=value”。用命名捕获组取出各段，pattern.exec(line) 失败返回 null；meta 部分 trim 后按空格切分，再按第一个等号拆成 key 和 value，重复键直接覆盖即可。',
    solution: `function parseLogLine(line) {
  if (typeof line !== 'string') return null
  const pattern = /^(?<timestamp>\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z) (?<level>DEBUG|INFO|WARN|ERROR) \\[(?<service>[a-z][a-z0-9-]*)\\] (?<message>[^=\\s](?:[^=\\r\\n]*[^=\\s])?)(?<meta>(?: [a-z][a-zA-Z0-9]*=[^\\s=]+)*)$/
  const match = pattern.exec(line)
  if (!match || !match.groups) return null
  const meta = {}
  const pairs = match.groups.meta.trim()
  if (pairs) {
    for (const pair of pairs.split(' ')) {
      const eq = pair.indexOf('=')
      meta[pair.slice(0, eq)] = pair.slice(eq + 1)
    }
  }
  return {
    timestamp: match.groups.timestamp,
    level: match.groups.level,
    service: match.groups.service,
    message: match.groups.message,
    meta,
  }
}`,
    explanation:
      '正则的命名捕获组会把每一段直接挂到 match.groups 上，可选的非捕获组 (?: ... )* 负责零个或多个 key=value，message 用非贪婪并限制首尾非空白，避免把尾部的 meta 吞进去。写这种解析要先锚定整行，再让每一段字符集互斥；否则看似能匹配，遇到多余空格、空 value 或 value 里再出现等号时就会悄悄误解析。',
    tests: [
      { name: '解析带 meta 的日志', code: 'return entry("2026-12-18T09:30:00Z WARN [auth-api] login failed retry=3 ms=250")', expected: { timestamp: '2026-12-18T09:30:00Z', level: 'WARN', service: 'auth-api', message: 'login failed', meta: { retry: '3', ms: '250' } } },
      { name: '无 meta 时返回空对象，支持中文和单字符消息', code: 'return [entry("2026-01-02T03:04:05Z INFO [api] ok"), entry("2026-12-31T23:59:59Z ERROR [worker-2] 任务失败：超时"), entry("2026-06-01T00:00:00Z DEBUG [x] a")]', expected: [{ timestamp: '2026-01-02T03:04:05Z', level: 'INFO', service: 'api', message: 'ok', meta: {} }, { timestamp: '2026-12-31T23:59:59Z', level: 'ERROR', service: 'worker-2', message: '任务失败：超时', meta: {} }, { timestamp: '2026-06-01T00:00:00Z', level: 'DEBUG', service: 'x', message: 'a', meta: {} }] },
      { name: '重复 meta key 以后出现的为准，值保持字符串', code: 'return entry("2026-12-18T10:00:00Z INFO [billing-v2] order 42 paid amount=10 amount=12 currencyCode=CNY")', expected: { timestamp: '2026-12-18T10:00:00Z', level: 'INFO', service: 'billing-v2', message: 'order 42 paid', meta: { amount: '12', currencyCode: 'CNY' } } },
      { name: '不合法格式统一返回 null', code: 'const lines = ["2026-12-18T09:30:00Z info [api] ok", "2026-12-18T09:30:00Z INFO [API] ok", " 2026-12-18T09:30:00Z INFO [api] ok", "2026-12-18T09:30:00Z INFO [api] ok ", "2026-12-18 09:30:00Z INFO [api] ok", "2026-12-18T09:30:00Z INFO [api] ", "2026-12-18T09:30:00Z INFO api ok", "2026-12-18T09:30:00Z INFO [api] a=b", "2026-12-18T09:30:00Z INFO [api] ok  retry=3", "2026-12-18T09:30:00Z INFO [api] ok Retry=3", "2026-12-18T09:30:00Z INFO [api] ok retry=", "2026-12-18T09:30:00Z INFO [api] ok token=a=b", "2026-12-18T09:30:00Z INFO [api] callback url=https://a.test/?x=1"]; return lines.map((line) => entry(line))', expected: [null, null, null, null, null, null, null, null, null, null, null, null, null] },
      { name: '非字符串返回 null，service 可含数字和连字符，meta 值可含标点', code: 'const bad = [entry(null), entry(undefined), entry(123), entry({})]; const good = entry("2026-12-18T09:30:00Z ERROR [db-2] connect failed host=db.internal:5432 code=ECONNREFUSED"); return { bad, good }', expected: { bad: [null, null, null, null], good: { timestamp: '2026-12-18T09:30:00Z', level: 'ERROR', service: 'db-2', message: 'connect failed', meta: { host: 'db.internal:5432', code: 'ECONNREFUSED' } } } },
    ],
  },
]

export function findJsLabTask(id: string): JsLabTask | undefined {
  return jsLabTasks.find((task) => task.id === id)
}

export function findJsLabPack(id: string): JsLabPack | undefined {
  return jsLabPacks.find((pack) => pack.id === id)
}

export function tasksForPack(packId: string): JsLabTask[] {
  return jsLabTasks.filter((task) => task.packId === packId)
}

export function tasksForLesson(lessonSlug: string): JsLabTask[] {
  return jsLabTasks.filter((task) => task.lessonSlug === lessonSlug)
}
