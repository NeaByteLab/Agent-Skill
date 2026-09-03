import * as Assert from '@std/assert'
import Skill, { type SkillResult } from '@neabyte/agent-skill'
import Fixtures from '@tests/fixtures.ts'

Deno.test('Array.from copy of result yields identical structure', () => {
  const result = Skill.parse(Fixtures.minimalSkill)
  const copy = Array.from(result)
  Assert.assertEquals(copy, result)
})

Deno.test('Object.entries on skill result yields tag-section pairs', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.minimalSkill))
  const entries = Object.entries(item)
  Assert.assertStrictEquals(entries.length, 4)
  Assert.assertStrictEquals(entries[0]?.[0], 'skill')
})

Deno.test('Object.hasOwn returns false for absent root attribute', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('name="x"')))
  Assert.assertStrictEquals(Object.hasOwn(item.skill, 'absent'), false)
})

Deno.test('Object.hasOwn returns true for present root attribute', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('name="x"')))
  Assert.assertStrictEquals(Object.hasOwn(item.skill, 'name'), true)
})

Deno.test('empty attribute record has zero enumerable own keys', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap()))
  Assert.assertStrictEquals(Object.keys(item.skill).length, 0)
})

Deno.test('every section has a string body', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.minimalSkill))
  Assert.assertStrictEquals(typeof item.purpose.body, 'string')
  Assert.assertStrictEquals(typeof item.guidelines.body, 'string')
  Assert.assertStrictEquals(typeof item.implementation.body, 'string')
})

Deno.test('for-in iteration over skill yields only own attribute keys', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('name="x" version="1"')))
  const keys: string[] = []
  for (const key in item.skill) {
    keys.push(key)
  }
  Assert.assertEquals(keys.sort(), ['name', 'version'])
})

Deno.test('mutating one skill result does not affect a sibling in the batch', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}`)
  const first = result[0]
  const second = result[1]
  if (!first || !second) {
    throw new RangeError('expected two results')
  }
  first.skill['patch'] = 'yes'
  Assert.assertStrictEquals(second.skill['patch'], undefined)
})

Deno.test('parse returns an array', () => {
  const result = Skill.parse(Fixtures.minimalSkill)
  Assert.assertEquals(Array.isArray(result), true)
})

Deno.test('parse returns length 1 for single skill', () => {
  const result = Skill.parse(Fixtures.minimalSkill)
  Assert.assertStrictEquals(result.length, 1)
})

Deno.test('parse returns length 3 for three skills', () => {
  const source = `${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}`
  const result = Skill.parse(source)
  Assert.assertStrictEquals(result.length, 3)
})

Deno.test('result array filter yields matching subset', () => {
  const source = `${Fixtures.wrap('name="keep"')}\n${Fixtures.wrap('name="drop"')}`
  const filtered = Skill.parse(source).filter((item) => item.skill['name'] === 'keep')
  Assert.assertStrictEquals(filtered.length, 1)
})

Deno.test('result array map yields projected skill names', () => {
  const source = `${Fixtures.wrap('name="a"')}\n${Fixtures.wrap('name="b"')}`
  const names = Skill.parse(source).map((item) => item.skill['name'])
  Assert.assertEquals(names, ['a', 'b'])
})

Deno.test('result is freezable', () => {
  const result = Skill.parse(Fixtures.minimalSkill)
  Object.freeze(result)
  Assert.assertStrictEquals(Object.isFrozen(result), true)
})

Deno.test('result item has exactly four keys', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.minimalSkill))
  Assert.assertStrictEquals(Object.keys(item).length, 4)
})

Deno.test('result item key order matches SPEC', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.minimalSkill))
  Assert.assertEquals(Object.keys(item), ['skill', 'purpose', 'guidelines', 'implementation'])
})

Deno.test('result survives JSON stringify roundtrip', () => {
  const result = Skill.parse(Fixtures.minimalSkill)
  const roundtrip = JSON.parse(JSON.stringify(result)) as SkillResult[]
  Assert.assertEquals(roundtrip, result)
})

Deno.test('section attribute key does not collide with body key', () => {
  const item = Fixtures.first(
    Skill.parse(Fixtures.wrapSection('hint="Six word hint for the section"'))
  )
  Assert.assertStrictEquals(item.purpose['hint'], 'Six word hint for the section')
  Assert.assertStrictEquals(item.purpose.body, 'p')
})

Deno.test('section body is always defined as a string', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap()))
  Assert.assertStrictEquals(typeof item.purpose.body, 'string')
  Assert.assertStrictEquals(typeof item.guidelines.body, 'string')
  Assert.assertStrictEquals(typeof item.implementation.body, 'string')
})

Deno.test('sections are plain objects with Object.prototype', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.minimalSkill))
  Assert.assertStrictEquals(Object.getPrototypeOf(item.purpose), Object.prototype)
  Assert.assertStrictEquals(Object.getPrototypeOf(item.guidelines), Object.prototype)
  Assert.assertStrictEquals(Object.getPrototypeOf(item.implementation), Object.prototype)
})

Deno.test('skill entry is a plain object', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.minimalSkill))
  Assert.assertStrictEquals(Object.getPrototypeOf(item.skill), Object.prototype)
})

Deno.test('spread clone of a result item preserves the shape', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.minimalSkill))
  const clone: SkillResult = { ...item }
  Assert.assertEquals(Object.keys(clone), Object.keys(item))
})

Deno.test('two empty-attribute skills have independent skill object references', () => {
  const result = Skill.parse(`${Fixtures.wrap()}\n${Fixtures.wrap()}`)
  Assert.assertNotStrictEquals(result[0]?.skill, result[1]?.skill)
})
