import type { LessonBridge } from '@/types/content'

/**
 * 正文里的“说人话”桥梁。
 *
 * 每节课至少有一条，插在概念最密集的那段正文之前：
 * 先用日常语言解释，再把术语逐个翻译，最后放进一个具体例子。
 * 读者不需要先看懂术语，才能开始读这一节。
 */
export const lessonBridges: Record<string, LessonBridge[]> = {
  'js-values': [
    {
      anchor: '空值处理的关键是区分',
      focus: '缺失和合法假值不是一回事',
      plain:
        '「没有填」和「填了一个会被当成假的合法值」是两件事。0、空字符串和 false 都是真实输入，只有 null 或 undefined 才代表“这里没有值”，默认值应该只补后者。',
      terms: [
        { term: '空值合并 ??', meaning: '只有左侧是 null 或 undefined 时才取右边的默认值。' },
        { term: '逻辑或 ||', meaning: '左侧只要能被转成 false 就取右边，0、空串、false 都会触发替换。' },
        { term: '隐式类型转换', meaning: '运算或比较前自动把一种类型转成另一种，常让结果出乎意料。' },
      ],
      example:
        '价格筛选允许 0 元包邮，配置是 `{ minPrice: 0 }`。写 `input.minPrice || 100` 会把 0 元改成 100 元；写 `input.minPrice ?? 100` 才会保留 0。',
    },
  ],
  'js-functions': [
    {
      anchor: '函数把一段逻辑封进一个有名字的盒子',
      focus: '函数应该输出结果，而不是偷改入参',
      plain:
        '函数拿到对象参数时，拿到的是同一份数据的钥匙，不是复印件。如果它顺手修改参数属性，调用方手里的对象也会跟着变；更稳的做法是读取输入，返回一个新的结果。',
      terms: [
        { term: '对象引用', meaning: '变量里存的是对象在内存中的位置，而不是对象内容的完整副本。' },
        { term: '纯函数', meaning: '相同输入总得到相同输出，并且不修改外部状态或传入对象。' },
        { term: '浅拷贝', meaning: '只复制对象最外层的属性，嵌套对象仍然共享原来的引用。' },
      ],
      example:
        '`function request(url, options)` 如果直接写 `options.headers.token = token`，下一个复用同一 options 的请求也会带上这个 token；改成 `{ ...options, headers: { ...options.headers, token } }` 就不会串。',
    },
  ],
  'js-arrays-objects': [
    {
      anchor: '数组方法的价值是',
      focus: '写“要什么结果”，而不是手动管理下标',
      plain:
        '处理列表时先问目标：是把每条变个样、挑出其中几条、算成一个总数，还是只找一条。描述结果的方法读起来像需求本身，也比手写下标更不容易在空数组和越界时出错。',
      terms: [
        { term: 'map / filter', meaning: 'map 把每条转换成新值，filter 只保留满足条件的元素，两者都返回新数组。' },
        { term: 'reduce', meaning: '从初始值出发，把整个列表逐步累计成一个结果，比如求和或分组。' },
        { term: '原地修改', meaning: '直接改变原数组或原对象本身，所有共享引用的地方都会看到变化。' },
      ],
      example:
        '订单列表要“已支付且金额大于 0，按金额从高到低，只取 id 和 amount”：用 `filter → toSorted → map` 三步写出来，原订单数组顺序不变；若用 `sort` 会改动共享数组。',
    },
  ],
  'js-closures': [
    {
      anchor: '闭包是函数和它创建时所在词法环境的组合',
      focus: '函数为什么在外部执行完还能记得变量',
      plain:
        '内层函数不只是带着代码出门，它还揣着创建时所在作用域里的变量。只要这个函数还被使用，那些变量就不会消失；所以闭包既能保存私有状态，也会让被它抓住的大对象一直留在内存里。',
      terms: [
        { term: '词法作用域', meaning: '变量能被哪些代码访问，在写代码的位置就决定好了，而不是看谁调用。' },
        { term: '变量绑定', meaning: '名字和存储位置的关联；闭包记住它，变量后来被重新赋值也会被看到。' },
        { term: '垃圾回收', meaning: '运行时自动回收再也没有任何引用指向的对象所占用的内存。' },
      ],
      example:
        '`createCounter()` 每调用一次都会新建自己的 `count`，所以两个计数器互不影响；但若闭包一直抓着大缓存且没有上限，这部分内存也无法被回收。',
    },
  ],
  'js-errors-json': [
    {
      anchor: '错误处理的目标不是',
      focus: '坏输入要给出出口，而不是假装成功',
      plain:
        '错误处理不是把所有报错按住不响，而是让可预期的失败在边界被翻译成调用方看得懂的说明，同时保留原始原因给日志排查。程序 bug 则该继续暴露，不能和普通输入错误混在一起吞掉。',
      terms: [
        { term: '异常链 cause', meaning: '新错误通过 cause 保留底层原始错误，方便日志同时看到表层与根因。' },
        { term: '结构校验', meaning: '确认解析出的数据具备业务需要的字段、类型和取值范围，而不只是语法合法。' },
        { term: 'finally', meaning: '无论 try 成功还是抛错都会执行的代码块，通常用来关闭资源或清理定时器。' },
      ],
      example:
        '`JSON.parse(raw)` 失败时抛出新的 `ValidationError` 并带上 `{ cause }`，日志能同时看到“配置不是合法 JSON”和原始的 `SyntaxError`；若只 `catch { return null }`，调用方分不清空输入、损坏 JSON 还是本来就叫 null。',
    },
  ],
  'js-classes-modules': [
    {
      anchor: '本质上是构造函数和原型链的语法糖',
      focus: '对象内部和文件之间都需要清楚的边界',
      plain:
        'class 把“有哪些状态、能做什么操作、哪些细节不许外面碰”写在一个地方；模块则决定文件公开什么、隐藏什么。边界清楚以后，测试可以只替换入口，业务核心不用知道数据库或页面怎么启动。',
      terms: [
        { term: '私有字段 #', meaning: '只能由类内部访问的字段，外部代码无法直接读取或修改它。' },
        { term: 'this 绑定', meaning: '方法里的 this 指向谁取决于怎么调用；方法被单独取出时可能丢失。' },
        { term: '模块顶层副作用', meaning: 'import 一个模块时立刻执行的代码；连数据库或启动服务会让测试也被迫执行。' },
      ],
      example:
        '`TaskStore` 把任务数组放在 `#tasks` 里，只通过 `add/toggle/list` 操作，`list()` 返回副本；文件顶层只导出类，真正启动服务器放在 `start()`，测试 import 时就不会连数据库。',
    },
  ],
  'js-promises': [
    {
      anchor: '并且只有三种状态',
      focus: 'Promise 如何交接结果和错误',
      plain:
        'Promise 像一个只能兑现一次的取餐号：等待、成功或失败，结果一旦定下就不能改。每一步 `then` 都要把结果明确交给下一棒；回调返回普通值就是直接交接，返回另一个 Promise 就是等它完成再交接。',
      terms: [
        { term: 'pending / settled', meaning: 'pending 表示结果未定；settled 表示已经成功或失败，之后不会再变化。' },
        { term: '错误传播', meaning: '链上某一步抛错或返回拒绝的 Promise，会跳过后续成功回调直到遇到 catch。' },
        { term: 'Promise.all', meaning: '并行等待一组 Promise，全部成功才成功，任意一个失败就立刻失败。' },
      ],
      example:
        '`.then((user) => fetchOrders(user.id))` 有 return，下一环会等订单加载完；漏掉 return 时下一环立刻收到 undefined，而订单请求的错误也变成无人处理的拒绝。',
    },
  ],
  'js-async-timeout': [
    {
      anchor: '会暂停当前 async 函数的执行',
      focus: '等待可控靠并发预算与真正取消',
      plain:
        'await 只是让当前函数暂时停在原地，等结果回来再继续，并不是让线程闲着。批量任务如果一个个等会太慢，全部同时放出去又会挤垮下游，所以要限制同时进行的数量，并在超时时把取消信号传到最底层。',
      terms: [
        { term: '并发池', meaning: '只保持固定数量的任务同时在跑，完成一个再补下一个，避免瞬时打满下游。' },
        { term: 'AbortController', meaning: '产生取消信号的控制器，把它的 signal 传给请求或任务，超时就能主动中止。' },
        { term: '指数退避', meaning: '失败后等待时间按倍数增长并加随机抖动，避免所有任务同时再次冲击下游。' },
      ],
      example:
        '200 个导出任务若直接 `Promise.all(ids.map(fetchOne))` 会瞬间发出 200 个请求；用并发池限制为 10 个，每个请求绑定超时和 AbortSignal，单个失败只记入失败列表，不丢掉其余 199 个结果。',
    },
  ],
  'js-event-loop': [
    {
      anchor: '同一时刻只有一个调用栈在跑',
      focus: '为什么一段同步代码会堵住所有人',
      plain:
        'JavaScript 只有一条主执行线：当前函数没跑完，后面的同步代码、Promise 回调和定时器都得排队。异步 I/O 只是把“等待”交给后台，等结果回来再重新排队；如果主线程自己被一个长循环占住，后台完成了也送不进来。',
      terms: [
        { term: '调用栈', meaning: '记录当前正在执行哪些函数的结构，只有栈清空才能处理下一项任务。' },
        { term: '微任务', meaning: 'Promise.then 和 await 后续这类小任务，在当前同步代码结束后立即清空。' },
        { term: '宏任务', meaning: '定时器、I/O 回调等任务，排在微任务清空之后由事件循环逐个取出执行。' },
      ],
      example:
        '输出顺序题里先打印所有同步代码，再打印 Promise 回调和 await 后续，最后才轮到 `setTimeout`；如果中间有一个 2 秒的同步循环，定时器和健康检查都只能等这 2 秒结束。',
    },
  ],
  'js-capstone': [
    {
      anchor: '不是把所有代码写进一个文件',
      focus: '把语言点收拢成有边界的可测试核心',
      plain:
        '一个能维护的小项目，不是把功能堆在一个文件里，而是把“数据长什么样”“哪些操作合法”“状态怎么变”“结果存到哪里”拆开。核心只做规则，入口负责交互，存储通过适配器接入，这样测试不用启动数据库或页面。',
      terms: [
        { term: '适配器', meaning: '把外部存储或服务包装成核心认识的统一接口，便于替换实现和测试。' },
        { term: '不可变更新', meaning: '不直接改旧对象或旧数组，而是生成包含变化的新副本并替换引用。' },
        { term: '原子替换', meaning: '先写完整临时文件再重命名覆盖目标，避免留下写到一半的损坏文件。' },
      ],
      example:
        '`TodoStore` 只依赖注入的 `storage.load()` 与 `storage.save()`；测试传内存适配器，真实运行换文件适配器。保存先写临时文件并 rename，成功后再提交内存状态，失败时旧数据和文件都保持完整。',
    },
  ],
  'what-is-node': [
    {
      anchor: 'JavaScript 代码在一个主线程上执行',
      focus: '单线程为什么还能同时处理很多请求',
      plain:
        '把主线程想成唯一的前台：它一次只服务一个人，但遇到要等文件、等网络这种慢动作时，会先把活交给后台，自己继续接待下一位。',
      terms: [
        { term: '主线程', meaning: '真正执行你写的 JavaScript 的那条线，同一时刻只能跑一段。' },
        { term: 'libuv 线程池', meaning: '帮主线程做文件、DNS、加密等等待型工作的后台班组。' },
        { term: '事件循环', meaning: '负责把后台做完的结果重新排回主线程的调度员。' },
      ],
      example:
        '一个请求要查数据库 50ms。主线程发起查询后先去处理别的请求，50ms 后拿到结果再回来写响应；如果它原地等 50ms，这 50ms 内所有请求都得排队。',
    },
  ],
  'install-toolchain': [
    {
      anchor: 'Node 运行的是 JavaScript',
      focus: 'TypeScript 的“检查”和“运行”是两件事',
      plain:
        'TypeScript 像装修前的图纸检查：它能告诉你哪里尺寸对不上，但真正住进去的是 JavaScript。图纸检查通过，不代表施工队一定按图施工。',
      terms: [
        { term: '类型擦除', meaning: '把类型标注删掉，只留下浏览器和 Node 能执行的 JavaScript。' },
        { term: 'tsc --noEmit', meaning: '只检查类型、不生成文件，适合放进 CI 当门禁。' },
        { term: 'lockfile', meaning: '记录这次到底装了哪些版本，保证别人装到同一套。' },
      ],
      example:
        '接口返回值你标成 string，但数据库实际给了 null。类型检查可能通过，运行时照样报错，所以边界数据仍要在运行时校验。',
    },
  ],
  modules: [
    {
      anchor: '会限制外部能访问的文件',
      focus: 'exports 是包的“门禁清单”',
      plain:
        '一个包发布后，别人能 import 哪些文件，不应该靠“他自觉”。exports 就是门口那张清单：写了的才能进，没写的门是锁着的。',
      terms: [
        { term: 'exports', meaning: 'package.json 里声明公开入口和子路径的字段。' },
        { term: '入口', meaning: '别人 import 这个包时，实际加载的那个文件。' },
        { term: '类型声明', meaning: '告诉编辑器这个包有哪些函数、参数是什么。' },
      ],
      example:
        '你只公开包根入口，别人写 import 到 dist/internal/db.js 会被 Node 直接拒绝，内部实现就不会变成对外契约。',
    },
  ],
  'node-apis': [
    {
      anchor: '内置在 Node 18+',
      focus: 'fetch 发出去，不等于一定拿得回来',
      plain:
        'fetch 像寄快递：你把包裹交出去，只代表“已寄出”，不代表对方会签收。可能路上堵住、对方拒收，也可能寄回来一个你打不开的箱子。',
      terms: [
        { term: '超时', meaning: '最多等多久，超过就主动放弃，别让请求一直挂着。' },
        { term: '非 2xx', meaning: '对方明确告诉你“这次没成功”，不能当成正常数据解析。' },
        { term: '响应体上限', meaning: '最多接收多大，防止一个超大响应把内存撑爆。' },
      ],
      example:
        '下游卡住不返回，没设超时的 fetch 会一直占着连接；设了 3 秒超时后，代码能及时失败、释放资源，再把错误交给上层处理。',
    },
  ],
  'event-loop': [
    {
      anchor: '同步代码先执行，所以 A、F 先打印',
      focus: '用“排队规则”预测输出顺序',
      plain:
        '事件循环像一场分窗口办事：当前这个人不办完，不会叫下一个；他每办完一件事，会先把手里的小纸条全部处理掉，才去开下一个窗口。',
      terms: [
        { term: '调用栈', meaning: '当前正在执行的函数，后进先出。' },
        { term: '微任务', meaning: 'Promise.then、queueMicrotask 这类要尽快处理的小任务。' },
        { term: 'nextTick', meaning: 'Node 特有的更优先队列，每个阶段之间都会清空。' },
        { term: '宏任务', meaning: '定时器、I/O 回调等按阶段排队的大任务。' },
      ],
      example:
        '先打印同步的 A、F；同步结束后先清 nextTick 的 E，再清 Promise 的 D；最后才轮到定时器或 setImmediate。记住“同步 → nextTick → Promise → 阶段任务”就不容易乱。',
    },
  ],
  'promises-async': [
    {
      anchor: '对 10 万个用户同时发请求',
      focus: '并发不是“全部一起上”',
      plain:
        '并发像开闸放水：闸门全开，下游渠道会被冲垮；只开固定几个口，水才能稳定流过去。代码里同时存在的 Promise 数量，就是闸门大小。',
      terms: [
        { term: 'Promise.all', meaning: '等一组任务全部完成，任何一个失败就整体失败。' },
        { term: '并发池', meaning: '同时只跑固定数量，完成一个再补一个。' },
        { term: '背压', meaning: '下游忙不过来时，上游主动放慢或暂停。' },
      ],
      example:
        '给 1 万个用户发通知，不要一次 Promise.all(users.map(send))。设成同时 20 个，做完一个补一个，数据库连接和下游限流都不会被瞬间打满。',
    },
  ],
  streams: [
    {
      anchor: '表示内部缓冲区已满',
      focus: '背压就是“前面慢一点，后面别硬塞”',
      plain:
        '流像传送带：传送带满了，继续往上扔只会堆在地上。正确的做法是等它空出位置，而不是假装没看见。',
      terms: [
        { term: '缓冲区', meaning: '流内部临时存放还没处理完的数据。' },
        { term: 'drain', meaning: '缓冲区腾出空间后发出的“可以继续写”的信号。' },
        { term: 'pipeline', meaning: '把多个流串起来，并统一处理错误和清理。' },
      ],
      example:
        '读 2GB 文件写网络响应时，write 返回 false 就停下来等 drain。若继续循环 write，内存会一路涨到进程被杀。',
    },
  ],
  'timers-workers': [
    {
      anchor: 'Worker 之间默认通过消息传递复制数据',
      focus: 'Worker 不是免费的“多线程”',
      plain:
        '开 Worker 像另开一间厨房：油烟不会飘到前台，但每道菜都要有人端进端出。菜越大，端来端去的成本越高。',
      terms: [
        { term: '结构化克隆', meaning: '把对象复制一份再传给另一个线程，大对象很贵。' },
        { term: 'SharedArrayBuffer', meaning: '两个线程共享同一块原始字节，省复制但要自己同步。' },
        { term: '线程启动成本', meaning: '创建 Worker、加载脚本、建立通信都要时间。' },
      ],
      example:
        '每个小请求都开一个 Worker 做 1ms 计算，光启动和传参就可能花 10ms；这种活留在主线程反而更快，Worker 应留给真正耗时的计算。',
    },
  ],
  'http-basics': [
    {
      anchor: '生产环境通常在 Node 前放 Nginx',
      focus: '超时是链路上每个环节的预算',
      plain:
        '请求像接力跑，每一棒都有自己的时间限制。前端等 30 秒、代理等 60 秒、Node 等 65 秒，看起来都设了，实际最先放弃的那一棒决定用户体验。',
      terms: [
        { term: 'keep-alive', meaning: '连接用完后先不关，留给下一个请求复用。' },
        { term: '代理空闲超时', meaning: '代理等多久没动静，就断开和后端的连接。' },
        { term: '502', meaning: '代理连不上后端，或收到无效响应时返回的错误。' },
      ],
      example:
        '代理 60 秒断开空闲连接，Node 的 keepAliveTimeout 却是 65 秒。代理可能把新请求发到一条刚被 Node 关闭的连接上，于是偶发 502。让 Node 的超时略小于代理。',
    },
  ],
  'fastify-api': [
    {
      anchor: '会打破封装，让装饰器对父作用域可见',
      focus: '插件作用域决定“谁能看见谁”',
      plain:
        'Fastify 的插件像一栋楼里的房间：普通插件是房间，里面装的东西默认只有本房间能用；加了 fastify-plugin 就像把东西装到楼层公共区，整层都能看见。',
      terms: [
        { term: '封装', meaning: '插件内部注册的装饰器默认不泄漏到外部。' },
        { term: '装饰器', meaning: '挂在 app 或 request 上的可复用能力，比如 db、auth。' },
        { term: 'fastify-plugin', meaning: '主动打破封装，让能力对父作用域可见。' },
      ],
      example:
        '认证插件里挂了 app.authenticate，如果忘了 fp，只有该插件内部能访问，其他路由会报“authenticate 不存在”。',
    },
  ],
  'rest-design': [
    {
      anchor: '网络超时不代表服务端没成功',
      focus: '幂等键让重试不会造出两笔订单',
      plain:
        '客户端超时就像打电话没人接：对方可能没听到，也可能已经记下了。重拨之前，先对一下“还是不是同一件事”，否则会重复下单。',
      terms: [
        { term: '幂等', meaning: '同一个请求做一次和做多次，结果一样。' },
        { term: '幂等键', meaning: '客户端生成的一次性业务编号，用来识别“这是同一次请求”。' },
        { term: '请求指纹', meaning: '把用户、接口和请求体哈希在一起，防止同键不同内容。' },
      ],
      example:
        '用户点“提交订单”，客户端生成 idempotency-key: 7f3a。第一次超时后重试仍带同一个键，服务端查出已创建，直接返回原订单，而不是再插一条。',
    },
  ],
  'postgres-sql': [
    {
      anchor: '不能作为参数占位符',
      focus: '参数化查询保护的是“值”，不是“结构”',
      plain:
        'SQL 像一张填表：值可以用占位符让数据库帮你填，但表名、列名、排序方向是表格的骨架，不能让别人随便改。骨架只能从白名单里选。',
      terms: [
        { term: '占位符', meaning: '$1、$2 这种先留空、再绑定值的位置。' },
        { term: '白名单', meaning: '只允许几个固定选项，其他输入一律拒绝。' },
        { term: 'SQL 注入', meaning: '把用户输入当代码拼进 SQL，改变原意。' },
      ],
      example:
        '用户传 sort=price，不要直接拼 ORDER BY ${sort}。用映射表 { price: "price", created: "created_at" }，找不到就回退默认值。',
    },
  ],
  transactions: [
    {
      anchor: '说明有人先改了',
      focus: '乐观锁：先不改，改的时候再确认没人动过',
      plain:
        '乐观锁像在线文档的“版本冲突”：你打开时是第 3 版，保存时发现已经到第 4 版，系统不会硬覆盖，而是让你重新看一遍再改。',
      terms: [
        { term: '版本号', meaning: '每次更新加一，用来判断这行有没有被别人改过。' },
        { term: '行锁', meaning: '直接锁住这一行，别人必须等，适合冲突高的场景。' },
        { term: '409', meaning: '表示“你基于旧版本操作，请刷新后重试”。' },
      ],
      example:
        '两个管理员同时编辑任务。A 带着 version=3 保存成功，version 变成 4；B 还带着 3 保存，rowCount = 0，接口返回 409，B 重新加载后再提交。',
    },
  ],
  'cache-queue': [
    {
      anchor: '大多数任务队列提供至少一次投递',
      focus: '“至少一次”意味着你可能收到两次',
      plain:
        '队列像快递：系统保证包裹会送到，但不保证只送一次。可能因为没收到签收，又补发了一件。收件方必须能识别“这是同一件”。',
      terms: [
        { term: '至少一次', meaning: '消息不会丢，但可能重复投递。' },
        { term: '幂等消费', meaning: '同一条消息处理多次，业务结果只生效一次。' },
        { term: '死信队列', meaning: '重试到上限仍失败的消息，转到这里等人处理。' },
      ],
      example:
        '发邮件任务被重复消费两次。消费者先查 message_id 是否已处理，已处理就直接跳过；否则用户会收到两封“订单已发货”。',
    },
  ],
  auth: [
    {
      anchor: 'JWT 的 payload 只是 Base64URL 编码',
      focus: 'JWT 可读，不等于可改',
      plain:
        'JWT 像一张塑封的证件：正面信息谁都能看，但塑封和签名能证明它没被换过。把身份证号写在正面，就等于公开。',
      terms: [
        { term: 'Base64URL', meaning: '一种编码方式，不是加密，解码不需要密钥。' },
        { term: '签名', meaning: '用密钥证明内容没被篡改，但不隐藏内容。' },
        { term: '声明校验', meaning: '检查 iss、aud、exp 等字段，确认这张证是给谁、何时有效。' },
      ],
      example:
        '把 JWT 粘到调试工具里就能看到 payload。所以别放密码、手机号、内部权限列表；需要保密的信息放服务端，token 里只放标识。',
    },
  ],
  authorization: [
    {
      anchor: '权限函数要小、纯、可单测',
      focus: '授权检查要贴着数据走',
      plain:
        '授权不是门口保安看一眼工牌就放行，而是每个房间门口都要确认“这张卡是不是这个房间的”。检查离数据越近，越不容易漏。',
      terms: [
        { term: 'RBAC', meaning: '按角色给功能权限，比如管理员能删除项目。' },
        { term: '对象级权限', meaning: '判断当前用户能不能操作这一条具体数据。' },
        { term: 'IDOR', meaning: '改一下 URL 里的 ID，就看到了别人的数据。' },
      ],
      example:
        'GET /tasks/42 不能只检查“已登录”，还要在 SQL 里带上 owner_id = 当前用户。查不到就返回 404，而不是先查出来再在内存里判断。',
    },
  ],
  hardening: [
    {
      anchor: 'CORS 是浏览器的跨域读取策略',
      focus: 'CORS 管“能不能看”，CSRF 管“能不能替你操作”',
      plain:
        'CORS 像图书馆的跨馆阅览规则：它规定外校读者能不能读到这里的资料，但不管谁拿了你的借书证去借书。CSRF 就是后者。',
      terms: [
        { term: '同源策略', meaning: '浏览器默认不让一个站点随意读取另一个站点的响应。' },
        { term: '预检请求', meaning: '复杂跨域请求前，浏览器先问服务器允不允许。' },
        { term: 'CSRF', meaning: '借用户已登录的 Cookie，诱导浏览器发出用户没想发的请求。' },
      ],
      example:
        '恶意站点不能通过 CORS 读你的接口返回，但它可以自动提交一个表单到你的“转账”接口。所以修改状态的接口还要校验 CSRF token 或 Origin。',
    },
  ],
  testing: [
    {
      anchor: 'mock 适合隔离',
      focus: 'mock 的是边界，不是业务本身',
      plain:
        'mock 像拍戏用的假道具：用它代替真枪、真车，是为了安全和可控；但你不能把演员的台词也换成假的，否则拍的就不是这场戏了。',
      terms: [
        { term: '单元测试', meaning: '只测一小块逻辑，外部依赖用假实现代替。' },
        { term: '集成测试', meaning: '把数据库、HTTP 等真实边界接起来一起测。' },
        { term: '依赖注入', meaning: '把外部能力从参数传进来，测试时换成假的。' },
      ],
      example:
        '测“下单后扣库存”时，支付网关可以 mock，因为你不希望每跑一次测试就真扣钱；但库存扣减逻辑和数据库约束要用真实实现测。',
    },
  ],
  logging: [
    {
      anchor: '领域错误（库存不足、参数非法）可以返回给用户',
      focus: '不同错误，去不同的地方',
      plain:
        '错误也分科室：用户填错表，去窗口改就行；依赖系统挂了，要去机房修；代码自己崩了，要叫开发。全塞进“500”等于所有病都挂急诊。',
      terms: [
        { term: '领域错误', meaning: '业务规则不允许，比如库存不足、参数非法。' },
        { term: '依赖错误', meaning: '数据库、下游服务超时或不可用。' },
        { term: '程序错误', meaning: '代码 bug，比如空指针、断言失败。' },
      ],
      example:
        '库存不足返回 409 并告诉用户；数据库连不上返回 503 并触发告警；空指针返回 500、记录完整堆栈，并让开发介入。',
    },
  ],
  observability: [
    {
      anchor: 'SLO 是可衡量的可靠性目标',
      focus: 'SLO 是“对用户承诺的及格线”',
      plain:
        'SLO 像餐厅承诺“30 分钟内上齐菜”。你不能因为厨师很忙就改承诺，也不能因为一桌超时就关门；要看一段时间内超时的比例有没有花掉预算。',
      terms: [
        { term: 'SLI', meaning: '真正测量到的指标，比如成功率、延迟。' },
        { term: 'SLO', meaning: '给 SLI 定的目标，比如 99.9% 请求在 300ms 内成功。' },
        { term: '错误预算', meaning: '100% 减去 SLO，允许你偶尔失败的额度。' },
      ],
      example:
        'SLO 是 99.9%，一个月允许约 43 分钟不可用。告警看的是错误预算消耗速度，而不是 CPU 一高就半夜叫人。',
    },
  ],
  profiling: [
    {
      anchor: '全局 Map 当缓存、事件监听器只加不减',
      focus: '内存泄漏是“还有人在抓着它”',
      plain:
        '垃圾回收只收“没人再用的东西”。如果全局变量、监听器或闭包还攥着对象，GC 就会认为它还有用，内存自然降不下来。',
      terms: [
        { term: 'heap snapshot', meaning: '某一刻堆内存里所有对象的合影，用来对比谁在变多。' },
        { term: 'retained size', meaning: '某个对象被回收后，能一起释放多少内存。' },
        { term: '监听器泄漏', meaning: '只注册不移除，回调里捕获的对象一直活着。' },
      ],
      example:
        '每次请求都 emitter.on("data", ...) 却从不 off，监听器数组越来越长，每个闭包还带着请求对象，内存就一路涨。',
    },
  ],
  scaling: [
    {
      anchor: '没有背压的系统在过载时会把所有请求都拖慢',
      focus: '过载时，拒绝也是一种保护',
      plain:
        '系统像一条桥：车少时多开几条道有用；车已经堵死，再放车进来只会让整条桥都不动。该限流时限流，才能保住已经进来的请求。',
      terms: [
        { term: '背压', meaning: '下游处理不过来时，让上游减速或暂停。' },
        { term: '限流', meaning: '超过设定速率的请求直接拒绝或排队。' },
        { term: '降级', meaning: '关掉非核心功能，把资源留给主流程。' },
      ],
      example:
        '流量涨到 10 倍，数据库已经打满。继续接请求会让所有请求都超时；提前限制并发、让部分请求快速失败，剩下的请求反而能正常完成。',
    },
  ],
  'graceful-shutdown': [
    {
      anchor: '会同时更新 Endpoint',
      focus: '关闭不是“立刻拔电”',
      plain:
        '优雅关闭像餐厅打烊：先挂“停止营业”，把已经点单的客人做完，再关灯锁门。不能客人还在吃，直接把桌子掀了。',
      terms: [
        { term: 'SIGTERM', meaning: '系统发来的“请准备停止”信号，不是立刻强杀。' },
        { term: 'preStop', meaning: '在真正停止前先等一会儿，让负载均衡把流量切走。' },
        { term: 'readiness', meaning: '告诉负载均衡“我现在能不能接新请求”。' },
      ],
      example:
        'Pod 收到 SIGTERM 后立刻退出，负载均衡可能还没更新，少量请求仍会被发过来，于是出现 502。先让 readiness 失败、等几秒，再关闭。',
    },
  ],
  deploy: [
    {
      anchor: '滚动发布期间，新旧版本会同时运行',
      focus: '数据库迁移要能让新旧代码同时活着',
      plain:
        '发布不是换一张桌子，而是边营业边装修。旧代码还在用旧列，新代码已经开始用新列，所以不能一上来就把旧列拆了。',
      terms: [
        { term: '扩展-收缩', meaning: '先加新结构、双写、迁数据，确认后再删旧结构。' },
        { term: '双写', meaning: '一段时间内同时写新旧两处，保证两边都可用。' },
        { term: '回滚', meaning: '新版本出问题时，能退回到仍然兼容旧数据的版本。' },
      ],
      example:
        '把 name 拆成 first_name 和 last_name，先加新列并双写，再迁移旧数据，然后切读，最后等旧版本全部下线后再删 name。',
    },
  ],
  'v8-memory': [
    {
      anchor: 'Buffer 的字节通常分配在 V8 堆外',
      focus: 'RSS 涨了，不一定是 JS 堆泄漏',
      plain:
        '进程内存像一栋楼：JS 对象住在主楼，Buffer 可能住在旁边的仓库。只看主楼的房间数，当然发现不了仓库堆满。',
      terms: [
        { term: 'RSS', meaning: '操作系统看到的整个进程占用，包括堆、堆外和共享库。' },
        { term: 'heapUsed', meaning: 'V8 堆里 JS 对象占了多少。' },
        { term: 'external / arrayBuffers', meaning: 'Buffer 等堆外内存的计数。' },
      ],
      example:
        '处理大文件时把每个 chunk 都推进数组，heapUsed 可能不高，但 external 和 RSS 一直涨；看错指标就会误以为“没有泄漏”。',
    },
    {
      anchor: '适合传 request id、租户 id 这类小上下文',
      focus: '异步上下文也会让对象“死不了”',
      plain:
        'AsyncLocalStorage 像给每个请求发一个随身标签。标签本身很轻，但如果你把整个请求体、响应对象也塞进标签，后续异步任务会一直拽着它们，垃圾回收就收不走。',
      terms: [
        {
          term: 'AsyncLocalStorage',
          meaning: '在异步调用链里自动传递上下文的小仓库，常用来放 request id。',
        },
        { term: '异步上下文', meaning: '一次请求跨过多个 await 后仍然能读到的共享信息。' },
        { term: '可达对象', meaning: '还有变量或回调引用着它，GC 就不能回收。' },
      ],
      example:
        '把 5MB 的请求体放进 AsyncLocalStorage，请求结束后日志定时器还活着，这个 5MB 就一直可达；只放 requestId 和 tenantId，内存才会随请求结束释放。',
    },
  ],
  'postgres-indexes': [
    {
      anchor: '优化器根据统计信息估算选择性',
      focus: '索引没被用，可能是数据库觉得“不划算”',
      plain:
        '数据库选索引像导航选路线：它不只看你有没有建路，还看这条路能筛掉多少车。如果 99% 的车都要走同一条路，走它反而更堵。',
      terms: [
        { term: '选择性', meaning: '这个条件能筛掉多少行，筛得越多越适合走索引。' },
        { term: '回表', meaning: '先在索引里找到位置，再回主表取其他列。' },
        { term: 'index-only scan', meaning: '需要的列都在索引里，不用回表。' },
      ],
      example:
        'status 只有 pending 和 done，且 99% 都是 done。查 done 时全表扫描可能更快，数据库不用索引是合理的；查 pending 才适合走索引。',
    },
    {
      anchor: '不能放在事务里，失败后可能留下 invalid 索引',
      focus: '在线建索引为什么会有“半成品”',
      plain:
        '在线建索引像给行驶中的车换轮胎：尽量不封路，但中途可能失败，留下一个看起来存在、实际不能用的轮胎。数据库不会自动帮你确认它是否真的建好。',
      terms: [
        {
          term: 'CONCURRENTLY',
          meaning: '建索引时不长时间阻塞写入，但过程更慢，也不能包在事务里。',
        },
        { term: 'invalid 索引', meaning: '建到一半失败留下的索引，查询不会正常使用它。' },
        { term: '写放大', meaning: '每次写入都要同步维护索引，索引越多写越慢。' },
      ],
      example:
        '迁移脚本执行 CREATE INDEX CONCURRENTLY 时连接断开，pg_index 里可能留下 indisvalid = false 的索引；发布后要检查并删除重建，而不是假设它已经生效。',
    },
  ],
  'distributed-consistency': [
    {
      anchor: 'Saga 不是数据库回滚',
      focus: '跨服务没有“撤销键”，只有补偿动作',
      plain:
        'Saga 像已经出票的旅行团：你不能当没发生过，只能一个个联系酒店、车队取消，能退多少退多少。取消本身也可能失败。',
      terms: [
        { term: 'Saga', meaning: '把长事务拆成多个本地事务，每一步都有对应的补偿动作。' },
        { term: '补偿', meaning: '不是回滚，而是再做一个反向操作去抵消影响。' },
        { term: '中间状态', meaning: '补偿完成前，系统可能处于“部分成功”的状态。' },
      ],
      example:
        '下单后库存已预占、支付已扣款，结果创建物流单失败。只能取消物流、退款、释放库存；每一步都要记录状态，失败还要重试或人工处理。',
    },
    {
      anchor: '写操作先提交数据库，再删除缓存',
      focus: '删了缓存，为什么还会读到旧值',
      plain:
        '缓存像柜台上的便签，数据库才是账本。你改完账本再撕掉便签，但另一个店员可能在你撕之前已经抄了旧账，等你撕完又把旧数字贴回去。',
      terms: [
        {
          term: 'Cache-aside',
          meaning: '读时先查缓存、未命中再查数据库并回填；写时让缓存失效。',
        },
        { term: '失效', meaning: '删除缓存里的旧值，让下一次读重新从数据库加载。' },
        { term: '旧值回填', meaning: '并发读把更新前读到的旧数据重新写进缓存。' },
      ],
      example:
        '读请求查到旧价格 100 元，更新事务把价格改成 120 元并删除缓存，读请求随后把 100 元写回缓存。加版本号、延迟双删或 TTL 兜底，才能让旧值最终收敛。',
    },
  ],
  'oauth-oidc': [
    {
      anchor: '限制的是“页面能否读取跨域响应”',
      focus: '浏览器会话要同时防 CORS、CSRF 和 XSS',
      plain:
        'CORS 像“不许隔壁楼的人看我家窗户”，CSRF 像“有人拿你的门禁卡替你开门”。前者管读取，后者管冒用，不能拿一个当另一个。',
      terms: [
        { term: 'CORS', meaning: '浏览器限制跨域读取响应的规则，不是服务端登录校验。' },
        { term: 'CSRF', meaning: '借用户已登录的 Cookie，诱导浏览器发出修改请求。' },
        { term: 'SameSite', meaning: '限制 Cookie 在跨站请求里要不要带上。' },
      ],
      example:
        '第三方站点不能通过 CORS 读你的用户信息，但它可以自动提交表单到你的“改邮箱”接口。所以还要 CSRF token 或严格校验 Origin。',
    },
    {
      anchor: '头像抓取、Webhook 测试、URL 预览这类功能',
      focus: '为什么不能替用户访问任意网址',
      plain:
        '让服务器替用户访问 URL，像让前台按陌生人写的地址去开门。地址可能通向公司机房、管理后台，甚至云厂商放在本机的一个敏感接口。',
      terms: [
        {
          term: 'SSRF',
          meaning: '攻击者借服务器之口访问内网或本机服务，绕过外面的网络限制。',
        },
        {
          term: '云元数据地址',
          meaning: '云主机内部可访问的敏感接口，常被用来偷取临时凭证。',
        },
        {
          term: 'DNS 重绑定',
          meaning: '第一次解析到公网地址，第二次却指向内网，绕过只查一次域名的校验。',
        },
      ],
      example:
        '用户提交 http://169.254.169.254/latest/meta-data/，如果服务端直接 fetch，就可能把云主机的临时凭证返回给攻击者。应限制 https、白名单域名、解析后拒绝私有地址，并逐跳校验重定向。',
    },
  ],
}

export function findLessonBridges(slug: string): LessonBridge[] {
  return lessonBridges[slug] ?? []
}
