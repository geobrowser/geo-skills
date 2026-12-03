# geo-skills

Skills for AI coding agents (Claude Code, Cursor, Pi.dev, Copilot, Cline, …) to query and publish data to the [Geo](https://www.geobrowser.io) decentralized knowledge graph.

## What's here

| Skill                                   | Purpose                                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [`geo-query`](./geo-query/SKILL.md)     | Query the Geo knowledge graph via GraphQL — look up entities, search by type, paginate, discover schemas.                |
| [`geo-publish`](./geo-publish/SKILL.md) | Publish entities and relations via `@geoprotocol/geo-sdk` — create, update, delete, submit to personal or DAO spaces.    |
| [`geo-pages`](./geo-pages/SKILL.md)     | Write Geo Explainer pages (Markdoc) that link entities, claims, facts and spaces. Draft: the page format is a prototype. |

Each skill ships with a compact `SKILL.md`, a deep `reference.md`, and worked `examples/` (for `geo-pages`, validated `.mdoc` pages).

## Install

### Cross-harness install via `npx skills`

If you use [skills.sh](https://skills.sh), one command installs all the skills into whichever harness you have:

```bash
npx skills add geobrowser/geo-skills
# or a single skill:
npx skills add geobrowser/geo-skills --skill geo-query
```

### Claude Code — direct

Symlink (or copy) any skill folder into your Claude Code skills directory:

```bash
# per-user, all projects
ln -s "$(pwd)/geo-query"   ~/.claude/skills/geo-query
ln -s "$(pwd)/geo-publish" ~/.claude/skills/geo-publish
ln -s "$(pwd)/geo-pages"   ~/.claude/skills/geo-pages

# or per-project (commit to the repo you want them loaded in)
mkdir -p .claude/skills
cp -r /path/to/geo-skills/geo-query   .claude/skills/
cp -r /path/to/geo-skills/geo-publish .claude/skills/
cp -r /path/to/geo-skills/geo-pages   .claude/skills/
```

Claude Code will activate the skill when its `description` / trigger phrases match the user's prompt.

### Pi.dev — direct from git

```bash
pi install git:github.com/geobrowser/geo-skills
```

Pi.dev treats each `SKILL.md` folder as a capability package.

### Cursor / Copilot — manual

Both harnesses read markdown instruction files. The simplest path: symlink or copy `geo-query/SKILL.md`, `geo-publish/SKILL.md` and `geo-pages/SKILL.md` into the location your harness expects (`.cursor/rules/*.mdc`, `.github/copilot-instructions.md`, etc.). Strip the frontmatter that your harness doesn't recognize; the body content is portable.

## Prerequisites

- **Reads (`geo-query`)**: none — the testnet GraphQL endpoint is public.
- **Writes (`geo-publish`)**:
  - `GEO_PRIVATE_KEY` — [export from geobrowser.io](https://www.geobrowser.io/export-wallet) and keep it in a protected, gitignored env file.
  - Node 20.6+ or Bun. Shipped CLIs use the skill's frozen dependencies; custom scripts install exact `@geoprotocol/geo-sdk@0.20.1` and direct `viem` locally.
  - To propose to a DAO space, your wallet must be an editor of that space.
- **Pages (`geo-pages`)**: install `geo-query` too (every lookup goes through it). Pages are written, not published: the user pastes the Markdoc into the Explainer editor, a prototype on a Geo preview build behind the Explainer pages feature flag, and publishes from there. `geo-pages` never writes to Geo.

## License

[MIT License](./LICENSE)
