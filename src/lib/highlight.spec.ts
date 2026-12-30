import { describe, expect, it } from 'vitest'
import { highlightCode } from './highlight'

describe('highlightCode', () => {
  it('escapes HTML before adding token markup', () => {
    const result = highlightCode('<script>alert("x")</script>', 'ts')
    expect(result).not.toContain('<script>')
    expect(result).toContain('&lt;')
    expect(result).toContain('&gt;')
  })

  it('highlights strings, numbers, keywords and comments', () => {
    const result = highlightCode('const answer = 42 // "quoted"\nconst name = "redis"', 'ts')
    expect(result).toContain('tok-keyword">const')
    expect(result).toContain('tok-number">42')
    expect(result).toContain('tok-comment">// &quot;quoted&quot;')
    expect(result).toContain('tok-string">&quot;redis&quot;')
  })

  it('supports Lua and YAML comments', () => {
    expect(highlightCode('-- note\nlocal x = 1', 'lua')).toContain('tok-comment')
    expect(highlightCode('# note\nservices:', 'yaml')).toContain('tok-comment')
  })

  it('keeps unknown languages safe and unstyled', () => {
    const result = highlightCode('plain <value>', 'unknown')
    expect(result).toBe('plain &lt;value&gt;')
  })

  it('does not treat text inside strings as keywords', () => {
    const result = highlightCode('const value = "const return"', 'ts')
    expect(result.match(/tok-keyword/g)).toHaveLength(1)
  })
})
