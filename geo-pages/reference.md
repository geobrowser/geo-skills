# geo-pages: Reference

Deep reference for writing Geo Explainer pages. Start with `SKILL.md`; come here for exact attributes, query syntax and validator messages. All data lookups (search, values per space, claims and stance) are in the [`geo-query`](../geo-query/SKILL.md) skill.

Explainer pages are a prototype on a Geo preview build behind the **Explainer pages** feature flag. The user creates an Explainer, pastes the source into the editor, reviews and publishes it. The page type and content property are placeholders that will change: never write page data with `geo-publish` and never hardcode their ids. The format is still settling; the editor's checks are authoritative.

## Contents

- Link forms
- Citations
- Links table
- Front matter
- Tag reference (generated)
- Declaration and inline tags
- Query blocks
- Page values and colors
- Formats
- Validator messages
- Finding ids with geo-query

## Link forms

| Kind       | Canonical form                         | Aliases (also accepted)          | In the body                                                                   |
| ---------- | -------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------- |
| Entity     | `graph://ID` or `graph://ID?s=SPACE`   | `geo:ID`, `geo:ID@SPACE`         | `[label](@name)`: link, hover card, space                                     |
| Space      | `graph://space/ID`                     | `geo:space/ID`                   | `[label](@name)`: space link                                                  |
| Claim      | `graph://claim/ID`                     | `geo:claim/ID`                   | `[the words](@name)`: words plus a citation number                            |
| Fact       | `graph://fact/ENTITY/PROPERTY?s=SPACE` | `geo:fact/ENTITY/PROPERTY@SPACE` | `[](@name)` shows the value; `[label](@name)` shows your words; both numbered |
| New entity | `graph://new/slug`                     | `geo:new:slug`                   | `[Name](graph://new/slug)`: a "new" chip                                      |

- Ids are 32 hex characters. Dashed ids are accepted and normalized to dashless lowercase; write them dashless.
- `?s=SPACE` (or `@SPACE`) pins the space on entity and fact links. On claim, space and new links a pin has no effect.
- A slug for a new entity is lowercase letters, digits and `-` (`acme-robotics`).
- Block tags and attributes take `"@name"`, a `graph://` link or a bare id. Attributes that hold references: `entity`, `claim`, `of`, `space`, `fact`, and inside queries `to`, `row`, `types`, `type`, `property`, `relation`, `from`. A claim link is accepted where an entity is expected and the other way round; a space link only where a space is expected.
- `https://` links are ordinary web links.

## Citations

Which links are numbered citations, as the app decides it:

| Link or block                                    | Citation?                     |
| ------------------------------------------------ | ----------------------------- |
| Claim link `[words](@claim)` or `[](@claim)`     | always                        |
| Fact link `[](@fact)` or `[label](@fact)`        | always                        |
| `claim-card`, `fact-card`, `stat fact="@fact"`   | always                        |
| Any entity, space, claim or fact as `[^](@name)` | always; shows only the number |
| Entity or space link with a label                | no: a link with a hover card  |
| `graph://new/slug`, with any label               | no                            |

- Numbers follow first use, reading the page from top to bottom (inside a block: its text first, then the block's own claim or fact). A repeat keeps its first number, so citing the same source twice shows the same number.
- Hover, focus or tap on a number opens a popover with what it points to; the number links to its entry in the references block.
- `[^](@name)` goes right after the sentence it supports, outside the punctuation: `…in 2023.[^](@lbnl)`. It works anywhere links do: prose, `intro`, stat and card bodies, captions, table cells.
- Use `[^]` for the paper, report, dataset, organization or person a sentence comes from, instead of "according to a 2024 report by…".
- `{% references /%}` lists every citation once, numbered, with its space and a link back to its first use; then publication sources from `{% sources %}`; then everything else linked, grouped by space. A page has one such block; put it last.

## Links table

```yaml
links:
  # spaces
  ai: graph://space/41e851610e13a19441c4d980f2f2ce6b
  # entities, pinned to the space whose view the page shows
  vitalik: graph://41071c4924746bf3a85131ea69b57b20?s=c9f267dcb0d270718c2a3c45a64afd32
  vitalikPod: graph://41071c4924746bf3a85131ea69b57b20?s=b5a31f8182b042437ede0f84ee02f104
  # claims
  overvalued: graph://claim/6aafc0e61598bd1699a4dbfbdccca3fd
  # facts: entity / property, pinned to a space
  opus55Date: graph://fact/f903e72d835212333ddc407b8bbcd41c/1170c5a68a015fb2addc44382fe7d0f5?s=41e851610e13a19441c4d980f2f2ce6b
```

- One entry per thing; the same entity pinned to two spaces gets two names (above: `vitalik`, `vitalikPod`).
- Names start with a letter and use letters, digits, `_` or `-`.
- A value is a link, never another `@name`.
- Every name must be used somewhere on the page (warning otherwise). Comments (`#`) are fine.

## Front matter

Allowed keys: `title`, `subtitle`, `theme`, `description`, `card`, `links`, `values`, `colors`. Any other key is an error.

### title, subtitle, description

- `title` and `subtitle` show as the page header unless the page opens with a `hero` (then the hero is the headline). `title` is also the link preview title.
- Link previews use `description`: one sentence, under 160 characters (longer text is cut at a word with an ellipsis). Without it they use `subtitle`, then the first prose paragraph. `description` must be text; quote it when it contains a colon.

### theme

| Theme       | Look                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------- |
| `default`   | deep water navy, aqua and signal orange (the standard look)                              |
| `editorial` | magazine: warm paper, serif type, ink red, square corners                                |
| `newsroom`  | near-black with condensed uppercase headlines, signal yellow and red; dark in both modes |
| `mono`      | black and white with one orange accent, monospace headings, no rounding                  |
| `vivid`     | violet, pink and amber with rounded type and big corners; playful                        |

Leave `theme` out for `default`. An unknown name is an error with a suggestion. The link preview card takes the theme's dark band colors.

### card (share card)

```yaml
card:
  eyebrow: Timeline · 2023–2026
  stat: { value: "10x", label: "bigger context window since 2023" }
  image: ipfs://QmY1cCoro6FfELWQ7WNaqkDRbmGEEMUm5qN2C4583r5uPq
```

| Field        | Rules                                                                                                                             |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `eyebrow`    | Text. A kicker above the title. Default: the space name.                                                                          |
| `stat.value` | Required when `stat` is given. Text or a number: `"4.2 GW"`, `"17.4B gal"`.                                                       |
| `stat.label` | Optional text under the number.                                                                                                   |
| `image`      | `ipfs://…` only (an `https://` URL is accepted but not drawn). Use an image Geo already has, such as an entity's avatar or cover. |

Other keys under `card` or `card.stat` are warnings. Card problems never block the page.

## Tag reference (generated)

Generated from the app's runtime schema (the same text the editor's "Copy prompt for your AI" button produces), regenerated December 2026 after numbered citations landed. "Body" says what goes between the opening and closing tag. The list is verbatim except for backticks around one `expr` example, so Markdown does not read its `*` as emphasis.

- `band` "light|muted|dark": Full-bleed horizontal band. tone: light (white) | muted (pale blue-grey) | dark (navy, text turns light). Body: tags and prose.
- `section` "title": Titled section. intro is markdown (kept to ~70ch). accent = color of a bar down the left (e.g. "orange" for a warning section). rule = 2px rule under the title. Attributes: intro, accent, rule (true|false). Body: tags and prose.
- `columns`: Side-by-side columns; children are Column. widths relative, e.g. [45,55]. Attributes: widths, gap (sm|md|lg), align (start|center). Body: columns split by a `---` line.
- `column`: One column inside Columns. Body: tags and prose.
- `grid` "columns": Equal-width grid (2-4 columns typical). Body: tags and prose.
- `card` "title": Card. variant: surface (pale, borderless; default) | outline | rule (no box, colored 2px rule on top). index adds "1." before the title. Attributes: index, variant (surface|outline|rule), color. Body: tags and prose.
- `tabs`: Tabbed panels; children are Tab. Body: tags and prose.
- `tab` "label": One tab inside Tabs. Body: tags and prose.
- `callout` "title": Highlighted note box. text is markdown. Attributes: tone (info|note|success|warning|danger), text. Body: tags and prose.
- `hero` "title": Page opener: eyebrow pill, big title, lede (markdown; **bold** the verdict). Children go in a right-hand visual slot (chart, image, card). Put inside a dark Band for the gold-standard look. entity/image adds a picture (focus = crop point: top|face|center|bottom|"x% y%"); an image shows once per page, so a later card of the same entity drops its cover. Links in the title stay quiet (no underline). Attributes: eyebrow, image, entity, focus. Body: lede prose; tags inside stack on the right.
- `divider`: Horizontal rule. Body: none, close with `/%}`.
- `text`: Markdown paragraph(s). In any markdown text: [label](geo:ENTITY_ID) entity, [label](geo:ENTITY_ID@SPACE_ID) entity as seen in a space, [label](geo:space/SPACE_ID) space, [label](geo:claim/CLAIM_ID) claim citation, [label](geo:fact/ENTITY_ID/PROPERTY_ID) or …/PROPERTY_ID@SPACE_ID fact (empty label shows the value), [label](geo:new:slug) new entity. {{valueName | format}} inserts a page value. Attributes: size (sm|md|lg). Body: prose.
- `caption`: Muted small caption, e.g. under a chart (markdown). Body: prose.
- `note` "label": Muted note with a bold run-in label: "**label** text". Body: prose.
- `image` "src": Image from src url or an entity’s avatar/cover. focus = crop point (top|face|center|bottom|"x% y%"); fit contain shows the whole image. An image already shown earlier on the page is skipped. Attributes: entity, alt, height, focus, fit (cover|contain). Body: caption (markdown).
- `entity-card` "entity": Card for one entity (entity prop) or, with a query, a grid of cards (one per row). fields = extra properties to show. cover none = no picture; focus = crop point. The cover is dropped when the same picture is already on the page (e.g. in the Hero). Attributes: space, fields, columns, limit, cover (auto|none), focus, query. Body: none, close with `/%}`.
- `space-card` "space": Card for a space: image, name, description. Body: none, close with `/%}`.
- `claim-card` "claim": Claim block. Compact by default: statement, space, stance, evidence counts, with sources/supporting/opposing/topics behind a Details toggle (showEvidence true = shown open, false = none; max = items per list). stance (supports|opposes) is checked against Geo's Supports/Opposes relations toward `of` (a motion claim id) or, without `of`, toward the other claims on the page; with `of` and no stance, the stance is read from Geo. Attributes: of, showEvidence (true|false), stance (supports|opposes|neutral), max. Body: none, close with `/%}`.
- `fact-card` "fact": Big-number card for one fact (entity.property in a space) with label and provenance link. Attributes: entity, property, space, label, format, color. Body: prose.
- `references` "title": One quiet block at the end of the page: every Geo link (numbered in order of first use, so [n] citations land here) and any Sources, grouped by the space they come from. Shown expanded and compact by default (open: false collapses it to one summary line). A page shows only one such block: References and Sources merge. Attributes: include, open (true|false). Body: none, close with `/%}`.
- `sources` "title": Publication sources, shown inside the page's single references block (merged with References, grouped by space, expanded by default). With a query: the rows are the sources (name + Web URL + Publisher). Without: sources of every claim on the page and Sources relations of every queried row (from: all|claims|rows). items = hardcoded {label,url}; with items and no from, only the items are listed. Attributes: relation, from (all|claims|rows), items, open (true|false), query. Body: none, close with `/%}`.
- `stat` "value": KPI. Value from: value (number or expression over page values), low+high (range), fact {entity,property,space}, or field+aggregate over query rows. format compact→17.4B, multiplier→12x, fraction→⅓, percent, currency; "~" prefix = approximate. variant: plain | row (inside StatRow) | card. description is markdown. Attributes: label, low, high, fact, field, aggregate (count|sum|avg|min|max|median|distinct), format, unit, prefix, source, color, variant (plain|row|card), query. Body: prose.
- `stat-row`: Row of Stats with thin dividers and a dark rule on top (gold-standard KPI row). Attributes: rule (true|false). Body: tags and prose.
- `meter` "value": Proportion bar. value/max are numbers or expressions. Meters with the same scale name share one total (sum of their values) unless max is given. Attributes: max, scale, color, format. Body: label (markdown).
- `input` "name": Slider bound to a page value (name must be in values; its value is the default). Stats/Text/Meters using it recompute live. Attributes: label, min, max, step, format. Body: none, close with `/%}`.
- `choice` "name": Segmented toggle buttons that set a page value (name must be in values). Attributes: label, options. Body: none, close with `/%}`.
- `table` "query": Table of query rows or literal data. columns: field names or {field|expr, label, format, align}. expr computes per row: `"[Per prompt] * 20 * 365"`. variant compact = borderless (gold standard). sort = "Field" | "-Field" | "none"; by default a date/quarter/year column sorts the rows oldest first. Attributes: columns, variant (default|compact), sort, limit, title. Body: a markdown table (the data), then prose.
- `chart` "bar|line|area|scatter|pie|donut|bubbles": Chart of query rows or literal data. kind: bar|line|area|scatter|pie|donut|bubbles (circle area = value, labels beside). x = category/date field; y = numeric field(s). aggregate groups rows by x (relations explode; bucket year|month for dates). series splits into colored/stacked series. Bars show value labels (labels: false to hide). Time-like x (Q3 2024, 2025, ISO dates) sorts by real date; line/area space points by real time. Colors come from the locked palette: color is a role (primary|accent|highlight|secondary|positive|muted). Categories or series named For/Against, Supporting/Opposing get the stance colors. Attributes: x, y, aggregate (count|sum|avg|min|max|median|distinct), bucket (year|month|day), series, stacked (true|false), horizontal (true|false), sort (x|y|-y|none), limit, title, caption, height, format, logScale (true|false), color, labels (true|false), query. Body: a markdown table (the data), then prose.
- `graph` "query": Node-link graph: query rows are nodes, plus entities they link to via the listed relations (default all except Types/Avatar/Cover). Only the best-connected hubs get labels (labels = how many, default 8), placed so they never overlap; hover any node for its name. Attributes: relations, height, title, maxNodes, labels. Body: none, close with `/%}`.
- `list` "query": List of rows as entity links, with optional secondary field. Attributes: secondary, format, limit, ordered (true|false). Body: none, close with `/%}`.

Written without a tag:

- Page: the whole file; frontmatter `title` and `subtitle`
- Heading: `## Heading` (markdown)
- EntityLink: `[label](@name)` with an entity link
- SpaceLink: `[label](@name)` with a space link
- ClaimCite: `[words](@name)` with a claim link
- FactRef: `[](@name)` with a fact link (empty label shows the value)

## Declaration and inline tags

These are not in the generated list because they render nothing themselves.

### `query`

`{% query "name" … /%}` declares a named live query for `chart`, `table`, `list`, `graph`, `entity-card`, `stat`, `sources` and page values. See _Query blocks_.

### `value`

`{% value "ratio" expr="power / onsite" /%}` declares a page value in the body, as an alternative to front matter `values`. Takes `value=NUMBER`, `expr="a / b"`, or `query="name" field="Field"` with optional `row="ID"` and `aggregate="sum"`. The name is an identifier (letters, digits, `_`; not starting with a digit).

### `new-entity`

```
{% new-entity "acme-robotics" label="Acme Robotics" description="Robot maker; not in Geo yet" /%}
```

Declares a thing Geo does not have, referenced as `graph://new/acme-robotics`. Attributes: the slug (first value), `label`, `description`, `types`, `relations`. Each `graph://new/slug` used on the page needs one. Publishing does not create these entities; the editor warns once per page listing them.

### Inline tags

`{% entity "ID" space="SPACE" %}label{% /entity %}`, `{% claim "ID" %}words{% /claim %}`, `{% fact "ENTITY/PROPERTY@SPACE" /%}` and `{% space "ID" %}label{% /space %}` compile to the same links as `[label](graph://…)`. Prefer `[label](@name)`. Block tags can never sit inside a sentence.

## Query blocks

```
{% query "claude-models" types=["c7a4fc6d1afc53250a22d4209391dc79"]
   where=[{any: [{relation: "cd8908042b97e057e35055af6b665e5c", to: "1e1227508bf34f9eab9aecfcea202a97"}, {relation: "9e6512b649d0daa76d9d6b0acd3ffdcc", to: "1e1227508bf34f9eab9aecfcea202a97"}]}]
   limit=100 /%}
```

A query needs at least one of `types`, `ids`, `space`, `where`.

| Key      | Value                                                   |
| -------- | ------------------------------------------------------- |
| `types`  | `["TYPE_ID", …]`: rows of these types                   |
| `ids`    | `["ID", …]` (up to 1000): exactly these entities        |
| `space`  | `"SPACE_ID"`: rows and their values from this one space |
| `spaces` | `["SPACE_ID", …]`                                       |
| `where`  | a list of filters (all must hold)                       |
| `sort`   | `{property: "PROPERTY_ID", direction: "asc"\|"desc"}`   |
| `limit`  | 1 to 1000                                               |
| `offset` | 0 to 1000                                               |

Filters:

| Filter                                          | Meaning                                                                           |
| ----------------------------------------------- | --------------------------------------------------------------------------------- |
| `{property: "ID", op: "eq", value: …}`          | value test; `op` is `eq`, `neq`, `contains`, `gt`, `gte`, `lt`, `lte` or `exists` |
| `{relation: "ID", to: "ID"}` or `to: ["ID", …]` | has a relation of this type to one of these entities                              |
| `{relation: "ID", to: "ID", direction: "in"}`   | the reverse: that entity points at the row                                        |
| `{any: [filter, …]}`                            | at least one holds                                                                |
| `{not: filter}`                                 | negation                                                                          |

Using rows:

- **Fields** are property or relation names as Geo shows them (`"Release date"`, `"Context length"`, `"Types"`) or their ids, plus `name`, `description`, `id`, `image` and `type`. A relation field yields the related entities (a donut with `x="Types"` counts rows per type). Names match case-insensitively; the editor lists the available fields when one is wrong.
- `chart`: `x` is a category or date field, `y` a numeric field (or list). `aggregate` groups rows by `x` (`count|sum|avg|min|max|median|distinct`); `bucket` (`year|month|day`) groups dates.
- `table`: `columns=["name", {field: "Context length", format: "compact", label: "Context"}]`; `{expr: "[Per prompt] * 20 * 365", label: "Per year"}` computes per row.
- `stat`: `query=` with `field` and `aggregate` gives one number.
- Page value: `{ query: name, field: Field, aggregate: count }` in front matter `values`.
- A sort on a property drops rows that have no value for it. Leave `sort` out and let the chart or table order by date when some rows lack the value.

Live For and Against counts for a motion (stance relations from `geo-query`, _Claims: for and against_):

```
{% query "forSide" types=["96f859efa1ca4b229372c86ad58b694b"] where=[{relation: "81faa4adafad4009b1061374c1219f04", to: "MOTION_ID"}] limit=100 /%}
{% query "againstSide" types=["96f859efa1ca4b229372c86ad58b694b"] where=[{relation: "71d1bcd5f1cf487fb9a3c7b1d53803eb", to: "MOTION_ID"}] limit=100 /%}
```

with `values: { forCount: { query: forSide, field: name, aggregate: count }, … }`. These count incoming Supports and Opposes only, not the motion's own Supporting and Opposing arguments relations.

## Page values and colors

```yaml
values:
  prompts: 20 # a number; an input or choice with name="prompts" changes it
  ml: 0.8
  litres: ml * prompts * 365 / 1000 # expression over other values
  releases: { query: claude-models, field: name, aggregate: count }
  maxCtx: { query: claude-models, field: Context length, aggregate: max }
colors:
  For: supports
  Against: opposes
```

- Use values in `stat` and `meter` by name (`{% stat "litres" format="number" /%}`) and in markdown as `{{litres | number}}`.
- `input` and `choice` need their `name` declared in `values`; the declared value is the default.
- `[Field]` references work only in table column `expr`, not in page values.
- Color roles: `primary`, `accent`, `highlight`, `secondary`, `positive`, `muted`, `supports`, `opposes`. Any other color name is a warning and renders as the nearest role. Chart categories or series named For/Against or Supporting/Opposing get the stance colors.

## Formats

| Format       | Shows                                             |
| ------------ | ------------------------------------------------- |
| (none)       | separators below 1M, compact from 1M up           |
| `number`     | full digits with separators (opts out of compact) |
| `integer`    | rounded, with separators                          |
| `compact`    | 17.4B                                             |
| `currency`   | $1,234; compact from $10K up ($17.4B)             |
| `percent`    | 0.12 or 12 both show 12%                          |
| `multiplier` | 12x                                               |
| `fraction`   | the nearest simple fraction (⅓), else a percent   |
| `date`       | a date                                            |
| `year`       | 2026                                              |
| `text`       | as is                                             |

Prefix `~` for "about" (`format="~compact"` shows ~17.4B). Use formats in `format=` attributes and as `{{name | format}}`.

## Validator messages

The editor shows one issue per line: `ERROR` or `warning`, the line (or `page`), the tag, and the message. Fix every error; treat warnings as to-dos. Messages are quoted below as patterns (`…` stands for the specifics).

### Syntax and structure (checked on every keystroke)

| Message (pattern)                                                                                           | Fix                                                                                              |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `{% x %} is never closed: add {% /x %}, or self-close it as {% x … /%}`                                     | Close it, or end it with `/%}` if it has no body.                                                |
| `closing tag has no matching opening tag`                                                                   | Tags close in reverse order of opening; check the ones above.                                    |
| `cannot parse this tag (…)` / `could not parse tag "…"`                                                     | Double quotes only; `=` between name and value; arrays `["a"]`; objects `{field: "x"}`.          |
| `unknown tag {% x %}` (with a suggestion)                                                                   | Use a tag from the reference.                                                                    |
| `unknown attribute x (did you mean y?). {% tag %} takes: …`                                                 | Rename it to an allowed attribute.                                                               |
| `{% x %} is a block tag; put it on its own line …`                                                          | Move it to its own line with blank lines around it; inline use a link.                           |
| `{% x %} would be dropped from the page: tags cannot go inside list items, headings, quotes or table cells` | Move the tag out; inside those, use `[label](@name)` links.                                      |
| `{% x %} cannot go inside {% y %}`                                                                          | Wrap both in a `card` or `column`, or move it out.                                               |
| `{% x %} has no body: self-close it as {% x … /%}`                                                          | Self-close.                                                                                      |
| `only a markdown table may go inside {% chart %}; put prose outside it`                                     | Keep only the table (a short caption line after it is fine for charts).                          |
| `the table has no numeric column to plot (…)`                                                               | Use plain numbers (`17400000000`), `{{value}}` or cells that are exactly `[](@fact)`.            |
| `k="…" contains a {% tag %}; tags cannot go inside attribute strings`                                       | Use a link in a markdown attribute, or move the content into the body.                           |
| `this prop is plain text, so "…" prints literally`                                                          | Titles and labels take no links; move the link to a markdown attribute (`intro`, body, caption). |
| `X has no title="…"; say what it shows` (warning)                                                           | Give every `chart` and `graph` a `title`.                                                        |
| `no {% references /%} list: …` (warning)                                                                    | Add `{% references /%}` at the end.                                                              |

### Front matter and links table

| Message (pattern)                                                        | Fix                                                                                   |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `frontmatter is not valid YAML: …`                                       | Quote values containing `:` or `#`; indent maps consistently.                         |
| `unknown frontmatter key "k" (allowed: …)`                               | Remove it or move it under an allowed key.                                            |
| `unknown theme "x"` (with a suggestion)                                  | Use `default`, `editorial`, `newsroom`, `mono` or `vivid`.                            |
| `@x is not in the frontmatter links table` (with a suggestion)           | Add `x:` to `links`, or fix the typo.                                                 |
| `links.x: "…" is not a link. Use graph://ID, …`                          | Use one of the link forms above.                                                      |
| `links.x points at another alias (…); give the id itself`                | Copy the link, not `@other`.                                                          |
| `… is a space link, but this place needs an entity` (and similar)        | Use the right kind: a space-card takes a space, a claim-card a claim, `fact=` a fact. |
| `links.x is never used; remove it or link it with [label](@x)` (warning) | Use it or drop it.                                                                    |
| `card…`, `description must be text` (warnings)                           | See _card (share card)_.                                                              |
| `"X" (geo:new:slug) is a new entity with no {% new-entity "slug" … /%}`  | Add the declaration.                                                                  |

### Against Geo (checked on demand)

| Message (pattern)                                                                       | Fix                                                                                            |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `entity ID does not exist.` (maybe with suggestions)                                    | The id is wrong or invented. Search again with `geo-query`.                                    |
| `entity "X" has no data in space S; it lives in …`                                      | Pin one of the listed spaces, or link the namesake that lives in S.                            |
| `space ID does not exist`                                                               | Search the space by name with `geo-query`.                                                     |
| `claim ID does not exist.`                                                              | As for entities.                                                                               |
| `"…" is not typed Claim (it is …); use an entity link instead?`                         | Change `graph://claim/ID` to `graph://ID`, or use an actual claim.                             |
| `"X" has no value for property P. Its properties: …`                                    | Pick a property id from the listed ones (`geo-query`: entity values).                          |
| `"X" has no NAME in space S; it has one in: …`                                          | Pin the fact to a listed space, or drop the pin.                                               |
| `stance "supports" is wrong: in Geo "…" OPPOSES …` (error)                              | Flip the stance, or drop `stance=` and set `of=` so Geo decides.                               |
| `stance "…" is not backed by Geo …` (warning)                                           | Set `of="@motion"` to the claim it argues about, or drop `stance=`.                            |
| `"X" is shared by N entities. Chosen: …. Others: ….` (warning)                          | Confirm the id; pin `?s=SPACE` if yours is right, or switch to a listed candidate.             |
| `"X" has a much richer namesake. Chosen: …. Richer: ….` (warning)                       | Usually switch to the richer one; keep yours (pinned) only if it is the one holding your fact. |
| `new entity "X" (new:slug) may already be in Geo: …` (warning)                          | Link the existing entity if it is the same thing.                                              |
| `"X" is mentioned but not linked. Link it: …` (warning)                                 | Link it with the suggested id after checking it is the same thing; otherwise ignore.           |
| `the space "X" is mentioned but not linked.` (warning)                                  | Link `[X](graph://space/ID)` or ignore.                                                        |
| `N new entities (…) will not be created when you publish …` (warning)                   | Expected with `graph://new`; link an existing entity where one fits.                           |
| `query failed: …` / `query returned 0 rows` (warning) / `query is never used` (warning) | Fix the ids or filters (check them with `geo-query`), or remove the query.                     |
| `field "F" not found in query rows. Available: …`                                       | Use a listed field name.                                                                       |
| `field "F" has no numeric values …`                                                     | Use `aggregate: "count"` or a numeric field.                                                   |
| `value "v" comes out empty (…)` / `value "v" is 0 (…)`                                  | Check the query, field and aggregate.                                                          |
| `sort property P does not exist in Geo`                                                 | Use a real property id, or drop `sort`.                                                        |

When the user pastes issues back, fix all errors in one pass, handle the warnings, and return the whole file.

## Finding ids with geo-query

| You need                                      | `geo-query` section                                        |
| --------------------------------------------- | ---------------------------------------------------------- |
| An entity by name, and its spaces             | `SKILL.md`: _Look up a single entity_; reference: `search` |
| A fact's property id, and its value per space | reference: _Which spaces hold a fact_                      |
| A claim, and what supports or opposes it      | reference: _Claims: for and against_                       |
| A space's name                                | reference: _Which spaces hold a fact_ (batch `spaces`)     |
| Type, property and relation ids for a query   | `SKILL.md`: _Schema discovery workflow_                    |
| An image for `card.image` or a hero           | the entity's Avatar or Cover relation (schema discovery)   |
