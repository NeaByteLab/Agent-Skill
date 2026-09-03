import * as Assert from '@std/assert'
import Skill from '@neabyte/agent-skill'
import Fixtures from '@tests/fixtures.ts'

Deno.test('canonical SPEC template fixture parses cleanly', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.canonicalSkill))
  Assert.assertStrictEquals(item.skill['name'], 'canonical-skill')
  Assert.assertStrictEquals(item.skill['self-invoked'], 'true')
})

Deno.test('code-review skill with multi-heading implementation parses', () => {
  const source = Fixtures.wrap(
    'name="code-review"',
    'Review pull request diffs to produce actionable feedback with line suggestions.',
    '- Always read every diff\n- Flag security first',
    '## Steps\n\n1. Fetch\n2. Inspect\n\n### Sub Steps\n\n- Categorize\n- Post'
  )
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.skill['name'], 'code-review')
})

Deno.test('commit-message skill with tables parses cleanly', () => {
  const source = Fixtures.wrap(
    'name="conventional-commits"',
    'Generate atomic conventional commit messages from actual repository diff always.',
    '- Read the diff\n- Imperative mood',
    '## Format\n\n`type(scope): subject`\n\n## Types\n\n| Type | Use |\n| ---- | --- |\n| feat | New |'
  )
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.skill['name'], 'conventional-commits')
})

Deno.test('duplicate implementation section is captured by first tag and rest ignored', () => {
  const source =
    '<skill><purpose>p</purpose><guidelines>g</guidelines><implementation>i1</implementation><implementation>i2</implementation></skill>'
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result[0]?.implementation.body, 'i1')
})

Deno.test('empty hint value produces an empty string', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrapSection('hint=""')))
  Assert.assertStrictEquals(item.purpose['hint'], '')
})

Deno.test('guidelines captures hint attribute', () => {
  const item = Fixtures.first(
    Skill.parse(Fixtures.wrapSection('', 'hint="Non-negotiable rules the agent must always obey"'))
  )
  Assert.assertStrictEquals(
    item.guidelines['hint'],
    'Non-negotiable rules the agent must always obey'
  )
})

Deno.test('guidelines section body is captured', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', 'p', 'guidelines-body')))
  Assert.assertStrictEquals(item.guidelines.body, 'guidelines-body')
})

Deno.test('hint with SPEC maximum nine words is captured verbatim', () => {
  const hint = 'Concrete blueprint the agent must follow step by step'
  const item = Fixtures.first(Skill.parse(Fixtures.wrapSection(`hint="${hint}"`)))
  Assert.assertStrictEquals(item.purpose['hint'], hint)
})

Deno.test('hint with SPEC minimum six words is captured verbatim', () => {
  const hint = 'Overall goal the agent must achieve'
  const item = Fixtures.first(Skill.parse(Fixtures.wrapSection(`hint="${hint}"`)))
  Assert.assertStrictEquals(item.purpose['hint'], hint)
})

Deno.test('implementation captures hint attribute', () => {
  const item = Fixtures.first(
    Skill.parse(
      Fixtures.wrapSection('', '', 'hint="Concrete blueprint the agent must follow step by step"')
    )
  )
  Assert.assertStrictEquals(
    item.implementation['hint'],
    'Concrete blueprint the agent must follow step by step'
  )
})

Deno.test('implementation section body is captured', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', 'p', 'g', 'implementation-body')))
  Assert.assertStrictEquals(item.implementation.body, 'implementation-body')
})

Deno.test('pull-request review flow skill parses cleanly', () => {
  const source = Fixtures.wrap(
    'name="pr-review-flow" compatibility="GitHub CLI 2.40+"',
    'Review pull request diffs and produce actionable feedback with line suggestions today.',
    '- Never approve blindly',
    '## Steps\n\n1. Fetch via gh pr view\n2. Inspect diff\n3. Post comments'
  )
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.skill['name'], 'pr-review-flow')
  Assert.assertStrictEquals(item.skill['compatibility'], 'GitHub CLI 2.40+')
})

Deno.test('purpose captures hint attribute', () => {
  const item = Fixtures.first(
    Skill.parse(Fixtures.wrapSection('hint="Overall goal the agent must achieve here"'))
  )
  Assert.assertStrictEquals(item.purpose['hint'], 'Overall goal the agent must achieve here')
})

Deno.test('purpose section body is captured', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', 'purpose-body')))
  Assert.assertStrictEquals(item.purpose.body, 'purpose-body')
})

Deno.test('section body preserves code fence', () => {
  const fence = '\n```ts\nconst n = 1\n```\n'
  const source =
    `<skill><purpose>p</purpose><guidelines>g</guidelines><implementation>${fence}</implementation></skill>`
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.implementation.body, '```ts\nconst n = 1\n```')
})

Deno.test('section body preserves inner newlines around content', () => {
  const source =
    '<skill><purpose>\n\nline1\nline2\n\n</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, '\nline1\nline2\n')
})

Deno.test('section body preserves markdown table', () => {
  const table = '\n| Col | Col |\n| --- | --- |\n| a   | b   |\n'
  const source =
    `<skill><purpose>p</purpose><guidelines>g</guidelines><implementation>${table}</implementation></skill>`
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.implementation.body, '| Col | Col |\n| --- | --- |\n| a   | b   |')
})

Deno.test('section body preserves nested list indentation', () => {
  const list = '\n- L1\n  - L2\n    - L3\n'
  const source =
    `<skill><purpose>p</purpose><guidelines>${list}</guidelines><implementation>i</implementation></skill>`
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.guidelines.body, '- L1\n  - L2\n    - L3')
})

Deno.test('section iteration follows exact SPEC order', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', 'A', 'B', 'C')))
  Assert.assertStrictEquals(item.purpose.body, 'A')
  Assert.assertStrictEquals(item.guidelines.body, 'B')
  Assert.assertStrictEquals(item.implementation.body, 'C')
})

Deno.test('section with multiple attributes captures all of them', () => {
  const item = Fixtures.first(
    Skill.parse(Fixtures.wrapSection('hint="the hint value here" priority="high"'))
  )
  Assert.assertStrictEquals(item.purpose['hint'], 'the hint value here')
  Assert.assertStrictEquals(item.purpose['priority'], 'high')
})

Deno.test('section without hint carries only body key', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap()))
  Assert.assertEquals(Object.keys(item.purpose), ['body'])
})

Deno.test('skill body containing external file reference is preserved', () => {
  const item = Fixtures.first(
    Skill.parse(Fixtures.wrap('', 'p', 'g', 'See [reference](references/GUIDE.md) for details.'))
  )
  Assert.assertStrictEquals(
    item.implementation.body,
    'See [reference](references/GUIDE.md) for details.'
  )
})

Deno.test('skill body containing markdown link references parses cleanly', () => {
  const body = 'See [example](https://example.com) for details.'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('skill body with Do and Do-not table parses in guidelines', () => {
  const body = '\n| Do | Do not |\n| -- | ------ |\n| A  | B      |\n'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', 'p', body)))
  Assert.assertStrictEquals(
    item.guidelines.body,
    '| Do | Do not |\n| -- | ------ |\n| A  | B      |'
  )
})

Deno.test('skill body with Python code fence is preserved verbatim', () => {
  const body = '\n```py\nprint("hi")\n```\n'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, '```py\nprint("hi")\n```')
})

Deno.test('skill body with TypeScript code fence is preserved verbatim', () => {
  const body = '\n```ts\nexport const x = 1\n```\n'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, '```ts\nexport const x = 1\n```')
})

Deno.test('skill body with bold and italic emphasis is preserved', () => {
  const body = 'use **bold** and *italic* freely'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, body)
})

Deno.test('skill body with h2 and h3 headings parses cleanly', () => {
  const body = '\n## Section\n\n### Subsection\n\ncontent\n'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body, '## Section\n\n### Subsection\n\ncontent')
})

Deno.test('skill body with mixed markdown lists tables and code parses', () => {
  const body = '\n- List item\n- Another\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n```\ncode\n```\n'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(item.purpose.body.includes('List item'), true)
  Assert.assertStrictEquals(item.purpose.body.includes('| A | B |'), true)
  Assert.assertStrictEquals(item.purpose.body.includes('```'), true)
})

Deno.test('skill body with numbered process steps parses cleanly', () => {
  const body = '\n1. **Step-1** - First\n2. **Step-2** - Second\n3. **Step-3** - Third\n'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('', body)))
  Assert.assertStrictEquals(
    item.purpose.body,
    '1. **Step-1** - First\n2. **Step-2** - Second\n3. **Step-3** - Third'
  )
})
