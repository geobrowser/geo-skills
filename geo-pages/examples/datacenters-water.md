# Example: a data explainer ("Do datacenters use a lot of water?")

Source: [`datacenters-water.mdoc`](./datacenters-water.mdoc) (307 lines, `theme: editorial`). Checked with the editor's validator against testnet in December 2026: 0 errors, 1 warning (the two deliberate new entities below).

## What it demonstrates

- **A question answered in bands:** a dark hero with a bubble chart and a bold one-line answer, a 4-stat KPI row, two cards with meters on a shared scale, a calculator on a dark band, an accent section, solutions, the bottom line and a sources list.
- **Typed-in numbers next to live ones.** The headline figures (17.4B gallons, 211B, the per-prompt mL) come from published reports and are typed into chart tables and page values; the page says so and lists the reports with `{% sources items=[…] /%}`. Population and power figures are live fact links (`[](@name)`), and the campus chart is a live query.
- **A calculator:** `input` and `choice` set page values (`prompts`, `ml`) that expressions in front matter `values` turn into yearly totals, shown in stats and a table.
- **Nine spaces linked** (AI, AI datasets, Podcasts, US Politics, US politics datasets, Places, Academia, Crypto datasets, Debates), each entity pinned to the space that holds it.
- **A debate read from Geo:** the motion "Data centers don't actually consume that much water" as a `claim-card`, three claims for and three against with `of="@notMuch"` so the stance is read from Geo, and a second motion with live For and Against counts from two queries.
- **New entities:** "Google's The Dalles datacenters" and "Newton County, Georgia" are not in Geo, so they use `graph://new/…` with `{% new-entity %}` declarations, linked next to the existing Covington and Georgia entities. The editor warns that they will not be created on publish; that warning is expected.
- **Share card:** `description`, plus `card` with an eyebrow, a stat ("17.4B gal") and the Data centers topic's cover image from the AI space.

## Pattern to copy

```
{% columns gap="lg" %}
### Not that much water

{% claim-card "@golf200" of="@notMuch" /%}

---

### More than it looks

{% claim-card "@fiveMillion" of="@notMuch" /%}
{% /columns %}
```

Stance comes from Geo's Supports and Opposes relations toward the motion, so the columns stay correct if someone files a counter-relation later.
