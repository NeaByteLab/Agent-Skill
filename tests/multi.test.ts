import * as Assert from '@std/assert'
import Skill from '@neabyte/agent-skill'
import Fixtures from '@tests/fixtures.ts'

Deno.test('all skills carry identical license and version', () => {
  const attrs = 'license="MIT" version="1.0"'
  const source = `${Fixtures.wrap(attrs)}\n${Fixtures.wrap(attrs)}\n${Fixtures.wrap(attrs)}`
  const result = Skill.parse(source)
  for (const item of result) {
    Assert.assertStrictEquals(item.skill['license'], 'MIT')
    Assert.assertStrictEquals(item.skill['version'], '1.0')
  }
})

Deno.test('different attributes are captured per skill in a batch', () => {
  const source = `${Fixtures.wrap('name="alpha"')}\n${Fixtures.wrap('name="beta"')}`
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result[0]?.skill['name'], 'alpha')
  Assert.assertStrictEquals(result[1]?.skill['name'], 'beta')
})

Deno.test('duplicate skill name is accepted across multiple skills', () => {
  const source = `${Fixtures.wrap('name="same"')}\n${Fixtures.wrap('name="same"')}`
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result[0]?.skill['name'], 'same')
  Assert.assertStrictEquals(result[1]?.skill['name'], 'same')
})

Deno.test('each parsed skill is an independent object reference', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}`)
  const one = result[0]
  const two = result[1]
  if (!one || !two) {
    throw new RangeError('expected two results')
  }
  Assert.assertNotStrictEquals(one, two)
  Assert.assertNotStrictEquals(one.skill, two.skill)
})

Deno.test('each skill in batch has different attribute count', () => {
  const source = `${Fixtures.wrap()}\n${Fixtures.wrap('name="x"')}\n${
    Fixtures.wrap('name="y" version="2"')
  }`
  const result = Skill.parse(source)
  Assert.assertStrictEquals(Object.keys(result[0]?.skill ?? {}).length, 0)
  Assert.assertStrictEquals(Object.keys(result[1]?.skill ?? {}).length, 1)
  Assert.assertStrictEquals(Object.keys(result[2]?.skill ?? {}).length, 2)
})

Deno.test('first skill has attributes and rest have none', () => {
  const source = `${Fixtures.wrap('name="alpha"')}\n${Fixtures.wrap()}\n${Fixtures.wrap()}`
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result[0]?.skill['name'], 'alpha')
  Assert.assertEquals(result[1]?.skill, {})
  Assert.assertEquals(result[2]?.skill, {})
})

Deno.test('five skills all have unique name attributes', () => {
  const source = ['a', 'b', 'c', 'd', 'e']
    .map((name) => Fixtures.wrap(`name="${name}"`))
    .join('\n')
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result.length, 5)
  Assert.assertStrictEquals(result[4]?.skill['name'], 'e')
})

Deno.test('last skill has attributes and rest have none', () => {
  const source = `${Fixtures.wrap()}\n${Fixtures.wrap()}\n${Fixtures.wrap('name="omega"')}`
  const result = Skill.parse(source)
  Assert.assertEquals(result[0]?.skill, {})
  Assert.assertEquals(result[1]?.skill, {})
  Assert.assertStrictEquals(result[2]?.skill['name'], 'omega')
})

Deno.test('multi-skill batch preserves custom tooling attributes per skill', () => {
  const source = `${Fixtures.wrap('tool-a="1"')}\n${Fixtures.wrap('tool-b="2"')}`
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result[0]?.skill['tool-a'], '1')
  Assert.assertStrictEquals(result[1]?.skill['tool-b'], '2')
})

Deno.test('multiple skills preserve source order in the array', () => {
  const source = ['one', 'two', 'three'].map((name) => Fixtures.wrap(`name="${name}"`)).join('\n')
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result[0]?.skill['name'], 'one')
  Assert.assertStrictEquals(result[1]?.skill['name'], 'two')
  Assert.assertStrictEquals(result[2]?.skill['name'], 'three')
})

Deno.test('one skill has all five SPEC attrs while another is minimal', () => {
  const rich = 'name="n" self-invoked="true" license="MIT" compatibility="Deno 2" version="1.0"'
  const source = `${Fixtures.wrap(rich)}\n${Fixtures.wrap()}`
  const result = Skill.parse(source)
  Assert.assertStrictEquals(Object.keys(result[0]?.skill ?? {}).length, 5)
  Assert.assertStrictEquals(Object.keys(result[1]?.skill ?? {}).length, 0)
})

Deno.test('parses five skills back to back', () => {
  const source = Array.from({ length: 5 }, () => Fixtures.minimalSkill).join('\n')
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result.length, 5)
})

Deno.test('parses three skills back to back', () => {
  const source = [Fixtures.minimalSkill, Fixtures.minimalSkill, Fixtures.minimalSkill].join('\n')
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result.length, 3)
})

Deno.test('parses two skills back to back', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}`)
  Assert.assertStrictEquals(result.length, 2)
})

Deno.test('skill batch carries hint attributes on all sections', () => {
  const source = Array.from(
    { length: 3 },
    () => Fixtures.wrapSection('hint="six word hint on each section"')
  )
    .join('\n')
  const result = Skill.parse(source)
  for (const item of result) {
    Assert.assertStrictEquals(item.purpose['hint'], 'six word hint on each section')
  }
})

Deno.test('skill name uses version-like numeric label', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('name="v1.0"')))
  Assert.assertStrictEquals(item.skill['name'], 'v1.0')
})

Deno.test('skill with attribute list precedes minimal skill in output', () => {
  const source = `${Fixtures.wrap('name="rich"')}\n${Fixtures.wrap()}`
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result[0]?.skill['name'], 'rich')
  Assert.assertStrictEquals(Object.keys(result[1]?.skill ?? {}).length, 0)
})

Deno.test('skills carry URL-shaped license values without corruption', () => {
  const source = `${Fixtures.wrap('license="https://example.com/LICENSE"')}\n${
    Fixtures.wrap('license="MIT"')
  }`
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result[0]?.skill['license'], 'https://example.com/LICENSE')
  Assert.assertStrictEquals(result[1]?.skill['license'], 'MIT')
})

Deno.test('skills separated by CRLF parse cleanly', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}\r\n${Fixtures.minimalSkill}`)
  Assert.assertStrictEquals(result.length, 2)
})

Deno.test('skills separated by a single newline parse cleanly', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}`)
  Assert.assertStrictEquals(result.length, 2)
})

Deno.test('skills separated by multiple blank lines parse cleanly', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}\n\n\n\n${Fixtures.minimalSkill}`)
  Assert.assertStrictEquals(result.length, 2)
})

Deno.test('skills with no separator between them parse cleanly', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}${Fixtures.minimalSkill}`)
  Assert.assertStrictEquals(result.length, 2)
})

Deno.test('three skills each have three filled sections with unique content', () => {
  const source = Array.from(
    { length: 3 },
    (_, index) => Fixtures.wrap('', `p${index}`, `g${index}`, `i${index}`)
  ).join('\n')
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result[2]?.purpose.body, 'p2')
  Assert.assertStrictEquals(result[2]?.guidelines.body, 'g2')
  Assert.assertStrictEquals(result[2]?.implementation.body, 'i2')
})
