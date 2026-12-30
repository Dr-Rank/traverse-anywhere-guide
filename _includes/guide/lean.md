Every pawn leans left and right with **Q** and **E**, on all four movement systems (CMC, GMC, Network Prediction Mover
and Chaos Mover): armed or unarmed, standing or crouched, idle or walking, in first and third person. Nothing to set up:
a **Traversal Lean** component is added at runtime to every pawn with a Traversal Action component (**Auto Add Lean
Component** in Project Settings > Plugins > Traverse Anywhere Lean, on by default). Add the component to your pawn yourself
to change its settings. The body leans through the **Traversal Lean** animation node, which full GASP pawns get at setup;
a pawn with your own animation graph leans only where that graph has the node.

**Walls.** A lean stops short of a wall instead of putting the head through it, and leaning away from one is always
free.

**Multiplayer.** The lean is predicted on all four movement systems: your machine sends its lean with your moves and the
server steps the same lean, so the server's copy (its hitboxes) leans with you. Other players see the amount from the
movement system's own replication.

**The pose.** Setup puts a **Traversal Lean** node in front of foot placement in the generated graphs. It rolls the
spine about a pivot above the hips, gives part of the roll back through the neck so the head stays nearer level, and
keeps the feet planted. Unarmed, the arms mostly follow the torso (**Arm Counter Fraction**, 0.3): the arm on the
dipped shoulder comes in alongside the body and the other sits a little out. 1 keeps the arms hanging straight down,
which looks drunk on a rolled torso; 0 lets them move with it. Holding an item, the item rides the chest at the hip and
the head while aiming, and the arms are re-solved onto its grip. To give a graph of your own the node, use **Add
Lean To Animation Graph**.

**The camera.** The first-person eye moves and rolls with the lean, swept against walls so it cannot pass into them.

**Settings** (on the component): **Enable Lean**; **Tuning Standing** and **Tuning Crouched** (roll at a full lean, 28°
standing, pivot and eye heights, the spine's share of the roll, how much of it the head gives back, and the run speed at
a full lean, ×0.75; walking is never slowed); **Smoothing Time** (0.12 s, about three times this to a full lean);
**Wall Radius** (12 cm); **Wall Use Trace Channel** and **Wall Trace Channel** (off by default: only static geometry
stops a lean, so the owner and the server always agree; on, whatever blocks the channel stops it, such as **Camera** for
doors, props and other characters, which can stand slightly elsewhere on the server for a moment, so a lean right beside
a moving one may be corrected); **Sprint Cancels Lean**; and the input action. The player's **Hold** or **Toggle** choice is saved per player (**Set Lean Mode**).

**Speed is yours.** Multiply your movement speed by **Get Lean Speed Scale** where your movement system simulates it.
Call **Block Lean** (with a reason) for game states Traverse Anywhere does not know about, such as downed, on the owning
machine and the server alike.

**AI.** Call **Set Lean Target** on the server with -1 (left) to 1 (right), and 0 to stand upright again. It ignores the
player's **Hold** or **Toggle** choice.
