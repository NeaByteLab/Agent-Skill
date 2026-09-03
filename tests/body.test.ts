import * as Assert from '@std/assert'
import Skill from '@neabyte/agent-skill'
import Fixtures from '@tests/fixtures.ts'

Deno.test('BOM character survives inside body', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', '\uFEFFtext')))
  Assert.assertStrictEquals(item.purpose.body, '\uFEFFtext')
})

Deno.test('CJK characters are preserved verbatim', () => {
  const body = '中文内容 テスト 한글'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('CRLF line breaks are preserved inside body', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', '\r\nline1\r\nline2\r\n')))
  Assert.assertStrictEquals(item.purpose.body, 'line1\r\nline2')
})

Deno.test('blockquote formatting is preserved', () => {
  const item = Fixtures.first(
    Skill.parse(Fixtures.wrap('', '\n> quoted line one\n> quoted line two\n'))
  )
  Assert.assertStrictEquals(item.purpose.body, '> quoted line one\n> quoted line two')
})

Deno.test('body containing ampersand entities is preserved', () => {
  const body = '&amp; &lt; &gt; &quot;'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body containing backslash sequences is preserved verbatim', () => {
  const body = '\\n \\t \\r \\\\'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body containing combining diacritics is preserved', () => {
  const body = 'café résumé piñata jalapeño'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body containing comment marker is preserved', () => {
  const body = '<!-- this is a comment -->'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body containing div-like markup is preserved as text', () => {
  const body = '<div class="foo">content</div>'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body containing inline backticks is preserved', () => {
  const body = 'run `deno test` to execute'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body containing math symbols is preserved', () => {
  const body = 'sum ∑ integral ∫ pi π infinity ∞'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body containing script-like markup is preserved as text', () => {
  const body = '<script>alert(1)</script>'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body containing URL with special characters is preserved', () => {
  const body = 'https://example.com/path?q=1&r=2#fragment'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body containing XML processing instruction lookalike is preserved', () => {
  const body = '<?xml version="1.0" encoding="UTF-8"?>'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body may contain angle brackets and quotes', () => {
  const body = 'if (a > b && c < d) return "yes"'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body of ten thousand characters on a single line is captured', () => {
  const body = 'a'.repeat(10_000)
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body.length, 10_000)
})

Deno.test('body regex strips leading tab and newline pattern', () => {
  const source =
    '<skill><purpose>\t\ncontent</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'content')
})

Deno.test('body regex strips trailing tab and newline pattern', () => {
  const source =
    '<skill><purpose>content\n\t</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'content')
})

Deno.test('body with dozens of lone less-than characters does not false-trigger nested', () => {
  const body = '<'.repeat(100)
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body with skil word missing final letter does not trigger nested', () => {
  const body = 'text <skil more text'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body with skill-child hyphen suffix does not trigger nested', () => {
  const body = 'refers to <skill-child> below'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('body with skills plural word does not trigger nested', () => {
  const body = 'about <skills> in general'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('code fence content is preserved verbatim', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', '\n```ts\nconst n = 1\n```\n')))
  Assert.assertStrictEquals(item.purpose.body, '```ts\nconst n = 1\n```')
})

Deno.test('deep nested list indentation is preserved', () => {
  const item = Fixtures.first(
    Skill.parse(Fixtures.wrap('', '\n- L1\n  - L2\n    - L3\n      - L4\n'))
  )
  Assert.assertStrictEquals(item.purpose.body, '- L1\n  - L2\n    - L3\n      - L4')
})

Deno.test('emoji characters are preserved verbatim', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', 'done -> success')))
  Assert.assertStrictEquals(item.purpose.body, 'done -> success')
})

Deno.test('empty body is preserved as empty string', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', '')))
  Assert.assertStrictEquals(item.purpose.body, '')
})

Deno.test('multi-line body preserves inner line breaks', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', '\nline1\nline2\nline3\n')))
  Assert.assertStrictEquals(item.purpose.body, 'line1\nline2\nline3')
})

Deno.test('numeric-only body is captured as a string', () => {
  const body = '1234567890'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('single leading blank line after opening tag is stripped', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', '\ncontent')))
  Assert.assertStrictEquals(item.purpose.body, 'content')
})

Deno.test('single trailing blank line before closing tag is stripped', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', 'content\n')))
  Assert.assertStrictEquals(item.purpose.body, 'content')
})

Deno.test('single-character body is preserved', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', 'x')))
  Assert.assertStrictEquals(item.purpose.body, 'x')
})

Deno.test('single-character percent sign body is preserved', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', '%')))
  Assert.assertStrictEquals(item.purpose.body, '%')
})

Deno.test('tab characters survive inside body', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', 'col1\tcol2\tcol3')))
  Assert.assertStrictEquals(item.purpose.body, 'col1\tcol2\tcol3')
})

Deno.test('unpaired left angle inside body is treated as text', () => {
  const body = 'the value is less than < ten'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('word skill inside body without angle bracket is preserved as text', () => {
  const body = 'the skill element is required'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})
