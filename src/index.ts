import type * as Types from '@app/types.ts'

/**
 * Parser for agent skill sources.
 * @description Parses skill XML source into structured results.
 */
export default class Skill {
  /** Regex capturing attribute name and quoted value */
  private static readonly attributePattern = /([A-Za-z_][\w.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g
  /** Regex stripping one leading or trailing newline */
  private static readonly bodyPattern = /^[ \t]*\r?\n|\r?\n[ \t]*$/g
  /** Regex detecting nested skill opener */
  private static readonly nestedPattern = /<skill[\s>]/
  /** Sticky regex matching an opening tag */
  private static readonly openerPattern = /\s*<([A-Za-z_][\w-]*)(\s(?:"[^"]*"|'[^']*'|[^>])*)?>/y
  /** Sticky regex probing remaining non-whitespace */
  private static readonly remainderPattern = /\s*\S/y
  /** Root tag name literal */
  private static readonly rootTag = 'skill' as const
  /** Ordered section tag names */
  private static readonly sectionTag = [
    'purpose',
    'guidelines',
    'implementation'
  ] as const satisfies readonly Types.SectionTag[]

  /**
   * Parse skill source into result array.
   * @description Extracts every top-level skill entry from source.
   * @param source - Raw skill XML source string
   * @returns Array of parsed skill result entries
   * @throws {TypeError} When source is not a string
   * @throws {SyntaxError} When structure is missing or malformed
   */
  static parse(source: string): Types.SkillResult[] {
    if (typeof source !== 'string') {
      throw new TypeError('source must be a string')
    }
    const result: Types.SkillResult[] = []
    let cursor = 0
    for (;;) {
      Skill.remainderPattern.lastIndex = cursor
      if (!Skill.remainderPattern.test(source)) {
        break
      }
      const root = Skill.extract(source, Skill.rootTag, cursor)
      if (Skill.nestedPattern.test(root.body)) {
        throw new SyntaxError(`nested <${Skill.rootTag}> element`)
      }
      const section = {} as Record<Types.SectionTag, Types.SkillSection>
      let scan = 0
      for (const tag of Skill.sectionTag) {
        const region = Skill.extract(root.body, tag, scan)
        section[tag] = { ...region.attribute, body: region.body }
        scan = region.end
      }
      result.push({ skill: root.attribute, ...section })
      cursor = root.end
    }
    if (result.length === 0) {
      throw new SyntaxError(`missing <${Skill.rootTag}> element`)
    }
    return result
  }

  /**
   * Extract single tag region from source.
   * @description Reads opener, attributes, body, and closing offset.
   * @param source - Source string being scanned
   * @param tag - Expected tag name at offset
   * @param offset - Starting scan position in source
   * @returns Extract result with attributes body and end
   * @throws {SyntaxError} When tag is missing or unclosed
   */
  private static extract(source: string, tag: string, offset: number): Types.SkillExtract {
    Skill.openerPattern.lastIndex = offset
    const match = Skill.openerPattern.exec(source)
    if (!match || match[1] !== tag) {
      throw new SyntaxError(`missing <${tag}> element`)
    }
    const closer = `</${tag}>`
    const terminus = source.indexOf(closer, Skill.openerPattern.lastIndex)
    if (terminus === -1) {
      throw new SyntaxError(`unclosed <${tag}> element`)
    }
    const header = match[2] ?? ''
    return {
      attribute: Object.fromEntries(
        header.matchAll(Skill.attributePattern).map((pair) => [pair[1], pair[2] ?? pair[3]])
      ),
      body: source.slice(Skill.openerPattern.lastIndex, terminus).replace(Skill.bodyPattern, ''),
      end: terminus + closer.length
    }
  }
}

/** Re-export public type definitions */
export type * from '@app/types.ts'
