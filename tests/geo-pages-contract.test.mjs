import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const pagesRoot = resolve(repositoryRoot, "geo-pages");
const examplesRoot = resolve(pagesRoot, "examples");

test("geo-pages declares its name and points lookups at geo-query", async () => {
  const skill = await readFile(resolve(pagesRoot, "SKILL.md"), "utf8");

  assert.match(skill, /^---\nname: geo-pages\n/);
  assert.match(skill, /\.\.\/geo-query\/SKILL\.md/);
  assert.match(skill, /Explainer pages\*\* feature flag/);
  assert.match(skill, /Never invent or guess an id/);
  assert.match(skill, /graph:\/\/new\//);
});

test("geo-pages carries the app's writing guide, checklist and citation forms", async () => {
  const skill = await readFile(resolve(pagesRoot, "SKILL.md"), "utf8");
  const reference = await readFile(resolve(pagesRoot, "reference.md"), "utf8");

  assert.match(skill, /^## Writing the page$/m);
  assert.match(skill, /^## Before you hand it back$/m);
  assert.match(skill, /600 to 1,200 words/);
  assert.ok(skill.includes("[^](@"), "SKILL.md does not show the [^](@name) citation");
  assert.ok(
    skill.includes("examples/datacenters-water-v2.mdoc"),
    "SKILL.md does not recommend the v2 example",
  );
  assert.match(reference, /^## Citations$/m);
});

test("geo-pages documents every link form", async () => {
  const reference = await readFile(resolve(pagesRoot, "reference.md"), "utf8");

  for (const form of [
    "graph://ID?s=SPACE",
    "graph://space/ID",
    "graph://claim/ID",
    "graph://fact/ENTITY/PROPERTY?s=SPACE",
    "graph://new/slug",
  ]) {
    assert.ok(reference.includes(form), `reference.md is missing ${form}`);
  }
});

test("every geo-pages example page has an intro, and every intro has a page", async () => {
  const files = await readdir(examplesRoot);
  const pages = files.filter((f) => f.endsWith(".mdoc")).map((f) => f.slice(0, -5));
  const intros = files.filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));

  assert.ok(pages.length >= 2, "expected at least two example pages");
  assert.deepEqual(pages.sort(), intros.sort());

  for (const page of pages) {
    const intro = await readFile(resolve(examplesRoot, `${page}.md`), "utf8");
    assert.ok(intro.includes(`(./${page}.mdoc)`), `${page}.md does not link its page`);
  }
});

test("geo-pages examples never write to Geo", async () => {
  const files = (await readdir(examplesRoot)).filter((f) => f.endsWith(".mdoc"));

  for (const file of files) {
    const source = await readFile(resolve(examplesRoot, file), "utf8");
    assert.match(source, /^---\ntitle: /, `${file} has no front matter title`);
    assert.match(source, /\{% references \/%\}/, `${file} has no references block`);
    assert.doesNotMatch(source, /geo-sdk|GEO_PRIVATE_KEY/, `${file} mentions publishing`);
  }
});
