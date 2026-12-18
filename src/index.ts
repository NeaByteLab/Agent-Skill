import type * as Types from '@app/types.ts'

/**
 * Agent skill reference parser module.
 * @description Parses skill documents into structured entries.
 */
export default (() => {
  /** Internal regex and section state */
  const state = {
    attribute: /([A-Za-z_][\w.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
    body: /^[ \t]*\r?\n|\r?\n[ \t]*$/g,
    nested: /<skill[\s>]/,
    opener: /\s*<([A-Za-z_][\w-]*)(\s(?:"[^"]*"|'[^']*'|[^>])*)?>/y,
    remainder: /\s*\S/y,
    sections: ['purpose', 'guidelines', 'implementation'] as const
  }

  /**
   * Extract a single tagged region.
   * @description Reads tag attributes and trimmed body by offset.
   * @param source - Full skill source text
   * @param tag - Tag name to extract
   * @param offset - Starting index for tag search
   * @returns Parsed tag attributes, body, and end offset
   * @throws {SyntaxError} When the tag is missing or unclosed
   * @example
   * ```ts
   * const part = extract('<skill name="demo">x</skill>', 'skill', 0)
   * // returns { attribute: { name: 'demo' }, body: 'x', end: 28 }
   * ```
   */
  function extract(source: string, tag: string, offset: number): Types.SkillExtract {
    state.opener.lastIndex = offset
    const match = state.opener.exec(source)
    if (!match || match[1] !== tag) {
      throw new SyntaxError(`missing <${tag}> element`)
    }
    const closer = new RegExp(`</${tag}\\s*>`, 'g')
    closer.lastIndex = state.opener.lastIndex
    const ending = closer.exec(source)
    if (!ending) {
      throw new SyntaxError(`unclosed <${tag}> element`)
    }
    return {
      attribute: Object.fromEntries(
        (match[2] ?? '').matchAll(state.attribute).map((pair) => [pair[1], pair[2] ?? pair[3]])
      ),
      body: source.slice(state.opener.lastIndex, ending.index).replace(state.body, ''),
      end: closer.lastIndex
    }
  }

  return {
    /**
     * Parse skill documents from source text.
     * @description Extracts skill entries and ordered sections.
     * @param source - Raw skill document text
     * @returns Parsed skill entries in source order
     * @throws {TypeError} When source is not a string
     * @throws {SyntaxError} When tags are missing, unclosed, or nested
     * @example
     * ```ts
     * const source = '<skill name="demo"><purpose>a</purpose><guidelines>b</guidelines><implementation>c</implementation></skill>'
     * const entries = Skill.parse(source)
     * // returns [{ skill: { name: 'demo' }, purpose: { body: 'a' }, guidelines: { body: 'b' }, implementation: { body: 'c' } }]
     * ```
     */
    parse(source: string): Types.SkillResult[] {
      if (typeof source !== 'string') {
        throw new TypeError('source must be a string')
      }
      const result: Types.SkillResult[] = []
      let cursor = 0
      for (;;) {
        state.remainder.lastIndex = cursor
        if (!state.remainder.test(source)) {
          break
        }
        const root = extract(source, 'skill', cursor)
        if (state.nested.test(root.body)) {
          throw new SyntaxError('nested <skill> element')
        }
        const entry = { skill: root.attribute } as Types.SkillResult
        let scan = 0
        for (const tag of state.sections) {
          const region = extract(root.body, tag, scan)
          entry[tag] = { ...region.attribute, body: region.body }
          scan = region.end
        }
        result.push(entry)
        cursor = root.end
      }
      if (result.length === 0) {
        throw new SyntaxError('missing <skill> element')
      }
      return result
    }
  }
})() as Types.SkillParser

/**
 * Public skill type exports.
 * @description Re-exports all parser type definitions.
 */
export type * from '@app/types.ts'
