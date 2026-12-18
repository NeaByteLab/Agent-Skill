/**
 * Extract result for a single tag.
 * @description Holds tag attributes, body text, and end offset.
 */
export interface SkillExtract {
  /** Attribute map from the tag */
  attribute: Record<string, string>
  /** Inner body text of the tag */
  body: string
  /** Offset after the closing tag */
  end: number
}

/**
 * Public parser surface.
 * @description Defines the single parse method for skill documents.
 */
export interface SkillParser {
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
   * const entries = parser.parse(source)
   * // returns [{ skill: { name: 'demo' }, purpose: { body: 'a' }, guidelines: { body: 'b' }, implementation: { body: 'c' } }]
   * ```
   */
  parse(source: string): SkillResult[]
}

/**
 * Parsed skill entry with three ordered sections.
 * @description Holds root attributes and the three required sections.
 */
export interface SkillResult {
  /** Root skill tag attributes */
  skill: SkillRoot
  /** Purpose section content and attributes */
  purpose: SkillSection
  /** Guidelines section content and attributes */
  guidelines: SkillSection
  /** Implementation section content and attributes */
  implementation: SkillSection
}

/**
 * Attribute map for root tag.
 * @description Stores arbitrary root tag attributes as strings.
 */
export interface SkillRoot {
  /** Root attribute by name */
  [attribute: string]: string
}

/**
 * Section attributes with inner body.
 * @description Stores arbitrary section attributes and body text.
 */
export interface SkillSection {
  /** Section body text */
  body: string
  /** Section attribute by name */
  [attribute: string]: string
}

/**
 * Allowed section tag names.
 * @description Lists the three section tags in required order.
 */
export type SectionTag = 'purpose' | 'guidelines' | 'implementation'
