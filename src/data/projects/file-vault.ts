import type { Project } from '@/types/content'

export const fileVaultProject: Project = {
  slug: 'file-vault',
  title: 'FileVault：流式文件服务',
  subtitle: '大文件上传、校验、限流、Range 下载和短时分享链接',
  level: '实战',
  duration: '5–7 小时',
  stack: ['Node.js 24', 'TypeScript', 'Fastify', '@fastify/multipart', 'PostgreSQL', 'MinIO'],
  runnable: {
    status: 'spec',
    label: '设计实验',
    detail: '项目步骤与验收清单可作为实现蓝图；配套 node-lab 未包含对象存储、分片上传与流式下载。',
  },
  summary:
    '实现一个不会把 2GB 文件读进内存的文件服务。你会处理流式上传、大小限制、SHA-256 校验、断点/分片思路、Range 下载、签名分享和临时文件清理。',
  outcomes: [
    '能用流把上传/下载的内存占用控制在常量级',
    '能验证文件大小、类型、校验和，并拒绝伪造扩展名',
    '能实现 HTTP Range 下载和短时分享链接',
    '能设计配额、并发限制和孤儿文件清理',
    '能写出覆盖超限、断连、校验失败的集成测试',
  ],
  architecture: [
    'Fastify 接收 multipart 流，限制单文件和总请求大小',
    '上传流边写对象存储边计算 SHA-256，不落本地大临时文件',
    'PostgreSQL 保存文件元数据、所有者、大小、校验和和状态',
    '下载通过鉴权后流式代理，或返回对象存储短时签名 URL',
    '分享链接保存 token 哈希、权限、过期时间和下载次数',
    '后台任务清理未完成上传、过期分享和孤儿对象',
  ],
  dataModel: [
    {
      name: 'files',
      kind: 'table',
      example: 'id, owner_id, name, size, sha256, storage_key, status',
      purpose: '文件元数据；status 区分 uploading/ready/failed',
    },
    {
      name: 'file_shares',
      kind: 'table',
      example: 'token_hash, file_id, expires_at, max_downloads',
      purpose: '短时分享；只存 token 哈希',
    },
    {
      name: 'upload_sessions',
      kind: 'table',
      example: 'id, owner_id, expected_size, received, expires_at',
      purpose: '分片/断点续传的会话状态',
    },
    {
      name: 'storage_objects',
      kind: 'object storage',
      example: 'tenant/{tenantId}/{fileId}',
      purpose: '实际字节；键由服务端生成，不使用原文件名',
    },
    {
      name: 'file_events',
      kind: 'append-only table',
      example: 'file_id, type, actor_id, ip, created_at',
      purpose: '上传、下载、分享的审计记录',
    },
  ],
  steps: [
    {
      title: '1. 先限制请求，再解析文件',
      text:
        '在路由层设置 `fileSize` 和 `files` 上限，超过时返回 413 并销毁请求流。不要等文件写完再判断大小，那时磁盘和带宽已经付出代价。',
      code: {
        lang: 'ts',
        title: 'src/routes/upload.ts',
        code: `import multipart from '@fastify/multipart'

await app.register(multipart, {
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024,
    files: 1,
    fields: 10,
  },
})

app.post('/api/files', async (request, reply) => {
  const part = await request.file()
  if (!part) return reply.code(400).send({ error: 'FILE_REQUIRED' })
  if (!isAllowedType(part.mimetype)) {
    part.file.resume()
    return reply.code(415).send({ error: 'UNSUPPORTED_TYPE' })
  }

  const file = await storeUpload(part)
  return reply.code(201).send(file)
})`,
      },
    },
    {
      title: '2. 流式写入并计算校验和',
      text:
        '用 `pipeline` 把上传流接到对象存储写入流，中间插入 Transform 计算 SHA-256 和字节数。任一端失败都要销毁流并删除半成品。',
      code: {
        lang: 'ts',
        title: 'src/storage/upload.ts',
        code: `import { createHash } from 'node:crypto'
import { Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'

export async function storeUpload(part: MultipartFile) {
  const hash = createHash('sha256')
  let size = 0

  const meter = new Transform({
    transform(chunk, _encoding, callback) {
      size += chunk.length
      hash.update(chunk)
      callback(null, chunk)
    },
  })

  const storageKey = 'tenants/' + part.fields.tenantId + '/' + crypto.randomUUID()

  try {
    await pipeline(part.file, meter, storage.createWriteStream(storageKey))
    return { storageKey, size, sha256: hash.digest('hex') }
  } catch (error) {
    await storage.remove(storageKey)
    throw error
  }
}`,
      },
    },
    {
      title: '3. 不要相信文件名和 MIME',
      text:
        '扩展名和 `Content-Type` 都由客户端提供。允许的图片可以校验魔数并重新编码；可执行文件、HTML、SVG 要谨慎。存储键由服务端生成，原文件名只作为展示字段。',
      code: {
        lang: 'ts',
        title: 'src/files/validate.ts',
        code: `const ALLOWED = new Set(['image/png', 'image/jpeg', 'application/pdf'])

export function isAllowedType(mime: string) {
  return ALLOWED.has(mime)
}

// 下载时强制附件，避免浏览器把不可信内容当页面渲染
reply.header('content-disposition', 'attachment; filename="' + safeName + '"')
reply.header('x-content-type-options', 'nosniff')`,
      },
    },
    {
      title: '4. 元数据与状态机',
      text:
        '先创建 `uploading` 记录，成功后更新为 `ready`；失败标记 `failed` 并由清理任务删除对象。不要把半成品展示给用户。',
      code: {
        lang: 'sql',
        title: 'migrations/001_files.sql',
        code: `create table files (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  tenant_id uuid not null,
  name text not null,
  mime text not null,
  size bigint not null,
  sha256 text not null,
  storage_key text not null unique,
  status text not null default 'uploading'
    check (status in ('uploading', 'ready', 'failed')),
  created_at timestamptz not null default now()
);

create index files_owner_idx on files (tenant_id, owner_id, created_at desc);`,
      },
    },
    {
      title: '5. 下载：鉴权、流式和 Range',
      text:
        '下载前做对象级授权。支持 Range 时返回 206 和 `Content-Range`；不支持时明确返回 200。设置 `Content-Length`，让客户端和代理正确处理进度。',
      code: {
        lang: 'ts',
        title: 'src/routes/download.ts',
        code: `app.get('/api/files/:id', async (request, reply) => {
  const file = await findFileForUser(request.params.id, request.user)
  if (!file || file.status !== 'ready') {
    return reply.code(404).send({ error: 'FILE_NOT_FOUND' })
  }

  const range = parseRange(request.headers.range, file.size)
  const stream = storage.createReadStream(file.storageKey, range)

  reply.code(range ? 206 : 200)
  reply.header('content-type', file.mime)
  reply.header('content-length', range ? range.end - range.start + 1 : file.size)
  reply.header('accept-ranges', 'bytes')
  if (range) {
    reply.header('content-range', 'bytes ' + range.start + '-' + range.end + '/' + file.size)
  }

  return reply.send(stream)
})`,
      },
    },
    {
      title: '6. 分享链接：短时、可撤销、限次数',
      text:
        '分享 token 用 `randomBytes(32)` 生成，数据库只存哈希。下载时校验过期时间、次数和文件状态，并记录审计事件。不要把对象存储的永久地址直接发给用户。',
      code: {
        lang: 'ts',
        title: 'src/routes/share.ts',
        code: `app.post('/api/files/:id/shares', async (request) => {
  const file = await findOwnedFile(request.params.id, request.user.id)
  if (!file) throw new AppError(404, 'FILE_NOT_FOUND', 'not found')

  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000)

  await db.query(
    'insert into file_shares (token_hash, file_id, expires_at, max_downloads) values ($1, $2, $3, $4)',
    [hashToken(token), file.id, expiresAt, 10],
  )

  return { url: 'https://files.example.com/s/' + token, expiresAt }
})`,
      },
    },
    {
      title: '7. 配额、并发与清理',
      text:
        '上传要限制每用户总容量和并发数。未完成上传会留下孤儿对象，定时任务根据 `upload_sessions` 和存储列表清理；删除数据库记录前先确认对象已删除，或使用可重试的补偿任务。',
      code: {
        lang: 'ts',
        title: 'src/jobs/cleanup.ts',
        code: `export async function cleanupOrphans(cutoff: Date) {
  const expired = await db.query(
    "select id, storage_key from files where status = 'uploading' and created_at < $1",
    [cutoff],
  )

  for (const file of expired.rows) {
    await storage.remove(file.storage_key)
    await db.query("update files set status = 'failed' where id = $1", [file.id])
  }
}

// 每 10 分钟运行一次，使用分布式锁避免多实例重复执行
setInterval(() => cleanupOrphans(new Date(Date.now() - 60 * 60 * 1000)), 10 * 60 * 1000)`,
      },
    },
    {
      title: '8. 测试断连、超限和校验失败',
      text:
        '至少测试：超过大小返回 413、非法类型 415、非所有者 404、Range 返回 206、分享过期 410、上传中断后对象被清理。用临时目录或测试 bucket，不要碰生产数据。',
      code: {
        lang: 'ts',
        title: 'test/upload.test.ts',
        code: `it('rejects files over the limit', async () => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/files',
    headers: authHeaders,
    payload: createMultipart({ size: MAX + 1 }),
  })

  expect(response.statusCode).toBe(413)
  expect(await storage.list()).toHaveLength(0)
})

it('serves a byte range', async () => {
  const response = await app.inject({
    method: 'GET',
    url: '/api/files/' + file.id,
    headers: { ...authHeaders, range: 'bytes=0-9' },
  })

  expect(response.statusCode).toBe(206)
  expect(response.headers['content-range']).toBe('bytes 0-9/' + file.size)
})`,
      },
    },
  ],
  checklist: [
    '上传超过限制返回 413，半成品对象被删除',
    '只允许白名单类型，下载使用 attachment 和 nosniff',
    '大文件上传/下载内存占用稳定，不随文件大小增长',
    '非所有者不能读取、删除或分享文件',
    'Range 请求返回 206 和正确的 Content-Range',
    '分享链接过期、超次数或撤销后返回 410/404',
    '孤儿上传有定期清理，清理任务可重试且不会误删 ready 文件',
    '审计日志记录上传、下载和分享，且不记录文件内容',
  ],
  pitfalls: [
    '先 `readFile` 再上传，内存随文件大小增长',
    '用客户端文件名拼存储路径，导致路径穿越或覆盖',
    '只校验扩展名，不校验 MIME/魔数',
    '下载时不设置 Content-Disposition，浏览器直接渲染 HTML/SVG',
    '分享 token 明文入库，数据库泄露后可永久访问',
    '失败上传不清理，存储成本持续增长',
  ],
  extensions: [
    '实现分片上传和断点续传，支持秒传（sha256 去重）',
    '接入 S3/MinIO 预签名 URL，减少应用带宽',
    '增加病毒扫描队列和隔离状态',
    '用图片处理 worker 生成缩略图，原图保持不变',
    '压测 1GB 文件上传，记录内存、磁盘和 P95',
  ],
}
