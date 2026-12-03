# geo-query — Reference

Deep reference for the Geo GraphQL API. `SKILL.md` covers the common path; this file covers the full surface.

## Endpoint

```
POST https://api-testnet.geobrowser.io/graphql
Content-Type: application/json
```

No auth for reads. UUIDs are 32-char hex, no dashes.

## Core types (what comes back)

### Entity

```graphql
type Entity {
  id: UUID!
  name: String
  description: String
  spaceIds: [UUID!]!
  createdAt: String
  updatedAt: String
  types: [Entity!]!            # The type entities this entity is an instance of
  values(first, offset): ValueConnection
  relations(first, offset): RelationConnection
  backlinks(first, offset): RelationConnection   # Relations pointing AT this entity
}
```

> **These three fields are where queries get expensive.** Each defaults to 100
> when you omit `first`, and accepts up to 1000. Selecting them on a large page
> multiplies: see [Cost multiplies with nesting](#cost-multiplies-with-nesting)
> before raising any nested `first`.

### Value

Values are typed — the non-null field is the actual value:

```graphql
type Value {
  property: Entity! # The property definition
  text: String
  date: String # YYYY-MM-DD (RFC 3339 date)
  datetime: String # YYYY-MM-DDTHH:MM:SSZ
  time: String # HH:MM:SS
  boolean: Boolean
  integer: Int
  float: Float
  decimal: String # Arbitrary-precision, as string
}
```

### Relation

```graphql
type Relation {
  id: UUID! # Edge ID — use to delete the relation
  entityId: UUID! # Relation-as-entity ID — use to read/update relation properties
  type: Entity! # Relation type (another entity)
  fromEntity: Entity!
  toEntity: Entity!
  spaceId: UUID
  position: String # Fractional index (for ordered collections)
}
```

## Query surface

### Top-level queries

- `entity(id: UUID!)` — single entity lookup.
- `entities(typeId, spaceId, typeIds, spaceIds, filter, first, offset, orderBy)` — flat array. **Capped at offset 1000.**
- `entitiesConnection(...same args...)` — cursor-paginated. Supports `after`, `before`, `last`, `totalCount`.
- `space(id: UUID!)` — single space.
- `relations(filter, first, offset)` — flat array of relations. **Capped at offset 1000.**
- `relationsConnection(filter, first, offset, after, ...)` — cursor-paginated relations.
- `values(filter, first, offset)` — flat array of values. **Capped at offset 1000.**
- `valuesConnection(filter, first, offset, after, ...)` — cursor-paginated values.
- `search(query, spaceId, first, offset, filter)`: relevance-ranked text search across spaces (or in one with `spaceId`). Flat array; `filter` is an `EntityFilter`.
- `spaces(filter, first, offset)`: flat list of spaces, e.g. `filter: { id: { in: [...] } }` to name a batch of space IDs.

### `entities` / `entitiesConnection` args

Top-level (NOT inside `filter`):

- `typeId: UUID` — entities of this single type.
- `spaceId: UUID` — entities visible in this space.
- `typeIds: UUIDFilter` — entities matching a set of type IDs, usually `{ in: [...] }`.
- `spaceIds: UUIDFilter` — entities matching a set of space IDs, usually `{ in: [...] }`.
- `first: Int`, `offset: Int` — pagination.
- `after: String`, `before: String`, `last: Int` — cursor pagination (`*Connection` only).
- `orderBy: [EntitiesOrderBy!]` — e.g. `NAME_ASC`, `CREATED_AT_DESC`.

Inside `filter: EntityFilter`:

- Field filters (see below).
- `and: [EntityFilter!]`, `or: [EntityFilter!]`, `not: EntityFilter`.

### `relationsConnection` uses `filter` for everything

Unlike `entitiesConnection`, `relationsConnection` takes all scoping inside `filter`:

```graphql
relationsConnection(
  filter: { spaceId: { is: "..." }, typeId: { is: "..." } }
  first: 500
)
```

Same for `valuesConnection`.

## Spaces, editors, and governance

`space(id: UUID!)` exposes the topic entity and current Contracts V2 governance state:

```graphql
{
  space(id: "a19c345ab9866679b001d7d2138d88a1") {
    id
    type
    topic {
      id
      name
    }
    editors(first: 20) {
      nodes {
        spaceId
        memberSpaceId
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
    spaceVotingSetting {
      spaceId
      partialPercentageSupportThreshold
      universalPercentageSupportThreshold
      flatSupportThreshold
      quorum
      duration
      disableFastPathAccessForNewMembers
      executionGracePeriod
    }
    proposals(first: 5) {
      id
      currentVersion
      proposedBy
      executedAt
      proposalVersions(first: 5) {
        proposalVersion
        votingMode
        startTime
        endTime
        executeBy
        quorum
        threshold
        partialPercentageSupportThreshold
        universalPercentageSupportThreshold
        flatSupportThreshold
        yesCount
        noCount
        abstainCount
      }
    }
  }
}
```

- `editors` is an `EditorsConnection`; paginate it through `nodes` and `pageInfo`. An editor's identity is `memberSpaceId`.
- `proposals` is a flat list. `currentVersion` identifies the proposal's active version.
- `proposalVersions` is also a flat list. Votes and tallies are version-aware, so retain both `id` and `proposalVersion`.
- `spaceVotingSetting` contains the current thresholds, quorum, duration, fast-path restriction, and execution grace period.
- A passing `SLOW` proposal is executable after its active version's `endTime` and before `executeBy`. Submit the Contracts V2 execution action and verify `executedAt`; a successful vote alone does not publish the edit.

## Cost multiplies with nesting

The server charges you for `root first` x `nested first`, not for the larger of
the two. This is the single easiest way to take the API down, and it does not
look dangerous on the page — every individual number is legal.

Measured against the live API, one request, varying only the two page sizes,
fetching entities of one type with `values`, nested `relations` and `backlinks`
selected:

| root `first` | nested `relations(first:)` | response    | duration   | server memory |
| ------------ | -------------------------- | ----------- | ---------- | ------------- |
| 50           | 1000                       | 3.05 MB     | 6.6 s      | +152 MB       |
| 100          | 100                        | 5.89 MB     | 5.8 s      | +260 MB       |
| 500          | 100                        | 29.0 MB     | 18.1 s     | +724 MB       |
| **1000**     | **1000**                   | **62.9 MB** | **33.3 s** | **+1,569 MB** |

That last row exceeds an API pod's memory limit, so the request does not merely
run slowly — it kills the process serving it, taking every other in-flight
request with it. It also exceeds most client timeouts, so the caller retries and
does it again. This happened in production on 2026-08-19.

Note rows 1 and 3 in particular: `50 x 1000` and `500 x 100` are the same
product, yet cost 152 MB and 724 MB. Declared limits are upper bounds; what you
pay for is the rows that actually exist. You cannot predict cost from the numbers
alone, which is why the guidance below is conservative.

### What to do instead

**Filter nested relations rather than raising `first`.** If you need one relation
type (the common case — `types`, `topics`, an avatar), ask for that type instead
of fetching 1000 relations and filtering client-side:

```graphql
# Good — one relation per node
relations(filter: { typeId: { is: "8f151ba4de204e3c9cb499ddf96f48f1" } }) {
  nodes { toEntityId }
}

# Bad — 1000 relations per node, then you throw ~999 away
relations(first: 1000) { nodes { toEntityId typeId } }
```

This is strictly better: it is cheaper _and_ it is correct past 1000 relations,
where raising `first` silently truncates.

**Select only the value properties you need**, the same way:

```graphql
values(filter: { propertyId: { is: NAME_PROP_ID } }) { nodes { text } }
```

**Keep the root page small when nodes are fat.** A root `first` of 1000 is fine
for `{ id name }`. With `values` + `relations` + `backlinks` selected, stay at
100 or below — and if you are paginating anyway, a smaller page costs you
nothing but a few more requests.

**If you are sweeping the whole graph**, expect it to take a while and paginate
politely. A sweep that completes in 50 small requests is better for everyone than
one that dies on request 1 at `first: 1000` and retries forever.

## Claims: for and against

A claim is an entity with the Claim type (`96f859efa1ca4b229372c86ad58b694b`). Stance between claims is stored as ordinary relations, in two conventions. Read both when you want the full picture:

| Relation type        | ID                                 | Direction                                          |
| -------------------- | ---------------------------------- | -------------------------------------------------- |
| Supports             | `81faa4adafad4009b1061374c1219f04` | evidence claim -> the claim it supports            |
| Opposes              | `71d1bcd5f1cf487fb9a3c7b1d53803eb` | evidence claim -> the claim it opposes             |
| Addresses            | `7115a43dcac347b8b036aa113c6ad1b0` | on the subject, but a reason neither way           |
| Supporting arguments | `1dc6a843458848198e7a6e672268f811` | claim -> a claim that argues for it (reverse edge) |
| Opposing arguments   | `4e6ec5d14292498a84e5f607ca1a08ce` | claim -> a claim that argues against it            |

So "what supports claim X" is the union of X's **incoming** `Supports` (`backlinks`) and X's **outgoing** `Supporting arguments` (`relations`); likewise for opposing. "What does X argue for" is X's outgoing `Supports` / `Opposes`. Debate motions mostly collect incoming `Supports` / `Opposes`; hand-built argument maps mostly use `Supporting arguments` / `Opposing arguments`.

### Find claims

```graphql
# By name text, scoped to one space (drop spaceId to search every space)
{
  entities(
    typeId: "96f859efa1ca4b229372c86ad58b694b"
    spaceId: "41e851610e13a19441c4d980f2f2ce6b"
    filter: { name: { includesInsensitive: "slow down AI" } }
    first: 20
  ) {
    id
    name
    spaceIds
  }
}

# Relevance-ranked search across spaces; add spaceId to scope it
{
  search(
    query: "AI-driven change"
    first: 10
    filter: { typeIds: { anyEqualTo: "96f859efa1ca4b229372c86ad58b694b" } }
  ) {
    id
    name
    spaceIds
  }
}
```

There are hundreds of thousands of claims, so always pass a name filter or `search` text, and keep `first` small. `spaceIds` on each hit says where the claim lives; `types` can list Claim once per space.

### A claim with what supports and opposes it

Filter every nested list by relation type (cheap, see _Cost multiplies with nesting_) and read `totalCount` for the counts. Keep nested `first` small and page with `relationsConnection` when you need every row:

```graphql
{
  entity(id: "ed48e8dbff16d49a395b68cc5b9dff83") {
    id
    name
    spaceIds
    # what this claim argues for / against
    supports: relations(filter: { typeId: { is: "81faa4adafad4009b1061374c1219f04" } }, first: 20) {
      totalCount
      nodes {
        spaceId
        toEntity {
          id
          name
        }
      }
    }
    opposes: relations(filter: { typeId: { is: "71d1bcd5f1cf487fb9a3c7b1d53803eb" } }, first: 20) {
      totalCount
      nodes {
        spaceId
        toEntity {
          id
          name
        }
      }
    }
    # claims that support / oppose this one
    supportedBy: backlinks(
      filter: { typeId: { is: "81faa4adafad4009b1061374c1219f04" } }
      first: 20
    ) {
      totalCount
      nodes {
        spaceId
        fromEntity {
          id
          name
        }
      }
    }
    opposedBy: backlinks(
      filter: { typeId: { is: "71d1bcd5f1cf487fb9a3c7b1d53803eb" } }
      first: 20
    ) {
      totalCount
      nodes {
        spaceId
        fromEntity {
          id
          name
        }
      }
    }
    # the reverse-edge convention
    supportingArguments: relations(
      filter: { typeId: { is: "1dc6a843458848198e7a6e672268f811" } }
      first: 20
    ) {
      totalCount
      nodes {
        spaceId
        toEntity {
          id
          name
        }
      }
    }
    opposingArguments: relations(
      filter: { typeId: { is: "4e6ec5d14292498a84e5f607ca1a08ce" } }
      first: 20
    ) {
      totalCount
      nodes {
        spaceId
        toEntity {
          id
          name
        }
      }
    }
  }
}
```

Counts for a list of claims: the same filtered `backlinks { totalCount }` on an `entities` page of 20 to 100 claims. Do not select `nodes` there.

To page all supporters of a busy motion (some have 100+), query the relations directly:

```graphql
{
  relationsConnection(
    filter: {
      typeId: { is: "81faa4adafad4009b1061374c1219f04" }
      toEntityId: { is: "269127878f5d5367f4de9601be12346b" }
    }
    first: 100
  ) {
    totalCount
    nodes {
      spaceId
      fromEntity {
        id
        name
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

Add `spaceId: { is: "..." }` to any of these filters to read only one space's view.

### Does claim A support or oppose claim B?

Check both conventions: A's outgoing stance edge to B, and B's outgoing argument edge to A.

```graphql
{
  direct: relations(
    filter: {
      fromEntityId: { is: "A_ID" }
      toEntityId: { is: "B_ID" }
      typeId: {
        in: [
          "81faa4adafad4009b1061374c1219f04"
          "71d1bcd5f1cf487fb9a3c7b1d53803eb"
          "7115a43dcac347b8b036aa113c6ad1b0"
        ]
      }
    }
    first: 10
  ) {
    spaceId
    type {
      id
      name
    }
  }
  reverse: relations(
    filter: {
      fromEntityId: { is: "B_ID" }
      toEntityId: { is: "A_ID" }
      typeId: { in: ["1dc6a843458848198e7a6e672268f811", "4e6ec5d14292498a84e5f607ca1a08ce"] }
    }
    first: 10
  ) {
    spaceId
    type {
      id
      name
    }
  }
}
```

Both empty means Geo records no stance between the two. See `examples/claims-for-against.md` for a worked run.

## Which spaces hold a fact

An entity can live in several spaces, and each space holds its own values and relations for it. Every `Value` and `Relation` row carries `spaceId`, so filter to one property and group by `spaceId` to see the value per space:

```graphql
{
  entity(id: "269127878f5d5367f4de9601be12346b") {
    spaceIds
    values(
      filter: {
        propertyId: { in: ["a126ca530c8e48d5b88882c734c38935", "9b1f76ff9711404c861e59dc3fa7d037"] }
      }
    ) {
      nodes {
        spaceId
        propertyId
        text
      }
    }
  }
}
```

Here Name is set in both spaces, but Description exists only in `8a4955bcd9d0fc0d8613f17f01de3b9f`. A property with no row in a space has no value there; differing rows are that space's disagreement. Relation-valued properties work the same way with `relations(filter: { typeId: { is: PROPERTY_ID } })`, grouping `toEntity` by `spaceId`.

The same rows are available without the entity wrapper, which also pages:

```graphql
{
  valuesConnection(
    filter: {
      entityId: { is: "ed48e8dbff16d49a395b68cc5b9dff83" }
      propertyId: { is: "a126ca530c8e48d5b88882c734c38935" }
    }
    first: 20
  ) {
    totalCount
    nodes {
      spaceId
      text
    }
  }
}
```

To name the spaces from `spaceIds` (or from each row's `spaceId`), batch them:

```graphql
{
  spaces(
    filter: { id: { in: ["41e851610e13a19441c4d980f2f2ce6b", "941964642f4d3e70ef48f54a3915277d"] } }
  ) {
    id
    type
    topic {
      name
    }
  }
}
```

Personal spaces often have no `topic`; fall back to the ID.

## Filter grammar

### UUIDFilter

- `is: UUID`
- `isNot: UUID`
- `in: [UUID!]`
- `notIn: [UUID!]`

Use `is` / `isNot` for direct comparison and `in` / `notIn` for sets.

### StringFilter

- `is`, `isNot`
- `in`, `notIn`
- `includes`, `includesInsensitive`, `notIncludes`, `notIncludesInsensitive`
- `startsWith`, `startsWithInsensitive`
- `endsWith`, `endsWithInsensitive`
- `isNull: Boolean`

### UUIDListFilter

- `is: [UUID!]`
- `isNot: [UUID!]`
- `in: [[UUID!]!]`
- `containedBy: [UUID!]`
- `overlaps: [UUID!]`
- `anyEqualTo: UUID`
- `isNull: Boolean`

### EntityFilter fields

- `id: UUIDFilter`
- `name: StringFilter`
- `description: StringFilter`
- `createdAt`, `updatedAt`: `StringFilter`
- `spaceIds: UUIDListFilter`
- `typeIds: UUIDListFilter`
- `values: EntityToManyValueFilter`
- `relations: EntityToManyRelationFilter`
- `backlinks: EntityToManyRelationFilter`
- `and`, `or`, `not`

### EntityToManyRelationFilter / EntityToManyValueFilter

- `some: <filter>` — at least one match.
- `none: <filter>` — no matches.
- `every: <filter>` — all match (**see gotcha below**).

**Use `none` instead of `every` for exclusion logic.** `every` requires ALL items to match the full condition, which fails when items have different field values. Example:

```graphql
# "entity has no name value set"
values: { none: { propertyId: { is: NAME_PROP_ID }, text: { isNull: false } } }
```

## Parallel pagination with aliases

When you need to paginate two different connections in the same request (e.g. values and relations for the same entity), use GraphQL aliases and track each cursor independently:

```graphql
{
  valConn: valuesConnection(filter: {...}, first: 500, after: "...") {
    nodes { propertyId spaceId }
    pageInfo { hasNextPage endCursor }
  }
  relConn: relationsConnection(filter: {...}, first: 500, after: "...") {
    nodes { typeId fromEntity { spaceIds } }
    pageInfo { hasNextPage endCursor }
  }
}
```

Stop each when its `hasNextPage` is false.

## Well-known IDs

### Spaces

| Space      | ID                                 |
| ---------- | ---------------------------------- |
| Root       | `a19c345ab9866679b001d7d2138d88a1` |
| Crypto     | `c9f267dcb0d270718c2a3c45a64afd32` |
| AI         | `41e851610e13a19441c4d980f2f2ce6b` |
| Health     | `52c7ae149838b6d47ce0f3b2a5974546` |
| Industries | `d69608290513c2a91102c939b3265bd7` |
| Places     | `84a679ce188f061ac9a92380bac2bab5` |
| Technology | `870e3b3068661e6280fad2ab456829bc` |
| Software   | `9b611b848b12491b9b6b43f3cf019b8b` |

Only name a space after verifying that `space(id: ...) { topic { name } }` returns that label. The known Education and Finance space records currently have no topic, so they are intentionally omitted.

### Meta types

| Name            | ID                                 |
| --------------- | ---------------------------------- |
| Type (meta)     | `e7d737c536764c609fa16aa64a8c90ad` |
| Property (meta) | `808a04ceb21c4d888ad12e240613e5ca` |

### Current content types

| Name       | ID                                 |
| ---------- | ---------------------------------- |
| Person     | `7ed45f2bc48b419e8e4664d5ff680b0d` |
| Project    | `484a18c5030a499cb0f2ef588ff16d50` |
| News story | `e550fe517e904b2c8fffdf13408f5634` |

### Claims and stance relations

All confirmed on testnet. `ContentIds` in `@geoprotocol/geo-sdk@0.20.1` exports `CLAIM_TYPE`, `SUPPORTING_ARGUMENTS_PROPERTY` and `OPPOSING_ARGUMENTS_PROPERTY`; Supports, Opposes and Addresses have no SDK export.

| Name                          | ID                                 |
| ----------------------------- | ---------------------------------- |
| Claim (type)                  | `96f859efa1ca4b229372c86ad58b694b` |
| Supports (relation)           | `81faa4adafad4009b1061374c1219f04` |
| Opposes (relation)            | `71d1bcd5f1cf487fb9a3c7b1d53803eb` |
| Addresses (relation)          | `7115a43dcac347b8b036aa113c6ad1b0` |
| Supporting arguments (rel.)   | `1dc6a843458848198e7a6e672268f811` |
| Opposing arguments (relation) | `4e6ec5d14292498a84e5f607ca1a08ce` |

### Core properties

| Name        | ID                                 | SDK export                       |
| ----------- | ---------------------------------- | -------------------------------- |
| Name        | `a126ca530c8e48d5b88882c734c38935` | `SystemIds.NAME_PROPERTY`        |
| Description | `9b1f76ff9711404c861e59dc3fa7d037` | `SystemIds.DESCRIPTION_PROPERTY` |

### Rich entity fixture

The Geo entity `6b9f649e38b64224927dd66171343730` is the topic of the root Geo space `a19c345ab9866679b001d7d2138d88a1`. It is suitable for examples that need a non-empty name, typed values, relations, types, and space context.

## Troubleshooting

| Symptom                                           | Likely cause                                                    | Fix                                                                                |
| ------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `Pagination argument "offset" cannot exceed 1000` | Using `entities`/`relations`/`values` past offset 1000          | Switch to `*Connection` with cursor.                                               |
| `INTERNAL_SERVER_ERROR` on filtered query         | Unscoped relation filter across all spaces, or `first` too high | Add `spaceId: { is: "..." }` inside relation filter; reduce `first`.               |
| Empty `nodes` from `entities` query               | Wrapping in `{ nodes }` — `entities` returns flat array         | Remove `nodes` wrapper.                                                            |
| A comparison operator is rejected by the schema   | Using a pre-migration operator                                  | Use `is` or `isNot` (or `in` / `notIn` for a set).                                 |
| Missing property value                            | Value has a different type than queried                         | Check all typed fields (`text`, `date`, `boolean`, `decimal`, `integer`, `float`). |
| `every` filter returns no results                 | `every` requires all items to match full condition              | Use `none` for exclusion.                                                          |
