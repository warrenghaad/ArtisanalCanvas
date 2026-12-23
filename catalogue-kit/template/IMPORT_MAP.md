# Import map

Replit fills this in during **template task 2**, before building anything. Every page and frame of the Figma eTextbook, and every screen and file of the Card Stack, gets one row, mapped to a layout, interaction or component and marked **reuse**, **adapt**, or **leave out**, with the reason.

It's a record of what exists in the sources. It isn't a build list: what gets built is set by the template tasks (`SAFETY.md` Rule 2).

## Rules

- **Read the sources; don't change them.** The original Figma files and the Card Stack zip are left untouched.
- **Unzip the Card Stack into a scratch folder outside the repository**, and copy nothing until its license is recorded below.
- **Coverage means every page,** down to frames, components, variants and interactions. If a page couldn't be opened, mark it `inaccessible` with the reason. Missing access is not absence.
- **One row per distinct thing.** Repeated variants of one frame share a row, with a note.
- **Link every row** to its Figma node (`?node-id=`) or file path.

## Sources

| Source | Location | Pages or files | Inspected | License |
|---|---|---|---|---|
| Figma eTextbook | {{FIGMA_ETEXTBOOK_URL}} | | | n/a (owner's file) |
| Card Stack | `attached_assets/Card_Stack_(Community)_2_….zip` (in the Replit project) | | | {{LICENSE — copy the exact text or link}} |
| ArtisanalCanvas pages | `client/src/pages/` (read only) | 7 | | owner's code |

## Map

| # | Source | Page / frame / file | Link | Holds (content) | Maps to | Decision | Why |
|---|---|---|---|---|---|---|---|
| 1 | Figma eTextbook | | | | e.g. L03, C01, `ItemCard`, I02 | reuse / adapt / leave out | |

## Card Stack dependencies

| Package | Version | Already in the repo? | Needed? |
|---|---|---|---|
| | | | |

Don't add a second UI or animation library when `framer-motion` or `@/components/ui/*` can do the job.

## New layouts or interactions found

Candidates with no matching entry in `LAYOUTS.md` or `INTERACTIONS.md`. These are proposals for the owner (see `LAYOUTS.md` §2).

| Candidate | Source row | Signal | Proposed id | Proposed name |
|---|---|---|---|---|
| | | | | |

## Gaps

Things the libraries need that no source provides. These get a simple new design, labelled "new".

| Layout / interaction | What's missing |
|---|---|
| | |
