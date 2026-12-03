# Example: a claim, for and against

Find a claim, then read what supports it, what opposes it, and what it argues for itself. The claim used here is "Human society is not ready for the speed of AI-driven change" (`ed48e8dbff16d49a395b68cc5b9dff83`), which lives in the AI space and the AI datasets space.

## 1. Find the claim

```graphql
{
  search(
    query: "AI-driven change"
    first: 5
    filter: { typeIds: { anyEqualTo: "96f859efa1ca4b229372c86ad58b694b" } }
  ) {
    id
    name
    spaceIds
  }
}
```

Trimmed response:

```json
{
  "data": {
    "search": [
      {
        "id": "ed48e8dbff16d49a395b68cc5b9dff83",
        "name": "Human society is not ready for the speed of AI-driven change",
        "spaceIds": ["41e851610e13a19441c4d980f2f2ce6b", "941964642f4d3e70ef48f54a3915277d"]
      },
      {
        "id": "7c251f19475054008d70a4eb2be125d3",
        "name": "Efforts are being made to prepare society for AI-driven change",
        "spaceIds": ["41e851610e13a19441c4d980f2f2ce6b"]
      }
    ]
  }
}
```

To stay inside one space, pass `spaceId: "41e851610e13a19441c4d980f2f2ce6b"` to `search`, or use `entities(typeId: CLAIM, spaceId: ..., filter: { name: { includesInsensitive: "..." } })`.

## 2. For and against, both directions

Each nested list is filtered to one relation type, so the request stays cheap. `totalCount` gives the count even when `first` is small.

```graphql
{
  entity(id: "ed48e8dbff16d49a395b68cc5b9dff83") {
    id
    name
    spaceIds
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
    supportedBy: backlinks(
      filter: { typeId: { is: "81faa4adafad4009b1061374c1219f04" } }
      first: 2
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
    opposedBy: backlinks(filter: { typeId: { is: "71d1bcd5f1cf487fb9a3c7b1d53803eb" } }, first: 2) {
      totalCount
      nodes {
        spaceId
        fromEntity {
          id
          name
        }
      }
    }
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

Response (testnet, December 2026):

```json
{
  "data": {
    "entity": {
      "id": "ed48e8dbff16d49a395b68cc5b9dff83",
      "name": "Human society is not ready for the speed of AI-driven change",
      "spaceIds": ["41e851610e13a19441c4d980f2f2ce6b", "941964642f4d3e70ef48f54a3915277d"],
      "supports": {
        "totalCount": 1,
        "nodes": [
          {
            "spaceId": "41e851610e13a19441c4d980f2f2ce6b",
            "toEntity": {
              "id": "269127878f5d5367f4de9601be12346b",
              "name": "We should slow down AI development"
            }
          }
        ]
      },
      "opposes": { "totalCount": 0, "nodes": [] },
      "supportedBy": {
        "totalCount": 13,
        "nodes": [
          {
            "spaceId": "41e851610e13a19441c4d980f2f2ce6b",
            "fromEntity": {
              "id": "cb2dcd51f60d5351a577450e63812952",
              "name": "A huge part of the job market is likely to become irrelevant in the next couple of years due to AI"
            }
          },
          {
            "spaceId": "41e851610e13a19441c4d980f2f2ce6b",
            "fromEntity": {
              "id": "badb6d20a02d58489f5ec8927dc7412b",
              "name": "AI could perform as well as or better than many human workers, including below-average, average, and eventually above-average ones"
            }
          }
        ]
      },
      "opposedBy": {
        "totalCount": 13,
        "nodes": [
          {
            "spaceId": "41e851610e13a19441c4d980f2f2ce6b",
            "fromEntity": {
              "id": "d5a9b4a829635c538955d87924869755",
              "name": "The military is using AI"
            }
          },
          {
            "spaceId": "41e851610e13a19441c4d980f2f2ce6b",
            "fromEntity": {
              "id": "c69acbdf08ff5934bd48a1a24c04b2d2",
              "name": "Public-private partnerships involving the tech sector are being formed to facilitate understanding of AI"
            }
          }
        ]
      },
      "supportingArguments": { "totalCount": 0, "nodes": [] },
      "opposingArguments": { "totalCount": 0, "nodes": [] }
    }
  }
}
```

## Reading the result

- **13 for, 13 against:** `supportedBy` and `opposedBy` are the claims pointing at this one. Add the outgoing `supportingArguments` / `opposingArguments` (0 here) for the complete for and against lists.
- **It argues for one motion:** `supports` shows this claim is itself evidence for "We should slow down AI development". That motion collects 116 supporting and 118 opposing claims; page those with `relationsConnection` (see `reference.md`, _Claims: for and against_).
- **Provenance:** every row has `spaceId`. All the stance edges here come from the AI space, even though the claim also lives in AI datasets.

## curl

```bash
curl -s --compressed 'https://api-testnet.geobrowser.io/graphql' \
  -H 'Content-Type: application/json' \
  -d '{"query":"{ entity(id: \"ed48e8dbff16d49a395b68cc5b9dff83\") { name supportedBy: backlinks(filter: { typeId: { is: \"81faa4adafad4009b1061374c1219f04\" } }) { totalCount } opposedBy: backlinks(filter: { typeId: { is: \"71d1bcd5f1cf487fb9a3c7b1d53803eb\" } }) { totalCount } } }"}' | jq .
```
