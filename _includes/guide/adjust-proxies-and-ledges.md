## Start with the generated result

Open the object Blueprint and select **Traversable**. Its **Traversable Proxy** section holds the proxy settings and buttons. After changing the mesh, the root scale or a proxy setting, stop Play and choose **Rebuild proxies**. The rebuilt set applies to every placed instance of that Blueprint.

Generate writes two sets of hidden collision, each in its own collapsible group in the Components panel:

| **Group** | **What it is** | **In the viewport** |
| --- | --- | --- |
| **LedgeProxies** | Boxes whose top edges become ledges to vault, mantle or climb onto. | Orange boxes |
| **PawnCollision** | What the pawn stands on and walks into, never a ledge. It replaces the meshes' Pawn collision during gameplay. | Blue wireframes |

<figure><a href="assets/images/proxies-in-blueprint.webp"><img src="assets/images/proxies-in-blueprint.webp" alt="A traversable rock open in the Blueprint editor, showing its LedgeProxies and PawnCollision groups, orange ledge boxes, blue convex pawn-collision pieces and green ledge lines" width="1400" height="914" loading="lazy"></a><figcaption><strong>A traversable rock in its Blueprint.</strong> The Components panel lists the two groups. In the viewport, orange boxes offer ledges, blue wireframes are the convex pieces the pawn stands on, and the green lines (shown while a proxy is selected) mark where traversal can find a ledge.</figcaption></figure>

While the Traversable or any proxy box is selected, a **green line** runs along every top edge with a drop of 30 cm or more beyond it. Those are the places traversal can find a ledge, and the lines follow your edits as you drag. The pawn's own checks (ledge width, room to stand, the animations' heights) still decide which ledges it uses.

<figure><a href="assets/images/traversable-proxy-buttons.webp"><img src="assets/images/traversable-proxy-buttons.webp" alt="The Traversable Proxy section of the Traversable component's Details panel, with the Rebuild, Remove, Add proxy box, Add convex piece and Rebuild discarding hand edits buttons above the proxy settings" width="766" height="405" loading="lazy"></a><figcaption><strong>The Traversable Proxy section.</strong> Select the Traversable component to find the buttons and settings.</figcaption></figure>

| **Proxy setting** | **When it helps** |
| --- | --- |
| Proxy Simplify | How many ledge boxes Generate may use: **Accurate** (up to 256), **Balanced** (64) or **Simple** (16, as big as the shape allows, so there are only a few to adjust by hand). A rough surface loses detail when simplified; check the green lines. |
| Fitted Pawn Collision Shape | **Convex** (the default) fits up to 64 convex pieces to the mesh, so the pawn walks on the rock's own slopes and shelves. **Boxes** fits flat-topped boxes: easier to see and adjust, but a rough face becomes a staircase standing up to 10 cm proud of the rock. |
| Generate Fitted Pawn Collision | Writes the PawnCollision group. Make Traversable turns it on. |
| Fit Proxies At Scale | The scale the object is placed at. Set it with the button below rather than by hand. |
| Cell size | Sampling detail for the ledge boxes. Smaller cells follow finer shapes but take more work. |
| Spike filter radius | Smooths small raised details, such as rebar or antennae, out of the ledges. |
| Min side shelf depth | Filters shallow shelves beside a taller surface, such as door latches. Default 60 cm; 0 disables this filter. |
| Height tolerance, max top height error, max ledge height error | How closely the ledge boxes follow changes in height. Defaults 5 cm, 5 cm and 2.5 cm. |
| Maximum boxes | Preferred number of boxes. Accuracy comes first; an excessive result is reported rather than replacing a usable set. |

**Rough surfaces.** Cliffs and rubble can need more than 256 boxes at full accuracy. Generate then fits with coarser cells and, if needed, a looser height error, and the result says which it used. If even the coarsest fit is too many, nothing changes and you can build the proxies by hand (below).

## Adjust proxies by hand

Proxies are ordinary components. Select one in the Blueprint editor to move, resize, rotate or scale it in the viewport, or copy, paste, duplicate and delete it like any component. Its checkboxes under **Traversal Proxy** set its collision for you; there is no channel or tag to set.

**Boxes** (Traversal Proxy Box):

- **Offers Ledges**: traversal traces hit it, so its top edges can become ledges. A box's **top face is the ledge**, so put it where the hands and feet should land.
- **Blocks the Pawn**: the pawn stands on it and cannot walk through it. A box with both ticked is purple.

**Convex pieces** (Traversal Convex Proxy):

<figure><a href="assets/images/convex-piece-details.webp"><img src="assets/images/convex-piece-details.webp" alt="The Details panel of a selected convex piece, showing its Transform and the Traversal Proxy settings: Blocks the Pawn, Keep on Rebuild, Shape From Mesh and Hull Points" width="626" height="345" loading="lazy"></a><figcaption><strong>A convex piece selected.</strong> Its Transform moves, turns and scales it around its own centre; Traversal Proxy holds its settings.</figcaption></figure>

- **Blocks the Pawn**: the pawn stands on it and cannot walk through it.
- **Shape From Mesh**: pick any static mesh to give the piece its shape: the convex hull of the mesh's simple collision, or of the mesh itself if it has none. The mesh's pivot sits at the piece. One piece is one convex shape, so use two pieces for an L-shaped step.
- **Hull Points**: the piece's corners, for exact numbers.

**Add proxy box** adds a box the size of the meshes under LedgeProxies (it also blocks the pawn when fitted pawn collision is on). **Add convex piece** adds a box-shaped convex piece under PawnCollision. You can also use **Add Component** with either type. A piece or box you add that blocks the pawn replaces the meshes' Pawn collision during gameplay, so on an object without fitted pawn collision, cover everything the pawn should collide with.

## Step by step

**Adjust a generated proxy**

1. Open the object's Blueprint. If it opens without a viewport, choose **Open Full Blueprint Editor**.
2. In the **Components** panel, expand **LedgeProxies** or **PawnCollision** and click the box or piece to change. It highlights in the viewport.
3. Move, rotate or scale it with the viewport gizmo (W, E and R switch between them), or type values into its **Transform**. For a box, drag its **Box Extent** to resize it; a box's top face is the ledge, so watch the green lines as you drag.
4. Untick **Offers Ledges** (box) or **Blocks the Pawn** (piece) to take it away rather than deleting it, so Rebuild does not bring it back.
5. **Compile** and **Save** the Blueprint. Every placed instance updates.

**Add a ledge or a shelf**

1. Select the **Traversable** component and press **Add proxy box**. A box the size of the meshes appears under LedgeProxies.
2. Scale and move it so its top is where the hands should land. Keep **Offers Ledges** ticked, and tick **Blocks the Pawn** if the pawn should stand on it too.
3. Copy and paste (Ctrl+C, Ctrl+V) or duplicate (Ctrl+D) it to build more steps.

**Add or reshape pawn collision**

1. Select the **Traversable** component and press **Add convex piece**. A box-shaped piece the size of the meshes appears under PawnCollision.
2. Move, rotate and scale it to cover the part the pawn should stand on or bump into.
3. For a rounder or more exact shape, set its **Shape From Mesh** to a static mesh, such as a rock or a wedge; the piece becomes that mesh's convex shape. Then place it with the gizmo.
4. Compile, save, and walk over it in Play to check.

## Rebuild keeps your edits

**Rebuild proxies** keeps every box and convex piece you added, moved, resized, reshaped or re-ticked, and leaves out what it would have generated in the same place, so your edit is what the object has there. **Keep on Rebuild** keeps one you have not changed.

To take something away, untick it rather than deleting it: a deleted generated box or piece comes back on the next Rebuild, but an unticked one stays out. Untick **Offers Ledges** to remove a ledge, or **Blocks the Pawn** to remove a piece of pawn collision. **Rebuild, discarding hand edits** starts again from the meshes alone.

## Performance

The boxes and pieces you see in the Blueprint are for editing. When you save the Blueprint, they are stored with it, and in a game each object builds them as one ledge component plus a component for each piece the pawn collides with. A cooked game never loads the editing copies.

Proxies cost nothing per frame: they do not tick or render, and a ledge search tests only the few boxes near it. Measured in a cooked build with 100 copies of a rough corrugated wall (201 ledge boxes and 64 convex pieces), each copy took about 1.8 ms and 0.6 MB to spawn, and the frame time was unchanged.

If you made objects with an earlier version, save their Blueprints again (or press **Rebuild proxies**) before you cook, so the game has their proxies.

## Objects placed at a different scale

Proxies are fitted at the mesh's own size. A rock placed at 8× would otherwise get boxes and collision eight times coarser, so a recessed lid can vanish or the collision can stand well proud of the surface. Select the placed actor and press **Fit proxies to this instance's scale** in the Traversable's details. It refits the Blueprint for that size, adding more pieces rather than enlarging the same ones. Every instance shares one fit, so for very different sizes of the same mesh use one Blueprint per size. Scale X and Y equally where you can.

## Big rocks and cliffs

The pawn climbs a tall rock a shelf at a time: each press mantles onto the lowest shelf it can stand on, and the next press climbs on from there. A shelf counts only when the pawn's capsule fits on it, and the next ledge must be within about a capsule's width. Many large cliffs have no such shelf. Build the route yourself: place your own rocks or platforms as steps, or add **Traversal Proxy Boxes** with **Offers Ledges** and **Blocks the Pawn** ticked as shelves at least a capsule wide and deep, no more than about a capsule's width apart. The green lines show each step's edge.

## Remove or revise a set

**Remove proxies** removes the generated shapes and restores the source mesh's original Pawn collision response. You can generate a new set later. Removing proxies from a placed Blueprint affects its shared Blueprint, so review the other instances too.

For unusual shapes, use the component's ledge controls: **Min Ledge Width**, **Max Ledge Search Height**, **Max Obstacle Depth**, **Surface Inset**, **Edge Probe Depth** and **Min Top Surface Normal Z**. The [Property reference](property-reference.html) explains their defaults.

For inspection, **Show Height Label** on the Traversable component (on by default) displays its estimated climb height above the object. **Draw Debug Traces** shows the ledge probes in the editor. These tools help explain a rejected surface; the pawn still makes the final traversal decision.

Prefer uniform scale on placed instances. For a changed shape or non-uniform scale, set the desired root scale in the Blueprint and rebuild there. Parent and child Blueprints with conflicting inherited proxy sets cannot be rebuilt independently.
