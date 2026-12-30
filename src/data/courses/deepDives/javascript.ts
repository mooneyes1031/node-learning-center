import type { LessonDeepDive } from '@/types/content'

export const javascriptDeepDives: Record<string, LessonDeepDive> = {
  'js-values': {
    extraMinutes: 10,
    scenario:
      '接口接收筛选条件 `{ page, limit, keyword, minPrice }`。前端把没有填写的字段传成空字符串，把 0 元筛选传成数字 0；服务端用 `||` 补默认值后，0 元商品和空关键字都被悄悄改成默认条件，列表结果与用户预期不一致。',
    troubleshooting: [
      {
        symptom: '0、false 或空字符串被替换成默认值',
        likelyCause: '用 `||` 判断默认值，把这些合法假值当成缺失',
        action: '改用 `??` 或显式检查 `undefined`/`null`，并为 0 与空字符串写测试',
      },
      {
        symptom: '复制出来的对象改一处，另一处也变了',
        likelyCause: '浅拷贝只复制第一层，嵌套对象仍共享同一个引用',
        action: '只改顶层时展开，改到哪层就复制到哪层；必要时用 `structuredClone`',
      },
      {
        symptom: '`NaN` 绕过最小值校验进入数据库',
        likelyCause: '`NaN` 与任何数比较都是 false，用 `x < min` 判断会放行',
        action: '先用 `typeof x === "number"` 和 `Number.isFinite(x)` 拒绝 NaN，再比较范围',
      },
      {
        symptom: '用户输入 "0" 或 "" 时接口行为不一致',
        likelyCause: 'JSON 与表单送来的是字符串，代码没有在入口显式转换类型',
        action: '在边界用 `Number(raw)` 并检查 `Number.isFinite`，把空串当作缺失单独处理',
      },
    ],
    checklist: [
      '默认值逻辑区分“缺失”与“合法假值”，用 `??` 而不是无脑 `||`',
      '比较值优先用 `===`，需要宽松相等的地方写明理由和转换规则',
      '输入边界显式转换字符串数字，并用 `Number.isFinite` 排除 NaN 与无限值',
      '`let` 只在确实重新赋值时使用，其余默认 `const`',
      '复制对象或数组时确认要改到第几层，嵌套层逐层展开',
      '为 0、false、空字符串、null、undefined 和 NaN 各写至少一条边界测试',
    ],
    exercises: [
      {
        question:
          '写一个 `normalizeFilter(input)`，输入 `{ page, limit, keyword, minPrice }` 可能缺失字段或字段是字符串。规则：page 默认 1 且必须是正整数，limit 默认 20 且限制在 1–100，keyword 保持字符串（空串合法），minPrice 缺省为 null，否则必须是非负有限数字。说明怎样避免 `||` 和 `==` 的坑。',
        hint: '逐字段处理：先判断是否为 null/undefined，再显式转换与校验；0 和空串要保留。',
        answer:
          '对 page 与 limit 先判断 `value == null` 才用默认值，否则用 `Number(value)` 转换并检查 `Number.isInteger`/`Number.isFinite`，非法时抛 `RangeError` 而不是回退默认值。keyword 用 `input.keyword === undefined || input.keyword === null ? "" : String(input.keyword)`，保留空串。minPrice 缺省返回 null，否则转换后检查 `Number.isFinite(n) && n >= 0`。这样可以区分“没填”和“填了 0”，也避免 `==` 的隐式转换导致 `""` 或 `false` 被误当作数字 0。',
      },
      {
        question:
          '下面三行分别打印什么：`console.log([] === []); const a = { n: 1 }; const b = a; b.n = 2; console.log(a.n); console.log(typeof null)`？解释每行依据。',
        hint: '对象引用比较的是不是同一个对象；typeof null 是历史特例。',
        answer:
          '`false`：两个空数组是两个不同的对象，严格相等比较的是引用。`2`：`a` 和 `b` 指向同一个对象，修改 `b.n` 就是修改共享对象。`"object"`：`typeof null` 是语言历史遗留特例，不能用它判断 null，应直接写 `value === null`。',
      },
    ],
    references: [
      { label: 'MDN：相等性判断', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness' },
      { label: 'MDN：空值合并运算符', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing' },
      { label: 'MDN：JavaScript 数据类型', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Data_structures' },
    ],
  },
  'js-functions': {
    extraMinutes: 10,
    scenario:
      '一个请求工具函数 `request(url, options)` 既发请求又顺手修改传入的共享 `options.headers`。调用方复用了同一个配置对象，第二个请求带上了第一个请求的登录头，过期的 token 和当前用户混在一起，排查很久才发现函数偷偷改了入参。',
    troubleshooting: [
      {
        symptom: '调用函数后，外部传入的配置对象也被改了',
        likelyCause: '函数直接修改了对象参数的属性，调用方共享了同一个引用',
        action: '返回新对象而不是改入参，如 `{ ...options, headers: { ...options.headers } }`',
      },
      {
        symptom: '按钮点击后 `this` 是 undefined',
        likelyCause: '把对象方法单独取出来当回调，调用时丢掉了接收者',
        action: '传箭头函数 `() => obj.method()`、在构造时绑定，或用 `obj.method.bind(obj)`',
      },
      {
        symptom: '函数返回 NaN，调用方没有任何提示',
        likelyCause: '默认参数缺失、字符串拼接或忘记转换输入',
        action: '入口处校验并显式转换参数，失败抛 Error，纯函数保持同样输入同样输出',
      },
      {
        symptom: '循环里创建的回调全拿到最后一个值',
        likelyCause: '`var` 共享函数作用域绑定，或闭包捕获了循环变量',
        action: '改用 `let` 或 `for...of`，需要固定当前值时把值作为参数传给工厂函数',
      },
    ],
    checklist: [
      '每个函数有单一职责，名字能说明输入、行为和返回值',
      '优先纯函数：不修改外部状态，副作用集中在入口或适配器',
      '默认参数处理缺失，同时保留 0、false 与空字符串的合法性',
      '不直接修改对象入参，需要变更时返回新对象并写清契约',
      '需要动态 `this` 才用普通方法，回调场景用箭头函数或显式 `bind`',
      '用 `...rest` 收集变长参数，替代非标准的 `arguments` 操作',
    ],
    exercises: [
      {
        question:
          '写一个纯函数 `updateRetryOptions(options, patch)`：接受原配置 `{ maxAttempts, baseDelayMs, headers }` 和要覆盖的字段，返回合并后的新对象，且不修改 `options` 和 `headers`。要求 `maxAttempts` 为正整数、`baseDelayMs` 为非负有限数，不合法时抛 `RangeError`。',
        hint: '逐层展开 `options` 与 `headers`；校验在构造返回值前完成。',
        answer:
          '先合并候选值 `const maxAttempts = patch.maxAttempts ?? options.maxAttempts; const baseDelayMs = patch.baseDelayMs ?? options.baseDelayMs`，再校验 `Number.isInteger(maxAttempts) && maxAttempts > 0` 与 `Number.isFinite(baseDelayMs) && baseDelayMs >= 0`，非法时抛 `RangeError`。返回 `{ ...options, ...patch, maxAttempts, baseDelayMs, headers: { ...(options.headers ?? {}), ...(patch.headers ?? {}) } }`。测试覆盖不传 patch、只改 headers、非法 maxAttempts、0 延迟以及原对象引用和字段不变。',
      },
      {
        question:
          '为什么把 `obj.handler` 直接传给 `setTimeout` 可能报错，而 `() => obj.handler()` 不会？如果回调需要参数怎么办？',
        hint: '调用时 `this` 由接收者决定，箭头函数捕获定义处外层 this。',
        answer:
          '`obj.handler` 被单独取出后，`setTimeout` 调用它时没有接收者，严格模式下 `this` 是 `undefined`，访问实例字段就会失败。`() => obj.handler()` 保留 `obj.` 调用，因此 `this` 正确。需要事件参数时写 `(event) => obj.handler(event)`，或使用 `obj.handler.bind(obj)`；如果逻辑不需要 `this`，更稳妥的是把函数改成接收显式参数的纯函数。',
      },
    ],
    references: [
      { label: 'MDN：函数指南', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Functions' },
      { label: 'MDN：箭头函数表达式', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Functions/Arrow_functions' },
      { label: 'MDN：闭包', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Closures' },
    ],
  },
  'js-arrays-objects': {
    extraMinutes: 11,
    scenario:
      '订单列表页先 `sort()` 再渲染，另一个统计面板也用同一个数组；用户切换排序后，导出 CSV 的顺序和页面显示的汇总行对不上。代码里还有一处 `const copy = { ...order }`，改了 `copy.address.city` 后原订单地址也变了。',
    troubleshooting: [
      {
        symptom: '调用 `sort()` 后原始数组顺序也变了',
        likelyCause: '`sort`、`reverse`、`splice` 会原地修改数组，共享引用全部受影响',
        action: '用 `toSorted()`、`toReversed()`、`toSpliced()` 或先复制 `[...list]`，排序时提供数值比较器',
      },
      {
        symptom: '改了浅拷贝里的嵌套字段，原对象也变了',
        likelyCause: '展开和 `slice` 只复制第一层，嵌套对象仍共享引用',
        action: '沿要修改的路径逐层展开，或使用 `structuredClone` 复制完整数据',
      },
      {
        symptom: '数字数组排序结果变成 1、10、2',
        likelyCause: '`sort()` 默认把元素转成字符串按字典序比较',
        action: '传入 `(a, b) => a - b` 这样的比较函数，并测试负数与小数',
      },
      {
        symptom: '用 `forEach(async ...)` 后统计结果总是 0',
        likelyCause: 'forEach 不会等待异步回调，返回的 Promise 被丢弃',
        action: '需要产出用 map/filter/reduce，需要等待用 `for...of` 或 `Promise.all` 等组合子',
      },
    ],
    checklist: [
      '按语义选方法：转换 map、筛选 filter、汇总 reduce、查找 find、判断 some/every',
      '不修改共享数组，优先 `toSorted` 等非变异方法或先复制',
      '数字排序显式传入比较函数，不依赖默认字典序',
      '浅拷贝只用于不需要深入修改的场景，嵌套更新逐层复制',
      'reduce 写清初始值，空数组与缺字段时不会抛意外错误',
      '不在 forEach 里 await 异步任务；需要等待时显式选择顺序或并行方式',
    ],
    exercises: [
      {
        question:
          '给定商品数组 `items`，返回新数组：过滤掉 `stock <= 0` 的商品，按 `price` 从低到高排序，并映射成 `{ id, name, priceLabel }`，其中 `priceLabel` 是 `¥` 加保留两位小数的价格。要求不修改原数组，并说明空数组的返回值。',
        hint: 'filter → toSorted（或复制后 sort）→ map，每一步都返回新数组。',
        answer:
          '`items.filter((item) => item.stock > 0).toSorted((a, b) => a.price - b.price).map((item) => ({ id: item.id, name: item.name, priceLabel: "¥" + item.price.toFixed(2) }))`。空数组经过每一步都返回 `[]`。测试应断言原 `items` 的顺序和对象字段未变；旧运行时可用 `[...items].sort((a, b) => a.price - b.price)` 替代 `toSorted`。',
      },
      {
        question:
          '为什么 `const copy = { ...order }` 后执行 `copy.address.city = "上海"` 会改到原 `order`？写出只更新 city 的不可变写法。',
        hint: '展开语法只复制最外层属性。',
        answer:
          '`order.address` 是对象引用，浅拷贝只复制了引用本身，所以 `copy.address` 与 `order.address` 指向同一个对象。不可变写法是 `const next = { ...order, address: { ...order.address, city: "上海" } }`；这样只生成新的最外层和新 address，原 `order.address.city` 保持不变。',
      },
    ],
    references: [
      { label: 'MDN：Array 方法', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array' },
      { label: 'MDN：展开语法', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Spread_syntax' },
      { label: 'MDN：structuredClone', url: 'https://developer.mozilla.org/zh-CN/docs/Web/API/Window/structuredClone' },
    ],
  },
  'js-closures': {
    extraMinutes: 12,
    scenario:
      '一个页面里的 `debounce` 搜索框在离开页面后仍持续触发接口请求，控制台还提示组件已卸载；另一个循环里注册的 3 个按钮回调点击后全都修改了最后一项。问题都来自闭包：一个持有定时器和状态，一个让多个回调共享同一个变量绑定。',
    troubleshooting: [
      {
        symptom: '点击任意按钮，修改的都是最后一项',
        likelyCause: '循环变量被多个闭包共享，回调执行时读到循环结束后的值',
        action: '用 `let` 或 `for...of` 给每次迭代独立绑定，或把当前值作为参数传给回调',
      },
      {
        symptom: '组件卸载后定时器仍在跑并更新旧状态',
        likelyCause: '闭包持有定时器和外部状态，销毁时没有取消',
        action: '提供 `cancel()` 并在卸载钩子里调用，同时移除事件监听器',
      },
      {
        symptom: '缓存函数返回了错误结果或内存一直涨',
        likelyCause: 'memoize 的 key 设计不当或缓存没有上限和失效策略',
        action: '明确 key 的组成，限制缓存容量，提供 `clear()` 或使用 LRU',
      },
      {
        symptom: '`once` 包裹的函数第一次抛错后再也不执行',
        likelyCause: '在真正执行成功前就把“已完成”标记设为 true',
        action: '成功返回后再设置标记；若业务希望失败也算执行过，要写清文档并测试',
      },
    ],
    checklist: [
      '每个闭包只捕获它真正需要的最小状态，不把大对象顺手带进去',
      '工厂函数为每个实例创建独立变量，不共享模块级可变状态',
      '循环中注册回调使用 `let`/`for...of`，必要时把当前值显式传参',
      '持有定时器、监听器或缓存的闭包都提供取消、清理或容量上限',
      '`once`、`memoize` 等工具明确异常、并发调用和失效语义',
      '为“两个实例互不影响”和“清理后不再触发”各写一条测试',
    ],
    exercises: [
      {
        question:
          '实现 `createRateLimiter(limit)`：返回一个函数 `allow()`，前 `limit` 次调用返回 true，之后永远返回 false；每次创建实例互不影响，limit 必须是正整数。再说明如果以后要“按时间窗口重置”，闭包需要额外保存什么。',
        hint: '在工厂函数里用 `let used = 0`，返回的箭头函数读写这个变量；重置需要保存时间戳或定时器。',
        answer:
          '`function createRateLimiter(limit) { if (!Number.isInteger(limit) || limit <= 0) throw new RangeError("limit 必须是正整数"); let used = 0; return () => { if (used >= limit) return false; used += 1; return true } }`。每次调用工厂都会创建新的 `used`，所以实例隔离。若按时间窗口重置，还要保存 `windowStart` 或 `resetAt`，在 `allow()` 中比较当前时间并重置计数，必要时用定时器或惰性判断。',
      },
      {
        question:
          '为什么 `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i))` 会打印三次 3？给出两种修正。',
        hint: 'var 是函数作用域，回调闭包共享同一个 i 绑定；let 每次迭代创建新绑定。',
        answer:
          '`var i` 在循环结束后变成 3，三个闭包捕获的是同一个绑定，定时器回调运行时都读到 3。修正一：把 `var` 改成 `let`，每次迭代获得独立绑定，输出 0、1、2。修正二：保留 `var`，用工厂函数传值：`const log = (value) => () => console.log(value); setTimeout(log(i), 0)`，把当前值固定到参数里。',
      },
    ],
    references: [
      { label: 'MDN：闭包', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Closures' },
      { label: 'MDN：setTimeout', url: 'https://developer.mozilla.org/zh-CN/docs/Web/API/Window/setTimeout' },
      { label: 'MDN：内存管理', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Memory_management' },
    ],
  },
  'js-errors-json': {
    extraMinutes: 11,
    scenario:
      '客户端提交一个“导入配置”的 JSON 文件，服务端直接 `JSON.parse` 后取 `data.theme.colors[0]`。遇到空文件、`null` 或字段缺失时进程抛 TypeError，接口返回 500；日志里只打印了一句“解析失败”，既不知道哪个字段错，也没有保留原始异常。',
    troubleshooting: [
      {
        symptom: '非法 JSON 返回 500，但日志只有“解析失败”',
        likelyCause: 'catch 后没有保留原始 SyntaxError 与请求上下文，业务错误也没分类',
        action: '用 `ValidationError` 包装并传 `{ cause }`，记录操作名、请求 ID 与字段名',
      },
      {
        symptom: '`JSON.parse` 成功，读取 `data.theme` 时却抛 TypeError',
        likelyCause: 'JSON 合法不代表结构合法，`null`、数组或字段类型都可能不对',
        action: '解析后逐项校验对象形状、必填字段与类型，失败返回可理解的校验错误',
      },
      {
        symptom: '`JSON.stringify` 后字段少了或被改了类型',
        likelyCause: '`undefined`、函数和 Symbol 会被忽略，Date 与 Map 序列化结果也不同',
        action: '发送前构造明确的 DTO，检查日期格式和可选字段，测试序列化结果',
      },
      {
        symptom: '对象循环引用或 BigInt 让接口直接抛错',
        likelyCause: '`JSON.stringify` 遇到循环结构或 BigInt 会抛 TypeError',
        action: '避免把实体直接序列化，构造纯数据 DTO；BigInt 显式转字符串并限制响应大小',
      },
    ],
    checklist: [
      '所有外部文本在 `JSON.parse` 前检查类型、非空和大小上限',
      '解析失败转成业务错误并保留 `cause`，日志能定位输入来源',
      '反序列化后校验对象结构、必填字段、类型与取值范围',
      'catch 要么恢复并返回明确结果，要么补充上下文后重新抛出',
      '`finally` 只做清理，不在其中 `return` 或吞掉原异常',
      '为非法 JSON、null、缺字段、错类型和超长输入写测试',
    ],
    exercises: [
      {
        question:
          '写一个 `parseConfig(raw)`：输入必须是长度不超过 50,000 字符的字符串；解析后必须是普通对象，包含字符串 `theme`（只能是 `"light"` 或 `"dark"`）和可选的正整数 `pageSize`。任何失败都抛 `ConfigError` 并保留原始 `cause` 或其他上下文。',
        hint: '分三层：长度与类型检查 → try/catch 解析 JSON → 结构校验；不要用一个空 catch 返回 null。',
        answer:
          '先检查 `typeof raw === "string"`、非空且 `raw.length <= 50000`，否则抛 `ConfigError`；`try { data = JSON.parse(raw) } catch (cause) { throw new ConfigError("配置不是合法 JSON", { cause }) }`；再检查 `data !== null && typeof data === "object" && !Array.isArray(data)`，`theme` 属于白名单，`pageSize` 若存在必须是正整数。每类失败给稳定错误信息或 code，方便接口映射到 400。',
      },
      {
        question:
          '为什么 `function safeParse(raw) { try { return JSON.parse(raw) } catch { return null } }` 会掩盖问题？列出两个调用方无法区分的情况。',
        hint: 'null 本身也可能是合法 JSON，错误类型和原因全部丢失。',
        answer:
          '调用方无法区分输入是字符串 `"null"` 且解析成功、输入是空字符串、输入是语法损坏的 JSON，以及字段结构不符合业务要求。同时原始 SyntaxError 和出错位置被丢弃，日志没有排查线索。应抛出带上下文或 `cause` 的错误，只有明确允许缺省的场景才返回 null，并把它作为单独分支记录。',
      },
    ],
    references: [
      { label: 'MDN：JSON.parse', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse' },
      { label: 'MDN：Error 与 cause', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Error' },
      { label: 'MDN：try...catch', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/try...catch' },
    ],
  },
  'js-classes-modules': {
    extraMinutes: 12,
    scenario:
      '一个 `TaskStore` 模块在文件顶层直接连接数据库并加载配置，测试文件一 `import` 就尝试连生产库；另一个页面把 `store.toggle` 当作按钮回调传入，点击时报 `Cannot read properties of undefined (reading "tasks")`。边界和 `this` 两件事一起出问题。',
    troubleshooting: [
      {
        symptom: '测试一 import 模块就连接数据库或启动服务',
        likelyCause: '模块顶层执行了副作用，import 会立即求值整个模块',
        action: '顶层只导出定义，把连接和启动放进显式 `start()`，只在入口文件调用',
      },
      {
        symptom: '把方法当回调传入后报 this 相关错误',
        likelyCause: '方法被单独取出，调用时没有接收者，this 丢失',
        action: '用箭头函数包装 `() => store.toggle(id)`，或把回调定义为箭头字段并在构造时绑定',
      },
      {
        symptom: 'ESM 中 `__dirname` 或省略 `.js` 的导入报错',
        likelyCause: 'ESM 没有 CommonJS 的目录变量，也不会自动补扩展名',
        action: '使用 `import.meta.dirname` 或 `fileURLToPath(import.meta.url)`，相对导入写全 `.js`',
      },
      {
        symptom: '外部代码直接改坏了 store 内部数组',
        likelyCause: '内部字段公开或 getter 返回了原数组、原对象引用',
        action: '用 `#private` 字段封装状态，对外返回副本或只读视图',
      },
    ],
    checklist: [
      '模块顶层只做定义，连接数据库、建服务等副作用放进入口 `start()`',
      '公开接口优先命名导出，默认导出只用于单一明确入口',
      '需要动态 `this` 的方法在作为回调时用箭头函数或 `bind` 固定',
      '用私有字段封装内部状态，不把可变数组或对象引用直接暴露给外部',
      '构造函数只做初始化与校验，缓慢 I/O 放到显式异步方法',
      'ESM 导入写全扩展名，为模块导出与入口启动各写一条测试或不启动副作用验证',
    ],
    exercises: [
      {
        question:
          '写一个 `Stack` 类：内部用私有数组保存元素；提供 `push(value)`、`pop()`（空栈抛 `StackError`）、`peek()`、`size` getter 和 `toArray()` 返回副本。要求外部无法通过 `toArray()` 的返回值修改内部数据。',
        hint: '用 `#items = []`；`toArray()` 返回 `[...this.#items]`；`peek` 空栈也应有明确行为。',
        answer:
          '先定义 `class StackError extends Error { constructor(message) { super(message); this.name = "StackError" } }`；`class Stack { #items = []; push(value) { this.#items.push(value); return this } pop() { if (this.#items.length === 0) throw new StackError("栈为空"); return this.#items.pop() } peek() { return this.#items.at(-1) } get size() { return this.#items.length } toArray() { return [...this.#items] } }`。测试覆盖空栈 pop 抛错、push 后 size、修改 toArray 返回值不影响内部、外部访问 `#items` 被拒绝。',
      },
      {
        question:
          '为什么 `setTimeout(store.flush, 10)` 里的 `store.flush` 可能读不到 `this.tasks`？给出两种保持 `this` 的写法，并说明箭头字段方法的好处。',
        hint: '回调被单独调用时没有接收者；箭头字段在构造实例时捕获 this。',
        answer:
          '`store.flush` 被作为普通函数传入 `setTimeout`，调用时接收者是 undefined 或全局对象，因此读不到实例字段。写法一：`setTimeout(() => store.flush(), 10)`；写法二：`setTimeout(store.flush.bind(store), 10)`。把 `flush` 定义成箭头函数字段会在构造时捕获当前实例的 `this`，即使方法被单独传走也仍然绑定该实例；代价是它不在原型上，且每个实例都会创建一个函数。',
      },
    ],
    references: [
      { label: 'MDN：类', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Classes' },
      { label: 'MDN：this', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/this' },
      { label: 'MDN：JavaScript 模块', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Modules' },
    ],
  },
  'js-promises': {
    extraMinutes: 12,
    scenario:
      '首页并行加载用户、订单和推荐。推荐服务偶发超时，代码用 `Promise.all` 把所有请求绑在一起，结果推荐超时导致整个首页 500；另一个接口在 `.then` 回调里调用 `fetchOrders` 却忘记 `return`，下一步拿到 undefined，错误也没人接住。',
    troubleshooting: [
      {
        symptom: '一个可选服务失败，整个首页请求都失败',
        likelyCause: '把可选依赖放进了 `Promise.all`，任一拒绝就整体拒绝',
        action: '核心依赖用 `all`，可选依赖单独 `catch` 降级，或用 `allSettled` 后逐项处理',
      },
      {
        symptom: '链式调用下一步拿到 undefined',
        likelyCause: 'then 回调里创建了 Promise 但忘了 `return`',
        action: '确保每个回调返回下一步的值或 Promise，并用测试验证传递结果',
      },
      {
        symptom: '某次异步调用失败，进程打印 unhandledRejection',
        likelyCause: '调用返回的 Promise 没有被 await、return 或 catch',
        action: '事件回调里显式 `void run().catch(handle)`，主流程 await 或 return 整条链',
      },
      {
        symptom: '超时后任务仍在后台占用连接',
        likelyCause: '`Promise.race` 只结束等待，没有取消底层任务',
        action: '使用 `AbortController` 传递取消信号，超时时 abort，并在 finally 清理定时器',
      },
    ],
    checklist: [
      '包装回调 API 之外优先使用现有 Promise，避免手写 new Promise 的泄漏与重复 resolve',
      '链式调用每个回调都 return 下一个值或 Promise，错误才能沿链传播',
      '区分必需依赖和可选依赖：必需用 all，可选单独降级或 allSettled',
      '超时不仅是停止等待，还通过 AbortSignal 取消底层请求并清理定时器',
      'catch 要有明确出口：恢复为安全值、转换为业务错误或补充上下文后重抛',
      '事件监听或定时器里的异步任务不能悬空，至少挂上 catch 记录错误',
    ],
    exercises: [
      {
        question:
          '写 `loadDashboard(fetchers)`：`user` 与 `orders` 必须成功，`recommendations` 失败时返回 `[]`。三个加载可以并行开始，最终返回 `{ user, orders, recommendations }`；如果推荐超过 2 秒未完成，要触发取消并降级。',
        hint: '先创建三个 Promise 同时启动；核心用 `Promise.all`；推荐用 `Promise.race` 或带 AbortController 的超时包装并 catch。',
        answer:
          '关键结构：`const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 2000); const userP = fetchers.user(); const ordersP = fetchers.orders(); const recP = fetchers.recommendations({ signal: controller.signal }).catch(() => [])`。核心用 `const [user, orders] = await Promise.all([userP, ordersP])`，最后 `const recommendations = await recP`，并在 `finally` 中 `clearTimeout(timer)`。核心任一失败应整体抛出；推荐失败或超时只记录并降级为空数组，且推荐本身的 catch 要在等待结束时仍然返回 []。',
      },
      {
        question:
          '为什么 `fetchUser(id).then((user) => { return fetchOrders(user.id) }).then((orders) => ...)` 中少写 `return` 会出问题？`catch` 里再 `throw` 会发生什么？',
        hint: 'then 返回新 Promise，回调的返回值决定后续结果；catch 抛错会继续拒绝。',
        answer:
          '不 return 时回调返回 undefined，`.then` 会立刻以 undefined 完成，下一环收到 undefined，而且 `fetchOrders` 返回的 Promise 及它的失败变成悬空、无人处理。`catch` 里 `throw` 会让返回的新 Promise 保持 rejected，后续 `.catch` 或外层 await 能继续接到，适合“记录上下文后再抛给上层”；如果 catch 正常 return，则链会恢复成功。',
      },
    ],
    references: [
      { label: 'MDN：Promise', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Promise' },
      { label: 'MDN：Promise.all', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Promise/all' },
      { label: 'MDN：AbortController', url: 'https://developer.mozilla.org/zh-CN/docs/Web/API/AbortController' },
    ],
  },
  'js-async-timeout': {
    extraMinutes: 13,
    scenario:
      '报表导出要调用下游 200 次，代码用 `for...of` 从头 `await` 到尾，用户等了 40 秒；后来改成 `Promise.all(items.map(...))`，瞬间发出 200 个请求把下游 429 打满。现在需要在有限并发、超时取消和失败不丢整批之间做设计。',
    troubleshooting: [
      {
        symptom: '批量异步任务总耗时等于每项之和',
        likelyCause: '在循环里立刻 await，把相互独立的任务串行化了',
        action: '识别独立任务，先创建 Promise 并行等待，或用固定并发度的并发池',
      },
      {
        symptom: '改成 Promise.all 后下游返回 429 或连接池耗尽',
        likelyCause: '同时创建了无限并发请求，没有限流和队列',
        action: '使用并发池控制同时在途数量，结合限流、批大小和退避重试',
      },
      {
        symptom: '请求超时后下游任务还在继续占资源',
        likelyCause: '只用 race 设超时，没有把 abort 信号传到底层',
        action: '每次调用创建 AbortController，超时时 abort，任务内部监听 signal 并清理定时器',
      },
      {
        symptom: '某个任务失败导致整批结果丢失',
        likelyCause: '用 Promise.all 收集所有任务，任一 reject 就整体 reject',
        action: '逐项返回成功/失败结果或使用 allSettled，最终汇总失败列表并记录日志',
      },
    ],
    checklist: [
      '先区分任务之间是否有依赖，独立任务才并行，有依赖才串行 await',
      '批量调用设置并发上限，并让上限与下游容量、连接池匹配',
      '每次外部调用有超时预算，超时通过 AbortSignal 真正取消底层任务',
      '重试只针对 429、503、网络超时等临时错误，有最大次数、退避与抖动',
      '单个任务失败不丢掉整批结果，收集成功与失败并输出可追踪的汇总',
      '在 finally 清理定时器，脚本退出前处理完所有在途 Promise',
    ],
    exercises: [
      {
        question:
          '实现 `mapLimit(items, limit, worker)`：最多同时运行 `limit` 个 `worker(item, index)`，返回与输入等长的结果数组，结果顺序与输入一致；任一 worker 抛错时整体 reject。说明为什么不能直接 `Promise.all(items.map(worker))`。',
        hint: '维护共享的 nextIndex 和固定数量 worker 循环取任务；先分配结果数组按 index 写入。',
        answer:
          '`async function mapLimit(items, limit, worker) { const results = new Array(items.length); let next = 0; async function run() { while (true) { const i = next; if (i >= items.length) return; next += 1; results[i] = await worker(items[i], i) } } await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run())); return results }`。共享 `next` 的自增是同步的，在 await 前完成，因此每个索引只会被一个 worker 领取。直接 `items.map` 会一次创建所有 Promise，数量大时瞬时并发过高。',
      },
      {
        question:
          '一个 500 条任务的批处理，每条允许重试一次。请写出 `withRetry` 的关键控制点：哪些错误重试、最多几次、如何避免重试风暴、取消时怎么办。',
        hint: '只重试临时错误；指数退避加抖动；信号触发时 clearTimeout 并 reject。',
        answer:
          '先写 `isRetryable(error)`，只对 429/503/网络超时等临时错误重试；`maxAttempts = 2`，第一次失败后等待 `baseDelay * 2 ** (attempt - 1) + Math.random() * jitter`；等待用 Promise 包 `setTimeout`，并监听 `signal`，取消时 `clearTimeout` 并 reject 一个取消错误；确定性错误（400/401/404/校验失败）直接抛出。外层用 `mapLimit` 限制并发并逐项记录失败，避免所有任务同时重试。',
      },
    ],
    references: [
      { label: 'MDN：async function', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/async_function' },
      { label: 'MDN：await', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/await' },
      { label: 'MDN：AbortController', url: 'https://developer.mozilla.org/zh-CN/docs/Web/API/AbortController' },
    ],
  },
  'js-event-loop': {
    extraMinutes: 12,
    scenario:
      '一个导出接口在请求里同步生成 5 万行 Excel，CPU 飙升的 8 秒内所有其他接口都超时，连 `/health/live` 也失败；开发者以为是数据库慢，后来才发现 `setTimeout` 回调也全部被拖延。日志里能复现“同步代码先跑完，异步回调后才能执行”的顺序。',
    troubleshooting: [
      {
        symptom: '一个耗时接口让所有请求和健康检查一起超时',
        likelyCause: '同步计算长时间占用调用栈，事件循环无法处理其他回调和定时器',
        action: '把 CPU 密集逻辑拆分成分批任务让出事件循环，或移入 Worker 线程、独立任务进程',
      },
      {
        symptom: '输出顺序和预期不一致，定时器比 Promise 还晚',
        likelyCause: '没有区分同步代码、微任务和宏任务的执行顺序',
        action: '按同步 → 微任务 → 宏任务推演；await 后续属于微任务，setTimeout 是宏任务',
      },
      {
        symptom: '递归 Promise.then 后定时器和 I/O 一直不执行',
        likelyCause: '微任务不断产生新微任务，事件循环一直清空微任务队列被饿死',
        action: '不要用无限微任务链做轮询或分片，改用 setImmediate、setTimeout 让出并限制每轮工作量',
      },
      {
        symptom: '`setTimeout(fn, 0)` 并没有立即执行',
        likelyCause: '定时器只是最早到期后排队，主线程被占用或前面有任务时还要等',
        action: '把 setTimeout 当作调度让出而非精确时钟，需要精确耗时记录时间戳，避免主线程阻塞',
      },
    ],
    checklist: [
      '请求处理函数中不做长时间同步计算，发现热点后拆分或移到 Worker',
      '在性能验收中监控事件循环延迟、CPU 使用率和 p99 延迟，而不只看平均值',
      'CPU 密集任务有批次大小与让出策略，避免微任务递归饿死定时器和 I/O',
      '理解同步、微任务、宏任务的先后，写异步顺序题前先列出三个队列',
      '不依赖 setTimeout 的精确触发时间，定时器回调中校验当前时间或状态',
      '每个进程有可观测的阻塞预警和超时预算，健康检查不会被长任务拖死',
    ],
    exercises: [
      {
        question:
          '写出输出顺序并解释：`console.log("A"); setTimeout(() => console.log("B"), 0); Promise.resolve().then(() => console.log("C")); (async () => { console.log("D"); await null; console.log("E") })(); console.log("F")`。',
        hint: '先执行同步代码，再清空微任务，最后取宏任务；async 函数在第一个 await 前同步执行。',
        answer:
          '输出 `A D F C E B`。同步阶段打印 A；async 函数立即打印 D，遇到 await null 把 E 排为微任务；继续同步打印 F。同步代码结束后清空微任务：先打印 C，再打印 E；最后事件循环执行定时器宏任务打印 B。',
      },
      {
        question:
          '一个接口需要处理 20 万条记录并生成汇总。为什么在请求里直接同步 for 循环不合适？给出两种改进方向及各自代价。',
        hint: '阻塞其他请求；Worker 或后台任务；拆分批次与让出。',
        answer:
          '同步循环占用调用栈，期间该进程其他请求、定时器和健康检查都无法推进。方向一：把计算放进 Worker 线程或独立后台任务，主线程继续服务，代价是数据拷贝/序列化和部署复杂度；方向二：分批次处理并在批次之间用 `setImmediate` 让出事件循环，代价是单次请求耗时更长、需要维护任务状态和限制并发，防止多个大任务仍然挤占 CPU。也可选择队列加流式聚合。',
      },
    ],
    references: [
      { label: 'MDN：事件循环', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Event_loop' },
      { label: 'Node.js：事件循环、定时器与 nextTick', url: 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick' },
      { label: 'MDN：使用 Web Worker', url: 'https://developer.mozilla.org/zh-CN/docs/Web/API/Web_Workers_API/Using_web_workers' },
    ],
  },
  'js-capstone': {
    extraMinutes: 15,
    scenario:
      '待办核心第一版能跑，但一加文件存储就出现三类问题：调用方修改了 `list()` 返回的任务，内部状态被污染；保存到一半进程退出留下半截 JSON；`rename` 对空标题和未知 ID 的错误码不一致，上层无法判断该提示用户还是重试。',
    troubleshooting: [
      {
        symptom: '修改 `store.list()` 返回的任务后，store 内部数据也变了',
        likelyCause: '返回了内部对象的引用，没有做副本隔离',
        action: '`list()` 与各操作返回浅拷贝 `{ ...item }`，或每次更新构造新数组与新对象',
      },
      {
        symptom: '保存失败后内存状态已经变了，接口却报错',
        likelyCause: '先修改内存再异步持久化，任一步失败就出现状态不一致',
        action: '先构造新状态并持久化成功，最后再提交到内存；或保存失败时回滚并返回明确错误',
      },
      {
        symptom: '文件写到一半进程被杀，重启后 JSON 解析失败',
        likelyCause: '直接覆盖目标文件，崩溃时留下半截内容',
        action: '写临时文件后 `rename` 原子替换，启动加载失败时区分损坏与不存在，不静默吞掉',
      },
      {
        symptom: '不同操作对同类错误给出不同结果，调用方无法处理',
        likelyCause: '每个方法随手抛字符串或返回 undefined，没有统一错误类型与 code',
        action: '定义统一 `TodoError` 与稳定 code，所有入口用同一校验函数并写测试',
      },
    ],
    checklist: [
      '数据形状、错误类型和错误码先定义清楚，再做状态操作',
      '校验逻辑抽成纯函数，数据入口与 class 方法复用同一套规则',
      '所有对外返回的任务都是副本，调用方修改不会污染内部状态',
      '异步存储通过适配器注入，核心不直接依赖文件或数据库',
      '持久化成功后再提交内存状态，失败有明确错误与可回滚路径',
      '测试覆盖正常路径、边界输入、返回值隔离、存储失败与加载损坏数据',
    ],
    exercises: [
      {
        question:
          '给 `TodoStore` 增加 `rename(id, rawTitle)`：找不到 ID 抛 `TodoError("NOT_FOUND")`，标题非法复用 `normalizeTitle` 的错误码，成功返回更新后的任务副本且不修改旧数组。再列出至少 4 条测试用例。',
        hint: '参考 toggle 的 findIndex + map 更新；测试覆盖成功改名、空标题、未知 ID、返回值副本和内部状态未被污染。',
        answer:
          '`rename(id, rawTitle) { const index = this.#items.findIndex((item) => item.id === id); if (index === -1) throw new TodoError("NOT_FOUND", "任务不存在"); const title = normalizeTitle(rawTitle); this.#items = this.#items.map((item, i) => i === index ? { ...item, title } : item); return { ...this.#items[index] } }`。测试：改名成功且 id/done 不变；修改返回对象不影响 `list()`；未知 ID 抛 NOT_FOUND 且列表不变；空白或超长标题抛对应错误码；列表只有一个元素时也能正确更新。',
      },
      {
        question:
          '为什么文件存储适配器的 `save` 推荐“先写临时文件再 rename”，而不是直接 `writeFile(file, JSON.stringify(todos))`？还需要处理哪些失败情况？',
        hint: '半截文件、并发写、加载损坏数据、权限与磁盘满。',
        answer:
          '直接覆盖目标文件时，进程中断或磁盘写满会留下截断的 JSON，下次启动无法读取。先写同目录临时文件并完成写入，再 `rename` 覆盖目标，能保证读到的总是完整旧版或完整新版。还要处理：临时文件清理、写入或 rename 失败向上抛错、加载时区分 ENOENT（首次为空）与 JSON 损坏（抛 CORRUPT_STORAGE 并保留 cause）、并发保存串行化或加锁，以及限制文件大小。',
      },
    ],
    references: [
      { label: 'MDN：类', url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Classes' },
      { label: 'Node.js：node:test 测试运行器', url: 'https://nodejs.org/api/test.html' },
      { label: 'Node.js：文件系统 promises API', url: 'https://nodejs.org/api/fs.html#promises-api' },
    ],
  },
}
