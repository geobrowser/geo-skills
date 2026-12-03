# Example: an edited explainer ("Do datacenters use a lot of water?", recommended)

Source: [`datacenters-water-v2.mdoc`](./datacenters-water-v2.mdoc) (206 lines, `theme: editorial`). Checked with the editor's validator against testnet in December 2026: 0 errors, 1 warning (the two deliberate new entities below).

This is the page to copy. It follows _Writing the page_ in `SKILL.md` and passes _Before you hand it back_. It is a rewrite of [`datacenters-water.mdoc`](./datacenters-water.mdoc): same question, a third shorter, 42 Geo links instead of 64.

## What it demonstrates

- **The answer first.** The hero's bold first sentence ("Nationally, no. Locally, sometimes yes.") answers the title. One bubble chart sits on the right because it shows a gap in scale that prose cannot.
- **Titles that tell the story.** Five sections, one idea each, and read alone the titles make the argument: "Nationally, it is a sliver", "Your prompts barely register", "Locally, it can bite", "Geo's spaces are split", "Judge a datacenter by where it is and how it runs". Where a section has an `intro`, it says the same point in one sentence.
- **Numbered citations.** Typed-in numbers end in `[^](@source)` (LBNL, ITIF, UC Riverside, AI-space entities) instead of "according to a report by…". Inline claims (`[AI companies are not transparent…](@opaque)`), fact links (`[](@usaPop)`) and the five claim-cards are numbered automatically. `{% references /%}` at the end lists them all by number.
- **Restraint.** One `stat-row` on the page, one `callout`, two claim-cards per side of the debate; the other water claims are cited inline.
- **A calculator:** `input` and `choice` set page values (`prompts`, `ml`), and a literal table shows the yearly totals with `{{yearPower | number}}` in its cells.
- **A debate read from Geo:** the motion "Data centers don't actually consume that much water" as a `claim-card`, two claims for and two against with `of="@notMuch"`, and a second motion with live For and Against counts from two queries.
- **New entities:** "Google's The Dalles datacenters" and "Newton County, Georgia" use `graph://new/…` with `{% new-entity %}` declarations. The editor warns that they will not be created on publish; that warning is expected.

## Pattern to copy

```
{% section "Nationally, it is a sliver" intro="US datacenters consumed about 17 billion gallons on site in 2023, roughly 0.2% of the country's freshwater." %}
{% stat-row %}
{% stat "onsite" variant="row" format="compact" label="gallons on site" %}used for cooling in 2023, about what {{homes | compact}} homes use.[^](@lbnl){% /stat %}
{% stat "ratio" variant="row" format="~multiplier" label="at the power plant" %}more again, evaporated by the plants that supply their electricity.[^](@itif){% /stat %}
{% /stat-row %}

Most of the water is spent out of sight. … Even the high 2028 projection stays under 1% of US freshwater.[^](@quadruple)
{% /section %}
```

The title states the takeaway, the intro says it in a sentence, and every typed-in number carries a citation.
