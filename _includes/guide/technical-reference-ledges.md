This is the detailed reference behind the chapters above: the trace channel, what the Traversable component traces, the ledge API and every component setting. Section numbers (§) refer to the technical reference.

### 1. The `Traversable` trace channel

**On a Game Animation Sample project this is already done — skip to §2.** GASP ships a trace
channel named `Traversable` (its own traversal system uses it, alongside the
`TraversalObjectPreset` collision profile), and the component's `TraceChannelName` defaults to
exactly that name. Confirm it under *Project Settings → Engine → Collision → Trace Channels* if you
like, but there is nothing to create.

The rest of this section matters only if you **renamed or removed** GASP's channel, or you're
running the component in a project that never had one.

The component makes your obstacle *block a channel*, and your traversal system detects obstacles by
*tracing that channel*. Without the channel there is nothing to block and nothing to trace, and no
traversal is ever offered — silently, with no error.

**Project Settings → Engine → Collision → Trace Channels → New Trace Channel**

- **Name:** `Traversable`
- **Default Response:** `Ignore`

That writes a line like this into `Config/DefaultEngine.ini`:

```ini
+DefaultChannelResponses=(Channel=ECC_GameTraceChannel1,DefaultResponse=ECR_Ignore,bTraceType=True,bStaticObject=False,Name="Traversable")
```

`ECC_GameTraceChannel1` will differ in your project depending on how many channels you already have.
**That is exactly why this plugin selects the channel by name and not by index.** An `ETraceTypeQuery`
value is a position in a per-project list: `TraceTypeQuery3` means "Traversable" in one project and
something else entirely — or nothing — in the next. The component resolves `TraceChannelName`
against your live collision settings on register, so the same default works in every project.

If you already have a differently-named channel for this, set `TraceChannelName` on the component to
match rather than renaming yours.

> **The name must match exactly**, including case. A mismatch is not a compile error — it is a
> runtime no-op. See Troubleshooting.

---

### 2. Add the component to your obstacles

#### 2.1 The simple case

Add a **Traversable** component (class `UTraversableComponent`, category *Traversal*) to any actor
you want to be traversable — Blueprint or C++, static mesh, skeletal mesh, or several meshes at once.

For a crate, a wall, a ledge, a shipping container — anything whose collision already matches its
traversable shape — that is the entire setup. On register the component sets every one of the owner's
primitive components to **Block** the `Traversable` channel, leaving all their other collision
responses exactly as you configured them.

- To exempt a primitive (a trigger volume, a decorative mesh), add a component tag and list it in
  **Excluded Component Tags**. Excluded primitives are invisible to this plugin entirely — see §2.3.
- To manage the channel yourself, untick **Auto Configure Collision** and set the responses however
  you like.

#### 2.2 What the component actually traces

Worth understanding before you point it at anything complicated, because it determines the quality of
your ledges:

- **Only the owner's own primitives.** Never a world trace. A neighbouring object can never supply
  this obstacle's back edge, which a channel trace through the world could easily do — two crates
  side by side would otherwise report one continuous surface.
- **Simple collision only.** Probes run with `bTraceComplex = false`, so they hit the collision
  hulls, never the render triangles. **The quality of your simple collision is the quality of your
  ledges.** A mesh with no simple collision is invisible to the component; a mesh with a sloppy
  auto-convex hull produces sloppy ledges.
- **Excluded primitives are skipped by the probes as well as by collision setup.** That is the
  mechanism behind §2.3.
- **Generated proxies take over.** Once any non-excluded primitive on the owner is a generated proxy
  (component tag `TraversalGeneratedProxy`) with query collision enabled, *only* such proxies are
  traced and configured; the visual meshes are left alone. Remove the proxies and the rule falls away.
  See §2.3.

This is good news for detailed meshes: a rock or a ruined wall is traced against its handful of
convex hulls, not thousands of triangles, so the cost stays flat regardless of visual complexity.

#### 2.3 Proxy collision for complex shapes

Reach for a proxy when the **traversable shape differs from the visual shape**:

- organic or curved geometry — rocks, rubble, fallen trees — where hulls give a jagged top edge
- meshes whose top face is bevelled, domed, or cluttered with detail
- assemblies where only part of the object should be traversable (a wall with a low section)
- imported meshes with poor or missing simple collision that you would rather not re-author
- anywhere you want the *designed* vault height rather than whatever the art happens to measure

**One click from a static mesh asset**

Back up your project before installing or running setup. Setup can change shared skeletons,
animations, Blueprints and project configuration. The setup window includes a persistent reminder.

Right-click a single static mesh asset in the Content Browser and choose **Make Traversable**.
This creates and saves a uniquely named `BP_Traversable_<Mesh>` under
`/Game/TraverseAnywhere/TraversableObjects`, with the original mesh as the root component,
a Traversable component and generated proxies. The Content Browser selects the new Blueprint,
ready to drag into a level. The source mesh is not modified. This shortcut currently supports static
mesh assets; existing Actor Blueprints use the component workflow below. It is unavailable in PIE.
Generation errors prevent saving an incomplete Blueprint; a save error keeps the complete Blueprint
available for recovery and reports the failure.

**Generate Proxies on existing Blueprints**

If the actor is a Blueprint, its **Traversable** component's Details panel has a **Generate proxies
for `<BP>` (all instances)** button — **Rebuild …** once it already has proxies — in the
**Traversable Proxy** category, plus a **Remove proxies** button beside it. It reads the Blueprint's
static meshes and instanced static meshes (spline meshes followed along their spline, child actors'
meshes included), fits a set of hidden boxes to the shape with a top-down height map, and writes them
into the Blueprint — so every placed instance gets the result at once. It changes the **Blueprint**,
never a single placed actor; one undo step per press; the tool never saves for you.

The fitter flattens narrow spikes — rebar, antennae, posts, anything narrow in *every* direction —
while a long feature such as a wall or a handrail survives by its length (a handrail sets the ledge
height, which is usually what you want). Box tops take the highest cell of each merged region of the
filtered height map. `ProxyMaxTopHeightError` caps fitting tolerance at 5 cm by default; the
`ProxyMaxLedgeHeightError` limit is tighter at 2.5 cm across exposed edges and the inward top-probe
region. Raised corners stay local while the middle can use larger boxes. The default 2.5 cm cells
sample detailed ledges more closely. These bounds apply to the filtered map, not the original visual
mesh. A crate becomes one box, a stepped wall one box per step, a rock a set
of plateaus, and even a single-sided wall or fence "card" still gets a proxy. Lower decorative shelves
beside taller geometry, such as container door latches, are omitted when their connected top cannot
hold a 60 cm square. Standalone thin walls remain available for vaults, and usable steps remain.
This filters abrupt rises; it does not erase smooth ramps. Generation reports omitted cells. Set
`ProxyMinSideShelfDepth` to `0` to retain these details. Existing proxies need **Generate Proxies**
again to apply the filter. This geometry check does not replace the runtime capsule room checks.

**Rough surfaces.** Cliffs, rubble, rock ledges and corrugated metal can need more than 256 boxes to stay within these
bounds. Rather than refuse them, the fitter then tries coarser cells (5, 10, then 20 cm) and, if that is still too many,
a looser height error (10, 20, then 40 cm), and keeps the first fit within 256 boxes. The result's first line says which
it used: with a 20 cm height error a hand can sit up to 20 cm above the visible rock. Coarse cells also bridge gaps
narrower than a cell. A mesh that the accurate fit can take is never coarsened. If even the coarsest fit needs more than
256 boxes, nothing is generated and existing proxies stay; give such a mesh hand-made proxy boxes (below). **Proxy
Simplify** (below) goes further on purpose: it uses 40 and 80 cm cells and up to 160 cm height error to reach its box
limit.

Once generated proxies exist, the component traces **only** them, and only ones with query collision
still enabled. The source meshes are left completely untouched and keep their own collision for
everything else — bullets, footsteps, physics. **Remove proxies** deletes them and the component goes
back to tracing the meshes. **Excluded Component Tags** still apply on both sides: an excluded mesh is
never read as a source, and an excluded proxy is never taken over by the new rule. Traversal Action's
forward sweep follows the same selection, so a protruding visual collider cannot hide an inset
proxy. Standing-room and top-clearance checks still include the original gameplay collision, except where
**Generate Fitted Pawn Collision** is on (every **Make Traversable** Blueprint): there the fitted pawn collision, which is what
the pawn stands on, is checked in place of the source meshes whose pawn collision they replace. A Fab or Quixel mesh's
own collision is often one convex hull around the whole mesh, standing proud of the top the hands land on.

- **Greyed out**, reason in the tooltip: the actor isn't a Blueprint; Traversable was added to one
  placed actor only, not the Blueprint; the Blueprint is engine content; a parent Blueprint already has
  generated proxies (rebuild them there — **Remove** still works on a child's own proxies); a loaded
  child Blueprint has its own proxies; the selection mixes a Blueprint with its own child; or Play In
  Editor is running.
- **Skipped with a warning**: skeletal meshes; other collision components (shape components,
  procedural/dynamic meshes); meshes whose triangles can't be read.
- **Refused outright, changing nothing**: geometry over 5 million triangles (a warning appears above
  1 million); no usable static mesh geometry; an abstract Blueprint (generate on a concrete child
  instead); no trace channel named by `TraceChannelName` (object channels are refused).

Tuning lives on the component itself — `ProxySimplify`, `ProxyCellSize`, `ProxySpikeFilterRadius`, `ProxyMinSideShelfDepth`,
`ProxyHeightTolerance`, `ProxyMaxTopHeightError`, `ProxyMaxBoxes`, `bShowLedgePreview` — see §4. They are edited **in the Blueprint only**
(`EditDefaultsOnly`), because Generate reads the Blueprint's class defaults: one set of proxies serves
every placed instance. For the same reason a placed instance's own `ExcludedComponentTags` or
`TraceChannelName` override is honoured at runtime but **not** by Generate, which only sees the
Blueprint's values.

**Non-uniform scale.** A root component with non-uniform scale in the Blueprint forces the boxes
axis-aligned to *it*, so a shape rotated relative to the root gets a staircase of boxes instead of one
clean yawed box. The opposite case is a **placed instance** scaled non-uniformly — differently along X
and Y — after the proxies were generated: a rotated proxy is then stretched along its own axes rather
than the actor's and no longer matches the mesh. The editor logs a warning naming the actor. Scale
such instances uniformly, or give the Blueprint a non-uniformly scaled root so the proxies are
generated axis-aligned. (Scaling only Z is always safe.)

**Placed much bigger or smaller than the mesh.** Generate fits the boxes at the mesh's own size, so cells and height
errors are in the mesh's centimetres. A rock placed at 8× then has boxes, and pawn collision, eight times coarser than
the fit allowed for: a lid recessed a few centimetres can vanish, and a box can stand tens of centimetres above the rock.
Select the placed actor and press **Fit proxies to this instance's scale** in the Traversable's Details. It refits the
**Blueprint** at that scale (stored as **Fit Proxies At Scale**), so the boxes keep their accuracy in real centimetres at
that size; it adds more boxes rather than enlarging the same ones. Every instance of the Blueprint shares the one fit,
so for the same mesh at very different sizes use one Blueprint per size. A scale that differs between X and Y forces
axis-aligned boxes, as above.

**Fitted pawn collision.** With **Generate Fitted Pawn Collision** on (every **Make Traversable** Blueprint), Generate
writes a second set of collision for the pawn to stand on and walk into, separate from the traversal proxies. It is never
traced for ledges, and during gameplay it replaces the source meshes' Pawn collision. The traversal proxies leave out
spikes and shallow side shelves so those never become false ledges; the pawn collision keeps them, so a pawn cannot walk
into a rock's sloping base. **Fitted Pawn Collision Shape** picks its form:

- **Convex** (the default): up to 64 convex pieces (`TraversalPawnHull_N`) fitted to the mesh to within 5 cm. Slopes stay
  slopes and shelves keep their depth, so the pawn walks on the rock itself: on rough Quixel rock it stayed within 1 cm
  of the visible surface while walking, where boxes let it sink up to 30 cm in. A heavy mesh is simplified to 60,000
  triangles first, so even a million-triangle mesh fits in a few seconds.
- **Boxes**: flat-topped boxes (`TraversalPawnCollision_N`, blue), each covering the highest point under it, fitted with at
  most 20 cm cells and 10 cm height error. Easier to see and adjust by hand, but a rough face becomes a staircase standing
  proud of the rock. If they would need more than 512 boxes, the traversal proxies carry the pawn collision instead, and
  the result says so.

Proxy boxes you add by hand with **Blocks the Pawn** ticked work alongside either shape, so you can add a step or a
shelf to convex pawn collision without switching to boxes.

**What Generate writes.** Every ledge box is a **Traversal Proxy Box** component, filed under two scene components so each
set collapses in the Components panel: **LedgeProxies** (orange boxes, `TraversalProxy_N`) and **PawnCollision** (the
convex pieces, `TraversalPawnHull_N`, or with Boxes chosen blue boxes, `TraversalPawnCollision_N`). A box that does both is
purple. Convex pieces are drawn as blue wireframes (grey when unticked).

**Adjusting the boxes by hand.** The boxes are ordinary components: select one in the Blueprint editor and move or
resize it in the viewport, or copy, paste, duplicate or delete it as you would any component. Each has two checkboxes
under **Traversal Proxy**, and its collision, object type and tags follow from them, so you never set a channel or tag
yourself:

- **Offers Ledges**: traversal traces hit it, so its top edges can become ledges.
- **Blocks the Pawn**: the pawn stands on it and cannot walk through it.

While the Traversable or any proxy box is selected, a **green line** runs along every top edge with a drop of 30 cm or
more beyond it. Those are the places where traversal can find a ledge, and the lines update as you drag. This is a
preview: the game's own checks (ledge width, room for the pawn, the chooser's heights) still decide which ledges are
used. Turn it off with **Show Ledge Preview**.

**Rebuild keeps your edits.** A box you added, moved, resized or re-ticked is kept by **Rebuild**, and Rebuild leaves out
the generated boxes it would put in the same place. **Keep on Rebuild** keeps a box you have not changed. To remove a
ledge, untick **Offers Ledges** rather than deleting the box: a deleted generated box comes back on the next Rebuild,
but an unticked one does not. A box with neither checkbox ticked keeps Rebuild from putting anything there.
**Rebuild, discarding hand edits** starts again from the meshes alone, convex pieces included.

**Adjusting the convex pieces by hand.** Convex pieces are components too, and they work the same way. Select one in the
Blueprint editor and move, rotate or scale it in the viewport; a generated piece sits at its own centre, so it turns and
scales in place. Copy, paste, duplicate or delete pieces like any component. Each has, under **Traversal Proxy**:

- **Blocks the Pawn**: the pawn stands on it and cannot walk through it. Untick it to take a piece away: like an
  unticked box, an unticked piece is kept and stops Rebuild putting the generated piece back, where a deleted one
  returns on the next Rebuild.
- **Keep on Rebuild**: keeps a piece you have not changed.
- **Shape From Mesh**: pick any static mesh to give the piece that mesh's shape, the convex hull of its simple collision
  (or of the mesh itself if it has none). The mesh's pivot sits at the piece, so move, rotate and scale it into place.
  One piece is one convex shape: for an L-shaped step, use two pieces. The mesh is only read, never referenced at runtime.
- **Hull Points**: the piece's corners, in its own space, for exact numbers.

Press **Add convex piece** on the Traversable to add one under PawnCollision, a box the size of the meshes, or use **Add
Component → Traversal Convex Proxy**. Rebuild keeps every piece you added or changed, and leaves out the generated piece an
edited one came from, so your edit is what the object has there. Like a box that blocks the pawn, a piece you add replaces
the meshes' Pawn collision during gameplay, so on an object without fitted pawn collision, cover everything the pawn
should collide with.

**Fewer, bigger boxes.** **Proxy Simplify** sets how many traversal proxies Generate may use: **Accurate** allows up to
256, **Balanced** 64 and **Simple** 16. Simple fits the biggest boxes the shape allows, which leaves only a few to adjust
by hand. A rough surface loses detail when simplified (the result says by how much), so check the green ledge lines. The
fitted pawn collision is not simplified, whichever you pick.

**Doing it all by hand.** If Generate does not get a complex object right, you can skip it altogether. Press **Add proxy
box**: it adds one Traversal Proxy Box the size of the meshes under LedgeProxies, and with Generate Fitted Pawn Collision
on it also blocks the pawn. You can also use **Add Component → Traversal Proxy Box**. Shape the boxes to the object, and
copy, paste and duplicate them to build up the rest. As soon as a proxy box exists, the component traces only the proxy
boxes. With **Blocks the Pawn** ticked on any box, the boxes also replace the meshes' Pawn collision during gameplay. A
box's **top face is the ledge**, so put it exactly where the hands and feet should land. A later Generate or Rebuild keeps
every box you made.

```
BP_Rock
├── RockMesh                      (StaticMesh, detailed)          keeps its own collision for bullets, physics
├── LedgeProxies
│   ├── TraversalProxy_0          (Traversal Proxy Box)           Offers Ledges   ← ledges come from these
│   └── TraversalProxyByHand_0    (Traversal Proxy Box, by hand)  Offers Ledges
├── PawnCollision
│   └── TraversalPawnHull_0       (Traversal Convex Proxy)        Blocks the Pawn ← the pawn stands on these
└── Traversable                   (this component)
```

**When to press Rebuild.** A Traversal Proxy Box takes its trace channel from the Traversable's `TraceChannelName` when
it registers, so renaming the channel needs no Rebuild. Rebuild after changing the meshes or the **Traversable Proxy**
settings.

**Without a Blueprint, or with any other shape.** A Traversal Proxy Box works on a placed actor too. Any other simple
shape or static mesh can serve as a proxy: set it **Hidden in Game**, give the visual mesh a component tag such as
`TraversalIgnore`, and add that tag to **Excluded Component Tags**. The component then sees only the proxy and sets the
`Traversable` response on it for you.

**A proxy does not have to cover the whole object.** For a long wall with one low section, box only
the low section — the rest simply offers no ledge, which is the correct answer.

**Multiple proxies are fine.** The probes consider every non-excluded primitive and take the nearest
hit, so a stepped object can carry one box per step.

> **Height-label caveat.** The editor height label starts from `GetActorBounds(colliding components
> only)`, which is **not** filtered by `ExcludedComponentTags`. If your excluded visual mesh still
> has collision and is taller than the proxy, the label can read high even though the ledges are
> correct. The label is a level-building convenience, not a runtime value — `GetLedges` is unaffected.
> To make the label agree, either give the visual mesh `NoCollision` or size the proxy to match.

In the editor the component draws a **height label** above the actor showing the real climb height in
centimetres — top surface down to the ground beneath, not bounds height, so a crate half-buried in
terrain reports the height a character actually has to climb. `~120 cm (no ground)` means no ground
was found and the figure is bounds height; for a floating platform that is correct. The label is
editor-only and is compiled out of packaged builds entirely.

---

### 3. Call `GetLedges` from your traversal logic

This is the part you wire up. The plugin supplies ledges; your system decides what to do with them.

#### 3.1 The API

```cpp
bool UTraversableComponent::GetLedges(
    const FVector& HitLocation,          // where your detection trace struck this actor
    const FVector& ActorLocation,        // the approaching pawn's location (gives approach direction)
    FVector& OutFrontLedgeLocation,      // near top edge, at top-surface height
    FVector& OutFrontLedgeNormal,        // outward horizontal normal of the near face
    FVector& OutBackLedgeLocation,       // far top edge — only valid when bOutHasBackLedge
    FVector& OutBackLedgeNormal,         // outward horizontal normal of the far face
    bool&    bOutHasBackLedge);          // false when deeper than MaxObstacleDepth
// returns true when a valid front ledge was found
```

```cpp
float UTraversableComponent::GetMeasuredHeight() const;  // climb height in cm (BlueprintPure)
```

Locations and normals rather than transforms, because that is what traversal systems store. There is
no rotation anywhere downstream, so encoding a normal as a rotation basis would only create an
ambiguity for you to undo.

> `GetMeasuredHeight` is **pure**, so every read re-runs its two traces. Cache it if you need it more
> than once, and do not call it per frame.

```cpp
void UTraversableComponent::GetTraceTypeByName(
    FName ChannelName,                       // Project Settings channel name; defaults to "Traversable"
    TEnumAsByte<ETraceTypeQuery>& TraceType,
    ETraversalTraceTypeLookup& Result);     // Found / Not Found exec pins in Blueprint
```

Trace nodes (`Capsule Trace By Channel` and its siblings) take an `ETraceTypeQuery`, and like the
collision channel itself, that value is just a position in whatever trace channels your project
declares. A literal such as `TraceTypeQuery3` means "Traversable" only by coincidence — true in the
Game Animation Sample, often false elsewhere. `GetTraceTypeByName` looks the channel up by name instead
(the same idea as `TraceChannelName`, §1), and hands you **Found** / **Not Found** exec pins rather
than a bool to check yourself, so a graph cannot reach `TraceType` without taking one of them.

> **On `Not Found`, the value is not a safe no-op.** It is the engine's own "no trace type" sentinel,
> but a trace given it silently runs as `WorldDynamic` and hits almost everything — worse than doing
> nothing. Never trace from the `Not Found` pin; branch on it instead.

#### 3.2 Wiring it into Epic's Game Animation Sample

Out of the box, GASP's own `AC_TraversalLogic` Blueprint gets ledges from spline components on
`LevelBlock_Traversable`. There are two ways to put the Traversable component in its place.
**§3.2.1**, the setup window, is the one to take. **§3.2.2** is only for keeping GASP's own
traversal Blueprint and feeding it the component's ledges by hand.

The plugin ships **no** GASP Blueprint: a pre-wired `AC_TraversalLogic` would be derived from Epic's sample content
and would break in any project that is not GASP-derived.

##### 3.2.1 Run the setup window on your character

Open **Tools → GASP & Traverse Anywhere** (or **GASP & Traverse Anywhere** on the character Blueprint editor's
toolbar), pick your character Blueprint, and press **Fix all**. Every row shows its own status, and
what each one checks and fixes is in The setup window (§8). On a GASP project:

- **No GASP folder is needed.** A character on `SK_UEFN_Mannequin` already has GASP's montages in the
  project; the **Traversal animations** row copies them into the output folder and fixes the copies
  up. GASP's own assets are only read.
- **Your level blocks keep working.** The **GASP level blocks** row appears because the project has a
  `LevelBlock_Traversable` Blueprint. Fix adds a Traversable component to it, so every placed block
  is traversed through its collision. For a box block, those ledges are the same as GASP's splines.
- **The jump input may need one edit by hand.** GASP's characters call GASP's own
  `AC_TraversalLogic` (`TryTraversalAction`) from the jump input and only jump when that fails. The
  **Jump input** row rewires only a plain `Jump` call. Anything else, it reports as Info, with what to
  wire. Call **`TryTraversalOrJump`** on the Traversal Action component from the jump input in place of
  GASP's call, so that only one traversal system answers the press (§8, *One-component setup*,
  step 3).
- **Character movement, and Mover with its plugin.** The window sets up pawns whose movement system
  has an adapter: `ACharacter` with `UCharacterMovementComponent` out of the box, which covers
  `SandboxCharacter_CMC`, and pawns with a Character Mover component when the Mover adapter is loaded (§9).
  Prepared MoverExamples pawns and the owned native Chaos pawns created by Full animation setup
  have been tested. Full animation setup imports GASP's animation graph into an owned library (§9.8);
  it does not convert your existing `SandboxCharacter_Mover` Blueprint or gameplay pawn.

Then do §2 per obstacle. The Traversal Action component traces the `Traversable` channel (§1) and
reads ledges from `GetLedges` itself, so there are no nodes to wire.

**Plugin dependencies.** `Traversal` enables `MotionWarping`, `AnimationWarping`, `Chooser`,
`PoseSearch`, `MeshModelingToolset` and `IKRig`; `TraversalMover` adds `Mover` and
`TraversalMoverChaos` adds `ChaosMover` (§9.1). The ledge-only `Traversal` runtime module retains only
`Core`, `CoreUObject` and `Engine` dependencies. UE 5.8 marks some engine dependencies as beta or
experimental, and those engine warnings are expected.

##### 3.2.2 Or: feed GASP's own `AC_TraversalLogic` by hand

Only if you would rather keep GASP's traversal Blueprint driving the character than use the Traversal
Action component. This edits your project's own copy of `AC_TraversalLogic`, so commit it first.

> **Manual integration is optional.** Follow the graph and pin instructions below on a backed-up
> project copy. The setup field guide covers the automatic Traversal Action workflow.

In `AC_TraversalLogic` → `TryTraversalAction`, find the `Cast To LevelBlock_Traversable` node fed by
the detection `Capsule Trace By Channel`. Insert a branch in front of it:

```
Capsule Trace By Channel  (Traversable channel)
  ├─ Out Hit → Hit Actor ──► Get Component by Class (Traversable) ──► Is Valid ──► Branch (Condition)
  └─ Out Hit → Impact Point ──────────────────────────────────────────────────┐
                                                                              │
Branch ── True ──► Get Ledges                                                 │
  │                  Target        = Get Component by Class ► Return Value    │
  │                  Hit Location  = Impact Point ◄──────────────────────────-┘
  │                  Actor Location = the ActorLocation variable already feeding Get Ledge Transforms
  │                     │
  │                     └─► Set members in S_TraversalCheckResult
  │                            Struct Ref = Get TraversalCheckResult
  │                            (field mapping below)
  │                              │
  │                              └─► rejoin the existing chain, at the first node
  │                                  after Get Ledge Transforms
  │
  └─ False ──► Cast To LevelBlock_Traversable   (existing spline path, unchanged)
```

Field mapping on the `Set members in S_TraversalCheckResult` node:

| From `Get Ledges` | Struct field |
|---|---|
| `Return Value` | `HasFrontLedge` |
| `Out Front Ledge Location` | `FrontLedgeLocation` |
| `Out Front Ledge Normal` | `FrontLedgeNormal` |
| `Out Back Ledge Location` | `BackLedgeLocation` |
| `Out Back Ledge Normal` | `BackLedgeNormal` |
| `b Out Has Back Ledge` | `HasBackLedge` |
| *(see below)* | `ObstacleDepth` |
| detection trace `Out Hit → Hit Component` | `HitComponent` |

**`ObstacleDepth` you must compute**, because GASP's spline function fills it internally and
`GetLedges` does not:

```
Distance (Vector):  V1 = Out Front Ledge Location
                    V2 = Out Back Ledge Location
Select:             Index    = b Out Has Back Ledge
                    Option 1 = Distance ► Return Value
                    Option 0 = 0.0 (leave unwired)
Select ► Return Value ──► ObstacleDepth
```

Both paths write the **same** `TraversalCheckResult` variable by reference, so they converge cleanly.
Leave the remaining struct fields — `ObstacleHeight`, `BackLedgeHeight`, `HasBackFloor`,
`BackFloorLocation`, `ChosenMontage`, `StartTime`, `PlayRate` — unwired: GASP's existing downstream
steps compute them for both paths, and this node runs before them.

#### 3.3 Wiring it into your own system

The same three moves apply anywhere:

1. Trace for obstacles on the `Traversable` channel — get the trace type from `GetTraceTypeByName`
   (§3.1) rather than a hard-coded `TraceTypeQueryN` literal, for the same reason `TraceChannelName` is
   a name and not an index (§1).
2. On a hit, `GetComponentByClass<UTraversableComponent>` on the hit actor; if it's valid, call
   `GetLedges` with the impact point and your pawn's location.
3. Feed the results wherever your system expects ledge data.

Nothing about this is GASP-specific. The component neither knows nor cares what consumes it.

---

### 4. Properties

#### Setup

| Property | Default | Meaning |
|---|---|---|
| `bAutoConfigureCollision` | `true` | Set the owner's primitives to block the channel on register |
| `ExcludedComponentTags` | *(empty)* | Primitives with any of these tags are never configured, traced, read as a proxy source, or counted as generated proxies |

#### Ledge

| Property | Default | Meaning |
|---|---|---|
| `MinLedgeWidth` | `60 cm` | Narrower ledges are rejected; found points are kept at least half this from a side edge, so a character does not float when traversing near a corner |
| `MaxLedgeSearchHeight` | `250 cm` | How far above the hit to search for a top surface |
| `MaxObstacleDepth` | `300 cm` | Past this depth the back ledge is reported invalid |

#### Probe

| Property | Default | Meaning |
|---|---|---|
| `SurfaceInset` | `10 cm` | How far into the object the downward probe is offset, so it lands on the top face |
| `EdgeProbeDepth` | `5 cm` | How far below the top face the horizontal edge probes run |
| `MinTopSurfaceNormalZ` | `0.7` | Reject top surfaces steeper than this — too steep to stand on |
| `TraceChannelName` | `Traversable` | Trace channel the owner is made to block, by name (§1). An object channel is warned about at runtime and refused by Generate Proxies |

#### Height

| Property | Default | Meaning |
|---|---|---|
| `GroundTraceChannel` | `TraceTypeQuery1` (Visibility) | Used to find the ground beneath the obstacle. Safe as an index where `TraceChannelName` was not: the two built-in trace types are fixed ahead of any a project declares, so this is Visibility everywhere |
| `MaxGroundSearchDistance` | `1000 cm` | How far below the top surface to look for ground before giving up |

#### Debug — editor only

| Property | Default | Meaning |
|---|---|---|
| `bShowHeightLabel` | `true` | The in-viewport climb-height label |
| `HeightLabelOffset` | `(0,0,20)` | Label offset above the owner's bounds |
| `bDrawDebugTraces` | `false` | Draw the ledge probes. **Transient** — never serialises into an asset |

#### Traversable Proxy — editor only, used by Generate Proxies

| Property | Default | Meaning |
|---|---|---|
| `ProxyCellSize` | `2.5 cm` | Height-map cell size. Smaller follows the shape more closely and produces more boxes; very large objects may have the cell enlarged automatically to cap the map's size |
| `ProxySpikeFilterRadius` | `15 cm` | Features narrower than about twice this in every direction are flattened. `0` disables the filter; clamped to `200 cm` |
| `ProxyMinSideShelfDepth` | `60 cm` | Omit lower shelves beside a taller wall when their connected top cannot hold this square footprint. A rise over half this depth distinguishes the wall from a ramp. Standalone thin walls remain. `0` disables the filter |
| `ProxyHeightTolerance` | `5 cm` | Height spread allowed within one merged box — its top is always the highest cell in it, never an average |
| `ProxyMaxTopHeightError` | `5 cm` | Caps fitting tolerance against the filtered map. Raised corners remain separate. `0` restores legacy budget fitting |
| `ProxyMaxLedgeHeightError` | `2.5 cm` | Tighter top inflation limit near exposed footprint edges, including holes, through the top-probe inset plus two cells. Larger interior boxes can use the ordinary top tolerance. `0` disables the extra constraint; legacy top fitting also disables it. Rebuild existing proxies to apply |
| `ProxyMaxBoxes` | `16` | Preferred budget; retries cannot exceed Max Top Height Error. Accuracy takes priority and an over-budget fit is reported. A fit that needs more than 256 boxes is retried coarser (see §2.3, *Rough surfaces*); if even the coarsest needs more, nothing is generated and existing proxies stay |
| `ProxySimplify` | `Accurate` | How many traversal proxies Generate may use: Accurate 256, Balanced 64, Simple 16 (the biggest boxes the shape allows, easiest to adjust by hand). It does not change the fitted pawn collision (§2.3) |
| `ProxyPawnCollisionShape` (Fitted Pawn Collision Shape) | `Convex` | The form of the fitted pawn collision: Convex pieces fitted to the mesh, or flat-topped Boxes that are easier to adjust by hand (§2.3). Only with Generate Fitted Pawn Collision |
| `ProxyFitScale` (Fit Proxies At Scale) | `1, 1, 1` | Generate fits the proxies as if the mesh were this scale, so cells and height errors are real centimetres at that size, then stores them at the mesh's own size. Set it with **Fit proxies to this instance's scale** on a placed actor (§2.3) |
| `bShowLedgePreview` | `true` | While the actor or one of its proxy boxes is selected, draw a green line along every proxy top edge with a drop of 30 cm or more beyond it, live as boxes move (§2.3) |

Edited in the Blueprint only (`EditDefaultsOnly`; they do not appear on a placed instance), and read
from the **class defaults** when you press **Generate proxies** (§2.3). Saved with the Blueprint like
any other property; editor-only data, so they are compiled out of packaged builds.

---

### 5. Performance and networking

- **No tick.** `bCanEverTick` is false; an idle traversable object costs nothing per frame.
- **Not replicated, and does not need to be.** Collision is configured identically from `OnRegister`
  on the server and every client, so they cannot disagree. `GetLedges` is a pure query — call it
  wherever your traversal decision is made.
- **Cost is per call, not per frame.** `GetLedges` runs a dozen or so probes, each a line trace against the owner's own
  primitives only, never a world trace, so a neighbouring object can never supply this obstacle's back edge. Once
  generated proxies exist, **only the proxies** are traced, and a probe tests only those whose bounds it passes through.
- **In a game, an object's proxies are one ledge set and its pawn pieces.** The proxy boxes and convex pieces in a Blueprint are
  authoring data: editor-only components, which a cooked game never loads. Saving the Blueprint (and cooking it) bakes them
  onto its Traversable, and in a game the Traversable builds them back as **one** query-only component holding every
  ledge-only box, plus one component per piece that blocks the pawn (up to 64 convex pieces, so a mantle can still pass
  through the parts at its ledge and stop against the rest). They get the same names on every machine, so a traversal's hit
  component means the same on the server and the clients. Play In Editor builds them from the Blueprint's own components,
  so edits show up before you save. Each convex piece's collision is cooked once per world and shared by every copy, and
  so is each Blueprint's ledge set.
- **Measured in a cooked Development build**, with 100 copies of a corrugated wall whose Blueprint has 201 ledge boxes and 64
  convex pieces: spawning took **1.8 ms and 0.6 MB per copy** (a plain mesh: 0.05 ms), the frame time was unchanged
  (1.41 ms against 1.44 ms with plain meshes), and `GetLedges` took **19 µs**. They do not tick and create no render state
  in a game. For objects placed by the hundred, or streamed in during play, Proxy Simplify and fewer convex pieces still
  lower the spawn cost a little further.
- **Nothing editor-only reaches a packaged build.** The height label, its retry ticker, and the
  transform-update callback that refreshes it are all compiled out. The `Proxy*` settings are
  editor-only data and the non-uniform-scale warning is editor-only code. The buttons and fitter
  live in the separate `TraversalEditor` module, which packaged builds never load.

---

### 6. Troubleshooting

#### The editor asks to rebuild modules, or says the plugin could not be compiled

On opening the project you see *"The following modules are missing or built with a different engine
version: Traversal. Would you like to rebuild them now?"* — and if you click **Yes** without Visual
Studio installed, *"Traversal could not be compiled. Try rebuilding from source manually."*

**Nothing is broken.** The plugin's binaries were built for a different engine version than the one
your project uses, and the editor is offering to compile fresh ones, which needs a C++ toolchain.
Get the matching build instead:

- **FAB:** in the launcher, **Install to Engine** again and pick the engine version your project
  actually runs on. Each engine version gets its own separate install.
- **No matching build exists** (a source-built engine, or a version not listed): install
  **Visual Studio 2022** with the *Game development with C++* workload, reopen the project, and click
  **Yes** at the prompt. The rebuild takes a minute or two.

#### Nothing happens — no traversal is ever offered

Ordered by how often each turns out to be the cause:

1. **Is the character set up?** Open **Tools → GASP & Traverse Anywhere** on it. Every row should be
   Ok, and any Info row should be one you have acted on — above all **Jump input**: nothing traverses
   until the jump input calls `TryTraversal` or `TryTraversalOrJump` (§3.2.1). If you took §3.2.2
   instead, check the new Branch is in GASP's `TryTraversalAction` and compiles.
2. **Does the obstacle actually have the `Traversable` component?** No height label above it in the
   viewport means it isn't registering.
3. **Does the obstacle have collision at all — and *simple* collision?** Probes run against
   collision hulls, never render triangles, so a mesh with no simple collision is invisible to the
   component.
4. **Is `bAutoConfigureCollision` on**, and is the obstacle's mesh not listed in
   `ExcludedComponentTags`?
5. **Is GASP's `Traversable` channel still present** in Project Settings → Collision? It ships with
   GASP, so this is rare — but if it was renamed, set `TraceChannelName` to match. Case matters.
6. **Off GASP?** Your own detection trace has to use that same channel. The component only makes
   the obstacle *blockable*; your system still has to trace for it — get the trace type from
   `GetTraceTypeByName` (§3.1) rather than a hard-coded `TraceTypeQueryN` literal. The wrong number
   traces a different channel, or none at all, so this is also the cause when traversal detects
   nothing, *or* detects the wrong objects entirely (a `Not Found` trace type falls back to
   `WorldDynamic`, which hits almost everything).

In a **Development** build a failed channel lookup logs:

```
LogTraversal: Warning: Traversable on 'BP_Crate': no collision channel named 'Traversable' in this
project, so its collision was left untouched and traversal detection will never hit it.
```

> **In a Shipping build that warning does not exist.** `UE_LOG` is compiled out of Shipping targets
> by default (`bUseLoggingInShipping`), so a missing channel is a completely silent no-op. Confirm
> your setup in Development before shipping.

#### My character still uses GASP's traversal

The jump input still calls GASP's `AC_TraversalLogic` (`TryTraversalAction`) rather than the Traversal
Action component. The setup window's **Jump input** row does not rewire that call. Replace it with
`TryTraversalOrJump` by hand (§3.2.1).

#### Traversal works on some objects but not others

- **Jagged or wrong-height ledges.** Sloppy simple collision — hulls give a rough top edge. Try
  **Generate Proxies** first (§2.3), which is built for exactly this; fall back to a hand-built proxy
  only if you need exact control.
- **Ledge too narrow.** A ledge under `MinLedgeWidth` (60 cm) is rejected by design. Lower it, or
  check the object is as wide as you think.
- **Top surface too steep.** Anything with a top-face normal Z below `MinTopSurfaceNormalZ` (0.7) is
  rejected, so a character is never warped onto a slope they slide off.
- **Obstacle too deep.** Past `MaxObstacleDepth` (300 cm) the back ledge is reported invalid and
  `bOutHasBackLedge` is false. That is the correct answer for a wall — your system should treat it as
  a mantle rather than a vault.
- **A big rock or cliff is refused.** Traversal Action (§8) climbs a tall rock a shelf at a time: each press mantles onto
  the lowest shelf the pawn can stand on, and the next press climbs on from there. A shelf counts only if the pawn's
  capsule fits on it, by the collision the pawn stands on, and it is at least the capsule's radius plus 10 cm deep; the next
  ledge up must be within about a capsule's width. Large cliffs often have no such shelf: their faces are steep, and on a
  rough face the fitted pawn collision can sit 20–40 cm above the rock, which takes the depth out of a shelf that looks
  usable. Build the route up yourself: place your own rock or platform meshes as steps, or add **Traversal Proxy Boxes**
  (§2.3) to the rock's Blueprint as shelves at least a capsule wide and deep, no more than about a capsule's width apart,
  with **Blocks the Pawn** ticked so the pawn can stand on them. The green ledge lines show where each step's edge is.

Set `bDrawDebugTraces` to see the probes: green/red lines for hits and misses, a cyan sphere and
arrow at the front ledge, magenta at the back.

#### The height label reads `~200 cm (no ground)`

No ground was found within `MaxGroundSearchDistance`, so the figure is bounds height rather than
climb height. Expected for a floating platform. Otherwise check that the floor beneath blocks
`GroundTraceChannel` (Visibility by default).

#### The label is stretched, rotated, or the wrong size

It shouldn't be — it uses absolute rotation and scale specifically so it ignores the owner's
transform. If you see this, the component was likely attached somewhere unexpected in the hierarchy.

---

### 7. Notes

- The component extends `USceneComponent` rather than `UActorComponent` for `OnUpdateTransform`,
  which is what keeps the editor height label live as you move and scale the owner.
- `GetLedges` is intentionally **not** `const`. A `const` `BlueprintCallable` compiles as a pure
  node, which drops the exec pins and re-evaluates once per output pin read — firing the whole probe
  set several times per traversal attempt.
- A miss on the front-edge probe means the top face overhangs the front. Rather than refuse, the
  component falls back to the detection hit location, which your trace already established is on the
  obstacle.

#### Regenerating `ABP_TraversalPoseHistory`

`/Traversal/TraversalAction/ABP_TraversalPoseHistory` is generated by code, not edited by hand, and the
console command that writes it refuses to overwrite an existing copy. To rebuild it:

1. Close the editor, then delete
   `Plugins/Traversal/Content/TraversalAction/ABP_TraversalPoseHistory.uasset`. Deleting it from a
   running editor is not enough: the loaded copy still blocks the rebuild.
2. Run, from anywhere:

   ```
   <Engine>/Engine/Binaries/Win64/UnrealEditor-Cmd.exe "<Project>.uproject"
     -ExecCmds="TraverseAnywhere.BuildPoseHistoryAsset, QUIT_EDITOR"
     -unattended -nopause -nosplash -NullRHI -log
   ```

   Use `QUIT_EDITOR`, not `Quit`: a bare `Quit` leaves the editor running after the asset is saved.
   The log reports `TraverseAnywhere.BuildPoseHistoryAsset: OK (...)`, or `FAILED (...)` as a
   warning with the reason.
