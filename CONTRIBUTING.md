# Contributing to Agent Skill

Thanks for stopping by, and this document explains what kinds of contributions are welcome, where to file them, and the ground rules that keep this repository maintainable.

## Types of Contributions

### Documentation Improvements

Typo fixes, clearer phrasing, better examples, and additional guides for [`SPECIFICATION.md`](./SPECIFICATION.md) or [`README.md`](./README.md) are all appreciated, and changes should stay focused while preserving the existing tone.

### Bug Reports

If you have spotted an incorrect parse, a mismatch between the specification and the reference parser, or a broken example, [open an issue](https://github.com/NeaByteLab/Agent-Skill/issues) with a minimal reproduction, since a small `SKILL.md` snippet plus expected versus actual output goes a long way.

### Proposals, Questions, and Feedback

If you want to suggest a new attribute, a section tag change, or a discussion of a design trade-off, [start a discussion](https://github.com/NeaByteLab/Agent-Skill/discussions) rather than opening an issue, because issues are reserved for concrete defects while Discussions are for ideas and open-ended exchange.

Ground your proposal in an actual problem you hit while authoring or parsing skills. Every new rule in the specification is a rule every implementer has to honor, so the bar for additions is intentionally high and you should leave it out when in doubt.

> **Not sure where to post?** Default to Discussions, and if it turns out to be a defect we can act on, we will convert it to an issue.

### Reference Parser (`src/`)

The reference parser under `src/` is intentionally small and opinionated, and it aims to stay a pure text-to-data function with no runtime dependencies. Refactors that keep the behavior identical while improving readability, error messages, or type inference are welcome, while feature additions should be discussed first.

### What We Are Not Accepting Yet

To keep scope manageable during early iteration, the following items are out of scope for now:

- **Community skill submissions** are not accepted because this repository is the specification plus parser, not a skill directory.
- **Frontmatter support** stays out of scope because the whole point of this variant is to omit frontmatter entirely.
- **Sweeping architectural rewrites** are out of scope, so keep changes small and focused.

If you are unsure whether something fits, open a Discussion before writing the code.

## Development Setup

The parser and tests run under Deno, so use the following commands during development:

```bash
# Format, lint, and typecheck the source
deno task check

# Run the test suite
deno task test
```

The npm distribution is built with [unbuild](https://github.com/unjs/unbuild):

```bash
npm install
npm run build
```

## Submitting Changes

1. Fork the repository.
2. Create a branch off `main` for your work.
3. Make the change and verify it locally with `deno task check` and `deno task test`.
4. Open a pull request against `main`, describing what changed and why.

Keep each pull request focused on one logical change and link any related issues or discussions.

## AI-Assisted Contributions

Using an AI assistant (Claude, GPT, Copilot, agent frameworks, and so on) to help with a contribution is fine and often useful. Please disclose it in the pull request or issue description, along with a rough sense of how the tool was used (for example, "AI drafted the initial parser refactor; I reviewed and rewrote the error paths").

The following example disclosure line is enough:

> Parts of this PR were drafted with the help of Claude Code, then reviewed and edited manually.

Trivial fixes such as typos, whitespace, and dead links do not need a disclosure, while all other AI-assisted contributions should include one in the pull request or issue description.

Undisclosed AI-generated code makes review harder and wastes reviewer attention, and contributions that appear to skip disclosure may be closed without merge.

### What Helps a Review Go Smoothly

- Include **clear disclosure** whenever AI assistance was involved.
- Show **your own understanding** of every changed line, because you should be able to answer questions about it.
- Give **a short rationale** explaining why the change is needed.
- Add **tests or examples** demonstrating the new behavior or the regression the change fixes.

## License

By contributing, you agree that your contributions will be licensed under the [Apache License 2.0](./LICENSE) for code and specification files, and [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) for documentation.
