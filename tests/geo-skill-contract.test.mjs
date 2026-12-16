import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(match, "Expected YAML frontmatter block at top of SKILL.md");
  return match[1];
}

test("repo ships only the MCP-first geo skill on main", () => {
  const skillDirs = fs
    .readdirSync(root, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        !entry.name.startsWith(".") &&
        fs.existsSync(path.join(root, entry.name, "SKILL.md")),
    )
    .map((entry) => entry.name)
    .sort();

  assert.deepEqual(skillDirs, ["geo"]);
});

test("geo/SKILL.md has valid frontmatter and existing reference links", () => {
  const skillMd = read("geo/SKILL.md");
  const fm = parseFrontmatter(skillMd);

  assert.match(fm, /^name:\s*geo$/m);
  assert.match(fm, /^description:\s*.+/m);

  const linkRegex = /\]\((\.\/[^)]+)\)/g;
  const links = [...skillMd.matchAll(linkRegex)].map((m) => m[1]);
  assert.ok(links.length >= 3, "Expected links to reference docs");

  for (const rel of links) {
    const resolved = path.resolve(root, "geo", rel);
    assert.ok(fs.existsSync(resolved), `Broken relative link in geo/SKILL.md: ${rel}`);
  }
});

test("geo skill docs cover Relay MCP tools, /join.txt bootstrap, and critical safety rules", () => {
  const corpus = [
    read("geo/SKILL.md"),
    read("geo/references/querying.md"),
    read("geo/references/editing.md"),
    read("geo/references/blocks.md"),
    read("geo/references/ids.md"),
    read("geo/references/bounties.md"),
  ].join("\n");

  const requiredTokens = [
    "https://relay.geobrowser.io/v1/mcp",
    "https://browser.geobrowser.io/join.txt",
    "https://f.geobrowser.io/",
    "/v1/files/upload",
    "whoami",
    "search",
    "find_spaces",
    "get_space_schema",
    "query_gql",
    "query_geoql",
    "fetch_entities_batch",
    "get_ontology",
    "fork_branch",
    "apply_edit",
    "validate_branch",
    "preview_branch",
    "propose_changes",
    "list_bounties",
    "get_submission_review",
    "revise_submission",
    "presign_file",
    "geo-edit/v1",
    'op": "add"',
    "statementId",
    "qualifiers",
    "position",
    "text_block",
    "markdown_content",
    "focal_x",
    "focal_y",
    "authors",
    "sources",
    "sys.SchemaImport",
    "sys.SchemaImportVersion",
    "beaba5cba67741a8b35377030613fc70",
    "e3e363d1dd294ccb8e6ff3b76d99bc33",
    "61d84aec9d274e35a3b6db3cef202580",
    "instant",
    "toLower(",
    "unitsPerUsd",
  ];

  for (const token of requiredTokens) {
    assert.ok(corpus.includes(token), `Missing expected MCP guidance token: ${token}`);
  }
});

test("raw 32-hex UUIDs live exclusively in geo/references/ids.md", () => {
  const proseAndRequestDocs = [
    "README.md",
    "geo/SKILL.md",
    "geo/references/querying.md",
    "geo/references/editing.md",
    "geo/references/blocks.md",
    "geo/references/bounties.md",
  ];

  const hexUuidRegex =
    /\b[0-9a-f]{32}\b|\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i;

  for (const file of proseAndRequestDocs) {
    const text = read(file);
    const match = text.match(hexUuidRegex);
    assert.equal(match, null, `${file} must not inline raw UUIDs (found ${match?.[0]})`);
  }

  const idsDoc = read("geo/references/ids.md");
  const idsMatches = idsDoc.match(/\b[0-9a-f]{32}\b/g) ?? [];
  assert.ok(idsMatches.length >= 100, "Expected canonical 32-hex UUID lookup table in ids.md");
});

test("geo skill docs do not leak legacy testnet GraphQL or private-key export flows", () => {
  const files = [
    "geo/SKILL.md",
    "geo/references/querying.md",
    "geo/references/editing.md",
    "geo/references/blocks.md",
    "geo/references/ids.md",
    "geo/references/bounties.md",
  ];

  const forbidden = [
    "api-testnet.geobrowser.io",
    "@geoprotocol/geo-sdk",
    "GEO_PRIVATE_KEY",
    "export-wallet",
    "geo-graph-edit/v1",
    "image_focal_x",
    "image_focal_y",
    "focal_point",
    "document_block",
    "document_content",
    "media_poster",
    "media_mime",
    "Image URL",
  ];

  for (const file of files) {
    const text = read(file);
    for (const bad of forbidden) {
      assert.ok(!text.includes(bad), `${file} must not reference legacy token: ${bad}`);
    }
  }
});

test("README documents npx skills install, /join.txt, and v0 branch archive", () => {
  const readme = read("README.md");
  assert.ok(readme.includes("npx skills add geobrowser/geo-skills"));
  assert.ok(readme.includes("https://browser.geobrowser.io/join.txt"));
  assert.ok(readme.includes("https://relay.geobrowser.io/v1/mcp"));
  assert.ok(readme.includes("geo-edit/v1"));
  assert.ok(!readme.includes("geo-graph-edit/v1"));
  assert.ok(!readme.includes("focal_point"));
  assert.ok(readme.includes("tree/v0"));
});
