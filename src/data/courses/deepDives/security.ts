import type { LessonDeepDive } from '@/types/content'

export const securityDeepDives: Record<string, LessonDeepDive> = {
  auth: {
    extraMinutes: 14,
    scenario:
      '登录接口最初用 SHA-256 加固定盐存储密码，数据库泄露后被彩虹表快速破解。会话令牌直接存明文，管理员能在数据库里看到可用的 token。另一个问题是登录失败响应区分“邮箱不存在”和“密码错误”，被用于枚举账号。',
    troubleshooting: [
      {
        symptom: '数据库泄露后密码被快速破解',
        likelyCause: '使用快速哈希或固定盐',
        action: '迁移到 scrypt/Argon2/bcrypt，随机盐，逐步重哈希旧密码',
      },
      {
        symptom: '会话令牌泄露即可长期冒用',
        likelyCause: '数据库存明文 token，缺少过期和撤销',
        action: '只存哈希摘要，设置绝对与空闲过期，支持登出和全部设备撤销',
      },
      {
        symptom: '攻击者能判断邮箱是否注册',
        likelyCause: '错误消息、状态码或耗时差异',
        action: '统一错误消息和状态码，对不存在的账号也执行一次假哈希，限制尝试频率',
      },
      {
        symptom: 'Cookie 在 HTTPS 下仍被窃取',
        likelyCause: '缺少 HttpOnly/Secure/SameSite，或 XSS 可读',
        action: '设置 HttpOnly、Secure、SameSite，配合 CSP 和输出编码',
      },
    ],
    checklist: [
      '密码使用慢哈希并带随机盐，参数可随硬件升级',
      '登录错误不区分账号不存在与密码错误',
      '会话令牌高熵、只存哈希、可撤销、有绝对和空闲过期',
      'Cookie 设置 HttpOnly、Secure、SameSite，并限定 Path/Domain',
      '登录、注册、重置密码都有限流和审计日志',
      '支持密码重置、会话列表和全部登出',
      '敏感操作要求重新认证或二次验证',
      '为密码泄露、会话固定和暴力破解写安全测试',
    ],
    exercises: [
      {
        question:
          '为什么不能把会话 token 明文存数据库？如果数据库只读泄露，攻击者还能做什么？',
        hint: '摘要、离线使用、撤销。',
        answer:
          '明文 token 一旦泄露可直接冒用，且无法区分正常用户。应只存 SHA-256 摘要，服务端比对摘要；这样只读泄露无法直接得到可用 token。但仍需撤销机制、过期和异常检测，因为攻击者可能通过其他途径拿到 token。',
      },
      {
        question:
          '登录接口对不存在的邮箱立即返回，对存在的邮箱执行慢哈希，会泄露什么？如何让耗时更一致？',
        hint: '时序侧信道、假哈希、限流。',
        answer:
          '响应时间差异可被用来枚举已注册邮箱。对不存在的账号也执行一次相同成本的假哈希，并统一响应结构与状态码；同时加限流、验证码和审计，降低批量枚举可行性。',
      },
    ],
    references: [
      { label: 'OWASP 认证备忘', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html' },
      { label: 'OWASP 密码存储', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html' },
      { label: 'Node.js crypto.scrypt', url: 'https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback' },
    ],
  },
  authorization: {
    extraMinutes: 13,
    scenario:
      '任务 API 用 `GET /tasks/:id` 查询任务，代码只检查用户已登录，没有校验任务所属租户。攻击者遍历 UUID 读取其他公司的任务。另一个接口在前端隐藏了删除按钮，但后端没有检查角色，普通成员直接调用 API 就能删除项目。',
    troubleshooting: [
      {
        symptom: '已登录用户可以读取他人资源',
        likelyCause: '只做认证没做对象级授权，查询缺少 tenant_id',
        action: '所有查询强制带租户/所有者条件，越权统一返回 404',
      },
      {
        symptom: '前端隐藏按钮但接口仍可调用',
        likelyCause: '把 UI 当权限边界',
        action: '后端每个敏感操作都检查角色与资源归属，前端隐藏只是体验优化',
      },
      {
        symptom: '权限判断散落各处，规则不一致',
        likelyCause: '缺少集中策略层',
        action: '把权限函数集中到 policy 模块，输入主体、动作、资源，统一测试',
      },
      {
        symptom: '管理员误操作或账号被盗后影响过大',
        likelyCause: '权限过大且缺少审计与二次确认',
        action: '最小权限、职责分离、敏感操作二次认证、完整审计日志',
      },
    ],
    checklist: [
      '认证回答“是谁”，授权回答“能做什么”，两者分开',
      '每个资源查询都带租户或所有者条件',
      '越权访问返回 404，避免泄露资源是否存在',
      '权限规则集中在 policy 层并单元测试',
      '后端是唯一权限边界，前端隐藏不可信',
      '管理操作最小权限、二次确认、完整审计',
      '为 IDOR、角色提升和批量操作写测试',
      '定期审查角色、服务账号和过期权限',
    ],
    exercises: [
      {
        question:
          '为什么越权访问通常返回 404 而不是 403？什么情况下 403 更合适？',
        hint: '资源存在性泄露、用户体验、租户隔离。',
        answer:
          '对跨租户资源返回 404 可以避免攻击者确认资源是否存在；对同一租户内已知存在但无权访问的资源，403 更清晰。关键是统一策略并避免通过状态码或错误消息泄露敏感信息。',
      },
      {
        question:
          '一个删除项目接口需要“项目所有者或组织管理员”才能调用。请写出授权检查的关键输入和顺序。',
        hint: '主体、资源、角色、租户、审计。',
        answer:
          '先认证得到用户与租户，再加载项目并确认属于同一租户；检查用户是项目所有者，或在组织内具有管理员角色且角色未过期；通过后执行删除并写审计日志。任何一步失败都返回统一错误，不能只依赖前端传来的角色。',
      },
    ],
    references: [
      { label: 'OWASP 授权备忘', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
      { label: 'OWASP IDOR', url: 'https://owasp.org/www-project-top-ten/2017/A5_2017-Broken_Access_Control' },
      { label: 'NIST 最小权限', url: 'https://csrc.nist.gov/glossary/term/least_privilege' },
    ],
  },
  hardening: {
    extraMinutes: 14,
    scenario:
      '一个公开 API 被扫描器发现返回了 Express 默认的 `X-Powered-By`，错误页包含堆栈和数据库表名。上传接口接受任意 MIME，攻击者上传 HTML 后诱导用户访问，形成存储型 XSS。依赖中还有一个已知高危漏洞长期未升级。',
    troubleshooting: [
      {
        symptom: '错误响应泄露堆栈、SQL 或内部路径',
        likelyCause: '生产环境返回原始错误对象',
        action: '统一错误处理器只返回稳定 code 和 requestId，详细错误写日志',
      },
      {
        symptom: '上传文件被浏览器执行',
        likelyCause: '未校验内容类型，文件与站点同源提供',
        action: '服务端校验魔数与大小，重命名，使用独立域名/对象存储并设置 Content-Disposition',
      },
      {
        symptom: '安全扫描报告缺失响应头',
        likelyCause: '未配置 Helmet/CSP/HSTS 等',
        action: '按应用类型配置安全头，CSP 从报告模式逐步收紧',
      },
      {
        symptom: '依赖漏洞长期存在',
        likelyCause: '没有依赖审计和升级流程',
        action: 'CI 运行 audit，锁定版本，建立高危漏洞修复 SLA 和回滚方案',
      },
    ],
    checklist: [
      '生产错误响应不包含堆栈、SQL、内部主机名',
      '配置 Helmet 或等价安全响应头，CSP 逐步收紧',
      '输入校验使用 allowlist，输出按上下文编码',
      '上传校验大小、魔数、扩展名，隔离存储并强制下载',
      '所有 SQL 使用参数化查询，命令调用避免 shell 拼接',
      'CI 执行依赖审计与密钥扫描，高危漏洞有修复时限',
      '限制请求体、头部、URL 长度和速率',
      '定期做威胁建模和安全回归测试',
    ],
    exercises: [
      {
        question:
          '为什么仅校验上传文件的扩展名不够？一个安全的图片上传流程应包含哪些检查？',
        hint: '魔数、解码、重命名、隔离、Content-Type。',
        answer:
          '扩展名可伪造。应检查文件魔数和实际解码结果，限制大小与像素，服务端生成随机文件名，存储到独立对象存储或域名，返回时设置正确 Content-Type 和 `Content-Disposition: attachment`，并对图片重新编码以去除恶意元数据。',
      },
      {
        question:
          'CSP 直接上线可能导致页面白屏。如何安全地逐步启用？',
        hint: 'Report-Only、报告收集、nonce/hash、收紧。',
        answer:
          '先用 `Content-Security-Policy-Report-Only` 收集违规报告，修复内联脚本和第三方来源；再使用 nonce 或 hash 允许必要脚本，逐步切换到强制模式；保留报告端点并监控，避免一次性全量启用造成不可用。',
      },
    ],
    references: [
      { label: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
      { label: 'Helmet 文档', url: 'https://helmetjs.github.io/' },
      { label: 'MDN CSP', url: 'https://developer.mozilla.org/docs/Web/HTTP/CSP' },
    ],
  },
}
