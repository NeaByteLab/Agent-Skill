import * as Assert from '@std/assert'
import Skill from '@neabyte/agent-skill'
import Fixtures from '@tests/fixtures.ts'

Deno.test('attribute name may contain a dot', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('my.custom="value"')))
  Assert.assertStrictEquals(item.skill['my.custom'], 'value')
})

Deno.test('attribute name starts with an underscore', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('_hidden="value"')))
  Assert.assertStrictEquals(item.skill['_hidden'], 'value')
})

Deno.test('attribute name uses underscore-only characters', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('__="value"')))
  Assert.assertStrictEquals(item.skill['__'], 'value')
})

Deno.test('attribute name with digits after first character', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('a1b2="value"')))
  Assert.assertStrictEquals(item.skill['a1b2'], 'value')
})

Deno.test('attribute name with only letters', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('abc="value"')))
  Assert.assertStrictEquals(item.skill['abc'], 'value')
})

Deno.test('attribute regex tolerates whitespace around equals sign', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('key = "value"')))
  Assert.assertStrictEquals(item.skill['key'], 'value')
})

Deno.test('attribute value contains an equals sign inside quotes', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('formula="a=b+c"')))
  Assert.assertStrictEquals(item.skill['formula'], 'a=b+c')
})

Deno.test('attribute value inside double-quoted contains single quotes', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap(`message="it's fine"`)))
  Assert.assertStrictEquals(item.skill['message'], "it's fine")
})

Deno.test('attribute value inside single-quoted contains double quotes', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap(`quote='say "hi" now'`)))
  Assert.assertStrictEquals(item.skill['quote'], 'say "hi" now')
})

Deno.test('attribute value preserves backslash characters verbatim', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap(`path="C:\\Users\\me"`)))
  Assert.assertStrictEquals(item.skill['path'], 'C:\\Users\\me')
})

Deno.test('attribute with empty value is captured as empty string', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('key=""')))
  Assert.assertStrictEquals(item.skill['key'], '')
})

Deno.test('attributes packed tight with single space separator', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('a="1" b="2" c="3"')))
  Assert.assertStrictEquals(item.skill['a'], '1')
  Assert.assertStrictEquals(item.skill['b'], '2')
  Assert.assertStrictEquals(item.skill['c'], '3')
})

Deno.test('attributes separated by newlines within opener', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('a="1"\nb="2"\nc="3"')))
  Assert.assertStrictEquals(item.skill['a'], '1')
  Assert.assertStrictEquals(item.skill['b'], '2')
  Assert.assertStrictEquals(item.skill['c'], '3')
})

Deno.test('attributes separated by tab whitespace', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('a="1"\tb="2"\tc="3"')))
  Assert.assertStrictEquals(item.skill['a'], '1')
  Assert.assertStrictEquals(item.skill['b'], '2')
  Assert.assertStrictEquals(item.skill['c'], '3')
})

Deno.test('custom kebab-case attribute is captured', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('x-foo-bar="value"')))
  Assert.assertStrictEquals(item.skill['x-foo-bar'], 'value')
})

Deno.test('double-quoted attribute value is captured', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('name="double"')))
  Assert.assertStrictEquals(item.skill['name'], 'double')
})

Deno.test('kebab-case attribute key is preserved as-is', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('self-invoked="true"')))
  Assert.assertStrictEquals(Object.keys(item.skill)[0], 'self-invoked')
})

Deno.test('mixed single and double quotes coexist on same tag', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap(`name="double" license='MIT'`)))
  Assert.assertStrictEquals(item.skill['name'], 'double')
  Assert.assertStrictEquals(item.skill['license'], 'MIT')
})

Deno.test('one hundred attributes on root tag are all captured', () => {
  const attrs = Array.from({ length: 100 }, (_, index) => `k${index}="v${index}"`).join(' ')
  const item = Fixtures.first(Skill.parse(Fixtures.wrap(attrs)))
  Assert.assertStrictEquals(Object.keys(item.skill).length, 100)
  Assert.assertStrictEquals(item.skill['k0'], 'v0')
  Assert.assertStrictEquals(item.skill['k99'], 'v99')
})

Deno.test('one-attribute opener is captured correctly', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('single="only"')))
  Assert.assertStrictEquals(item.skill['single'], 'only')
})

Deno.test('root captures all five SPEC attributes together', () => {
  const attrs = 'name="s" self-invoked="true" license="MIT" compatibility="Deno 2" version="1.0"'
  const item = Fixtures.first(Skill.parse(Fixtures.wrap(attrs)))
  Assert.assertEquals(item.skill, {
    name: 's',
    'self-invoked': 'true',
    license: 'MIT',
    compatibility: 'Deno 2',
    version: '1.0'
  })
})

Deno.test('root captures compatibility attribute', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('compatibility="Deno 2"')))
  Assert.assertStrictEquals(item.skill['compatibility'], 'Deno 2')
})

Deno.test('root captures license attribute', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('license="MIT"')))
  Assert.assertStrictEquals(item.skill['license'], 'MIT')
})

Deno.test('root captures name attribute', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('name="my-skill"')))
  Assert.assertStrictEquals(item.skill['name'], 'my-skill')
})

Deno.test('root captures self-invoked false as string', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('self-invoked="false"')))
  Assert.assertStrictEquals(item.skill['self-invoked'], 'false')
})

Deno.test('root captures self-invoked true as string', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('self-invoked="true"')))
  Assert.assertStrictEquals(item.skill['self-invoked'], 'true')
})

Deno.test('root captures version attribute', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('version="1.0"')))
  Assert.assertStrictEquals(item.skill['version'], '1.0')
})

Deno.test('root without attributes yields empty skill object', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap()))
  Assert.assertEquals(item.skill, {})
})

Deno.test('single-quoted attribute value is captured', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap("name='single'")))
  Assert.assertStrictEquals(item.skill['name'], 'single')
})

Deno.test('unquoted attribute value is silently skipped', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('name=unquoted valid="yes"')))
  Assert.assertStrictEquals(item.skill['name'], undefined)
  Assert.assertStrictEquals(item.skill['valid'], 'yes')
})
