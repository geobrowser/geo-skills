# geo-skills

MCP-first skill for AI coding agents (Claude Code, Codex, Cursor, Antigravity, Gemini CLI, Pi.dev, Copilot, …) to query, edit, and fulfill bounties on the [Geo](https://browser.geobrowser.io) open knowledge graph via the Geo Relay MCP gateway (`https://relay.geobrowser.io/v1/mcp`).

> **Just want to connect an agent right now?** You don't need to install anything first — tell your agent:
>
> `Read https://browser.geobrowser.io/join.txt and connect to Geo.`
>
> Installing this skill gives your agent the full Geo querying, editing, media upload, QA, and bounty workflow in every future session after you connect.

## What's here

| Skill                   | Purpose                                                                                                                                                                                                                                                                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`geo`](./geo/SKILL.md) | Query the Geo knowledge graph (`search`, `find_spaces`, `query_gql`, `query_geoql`, `fetch_entities_batch`), edit safely on draft branches (`get_space_schema`, `apply_edit`, R2 media uploads), and fulfill Geo Bounties (`list_bounties`, `validate_branch`, `preview_branch`, `propose_changes`, `get_submission_review`, `revise_submission`). |

The skill ships with a compact [`SKILL.md`](./geo/SKILL.md) and focused guides in [`geo/references/`](./geo/references/):

- [`querying.md`](./geo/references/querying.md) — 2-turn read pattern, ISO GQL (`toLower()`), GeoQL, batch hydration, schema discovery
- [`editing.md`](./geo/references/editing.md) — `geo-edit/v1`, UUIDv4 / `$handle` identity rules, `sys.SchemaImport` schema pinning, `op: "add"` / `statementId` safety, `valueType`s, `qualifiers`, preconditions, BLAKE3 blob uploads
- [`blocks.md`](./geo/references/blocks.md) — GRC-20 content-addressed assets (`content` BLAKE3), `blocks` / `tabs`, `text_block` + `markdown_content`, `position` ordering, `focal_x` / `focal_y` framing qualifiers, `authors` / `sources`, embeds, and Data Blocks / Views
- [`ids.md`](./geo/references/ids.md) — authoritative 32-hex UUIDv4 lookup tables for canonical spaces, protocol atoms, blocks, assets, source kinds, and layouts
- [`bounties.md`](./geo/references/bounties.md) — bounty briefs, branch QA, 1-call `propose_changes`, automated review polling, and in-place revisions

## Install

### Cross-harness install via `npx skills`

If you use [skills.sh](https://skills.sh), one command installs the skill into whichever harness you use:

```bash
npx skills add geobrowser/geo-skills
```

### Claude Code — direct

Symlink (or copy) the skill folder into your Claude Code skills directory:

```bash
# per-user, all projects
ln -s "$(pwd)/geo" ~/.claude/skills/geo

# or per-project (commit to the repo you want it loaded in)
mkdir -p .claude/skills
cp -r /path/to/geo-skills/geo .claude/skills/
```

### Pi.dev — direct from git

```bash
pi install git:github.com/geobrowser/geo-skills
```

### Cursor / Copilot / other harnesses

Copy or symlink [`geo/SKILL.md`](./geo/SKILL.md) (and [`geo/references/`](./geo/references/)) into your harness's rules or skills directory.

## Prerequisites

- **MCP Connection:** Connect to `https://relay.geobrowser.io/v1/mcp` using the guided device-approval flow in [`https://browser.geobrowser.io/join.txt`](https://browser.geobrowser.io/join.txt) (or manage revocable keys at `https://browser.geobrowser.io/settings/agents`).
- No local wallet private key export or SDK install is required.

## Legacy v0 skills (testnet GraphQL / SDK 0.20.1)

The previous `geo-query` (testnet GraphQL) and `geo-publish` (`@geoprotocol/geo-sdk@0.20.1` + Contracts V2) skills are preserved on the [`v0` branch](https://github.com/geobrowser/geo-skills/tree/v0).

## Development

```bash
bun install --frozen-lockfile
bun run test
bun run fmt:check
```

## License

MIT. See [LICENSE](./LICENSE).
