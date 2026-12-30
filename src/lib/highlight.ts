const KEYWORDS: Record<string, string[]> = {
  ts: [
    'import', 'from', 'export', 'const', 'let', 'function', 'return', 'async', 'await',
    'if', 'else', 'for', 'while', 'try', 'catch', 'finally', 'throw', 'new', 'class',
    'type', 'interface', 'extends', 'implements', 'null', 'undefined', 'true', 'false',
    'as', 'in', 'of', 'void', 'number', 'string', 'boolean', 'Promise', 'Record',
  ],
  js: [
    'import', 'from', 'export', 'const', 'let', 'function', 'return', 'async', 'await',
    'if', 'else', 'for', 'while', 'try', 'catch', 'finally', 'throw', 'new', 'class',
    'null', 'undefined', 'true', 'false',
  ],
  lua: [
    'local', 'function', 'return', 'if', 'then', 'else', 'elseif', 'end', 'for', 'while',
    'do', 'nil', 'true', 'false', 'and', 'or', 'not', 'redis', 'call', 'tonumber',
  ],
  bash: [
    'docker', 'redis-cli', 'curl', 'npm', 'node', 'git', 'cd', 'echo', 'export',
    'while', 'for', 'do', 'done', 'if', 'then', 'fi', 'seq', 'xargs',
  ],
  conf: [
    'save', 'appendonly', 'appendfsync', 'maxmemory', 'maxmemory-policy', 'bind',
    'requirepass', 'protected-mode', 'dbfilename', 'dir', 'yes', 'no',
  ],
  yaml: ['services', 'image', 'ports', 'environment', 'command', 'volumes'],
}

const COMMENT_PATTERN: Record<string, string> = {
  ts: '//[^\\n]*|/\\*[\\s\\S]*?\\*/',
  js: '//[^\\n]*|/\\*[\\s\\S]*?\\*/',
  lua: '--[^\\n]*',
  bash: '#[^\\n]*',
  conf: '#[^\\n]*',
  yaml: '#[^\\n]*',
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function highlightCode(code: string, lang: string): string {
  const language = lang.toLowerCase()
  if (!Object.hasOwn(KEYWORDS, language) && !Object.hasOwn(COMMENT_PATTERN, language)) {
    return escapeHtml(code)
  }
  const keywords = new Set(KEYWORDS[language] ?? [])
  const comment = COMMENT_PATTERN[language]
  const pattern = [
    comment ? `(${comment})` : null,
    '(`(?:\\\\.|[^`\\\\])*`|"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\')',
    '\\b(\\d+(?:\\.\\d+)?)\\b',
    '\\b([A-Za-z_$][\\w$]*)\\b',
  ]
    .filter(Boolean)
    .join('|')

  const matcher = new RegExp(pattern, 'g')
  let output = ''
  let cursor = 0
  let match: RegExpExecArray | null

  while ((match = matcher.exec(code)) !== null) {
    output += escapeHtml(code.slice(cursor, match.index))
    const token = match[0]
    let className = ''

    if (match[1]) className = 'tok-comment'
    else if (match[2]) className = 'tok-string'
    else if (match[3]) className = 'tok-number'
    else if (match[4] && keywords.has(token)) className = 'tok-keyword'

    output += className
      ? `<span class="${className}">${escapeHtml(token)}</span>`
      : escapeHtml(token)
    cursor = match.index + token.length
  }

  output += escapeHtml(code.slice(cursor))
  return output
}
