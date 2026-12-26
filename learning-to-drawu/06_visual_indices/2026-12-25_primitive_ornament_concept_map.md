---
title: "Conceptual map: historical primitives and drawing execution"
date: 2026-12-25
status: proposal
baseline_status: not_adopted
---

# Conceptual mapping

The map links artifact evidence to geometric concepts, lesson procedures and their visualizations. It preserves the existing Rosetta Stone roles and identifies three proposed additions for comparing actual practice: exercise conditions, drawing attempts, and assessment observations.

Historical chronology is a record of attestation. Instructional prerequisites are separately specified in each recipe. An older artifact can support a more complex task, and the same primitive can return in several lessons.

## Read the map

Solid edges instantiate existing schema roles: lesson uses artifact; lesson stages recipe; artifact evidences geometry; recipe constructs geometry; visual asset renders recipe. Dashed edges propose how a recipe, a condition and a recorded attempt could support assessment. Diagram spacing has no asserted conceptual metric.

[Graphic](2026-12-25_primitive_ornament_progression/concept-map.svg) · [Editable Mermaid source](2026-12-25_primitive_ornament_progression/concept-map.mmd) · [Typed packet](2026-12-25_primitive_ornament_concept_map.json) · [Interactive practice](2026-12-25_primitive_ornament_progression/index.html)

## Granular contributions

Four proposed conceptual particles are anchored within the continuous lesson: working granularity; execution versus projection; lateral versus complexity progression; and evidence/lesson identity. Each has an opaque UUID and a separate occurrence ID. Their proposed atomic bundle records their joint use without treating the document as one concept or creating a separate file per concept.

The physical `source_artifact`, ideal `primitive_concept`, and disciplinary term remain separate records. An artifact can evidence more than one geometry. A geometric resemblance does not establish historical transmission, a shared symbol, or an identical construction procedure.

## Term inventory and field distinctions

| Term | Field / status | Working definition | Example / source | Contribution |
|---|---|---|---|---|
| Geometric engraving | Archaeological source term | Deliberate incised arrangement of marks | Trinil; lesson S1 | Separates incision from drawing by deposited pigment. |
| Crosshatching | Art / archaeological description | Two or more crossing stroke families | Blombos; S2 | Adds a relationship without adding a new stroke family. |
| Hatched band | Archaeological motif term | Repeated strokes organized through a band | Howiesons Poort; S3 | Couples interval and boundary constraints. |
| Iteration | Formal analysis | Reapplication of a specified operation | S3 | Distinguishes the operation from its resulting pattern. |
| Embedding | Formal analysis | Organization nested within another level | S3 | Distinguishes hierarchy from simple density. |
| Chevron | Modern drawing exercise | Two joined segments; this exercise specifies equal arms and 90 degrees | Present lesson, not an attributed ancient recipe | Declares unit and parameters. |
| Lozenge / diamond | Art vocabulary and geometric interpretation | Quadrilateral form; the ideal 90-degree exercise produces a square in a diamond orientation | Susa S4; present construction | Keeps physical instance distinct from exact ideal geometry. |
| Spiral | Geometry / ornament description | Trajectory turning about a center with changing radius | Newgrange; S5 | Distinguishes a spiral from a closed circle. |
| Meander | Ornament vocabulary | Recurrent angular route | Attic krater; S8 | Adds turn-sequence and corridor demands. |
| Interlace | Art / ornament vocabulary | Strands arranged with crossing relationships | Lindisfarne; S6 | Requires continuity and over/under decisions. |
| Star-and-cross panel | Architectural ornament description | Arrangement of complementary tile forms | Iranian tile; S7 | Separates module boundary, inner ornament and field. |

Definitions are concise working paraphrases, not claims of exact equivalence across fields. The full lesson supplies source URLs. The JSON source-artifact records are the instantiation inventory: accession/publication, dates, carrier, source, geometry basis, uncertainty, and rights status are independently recorded. Precise mathematical distinctions are stated for the modern exercise; approximate historical forms are not silently idealized.

## Existing schema crosswalk

The packet uses `docs/sacred-geometry/primitive-engine-rosetta-stone.schema.json` version 1.0.0. Its legacy `canonical_name` key is retained for compatibility; all new geometry entries remain proposal instances. No existing primitive IDs are guessed. New IDs are local proposal IDs, not claims of identity with existing database concepts.

The schema names visual assets as raster evidence, but its fields permit a MIME type. This proposal provides both SVG and PNG and labels the SVG as an original schematic. The interactive HTML is a view, not historical evidence.

## Proposed extensions

`exercise_condition` records orientation, stroke direction, scale, support and distinct actor/recipient/camera frames. `drawing_attempt` binds a recipe to those conditions and a timepoint. `assessment_observation` records a criterion, observation and revision. No learner measurements have been collected; the packet describes their future structure.

## Persistence scope

Repository files are a proposed lesson and its derivative maps. The authorized Supabase write uses a new draft curriculum-study record and graphic asset records in existing tables; proposed links stay within study metadata. Existing accepted-primitive tables and the source schema remain untouched. A Drive copy requires a resolved account and Inbox. Figma, Notion and Replit can use the SVG, Markdown and HTML respectively, but no unidentified destinations are invented.
