# Contributing to `geo-skills`

## Philosophy

Skills in this repo are **MCP-first** and target the live Geo Relay MCP gateway (`https://relay.geobrowser.io/v1/mcp`) and Geo Browser (`https://browser.geobrowser.io`).

- Keep `SKILL.md` concise and high-signal so agents can load it cleanly without blowing up context.
- Put deep payload examples, edge cases, and step-by-step workflows in `references/*.md`.
- Keep tool names, parameter names, endpoints, and safety rules in sync with Geo Relay (`mcp_routes.zig`) and `https://browser.geobrowser.io/join.txt`.
- Do not add legacy testnet GraphQL (`api-testnet.geobrowser.io`) or private-key-export (`GEO_PRIVATE_KEY`) flows to `main` — those live on the `v0` branch.

## Checks

Before opening a PR, run:

```bash
bun install --frozen-lockfile
bun run test
bun run fmt:check
```

To auto-format Markdown, JSON, and JS files:

```bash
bun run fmt
```
