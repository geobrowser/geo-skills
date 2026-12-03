# Example: a provenance profile ("Vitalik Buterin, as Geo's spaces see him")

Source: [`vitalik-profile.mdoc`](./vitalik-profile.mdoc) (291 lines, `theme: vivid`). Checked with the editor's validator against testnet in December 2026: 0 errors, 0 warnings.

## What it demonstrates

- **One entity, pinned per space.** The links table names the same entity several times (`vitalik`, `vitalikPod`, `vitalikEvents`, `vitalikPopov`, …), each pinned with `?s=SPACE`, so every card and fact shows the space it comes from.
- **Disagreement made visible.** Three spaces wrote three different descriptions; the page shows them side by side as `fact-card`s pinned to each space, and a table shows his X account written three ways, with a callout.
- **Namesakes.** Five entities describe one man; a grid of `entity-card`s shows each, including the only one that records his birth date.
- **Tabs per space:** `tabs` with one `tab` per space, each holding a `space-card` and that space's facts.
- **Live data:** a donut chart and a table over a query of everything the Crypto space lists him as author of (`x="Types"`, `aggregate="count"`), plus a live count in the KPI row.
- **A debate:** a Podcasts episode in a dark band with claim-cards, tied to the AI space's "We should slow down AI development" motion with live For and Against counts and claim-cards using `of=`.
- **Eleven spaces linked**, including four personal spaces; the hero uses `entity="@vitalik" focus="face"` for his picture.

## Pattern to copy

```yaml
links:
  vitalik: graph://41071c4924746bf3a85131ea69b57b20?s=c9f267dcb0d270718c2a3c45a64afd32
  vitalikPod: graph://41071c4924746bf3a85131ea69b57b20?s=b5a31f8182b042437ede0f84ee02f104
```

Same id, two pins: `[Vitalik Buterin](@vitalik)` shows the Crypto space's view, `@vitalikPod` the Podcasts space's. Fact links follow the same rule: pin each one to the space whose value you are showing.

The hero chart (links per space) is typed in and dated in the page; everything else is live.
