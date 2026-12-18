import * as Assert from '@std/assert'
import Skill from '@neabyte/agent-skill'
import Fixtures from '@tests/fixtures.ts'

Deno.test('CRLF line endings throughout are handled', () => {
  const source = Fixtures.minimalSkill.replace(/\n/g, '\r\n')
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'p')
})

Deno.test('CRLF whitespace between sections is tolerated', () => {
  const source =
    '<skill>\r\n<purpose>p</purpose>\r\n<guidelines>g</guidelines>\r\n<implementation>i</implementation>\r\n</skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'p')
})

Deno.test('attribute value with a greater-than character is captured verbatim', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.wrap('compatibility="Deno 2 > Deno 1"')))
  Assert.assertStrictEquals(item.skill['compatibility'], 'Deno 2 > Deno 1')
})

Deno.test('attribute value with internal spaces is captured verbatim', () => {
  const item = Fixtures.first(
    Skill.parse(Fixtures.wrap('compatibility="Deno 2 Node 20 TypeScript 5.4"'))
  )
  Assert.assertStrictEquals(item.skill['compatibility'], 'Deno 2 Node 20 TypeScript 5.4')
})

Deno.test('empty line between skill opener and purpose is tolerated', () => {
  const source =
    '<skill>\n\n<purpose>p</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'p')
})

Deno.test('leading non-whitespace before first skill throws', () => {
  Assert.assertThrows(
    () => Skill.parse(`garbage\n${Fixtures.minimalSkill}`),
    SyntaxError,
    'missing <skill>'
  )
})

Deno.test('leading whitespace before first skill is tolerated', () => {
  const result = Skill.parse(`   \n\t  \n${Fixtures.minimalSkill}`)
  Assert.assertStrictEquals(result.length, 1)
})

Deno.test('mixed LF and CRLF line endings coexist', () => {
  const source = `${Fixtures.minimalSkill}\r\n${Fixtures.minimalSkill}\n${Fixtures.minimalSkill}`
  Assert.assertStrictEquals(Skill.parse(source).length, 3)
})

Deno.test('mixed spaces and tabs between sections are tolerated', () => {
  const source =
    '<skill> \t <purpose>p</purpose> \t <guidelines>g</guidelines> \t <implementation>i</implementation> \t </skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'p')
})

Deno.test('multiple blank lines between skills are tolerated', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}\n\n\n\n\n${Fixtures.minimalSkill}`)
  Assert.assertStrictEquals(result.length, 2)
})

Deno.test('multiple empty lines between sections are tolerated', () => {
  const source =
    '<skill><purpose>p</purpose>\n\n\n<guidelines>g</guidelines>\n\n\n<implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.guidelines.body, 'g')
})

Deno.test('newlines between attributes inside opener are tolerated', () => {
  const source =
    '<skill\nname="x"\nversion="1"><purpose>p</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.skill['name'], 'x')
  Assert.assertStrictEquals(item.skill['version'], '1')
})

Deno.test('no whitespace between structural tags is accepted', () => {
  const item = Fixtures.first(Skill.parse(Fixtures.minimalSkill))
  Assert.assertStrictEquals(item.purpose.body, 'p')
  Assert.assertStrictEquals(item.guidelines.body, 'g')
  Assert.assertStrictEquals(item.implementation.body, 'i')
})

Deno.test('only tabs as whitespace between sections is tolerated', () => {
  const source =
    '<skill>\t<purpose>p</purpose>\t<guidelines>g</guidelines>\t<implementation>i</implementation>\t</skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'p')
})

Deno.test('opener regex handles attribute list ending with space before close bracket', () => {
  const source =
    '<skill name="x" ><purpose>p</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.skill['name'], 'x')
})

Deno.test('remainder regex skips over whitespace between last skill and EOF', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}\n\n\t   \n`)
  Assert.assertStrictEquals(result.length, 1)
})

Deno.test('trailing non-whitespace after last skill throws', () => {
  Assert.assertThrows(
    () => Skill.parse(`${Fixtures.minimalSkill}\ngarbage`),
    SyntaxError,
    'missing <skill>'
  )
})

Deno.test('trailing whitespace after last skill is tolerated', () => {
  const result = Skill.parse(`${Fixtures.minimalSkill}\n\t   \n`)
  Assert.assertStrictEquals(result.length, 1)
})

Deno.test('very long attribute value is captured intact', () => {
  const value = 'a'.repeat(10_000)
  const item = Fixtures.first(Skill.parse(Fixtures.wrap(`data-blob="${value}"`)))
  Assert.assertStrictEquals(item.skill['data-blob']?.length, 10_000)
})

Deno.test('very long body is captured intact', () => {
  const body = 'x'.repeat(100_000)
  const source =
    `<skill><purpose>${body}</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>`
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body.length, 100_000)
})

Deno.test('very long name attribute over SPEC max is captured without enforcement', () => {
  const name = 'a'.repeat(256)
  const item = Fixtures.first(Skill.parse(Fixtures.wrap(`name="${name}"`)))
  Assert.assertStrictEquals(item.skill['name']?.length, 256)
})

Deno.test('whitespace after skill opener before purpose is tolerated', () => {
  const source =
    '<skill>   <purpose>p</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'p')
})

Deno.test('whitespace before closing skill tag is tolerated', () => {
  const source =
    '<skill><purpose>p</purpose><guidelines>g</guidelines><implementation>i</implementation>   </skill>'
  Assert.assertStrictEquals(Skill.parse(source).length, 1)
})

Deno.test('whitespace between guidelines and implementation is tolerated', () => {
  const source =
    '<skill><purpose>p</purpose><guidelines>g</guidelines>   <implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.implementation.body, 'i')
})

Deno.test('whitespace between purpose and guidelines is tolerated', () => {
  const source =
    '<skill><purpose>p</purpose>   <guidelines>g</guidelines><implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.guidelines.body, 'g')
})

Deno.test('whitespace inside opening skill tag around attributes is tolerated', () => {
  const source =
    '<skill  name="x"  ><purpose>p</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.skill['name'], 'x')
})

Deno.test('windows CRLF line endings between all structural tags work', () => {
  const source = Fixtures.minimalSkill.replace(/></g, '>\r\n<')
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'p')
})

Deno.test('whitespace before closing angle in opening and closing tags is tolerated', () => {
  const source =
    '<skill ><purpose\n>p</purpose ><guidelines\t>g</guidelines\t><implementation >i</implementation ></skill\n>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'p')
  Assert.assertStrictEquals(item.guidelines.body, 'g')
  Assert.assertStrictEquals(item.implementation.body, 'i')
})

Deno.test('newlines and spaces around attributes and closing tags are tolerated', () => {
  const source =
    '<skill\n name = "x"\n version = "1" ><purpose\n hint = "h" >\np\n</purpose\n><guidelines>g</guidelines ><implementation>i</implementation\n></skill>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.skill['name'], 'x')
  Assert.assertStrictEquals(item.skill['version'], '1')
  Assert.assertStrictEquals(item.purpose['hint'], 'h')
  Assert.assertStrictEquals(item.purpose.body, 'p')
})

Deno.test('CRLF whitespace inside tags is tolerated', () => {
  const source =
    '<skill>\r\n<purpose>p</purpose\r\n><guidelines\r\n>g</guidelines\r\n><implementation>i</implementation\r\n></skill\r\n>'
  const item = Fixtures.first(Skill.parse(source))
  Assert.assertStrictEquals(item.purpose.body, 'p')
  Assert.assertStrictEquals(item.guidelines.body, 'g')
})

Deno.test('whitespace immediately after closing slash remains rejected as improper tag', () => {
  const source =
    '<skill><purpose>p</purpose><guidelines>g</guidelines><implementation>i</implementation></ skill>'
  Assert.assertThrows(() => Skill.parse(source), SyntaxError, 'unclosed <skill> element')
})
