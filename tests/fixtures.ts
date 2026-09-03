import type { SkillResult } from '@neabyte/agent-skill'

export default class Fixtures {
  static readonly minimalSkill =
    '<skill><purpose>p</purpose><guidelines>g</guidelines><implementation>i</implementation></skill>'

  static readonly canonicalSkill = `<skill name="canonical-skill" self-invoked="true">
<purpose hint="Overall goal the agent must achieve here">

Standardize class member ordering by visibility scope mutability and alphabetical order.

</purpose>
<guidelines hint="Non-negotiable rules the agent must always obey">

- Rule 1
- Rule 2
- Rule N

</guidelines>
<implementation hint="Concrete blueprint the agent must follow step by step">

## Process Section Heading

1. **Step-1** - Description
2. **Step-2** - Description

</implementation>
</skill>`

  static first(result: SkillResult[]): SkillResult {
    const item = result[0]
    if (!item) {
      throw new RangeError('result array has no elements to return')
    }
    return item
  }

  static wrap(attribute = '', purpose = 'p', guidelines = 'g', implementation = 'i'): string {
    const opener = attribute ? `<skill ${attribute}>` : '<skill>'
    return `${opener}<purpose>${purpose}</purpose><guidelines>${guidelines}</guidelines><implementation>${implementation}</implementation></skill>`
  }

  static wrapSection(purpose = '', guideline = '', implementation = ''): string {
    const head = purpose ? `<purpose ${purpose}>` : '<purpose>'
    const middle = guideline ? `<guidelines ${guideline}>` : '<guidelines>'
    const tail = implementation ? `<implementation ${implementation}>` : '<implementation>'
    return `<skill>${head}p</purpose>${middle}g</guidelines>${tail}i</implementation></skill>`
  }
}
