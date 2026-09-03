import * as Assert from '@std/assert'
import Skill from '@neabyte/agent-skill'
import Fixtures from '@tests/fixtures.ts'

Deno.test('case mismatch on Purpose tag throws missing purpose', () => {
  const source =
    '<skill><Purpose>p</Purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <purpose>')
})

Deno.test('duplicate guidelines section throws missing implementation', () => {
  const source =
    '<skill><purpose>p</purpose><guidelines>g1</guidelines><guidelines>g2</guidelines><implementation>i</implementation></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <implementation>')
})

Deno.test('duplicate purpose section throws missing guidelines', () => {
  const source =
    '<skill><purpose>p1</purpose><purpose>p2</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <guidelines>')
})

Deno.test('empty string throws missing skill', () => {
  Assert.assertThrows(() => Skill.parse(''), SyntaxError, 'missing <skill> element')
})

Deno.test('extra unknown tag between sections throws missing next tag', () => {
  const source =
    '<skill><purpose>p</purpose><extra>x</extra><guidelines>g</guidelines><implementation>i</implementation></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <guidelines>')
})

Deno.test('guidelines placed first without purpose throws missing purpose', () => {
  const source =
    '<skill><guidelines>g</guidelines><purpose>p</purpose><implementation>i</implementation></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <purpose>')
})

Deno.test('implementation placed first without purpose throws missing purpose', () => {
  const source =
    '<skill><implementation>i</implementation><purpose>p</purpose><guidelines>g</guidelines></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <purpose>')
})

Deno.test('missing guidelines section throws missing guidelines', () => {
  Assert.assertThrows(
    () => Skill.parse('<skill><purpose>p</purpose><implementation>i</implementation></skill>'),
    SyntaxError,
    'missing <guidelines> element'
  )
})

Deno.test('missing implementation section throws missing implementation', () => {
  Assert.assertThrows(
    () => Skill.parse('<skill><purpose>p</purpose><guidelines>g</guidelines></skill>'),
    SyntaxError,
    'missing <implementation> element'
  )
})

Deno.test('missing purpose section throws missing purpose', () => {
  Assert.assertThrows(
    () =>
      Skill.parse('<skill><guidelines>g</guidelines><implementation>i</implementation></skill>'),
    SyntaxError,
    'missing <purpose> element'
  )
})

Deno.test('nested skill inside skill throws nested skill', () => {
  const source = `<skill>${Fixtures.minimalSkill}</skill>`
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'nested <skill> element')
})

Deno.test('non-string array throws TypeError', () => {
  Assert.assertThrows(
    () => Skill.parse([] as unknown as string),
    TypeError,
    'source must be a string'
  )
})

Deno.test('non-string boolean throws TypeError', () => {
  Assert.assertThrows(
    () => Skill.parse(true as unknown as string),
    TypeError,
    'source must be a string'
  )
})

Deno.test('non-string null throws TypeError', () => {
  Assert.assertThrows(
    () => Skill.parse(null as unknown as string),
    TypeError,
    'source must be a string'
  )
})

Deno.test('non-string number throws TypeError', () => {
  Assert.assertThrows(
    () => Skill.parse(42 as unknown as string),
    TypeError,
    'source must be a string'
  )
})

Deno.test('non-string object throws TypeError', () => {
  Assert.assertThrows(
    () => Skill.parse({} as unknown as string),
    TypeError,
    'source must be a string'
  )
})

Deno.test('non-string undefined throws TypeError', () => {
  Assert.assertThrows(
    () => Skill.parse(undefined as unknown as string),
    TypeError,
    'source must be a string'
  )
})

Deno.test('purpose then guidelines missing implementation throws', () => {
  const source = '<skill><purpose>p</purpose><guidelines>g</guidelines></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <implementation>')
})

Deno.test('purpose then implementation missing guidelines throws', () => {
  const source = '<skill><purpose>p</purpose><implementation>i</implementation></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <guidelines>')
})

Deno.test('random text without skill tag throws missing skill', () => {
  Assert.assertThrows(
    () => Skill.parse('hello world no tags here'),
    SyntaxError,
    'missing <skill> element'
  )
})

Deno.test('skill opener alone with no sections throws missing purpose', () => {
  const source = '<skill></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <purpose>')
})

Deno.test('skill with only guidelines and implementation throws missing purpose', () => {
  const source = '<skill><guidelines>g</guidelines><implementation>i</implementation></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <purpose>')
})

Deno.test('skill with only purpose and implementation throws missing guidelines', () => {
  const source = '<skill><purpose>p</purpose><implementation>i</implementation></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <guidelines>')
})

Deno.test('typo in guidelines tag throws missing guidelines', () => {
  const source =
    '<skill><purpose>p</purpose><gudielines>g</gudielines><implementation>i</implementation></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <guidelines>')
})

Deno.test('unclosed purpose tag throws unclosed purpose', () => {
  const source = '<skill><purpose>p<guidelines>g</guidelines><implementation>i</implementation>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'unclosed <skill> element')
})

Deno.test('unclosed skill tag throws unclosed skill', () => {
  Assert.assertThrows(
    () => Skill.parse('<skill><purpose>p</purpose><guidelines>g</guidelines>'),
    SyntaxError,
    'unclosed <skill> element'
  )
})

Deno.test('whitespace-only input throws missing skill', () => {
  Assert.assertThrows(() => Skill.parse('   \n\t  \n'), SyntaxError, 'missing <skill> element')
})

Deno.test('wrong section order throws for the expected next tag', () => {
  const source =
    '<skill><purpose>p</purpose><implementation>i</implementation><guidelines>g</guidelines></skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'missing <guidelines> element')
})
