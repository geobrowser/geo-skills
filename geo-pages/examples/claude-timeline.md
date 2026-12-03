# Example: a timeline on a live query ("Claude, release by release")

Source: [`claude-timeline.mdoc`](./claude-timeline.mdoc) (226 lines, default theme). Checked with the editor's validator against testnet in December 2026: 0 errors, 0 warnings; the model query returned 27 rows.

## What it demonstrates

- **A live query that drives the page.** `claude-models` selects every entity typed Model whose **Trained by** or **Provided by** relation points to Anthropic, with `where=[{any: [...]}]`. Older records use one relation and newer ones the other; asking for only one would miss a third of the 2026 releases. The page says so in a callout.
- **Values from a query:** `releases` (count), `maxCtx` (max context length) and `growth` (an expression over `maxCtx`) in front matter `values`, used in the hero lede (`{{releases}}`) and the KPI row.
- **Charts over dates:** a bar chart of the largest context window per year (`x="Release date" bucket="year" aggregate="max"`) and releases per year (`aggregate="count"`).
- **Era rows:** `columns widths=[15,85]` with a year heading on the left and a `card variant="rule"` per era on the right, each era a different color role.
- **Fact stats:** `{% stat fact="@instantDate" … %}` shows a live date with its source; inline fact links (`[](@c1Ctx)`) put live values in prose.
- **Claims as citations:** `[the claim's words](@officeSuite)` in a list item gives a numbered cite that lands in the references block.
- **A debate with live counts:** "Anthropic is overvalued" with two queries (incoming Supports and Opposes), `stat`s and `meter`s on a shared scale, `colors: { For: supports, Against: opposes }`, and two `claim-card`s per side with `of="@overvalued"`.
- **No server sort.** Sorting the query by Release date would drop models with no date; the table and charts order by date themselves.

## Pattern to copy

```
{% query "overSupporting" types=["96f859efa1ca4b229372c86ad58b694b"] where=[{relation: "81faa4adafad4009b1061374c1219f04", to: "6aafc0e61598bd1699a4dbfbdccca3fd"}] limit=100 /%}
{% query "overOpposing" types=["96f859efa1ca4b229372c86ad58b694b"] where=[{relation: "71d1bcd5f1cf487fb9a3c7b1d53803eb", to: "6aafc0e61598bd1699a4dbfbdccca3fd"}] limit=100 /%}
```

```yaml
values:
  overFor: { query: overSupporting, field: name, aggregate: count }
  overAgainst: { query: overOpposing, field: name, aggregate: count }
```

Claim type, then Supports or Opposes toward the motion: the same ids `geo-query` documents under _Claims: for and against_.
