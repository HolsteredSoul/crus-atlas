# Memory index

Required every session through AGENTS.md; some harness adapters also import it directly.
If it is not already in context, read it explicitly. One line per memory, hook only — the
file holds the content. Project rulings live here, versioned with the code; harness-native
per-machine memory is for user-level preferences only.

A memory is one file, one fact, with frontmatter:

```markdown
---
name: <short-kebab-case-slug>
description: <one line — used to judge relevance>
metadata:
  type: project | feedback | reference
---
<the fact, then **Why:** and **How to apply:**. Link related memories with [[name]].>
```

Write one the moment a directional decision is made. Rejections go in
`rejected-approaches.md` — one file, one ledger. Before writing, check an existing file
doesn't already cover it: update rather than duplicate; delete rulings that turn out wrong.

## Rulings
- [rejected-approaches](rejected-approaches.md) — what we will NOT do, each with its why and revival condition
- [model-contract](model-contract.md) — separate leg and forearm GLBs, clinical registrations, right-hand donor, contact and decoded geometry checks
- [anatomical-source-review](anatomical-source-review.md) — rejected screenshots, verified Blender tools and downloaded real Z-Anatomy source audit
- [improvement-programme](improvement-programme.md) — four pillar chats, coordinated ownership and evidence gates for the next improvement cycle
