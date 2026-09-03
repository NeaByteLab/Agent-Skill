import * as Assert from '@std/assert'
import Skill from '@neabyte/agent-skill'
import Fixtures from '@tests/fixtures.ts'

Deno.test('alternating success and failure keeps sticky regex clean', () => {
  Assert.assertStrictEquals(Skill.parse(Fixtures.minimalSkill).length, 1)
  try {
    Skill.parse('bad')
  } catch {
    // no-op
  }
  Assert.assertStrictEquals(Skill.parse(Fixtures.minimalSkill).length, 1)
})

Deno.test('nested try catch across three failures still yields correct results', () => {
  try {
    Skill.parse('<skill><purpose>p</purpose></skill>')
  } catch {
    try {
      Skill.parse('nope')
    } catch {
      try {
        Skill.parse(null as unknown as string)
      } catch {
        Assert.assertStrictEquals(Skill.parse(Fixtures.minimalSkill).length, 1)
      }
    }
  }
})

Deno.test('parses five hundred skills in a single call', () => {
  const source = Array.from({ length: 500 }, () => Fixtures.minimalSkill).join('\n')
  Assert.assertStrictEquals(Skill.parse(source).length, 500)
})

Deno.test('parses one hundred skills in a single call', () => {
  const source = Array.from({ length: 100 }, () => Fixtures.minimalSkill).join('\n')
  Assert.assertStrictEquals(Skill.parse(source).length, 100)
})

Deno.test('parses the same source three times consistently', () => {
  const first = Skill.parse(Fixtures.minimalSkill)
  const second = Skill.parse(Fixtures.minimalSkill)
  const third = Skill.parse(Fixtures.minimalSkill)
  Assert.assertStrictEquals(first.length, 1)
  Assert.assertStrictEquals(second.length, 1)
  Assert.assertStrictEquals(third.length, 1)
})

Deno.test('parses three different sources back to back', () => {
  Assert.assertStrictEquals(Skill.parse(Fixtures.minimalSkill).length, 1)
  Assert.assertStrictEquals(
    Skill.parse(`${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}`).length,
    2
  )
  Assert.assertStrictEquals(
    Skill.parse(`${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}`)
      .length,
    3
  )
})

Deno.test('recovers after a thrown error on prior call', () => {
  try {
    Skill.parse('bad input')
  } catch {
    // no-op
  }
  Assert.assertStrictEquals(Skill.parse(Fixtures.minimalSkill).length, 1)
})

Deno.test('ten parallel parse calls all complete correctly', async () => {
  const runs = await Promise.all(
    Array.from({ length: 10 }, () => Promise.resolve(Skill.parse(Fixtures.minimalSkill)))
  )
  for (const run of runs) {
    Assert.assertStrictEquals(run.length, 1)
  }
})
