import type { Project } from '@/types/content'

export const realtimeChatProject: Project = {
  slug: 'realtime-chat',
  title: 'Pulse：实时聊天与在线状态',
  subtitle: 'WebSocket 鉴权、房间广播、背压、心跳、历史消息与跨实例扩展',
  level: '实战',
  duration: '5–7 小时',
  stack: ['Node.js 24', 'TypeScript', 'Fastify', 'ws', 'PostgreSQL', 'Redis Pub/Sub'],
  runnable: {
    status: 'ready',
    label: '可运行',
    detail:
      'node-lab 已包含 Pulse：房间/成员/消息迁移、单次连接令牌、WebSocket 房间与历史补偿、心跳/背压/限流，以及可选的 Redis 跨实例广播。',
  },
  summary:
    '实现一个带房间和在线状态的聊天服务。你会遇到 HTTP 升级、连接鉴权、慢客户端、断线重连、消息顺序和跨实例广播这些真实问题，而不是只跑通一个 echo demo。',
  outcomes: [
    '能解释 WebSocket 握手与 HTTP 升级的关系',
    '能为每个连接建立用户、房间和订阅上下文',
    '能用 bufferedAmount 处理慢客户端背压',
    '能设计心跳、断线重连和历史消息补偿',
    '能用 Pub/Sub 把广播扩展到多个实例，并说明消息顺序边界',
  ],
  architecture: [
    'Fastify 提供登录、房间列表和历史消息 HTTP API',
    'WebSocket 升级时校验短期连接令牌，拒绝匿名连接',
    '连接上下文保存 userId、roomIds、心跳状态和发送队列',
    '消息先持久化，再广播；客户端用 message id 去重和补偿',
    'Redis Pub/Sub 负责跨实例广播；每个实例只推送给本地连接',
    '慢客户端超过缓冲阈值时断开或丢弃非关键事件，保护进程内存',
  ],
  dataModel: [
    {
      name: 'rooms',
      kind: 'table',
      example: 'id, name, visibility, created_by',
      purpose: '聊天房间；公开房间可发现，私有房间需邀请',
    },
    {
      name: 'memberships',
      kind: 'table',
      example: 'room_id, user_id, role, joined_at',
      purpose: '用户与房间关系；加入/踢出/角色',
    },
    {
      name: 'messages',
      kind: 'table',
      example: 'id, room_id, sender_id, body, created_at',
      purpose: '消息事实来源；id 单调递增便于补偿',
    },
    {
      name: 'presence',
      kind: 'Redis set + TTL',
      example: 'pulse:presence:{roomId}:{instanceId} -> Set<userId>',
      purpose: '每个实例定时续期；按用户去重，实例崩溃后由 TTL 清理',
    },
    {
      name: 'connection_tokens',
      kind: 'short-lived token',
      example: 'user_id, token_hash, expires_at, used_at',
      purpose: 'WebSocket 握手凭证；单次使用，避免把长期凭证放 URL',
    },
  ],
  steps: [
    {
      title: '1. 先定义连接协议',
      text:
        '把客户端和服务端的消息写成明确类型：join、leave、message、ack、error、presence。协议先定，后面才能做版本兼容、重连和测试。',
      code: {
        lang: 'ts',
        title: 'src/protocol.ts',
        code: `export type ClientMessage =
  | { type: 'join'; roomId: string }
  | { type: 'leave'; roomId: string }
  | { type: 'message'; roomId: string; clientId: string; body: string }

export type ServerMessage =
  | { type: 'joined'; roomId: string }
  | { type: 'message'; id: string; roomId: string; userId: string; body: string; at: string }
  | { type: 'ack'; clientId: string; messageId: string }
  | { type: 'presence'; roomId: string; online: number }
  | { type: 'error'; code: string; message: string }`,
      },
    },
    {
      title: '2. WebSocket 鉴权放在升级阶段',
      text:
        '不要接受连接后再等客户端发 token，也不要把 token 放进 URL。先用 HTTP 会话换取 60 秒有效、单次使用的连接令牌，再通过 `Sec-WebSocket-Protocol` 子协议传给服务端；校验失败直接返回 401，不建立连接。',
      code: {
        lang: 'ts',
        title: 'src/ws/server.ts',
        code: `import { WebSocketServer } from 'ws'

const wss = new WebSocketServer({ noServer: true })

function readToken(header: string | undefined) {
  return header
    ?.split(',')
    .map((value) => value.trim())
    .find((value) => value.startsWith('pulse-token.'))
    ?.slice('pulse-token.'.length)
}

server.on('upgrade', async (request, socket, head) => {
  const token = readToken(request.headers['sec-websocket-protocol'])
  const session = token ? await consumeConnectionToken(token) : null
  if (!session) {
    socket.write('HTTP/1.1 401 Unauthorized\\r\\n\\r\\n')
    socket.destroy()
    return
  }

  wss.handleUpgrade(request, socket, head, (ws) => {
    ws.userId = session.userId
    wss.emit('connection', ws, request)
  })
})`,
      },
    },
    {
      title: '3. 房间与本地连接表',
      text:
        '每个实例维护 `roomId -> Set<WebSocket>`。加入房间前检查 membership，离开或断线时清理。连接对象只保存引用，不保存大消息。',
      code: {
        lang: 'ts',
        title: 'src/ws/rooms.ts',
        code: `const rooms = new Map<string, Set<WebSocket>>()

export function join(roomId: string, socket: WebSocket) {
  let members = rooms.get(roomId)
  if (!members) {
    members = new Set()
    rooms.set(roomId, members)
  }
  members.add(socket)
}

export function leave(roomId: string, socket: WebSocket) {
  const members = rooms.get(roomId)
  if (!members) return
  members.delete(socket)
  if (members.size === 0) rooms.delete(roomId)
}

export function localBroadcast(roomId: string, payload: string) {
  const members = rooms.get(roomId)
  if (!members) return
  for (const socket of members) {
    if (socket.readyState === socket.OPEN) socket.send(payload)
  }
}`,
      },
    },
    {
      title: '4. 背压：慢客户端不能拖垮进程',
      text:
        '`ws.send()` 不会无限等待。`bufferedAmount` 持续增长说明客户端读得慢，应丢弃非关键事件或主动断开。不要为每个连接堆积无界消息队列。',
      code: {
        lang: 'ts',
        title: 'src/ws/send.ts',
        code: `const MAX_BUFFERED = 1_000_000

export function safeSend(socket: WebSocket, payload: string, critical = false) {
  if (socket.readyState !== socket.OPEN) return
  if (socket.bufferedAmount > MAX_BUFFERED) {
    if (critical) socket.close(1013, 'slow consumer')
    return
  }
  socket.send(payload)
}`,
      },
    },
    {
      title: '5. 心跳与断线清理',
      text:
        'TCP 连接可能半开，客户端断电后服务端不一定立刻知道。用 ping/pong 定期检测，超过两个周期无响应就终止连接并清理房间和 presence。',
      code: {
        lang: 'ts',
        title: 'src/ws/heartbeat.ts',
        code: `const alive = new WeakMap<WebSocket, boolean>()

wss.on('connection', (socket) => {
  alive.set(socket, true)
  socket.on('pong', () => alive.set(socket, true))
})

const timer = setInterval(() => {
  for (const socket of wss.clients) {
    if (alive.get(socket) === false) {
      socket.terminate()
      continue
    }
    alive.set(socket, false)
    socket.ping()
  }
}, 30_000)

wss.on('close', () => clearInterval(timer))`,
      },
    },
    {
      title: '6. 先持久化，再广播',
      text:
        '消息写入数据库成功后才广播，客户端收到 ack。广播失败不影响事实数据；客户端重连后用最后一条消息 ID 拉取历史。不要先广播再异步写库，否则断线后消息凭空消失。',
      code: {
        lang: 'ts',
        title: 'src/ws/message.ts',
        code: `async function onMessage(socket: WebSocket, input: ClientMessage) {
  if (input.type !== 'message') return
  if (!(await isMember(socket.userId, input.roomId))) {
    return send(socket, { type: 'error', code: 'FORBIDDEN', message: 'not a member' })
  }
  if (input.body.trim().length === 0 || input.body.length > 2_000) {
    return send(socket, { type: 'error', code: 'INVALID_MESSAGE', message: 'bad body' })
  }

  const saved = await messages.insert({
    roomId: input.roomId,
    userId: socket.userId,
    body: input.body.trim(),
  })

  const event: ServerMessage = { type: 'message', ...saved }
  const payload = JSON.stringify(event)
  localBroadcast(input.roomId, payload)
  await publishToOtherInstances(input.roomId, payload)

  send(socket, { type: 'ack', clientId: input.clientId, messageId: saved.id })
}`,
      },
    },
    {
      title: '7. 历史消息与重连补偿',
      text:
        'HTTP 历史接口按 `(created_at, id)` 游标分页。客户端重连时带上最后收到的消息 ID，服务端返回之后的消息。消息 ID 要能稳定比较，别用随机 UUID 当顺序依据。',
      code: {
        lang: 'ts',
        title: 'src/http/history.ts',
        code: `app.get('/api/rooms/:roomId/messages', async (request) => {
  const { roomId } = request.params
  const { after, limit } = request.query
  await assertMembership(request.user.id, roomId)

  const rows = await db.query(
    \`select id, user_id, body, created_at
     from messages
     where room_id = $1 and ($2::bigint is null or id > $2)
     order by id asc
     limit $3\`,
    [roomId, after ?? null, Math.min(Number(limit ?? 50), 100)],
  )

  return { items: rows.rows }
})`,
      },
    },
    {
      title: '8. 跨实例广播与压测',
      text:
        '用 Redis Pub/Sub 把消息发布到所有实例，每个实例只推送给本地连接。注意 Pub/Sub 不保证持久化，断线期间的消息要靠数据库历史补偿。',
      code: {
        lang: 'ts',
        title: 'src/ws/pubsub.ts',
        code: `import { createClient } from 'redis'

const pub = createClient({ url: process.env.REDIS_URL })
const sub = pub.duplicate()
await Promise.all([pub.connect(), sub.connect()])

const INSTANCE_ID = crypto.randomUUID()

export async function publishToOtherInstances(roomId: string, payload: string) {
  await pub.publish('chat:' + roomId, JSON.stringify({ instanceId: INSTANCE_ID, payload }))
}

await sub.pSubscribe('chat:*', (message, channel) => {
  const event = JSON.parse(message)
  if (event.instanceId === INSTANCE_ID) return
  localBroadcast(String(channel).slice('chat:'.length), event.payload)
})`,
      },
    },
  ],
  checklist: [
    '未携带有效 token 的 WebSocket 升级被拒绝，不会建立连接',
    '非房间成员不能加入、发消息或读取历史',
    '消息先写入数据库再广播，客户端能收到 ack',
    '慢客户端超过缓冲阈值被断开或丢弃非关键事件，进程内存不失控',
    '心跳能清理半开连接和 presence，重连后能补拉历史',
    '两个实例同时运行时，跨实例消息能到达，且不会重复显示给本地发送者',
    '每房间在线人数和消息延迟有指标，压测时 P95 可解释',
  ],
  pitfalls: [
    '把 JWT 放在 WebSocket URL 查询参数并写入访问日志',
    '连接后不再校验用户是否已被移出房间',
    '对每个连接使用无界数组缓存待发消息，慢客户端拖垮内存',
    '先广播后写库，导致刷新页面消息消失',
    '用 UUID 当历史游标，顺序不可比较',
    'Redis Pub/Sub 断线期间消息丢失，却没有数据库补偿',
  ],
  extensions: [
    '加入输入中状态、已读回执和消息编辑',
    '用 Redis Streams 替代 Pub/Sub，支持消费者组和回放',
    '为私有房间增加邀请链接与过期时间',
    '用 k6 WebSocket 场景测试 1 万连接和慢消费者',
    '把连接层拆成独立网关，API 只负责鉴权和历史',
  ],
}
