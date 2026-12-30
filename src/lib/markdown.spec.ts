import { describe, expect, it } from 'vitest'
import { escapeHtml, inlineMarkdown } from './markdown'

describe('escapeHtml', () => {
  it('escapes all HTML-sensitive characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    )
  })
})

describe('inlineMarkdown', () => {
  it('renders bold and inline code', () => {
    expect(inlineMarkdown('**重要** 和 `SET key value`')).toBe(
      '<strong>重要</strong> 和 <code>SET key value</code>',
    )
  })

  it('escapes raw HTML before formatting', () => {
    const result = inlineMarkdown('<img src=x onerror=alert(1)> **ok**')
    expect(result).not.toContain('<img')
    expect(result).toContain('&lt;img')
    expect(result).toContain('<strong>ok</strong>')
  })
})
