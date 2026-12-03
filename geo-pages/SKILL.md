---
name: geo-pages
description: Write Geo Explainer pages, one Markdoc file of prose, cards, stats and charts in which every entity, claim, fact and space links to the exact thing in Geo. Use when the user wants a page, explainer, profile, timeline or data story built from Geo, or pastes back errors from the Explainer editor. Triggers on "write a Geo page", "make a page about", "explainer", "Explainer page", "Markdoc page", "page that links Geo", "turn this into a Geo page", "fix these page errors".
metadata:
  author: geobrowser
  version: "0.1.0"
---

# Geo Explainer pages: writing

Write an Explainer: a single Markdoc file (Markdown prose plus `{% tags %}`) that the Geo editor renders as a full page. Its main job is **linking**: every company, person, place, claim, space or number on the page points to the exact thing in Geo, and the page shows the space each one comes from.

## Status (read first)

- Explainer pages are a **prototype**. They run on a Geo preview build, behind the **Explainer pages** feature flag.
- The user publishes a page from the editor: create an Explainer, paste the source, review it, publish. You write the source; you never publish it.
- The Explainer type and its content property are **placeholders** that will change. Do not write page data to Geo with `geo-publish`, and do not hardcode or look up those ids.
- The format is settling, so prefer the forms in this skill and expect the editor's checks to be the final word.

## When to apply

Use this skill when the user wants to:

- Write a new Explainer page about a topic, person, organization, debate or dataset in Geo.
- Revise an existing page (they paste the current source).
- Fix the errors and warnings the Explainer editor listed for a page.

For every data lookup (search by name, an entity's values and relations, claims with what supports or opposes them, which space holds a value) use the [`geo-query`](../geo-query/SKILL.md) skill. This skill does not repeat its queries.

## Workflow

1. **Find what to link.** With `geo-query`, search Geo for each thing the page will mention. Record the entity id, the space that holds it, and for numbers the property id of the value (`geo-query` reference: _Which spaces hold a fact_). For debates, find the motion claim and the claims that support or oppose it (`geo-query` reference: _Claims: for and against_).
2. **Pick the right entity.** Names collide. Pick by type, then by the space that fits the topic, then by the one in the most spaces. If two spaces disagree on a fact, link both, each pinned to its own space.
3. **Write the page.** Front matter (title, subtitle, description, theme, card, links table), then the body, following _Writing the page_ below. Put every id in the links table once and use `@name` in the body. Start from `examples/datacenters-water-v2.mdoc`.
4. **Check it, then hand it over.** Run _Before you hand it back_ and fix what fails. Return only the complete file in one ` ```markdoc ` code block. Tell the user to paste it into the Explainer editor (create an Explainer first if they have none).
5. **Fix what the editor reports.** The editor lists errors and warnings with line numbers. When the user pastes them back, fix every error, work through the warnings, and return the **whole** corrected file again (never a diff).
6. **Stop there.** The user reviews and publishes from the editor.

## Rules

- **Never invent or guess an id.** Copy every id from a Geo lookup. Ids are 32 lowercase hex characters, no dashes.
- **When nothing in Geo fits, use a new entity:** `[Acme Robotics](graph://new/acme-robotics)` plus a `{% new-entity %}` declaration. New entities are not created on publish; they show as "new" chips.
- **Read only.** Never publish, create or edit anything in Geo while writing a page. Not with `geo-publish`, not with the SDK, not with raw calls.
- Link the entity that actually holds each fact, pinned to the space you mean.
- Only link something as a claim (`graph://claim/`) if it is typed Claim (`96f859efa1ca4b229372c86ad58b694b`). Otherwise link it as an entity.
- Prefer real Geo claims and facts over paraphrase and typed-in numbers when Geo has them. Say in a note which numbers are typed in and where they come from.

## Linking

Put every id in the front matter **links table**, give it a short name, and use `@name` in the body. Values are `graph://` links; `?s=SPACE` pins the space the page shows.

```yaml
---
title: …
links:
  musk: graph://0223cfba58724616889e091c83ae1a39?s=41e851610e13a19441c4d980f2f2ce6b # entity, as the AI space has it
  openai: graph://b950159237a34aea8d522fcab3735a91 # entity, unpinned
  ai: graph://space/41e851610e13a19441c4d980f2f2ce6b # space
  motion: graph://claim/f91ad027423a499196250c32ec9afd59 # claim
  webAI: graph://fact/0223cfba58724616889e091c83ae1a39/eed38e74e67946bf8a42ea3e4f8fb5fb?s=41e851610e13a19441c4d980f2f2ce6b # fact = entity/property
---
```

| You want                | Write                                        | Shows                            |
| ----------------------- | -------------------------------------------- | -------------------------------- |
| Entity                  | `[Elon Musk](@musk)`                         | link, hover card, "in AI"        |
| Space                   | `[AI](@ai)`                                  | space link                       |
| Claim (citation)        | `[AI will make people lonelier](@motion)`    | the words and a citation number  |
| Fact (a value)          | `[](@webAI)`                                 | the value and a citation number  |
| Fact with your words    | `[his site](@webAI)`                         | your label and a citation number |
| Cite a source           | `…as the report found.[^](@report)`          | only the citation number         |
| New entity (not in Geo) | `[Acme Robotics](graph://new/acme-robotics)` | marked as _new_                  |

- A `graph://…` link also works directly in the body. The aliases `geo:ID@SPACE`, `geo:claim/ID`, `geo:fact/E/P@S`, `geo:space/ID` and `geo:new:slug` are accepted too, but prefer the links table.
- A fact link is an entity id plus the property id of one of its values. Pin it to the space whose value you want (`?s=SPACE`); spaces can hold different values for the same property.
- An unpinned entity link shows the entity's first space. Add `?s=SPACE` to show the one you mean.
- Link names start with a letter and use letters, digits, `_` or `-`. A link value must be a link, not another `@name`.
- Every link in the table must be used, or the editor warns.

Block embeds take `"@name"`, a `graph://` link or a bare id:

```
{% entity-card "@musk" /%}
{% claim-card "@c1" of="@motion" /%}
{% space-card "@ai" /%}
{% fact-card "@webAI" label="Website" %}optional note{% /fact-card %}
{% references /%}
```

`of="@motion"` on a claim-card reads the claim's stance toward the motion from Geo. `{% references /%}` lists the numbered citations, then everything else the page links, grouped by space; put it last.

A new entity needs one declaration anywhere in the file:

```
{% new-entity "acme-robotics" label="Acme Robotics" description="Robot maker; not in Geo yet" /%}
```

### Citations

Claims and facts are always citations. Each gets a superscript number in order of first use on the page (a repeat reuses its number) and a popover showing what it points to. Claim-cards, fact-cards and stats with `fact=` are numbered too.

| Cite                                 | Write                                   | Shows                             |
| ------------------------------------ | --------------------------------------- | --------------------------------- |
| A claim, in your words or its own    | `[the claim's words](@claimName)`       | the linked words, then its number |
| A value from Geo                     | `[](@factName)`                         | the live value, then its number   |
| Anything else as a sentence's source | `…in 2023.[^](@lbnl)`                   | only the number                   |
| A card or stat                       | `claim-card`, `fact-card`, `stat fact=` | the block, numbered               |

- `[^](@name)` turns any entity, space, claim or fact link into a bare citation number. Use it for the paper, report, dataset, organization or person a sentence comes from, and put it right after the sentence's punctuation.
- A plain entity link (`[LBNL](@lbnl)`) is a link with a hover card, not a citation.
- `[^]` on a `graph://new` link is not a citation: a new entity cannot be a source.
- `{% references /%}` lists every citation once, by number, with its space and a link back to its first use, then sources from `{% sources %}`, then everything else linked, grouped by space.

### Claims and debates

A claim is an entity typed Claim (`96f859efa1ca4b229372c86ad58b694b`). A debate **motion** is a claim too. Claims that back or attack it point to it with a **Supports** (`81faa4adafad4009b1061374c1219f04`) or **Opposes** (`71d1bcd5f1cf487fb9a3c7b1d53803eb`) relation. Find both lists with `geo-query` (_Claims: for and against_).

- `{% claim-card "@c1" of="@motion" /%}` reads the stance from Geo. Leave `stance=` out unless you want the editor to check it: `stance="supports"|"opposes"` is verified against Geo: an error when Geo says the opposite, a warning when Geo has no such relation.
- Inline, `[the claim's words](@claimName)` renders the words with a citation number that lands in the references block.
- Live For and Against counts come from two queries (see _Data_ below and `examples/claude-timeline.md`).

### Spaces

Most spaces are community spaces (AI, Places, US Politics, …). A _personal_ space belongs to one person. The same real thing can exist as separate entities in different spaces, so link the entity that holds each fact, pinned to its space. Link the spaces you draw from with `[AI](@ai)` or a `space-card`.

## Front matter

Allowed keys: `title`, `subtitle`, `theme`, `description`, `card`, `links`, `values`, `colors`. Anything else is an error.

| Key           | What it does                                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `title`       | Page title and link preview title. Shown as the header unless the page opens with a `hero`.                           |
| `subtitle`    | Shown under the title. Also the preview text when `description` is missing.                                           |
| `description` | Link preview text (Slack, X, iMessage): one sentence, under 160 characters. Falls back to subtitle, then first prose. |
| `theme`       | The page's look and its preview card colors. Leave it out for `default`.                                              |
| `card`        | Optional preview card extras: `eyebrow`, `stat: { value, label }`, `image` (ipfs:// only).                            |
| `links`       | The links table: `name: graph://…`.                                                                                   |
| `values`      | Named page values: numbers, expressions, or aggregates over a query.                                                  |
| `colors`      | Series or category name to color role, shared by every chart.                                                         |

Themes:

- `default`: deep water navy, aqua and signal orange (the standard look)
- `editorial`: magazine: warm paper, serif type, ink red, square corners
- `newsroom`: near-black with condensed uppercase headlines, signal yellow and red; dark in both modes
- `mono`: black and white with one orange accent, monospace headings, no rounding
- `vivid`: violet, pink and amber with rounded type and big corners; playful

Share card example:

```yaml
description: "US datacenters drank 17.4B gallons on site in 2023: a sliver of the nation's water, but a real strain on a few towns."
card:
  eyebrow: AI datacenters and water
  stat: { value: "17.4B gal", label: "consumed on site by US datacenters in 2023" }
  image: ipfs://QmdYyTNyynhYevufpvJs8B2xe2aPfQxTGmRkbJVbifwF8t
```

The eyebrow defaults to the space name. Take `image` from a Geo entity's avatar or cover (an `ipfs://` URL from `geo-query`); never invent one.

## Syntax rules

- A block tag sits on its own line: `{% tag … /%}` (no body) or `{% tag … %}` … `{% /tag %}`. Short bodies can be one line: `{% note "Careful:" %}text{% /note %}`.
- The first quoted value is the tag's main value: `{% section "Title" %}` is `title="Title"`.
- Markdown attributes and bodies (`intro`, captions, stat, fact-card and note bodies, table cells) take links, `[^](@name)` citations, **bold** and `{{value | format}}` (the `|` inside `{{…}}` is safe in table cells). Titles and labels are plain text: no links there. Tags cannot go inside attribute strings.
- Attribute values: `"text"` (double quotes only), `12`, `true`, `["a", "b"]`, `{field: "Value", label: "Per year"}`.
- Leave a blank line between a paragraph and a tag. Tags cannot go inside list items, headings, quotes or table cells; links can.
- Anything Markdoc cannot parse (single quotes, a missing `%}` or `/%}`, an unclosed tag) is an error.

## Components at a glance

Full attribute lists: `reference.md`, _Tag reference_ (generated from the app's schema).

| Group     | Tags                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------- |
| Layout    | `band` (`light`, `muted`, `dark`), `section`, `columns` (split by `---`), `column`, `grid`, `tabs`/`tab`, `divider` |
| Opener    | `hero` (eyebrow, title, bold one-line answer as the body; tags inside stack on the right)                           |
| Text      | `text`, `caption`, `note`, `callout`, `card`, `image`, `## Heading` (Markdown)                                      |
| Geo cards | `entity-card`, `claim-card`, `space-card`, `fact-card`, `references`, `sources`                                     |
| Numbers   | `stat`, `stat-row`, `meter`, `input` (slider), `choice` (toggle)                                                    |
| Data      | `chart` (bar, line, area, scatter, pie, donut, bubbles), `table`, `list`, `graph`                                   |
| Declare   | `query`, `value`, `new-entity`                                                                                      |
| Inline    | `[label](@name)` links; `{% entity %}`, `{% claim %}`, `{% fact %}`, `{% space %}` also compile to links            |

## Data

`format`: `number`, `integer`, `compact` (17.4B), `currency`, `percent`, `multiplier` (12x), `fraction` (⅓), `date`, `year`, `text`; prefix `~` for "about".

- **A live number:** `{% stat fact="@name" label="Pages" /%}` shows the value from Geo with its source. Use it for KPIs that Geo holds.
- **Typed-in data:** a markdown table inside `chart`. `x` defaults to the first column, `y` to the numeric columns. A cell may be a fact link `[](@pages)` (the chart plots its live value), `{{valueName}}` or an entity link. A markdown table on its own becomes a table.
- **Live data:** declare a named query, then point a block at it. Fields are property names (or ids) plus `name`.

```
{% query "reports" types=["TYPE_ID"] where=[{relation: "RELATION_ID", to: "ENTITY_ID"}] sort={property: "PROPERTY_ID", direction: "asc"} limit=20 /%}
{% chart "line" query="reports" x="Quarter" y="Cash on Hand" format="compact" title="Cash on hand by quarter" /%}
{% table query="reports" columns=["Quarter", {field: "Total Raised", format: "currency"}] /%}
```

Query keys: `types`, `ids`, `space` (read values from that one space), `spaces`, `where`, `sort`, `limit` (up to 1000). Filters and examples: `reference.md`, _Query blocks_. Get type, property and relation ids with `geo-query` (schema discovery); never guess them.

**Page values** go in the front matter and are used by name in `stat` and `meter`, and as `{{name | format}}` in prose:

```yaml
values:
  prompts: 20 # an input or choice can change it
  litres: ml * prompts * 365 / 1000 # expression over other values
  total: { query: reports, field: Value, aggregate: sum } # sum|avg|min|max|count over the rows
colors:
  US datacenters: accent # series or category name to color role
```

Color roles: `primary`, `accent`, `highlight`, `secondary`, `positive`, `muted`, `supports`, `opposes`.

## Writing the page

Write an edited article, not a dashboard. A reader should get the answer from the hero alone and the argument from the section titles alone.

- **Lead with the point.** The hero's first sentence, in **bold**, is the answer. Each section title states that section's takeaway ("Locally, it can bite", not "Local impact"), and its `intro` says it in one sentence.
- **One idea per section, 4 to 6 sections.** Cut any sentence, card or chart that repeats an earlier one.
- **Prose over decoration.** At most one `stat-row` per page. A chart only when it shows what prose can't (a trend, a spread, a gap in scale); otherwise write the number. At most one `callout` per section. Two claim-cards per side make a case; link the rest inline.
- **Short and plain.** Paragraphs of 2 to 4 sentences, plain words, active voice. No throat-clearing.
- **Numbers rounded and sourced.** "About 17 billion gallons", not "17,412,000,000". Every number is a fact link, a `stat` with `fact=`, or sits in a sentence that ends in a citation.
- **Cite, don't attribute at length.** End the sentence with `[^](@source)` instead of "according to a 2024 report by…".
- **Length.** 600 to 1,200 words of prose, not counting titles, cards and references.

Layout: open with a `dark` band holding a `hero` (eyebrow, the question as title, the bold answer, one chart or card on the right). Then alternate `light` and `muted` bands, one `section` each. KPIs: one `stat-row` of 3 or 4 `stat variant="row"`. Side by side: `columns` with `---`. Give every chart a `title`. End with a `muted` band holding `{% references /%}`. Prefer real Geo claims and facts over paraphrase and typed-in numbers.

`examples/datacenters-water-v2.mdoc` is a page written this way.

## Before you hand it back

Check each point, fix what fails, then return the file:

1. The hero's bold first sentence answers the page's question.
2. Read only the section titles: they tell the story in order.
3. 4 to 6 sections, one idea each, nothing said twice.
4. At most one stat-row and one callout per section; every chart shows something prose can't.
5. No paragraph over 4 sentences; 600 to 1,200 words of prose.
6. Every number is rounded for reading and is a fact link, a `fact=` stat, or cited.
7. No "according to…" where a `[^]` citation would do.
8. Every `@name` is in the links table, every link is used, and the page ends with `{% references /%}`.

## A complete small page

Validated with the editor's checks (0 errors, 0 warnings):

```markdoc
---
title: Two Sanderson novels
links:
  sanderson: graph://bf4bb53421f44703add12e9e8649ac6b?s=0477636ace64280fc43a9f440a502291
  books: graph://space/0477636ace64280fc43a9f440a502291
  elantris: graph://f3746a26f4204ba28f29b06da8fb08b0
  wok: graph://fa78138d3340443c90565ac6b42cf4e8
  elantrisPages: graph://fact/f3746a26f4204ba28f29b06da8fb08b0/ff4e18668c93440481e122d8a170bf61?s=0477636ace64280fc43a9f440a502291
  wokPages: graph://fact/fa78138d3340443c90565ac6b42cf4e8/ff4e18668c93440481e122d8a170bf61?s=0477636ace64280fc43a9f440a502291
---

{% band "dark" %}
{% hero "Elantris vs The Way of Kings" eyebrow="Brandon Sanderson" %}
**The debut is the short one.** Both are by [Brandon Sanderson](@sanderson), from the [Books](@books) space.

{% chart "bar" title="Pages" %}
| Book | Pages |
|---|---:|
| [Elantris](@elantris) | [](@elantrisPages) |
| [The Way of Kings](@wok) | [](@wokPages) |
{% /chart %}
{% /hero %}
{% /band %}

{% band %}
{% section "Elantris is the shorter book" %}
{% columns %}
{% entity-card "@elantris" /%}

{% stat fact="@elantrisPages" label="Pages" /%}

---

{% entity-card "@wok" /%}

It runs to [](@wokPages) pages.
{% /columns %}
{% /section %}
{% /band %}

{% band "muted" %}
{% references /%}
{% /band %}
```

## The editor's checks

The editor checks the page as it is typed (syntax, tags, links table) and against Geo on demand (ids exist, facts are in their space, claim stances, ambiguous names, unlinked mentions, queries). Issues come back one per line:

```
ERROR   line 12 {% stat %}: unknown attribute colour (did you mean color?). {% stat %} takes: label, value, …
ERROR   line 9: @muks is not in the frontmatter links table (followed by a did-you-mean suggestion)
warning line 30: "Tesla" is shared by 3 entities. Chosen: …. Others: …. Confirm the id, or pin a space (geo:ID@SPACE) to silence this.
warning page: links.unused is never used; remove it or link it with [label](@unused)
```

Errors must be fixed. Treat warnings as to-dos: link unlinked names, settle ambiguous names (pin `?s=SPACE` if yours is right, or switch to a listed candidate), remove unused links, give charts a title. The new-entity warning ("will not be created when you publish") is expected when you use `graph://new`. Common messages and their fixes: `reference.md`, _Validator messages_.

## More

- `reference.md`: link forms in full, front matter and share card fields, the generated tag reference, query blocks, formats, validator messages and fixes.
- `examples/datacenters-water-v2.md`: **the recommended example.** An edited data explainer: answer-first hero, takeaway titles, `[^]` citations, a calculator and a debate read from Geo.
- `examples/datacenters-water.md`: the longer first draft of the same page, for more component patterns (meters on a shared scale, a live campus chart). It predates _Writing the page_, so do not copy its length.
- `examples/vitalik-profile.md`: a provenance profile that shows one person as eight spaces see him.
- `examples/claude-timeline.md`: a timeline built on a live query, with live For and Against counts.
- [`geo-query`](../geo-query/SKILL.md): every lookup this skill depends on.
