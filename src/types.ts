/**
 * Internal extract result for a tag.
 * @description Intermediate shape produced during single tag extraction.
 */
export interface SkillExtract {
  /** Parsed attribute key-value pairs */
  attribute: Record<string, string>
  /** Inner body text between tags */
  body: string
  /** Source offset after closing tag */
  end: number
}

/**
 * Parsed skill entry with three sections.
 * @description Public parse output shape per SPEC.
 */
export interface SkillResult {
  /** Root skill tag attributes */
  skill: SkillRoot
  /** Purpose section attributes and body */
  purpose: SkillSection
  /** Guidelines section attributes and body */
  guidelines: SkillSection
  /** Implementation section attributes and body */
  implementation: SkillSection
}

/** Root skill tag attribute map */
export interface SkillRoot {
  /** Attribute name-to-value mapping */
  [attribute: string]: string
}

/** Section attributes plus inner body */
export interface SkillSection {
  /** Section inner body text */
  body: string
  /** Section attribute name-to-value mapping */
  [attribute: string]: string
}

/** Allowed section tag names */
export type SectionTag = 'purpose' | 'guidelines' | 'implementation'
