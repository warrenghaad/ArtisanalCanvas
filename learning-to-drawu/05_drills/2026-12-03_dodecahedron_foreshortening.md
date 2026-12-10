# Drawing a dodecahedron: twelve pentagonal faces, one connected volume

Date: 2026-12-03 (America/Phoenix)  
Project: Learning to Drawu / Line All Richie  
Status: studio lesson; proposed curriculum placement. No canon changes.

**Yes—a dodecahedron. Think of twelve flat pentagonal windows closing around one volume.** Each pentagon is a face of the solid, and each face occupies its own plane. A dodecagon is a flat twelve-sided polygon. The earlier suggestion of a pentagonal prism misread the intended construction.

A regular dodecahedron has **12 congruent regular pentagonal faces, 30 edges, and 20 vertices**. Three faces meet at every vertex. The pentagons have the same physical shape, but look different in a drawing because their planes have different orientations. [Geometry references: Wolfram MathWorld](https://mathworld.wolfram.com/RegularDodecahedron.html) and [David McCooey's polyhedron model](https://dmccooey.com/polyhedra/Dodecahedron.html).

The skill to practice is **keeping shared corners and edges connected while the apparent shapes of the faces change**.

## 1. Build the easiest complete view

Start by looking straight at one pentagonal face. The image below uses parallel projection: it isolates orientation without adding near-versus-far size changes.

- **Draw one central pentagon.** Point one corner downward if that helps you associate it with a chin. Put a small dot at its center.
- **Draw a larger guide circle.** Its radius is about **1.6 times** the distance from the center to a pentagon corner. For example, if a corner is 2 cm from the center, the larger circle's radius is about 3.2 cm. The exact factor for this projection is the golden ratio, approximately 1.618.
- **Extend five rays.** Go from the center through each pentagon corner until you reach the larger circle. Mark the five outer intersections.
- **Add five more outer dots.** Place one halfway *around the arc* between each pair of outer dots. You now have ten evenly spaced dots. Putting the extra points halfway along the straight chord would flatten the outer corner.
- **Join the ten outer dots in order.** Then keep the short connector from each central pentagon corner to the outer dot on its ray. The center-to-corner portions of the rays are only construction guides.
- **Read the six visible faces.** There is one central pentagon and five surrounding pentagons. The other six faces are on the back. Each surrounding face has five sides: one central edge, two connectors, and two outer edges.

The ten-sided silhouette belongs to this viewing direction. It does not change the solid's identity: the object still has twelve faces.

Use **light guide lines, medium shared edges, and a heavier outer contour**. If you are using a single pen, keep construction marks sparse and reinforce the chosen boundary after the structure reads.

This exact scaffold was calculated from a regular dodecahedron's 3D vertices. It is an orthographic drawing construction, not a general recipe for every close perspective view.

![Four stages for constructing the face-on dodecahedron](../06_visual_indices/2026-12-03_dodecahedron_foreshortening/01-construction.png)

## 2. Turn the whole solid and follow one face

In the next plate, **P is always the same pentagon**. Its amber fill is a tracking aid. Compare the marked corners across the views.

- In the straight-on view, P shows its regular shape.
- In the sideways turn, its apparent width decreases. Its edges change their slopes, and the neighboring faces change with it.
- In the tip, its apparent height decreases. A different balance of surrounding faces becomes visible.
- In the combined turn and tip, compare both changes together.

**Place shared corners before joining them.** A corner shared by neighboring faces gets one position on the page. A shared edge gets one line. The faces do not each get their own version of that edge.

To copy a turned view, first mark the extreme top, bottom, left, and right points. Place P's five corners inside that envelope. Add its neighbors using those same corners and edges. Finish with the silhouette and then a few plane values.

If the form seems to split into separate tiles, check where two neighboring pentagons are demanding different positions for the same corner. Repair that junction before adding shading.

![The same dodecahedron face followed through turn and tip](../06_visual_indices/2026-12-03_dodecahedron_foreshortening/02-turn-and-tip.png)

## 3. Learn what foreshortening does inside a face

Now isolate the marked pentagon. The guide lines and dot are attached to its plane, so they turn with it.

In the controlled parallel-projection examples below:

| Motion from facing the viewer | What changes in the drawing |
| --- | --- |
| Turn 60 degrees around a vertical axis | Width becomes half its original value; height stays the same. |
| Tip 60 degrees around a horizontal axis | Height becomes half its original value; width stays the same. |
| Roll within the picture plane | The whole pentagon changes angle without this directional compression. |

These width/height statements apply to the specified axes and projection. At 90 degrees from facing you, the plane is edge-on.

**A turned pentagon is not simply a uniformly smaller pentagon.** Its projected proportions change in the direction of the turn. Its interior marks obey the same change.

For head drawing, take this as practice in making a forehead plane, cheek plane, side plane, and underside belong to one volume. Let their anatomical contours differ from these equal pentagons. A drawn cross on one pentagon remains a planar mark; an actual nose or brow adds its own volume.

![One pentagonal face with guide marks shown straight-on, turned, and tipped](../06_visual_indices/2026-12-03_dodecahedron_foreshortening/03-one-face.png)

## A short pen session

**Two minutes:** draw the straight-on scaffold once. Check that all five surrounding regions have five sides.

**Three minutes:** copy a turned view, keeping P identifiable. Plot corners with dots before connecting them.

**Three minutes:** copy a tipped view. Carry one crossline or small dot with P to make its orientation easier to see.

**Two minutes:** choose a single drawing and strengthen only the silhouette and selected shared edges. Use sparse hatching to separate planes. The aim is a coherent volume; even-looking individual pentagons are not the success criterion.

You are working on three things at once: connected volume, foreshortening, and deliberate line hierarchy.

![A regular dodecahedron turning and tipping with one face highlighted](../06_visual_indices/2026-12-03_dodecahedron_foreshortening/04-rotation.gif)

## Conceptual placement and provenance

This lesson belongs in **Plane → Volume → Rotate**, across **primitive forms, perspective, and line control**, with **visual construction, comparison, and iteration** as learning modes. These are descriptive learning coordinates, not a reassignment of the separate software-architecture axes.

The existing repository model at `docs/sacred-geometry/primitive-engine-rosetta-stone.schema.json` provides these relationships:

| Existing relationship | Instance in this lesson |
| --- | --- |
| lesson → stages → construction_recipe | This lesson stages the face-on scaffold and controlled rotations. |
| construction_recipe → constructs → primitive_concept | The drawing procedure constructs a representation of the regular dodecahedron. |
| visual_asset → renders → construction_recipe | The PNG plates and GIF render the scaffold and rotations. |

The prior [Facial Planes and the Affect Atlas](https://app.notion.com/p/3ec410ee31e9813898aff267de5a3230) contains a proposed `FaceDepthCarrier → supports → FacialPlaneScaffold` relation. The new **proposed** connection is `RigidPlaneRotationStudy → practices depth relations used by → FacialPlaneScaffold`. This does not assert anatomical equivalence between a head and a regular dodecahedron.

Mathematical properties are separated from the proposed teaching sequence. No new model term or instructional approach is automatically elevated to canon.

## Animation Studio Candidate

**Candidate:** yes.  
**Component:** DodecahedronPlaneStudy.  
**Purpose:** show how joined pentagonal planes change projection while preserving their connections.  
**Inputs/controls:** yaw, pitch, roll, highlighted face, corner labels, hidden-edge display, projection mode.  
**States:** straight-on, turn, tip, combined rotation, individual face isolation.  
**Combines with:** FacialPlaneScaffold and drawing comparison studies.  
**Suggested component-spec path:** `learning-to-drawu/06_visual_indices/DodecahedronPlaneStudy.md`.

## Running Project Sum

**Last session / current thread:** moving from difficulties with facial foreshortening to a connected solid composed of pentagonal faces.

**New concepts added:** dodecahedron versus dodecagon; shared-edge and shared-vertex construction; exact face-on scaffold; turn versus tip; interior marks attached to a plane.

**Visuals requested or needed:** three detailed PNG study plates and one rotation GIF, using exact geometry and line hierarchy.

**GitHub candidate exports:** the lesson, raster references, rendering source, conceptual map, and conversation record.

**Open questions:** how the user's first drawn solid handles shared corners and whether turning or tipping is more difficult. No judgment about execution is possible before seeing a drawing.

**Next best action:** draw the face-on scaffold, then copy one turned version with the same face marked P.

## Sources

- Wolfram MathWorld, [Regular Dodecahedron](https://mathworld.wolfram.com/RegularDodecahedron.html): face, edge, and vertex counts; coordinates; projection examples.
- David McCooey, [Dodecahedron](https://dmccooey.com/polyhedra/Dodecahedron.html): independent model and regular pentagonal faces.
- Wolfram MathWorld, [Dodecagon](https://mathworld.wolfram.com/Dodecagon.html): the twelve-sided planar polygon.
- Wolfram Language, [Dodecahedron](https://reference.wolfram.com/language/ref/Dodecahedron.html): regular solid and geometric-transform representation.
- Existing project materials: `04-PROJECT-INSTRUCTIONS-use-this-one-Supplement-with-othrr-.txt`, `05-Agentic-drawing-learning.txt`, the repository schema named above, and the linked Affect Atlas.

The face-on radius relation and rendering projections were calculated directly from the mesh. All visuals are new deterministic raster renderings of that mesh.
