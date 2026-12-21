## Create the variant

First person works on **CMC, GMC, Network Prediction Mover and Chaos Mover**. Select **First person** on **View and extras** in [guided setup](#use-the-setup-wizard) to create the variant automatically. Use the steps below to create one later from **Advanced tools**.

1. Complete the pawn's traversal setup first. **Full GASP animation is recommended**, because it includes responsive turn in place: prepare it, install it, and select its generated pawn.
2. In the setup window's **First-person variant** section, press **Create first-person variant**. Generation is unavailable during Play.
3. Set the new variant as your GameMode's **Default Pawn Class**, then test your level.

Your selected pawn is kept as it is; the variant is a separate child Blueprint.

**With your own locomotion, turn in place is your responsibility.** The full GASP route includes it. With your own locomotion you implement and manage turning in place yourself.

## Locomotion: state machine or full motion matching

The setup asks how the first-person graph picks its locomotion clips:

- **State machine locomotion (recommended, the default).** GASP's state machine picks each clip with a chooser. It turns
  in place in first person on every movement system, and strafes and backpedals play their own clips for you and for
  other players.
- **Full motion matching.** Motion matching picks every clip. The state machine is recommended, and the setup warns you
  when you choose motion matching: in first person the pawn faces the view at once, so the body falls 50–75° behind the
  view before a turn starts, the planted foot slides more than with the state machine, and on CMC a slow turn can stop
  with the body still 20–40° off the view. GASP gives only its **Dense** standing idle and turn-in-place databases the cost
  biases (+0.1 and −0.2) that let motion matching leave the idle for a turn. The full GASP import gives the same biases
  to every style's standing **and crouched** idle and turn-in-place databases, on every movement system. It also makes
  the crouched idle rows of the pose search database choosers need **Should Turn In Place** false, as GASP's standing
  idle rows already do. The first-person graph also leaves the idle that is playing as soon as a turn is due (GASP
  otherwise keeps it while nothing else changes). Together they let the pawn turn in place standing or crouched.

Switch an existing graph with **Set First Person Locomotion Mode** (an editor Blueprint or Python function). Graphs made
before these options can be repaired with **Add Turn In Place Hold To Animation Graph**, which keeps a turn going from
50° down to 15° so other players' copies do not flicker between idle and turn, and makes motion matching leave the idle
when a turn is due; and, for CMC's Relaxed locomotion,
**Add Relaxed Directions To Locomotion Chooser**, which makes forward rows pick forward, backward, left or right
databases by **Movement Direction**, as GASP's own Relaxed chooser does. Without it, strafes and backpedals played
forward locomotion. Libraries and first-person pawns made before the crouched turn worked are brought up to date with
**Repair Turn In Place In Folder**: pass the folder (for example `/Game/TraverseAnywhere`). It adds the cost biases, sets
the crouched idle chooser rows and patches every first-person full GASP graph, then lists what it changed. Save
those assets.

## Your view and other players' view

The variant has an **owner-only first-person body** and a **third-person world mesh** that other players see. The owner body copies the world mesh's evaluated animation before its own view adjustments (Copy Pose rather than shared Leader Pose buffers, so the owner rig can adjust independently) and hides its head. On a MetaHuman the face and the hair, eyebrow and beard grooms are hidden from you as well; other players still see them, and you still see your own clothing. The source pawn and its meshes are preserved.

## Use a different mesh for your own body

By default your first-person body is a copy of the world mesh. To show a different mesh (a character that wears a
different outfit, or a body made for first person), set **Owner Body Mesh** on the first-person presentation component.
The pose is copied by bone name, so the mesh needs the world mesh's bone names. A mesh on another skeleton also needs its
own owner animation, rig and materials. **Configure Owner Body Mesh**, in the editor's Traverse Anywhere first-person
setup functions, builds all three for a mesh and sets them on a pawn. It works on a child Blueprint as well, and leaves
the parent unchanged. Leave **Owner Body Mesh** empty to keep showing the world mesh.

## Holding weapons and items (SKG and similar)

A weapon system such as SKG attaches the weapon to the **world mesh's** hand, and places that hand on the weapon. Your
first-person body copies the world mesh, so the weapon stays in your hands, with one exception: the **owner rig**. The
owner rig repositions your view's shoulders and head under the camera, so your arms move with them and your hands leave
the weapon.

For a held weapon, leave **Owner Spine Rig Class** empty on the presentation component. Your body is then an exact
copy of the world mesh: the grip is exact in every pose, and the steady camera, the 65° look-down limit, the hidden head
and the head follow through traversal and ragdoll all still work. Keep the owner rig for characters that do not hold
items.

If you want to keep the owner rig and fix the hands yourself, add a **Traversal Owner Rigged Pose** node (category
**Traverse Anywhere > First Person**) at the start of your owner body's Animation Blueprint, and put your own nodes,
such as a weapon system's hand IK, after it. The node gives you your body's pose after Traverse Anywhere's owner rig,
so your nodes run last and have the final say. Without the node, your owner graph runs first and the owner rig is applied on top of it.
Leaving the owner rig off is still the simplest way to get an exact grip.

Actors attached to your pawn (a held weapon and its attachments) never block the first-person eye. An aimed weapon
sits in front of the eye on purpose; level geometry still keeps the eye out of walls.

**Aiming down sights.** An aiming pose lowers the head to the stock, but the steady camera stays at the standing eye,
so a system that puts the sight at the camera (SKG does) lifts the weapon beside the head. While the player aims, the
camera follows the head instead, eased in over **Aim Head Entry Seconds** (0.2 s) and back over **Aim Head Return
Seconds** (0.25 s), with the eye **Aim Head Eye Forward Cm** (10 cm) in front of the head so the support arm is not
stretched. Tell Traverse Anywhere when the player aims in either of two ways:

- your first-person backend overrides `FirstPersonAiming()` on `ITraversalFirstPersonPawnInterface` (for SKG, return the
  shooter component's `IsAiming`), or
- without a backend, call **Set First Person Aiming** on the presentation component when aiming starts and stops.

Without a weapon system, author the aiming pose with the sight at the head-follow eye and you get the same result. Turn
it off with **Follow Head While Aiming** on the first-person camera component.

**The camera's look during the frame.** The camera takes the frame's look (the controller's rotation) before your
character's animation updates, so a weapon system that reads the camera while it animates (SKG measures the camera
against the head to place the sight) lines the sight up with the view you see, also on slow, uneven mouse moves. While the camera follows the head (aiming,
for example), it also keeps its place on the head at that point, so a capsule that changes height during the frame
(crouching or standing up) does not pull it away and move the weapon in view. This
comes from Traverse Anywhere's anim instance class, which every graph that setup builds uses. If your Animation
Blueprint uses a different parent class, the camera keeps last frame's look until the end of the frame, and a sight
placed at the camera trails the view by one frame and jitters when you move the mouse slowly; reparent the Animation
Blueprint to Traverse Anywhere's anim instance class to fix it.

**Fast turns while holding a weapon (Traversal Upper Body Stabilise).** GASP lets the body lag a turn: turn in place
keeps the root, legs and hips up to 85 degrees behind (**Offset Root Bone**'s **Max Rotation Error**), and the aim offset
follows a target smoothed over 0.2 s. In third person that looks natural. In first person, while aiming, the chest ends
well behind the view, the head-following camera is dragged back with it and the support arm swings across the view; a
fast turn toward the support hand shows the inside of the arm. Add the **Traversal Upper Body Stabilise** node
(**Traverse Anywhere > First Person**) directly after **Offset Root Bone** in the character's Animation Blueprint. It
turns the spine back by the root's turn-in-place yaw, spread over the spine, so the chest faces the view while the legs
still turn in place, and it filters the fast part of the locomotion lean and bob out of the chest (**Smoothing Seconds**,
0.35 s; the turn itself is never filtered).

Drive its **Alpha** only on the machine that shows the first-person view: **Is Owner View Active** on the first-person
presentation component is true there and false for every other player's copy, so everyone else keeps the natural motion.
The same lag shows unarmed and while jumping (looking down mid-turn shows the inside of the arms), so drive Alpha whenever
the local view is upright, armed or not and in the air, and bind **Smoothing Seconds** to 0 when unarmed or airborne so
only the turn is held there.
For the steadiest result also, while the stabiliser is on, lower **Max Rotation Error** (20 degrees works) and the aim
offset's smoothing time (about 0.01 s), both through bindings. A weapon system's own sway behind a turn (SKG's rotation
lag) can still push the support hand across the view; use lighter sway settings while aiming.

## Held items in multiplayer

A weapon system such as SKG moves the weapon procedurally on every machine: sway, rotation lag and lining the sight up
with the camera. Only the player holding it has the camera and the mouse that motion comes from, so other players'
copies of that player can hold the weapon somewhere else. In a shooter project this was up to 20 cm off while aiming
down sights and 6° at the hip.

The **Traversal Held Item Sync** component fixes this. The player who holds the item sends where its bone
(**Held Item Bone**, `ik_hand_gun` by default) sits in their own final pose, and every other machine's copy holds it
there. It uses plain replication, so it behaves the same on every movement backend (Character, GMC, Network Prediction
Mover and Chaos Mover) and changes nothing in their netcode. It is visual only: hits still come from your weapon
system's own shot origin.

To set it up:

1. **The component.** The first-person presentation component adds one on the server when the pawn has none
   (**Auto Held Item Sync**, on by default). On another pawn, add **Traversal Held Item Sync** yourself.
2. **The node.** In the world mesh's Animation Blueprint, add **Traversal Held Item Sync** (category
   **Traverse Anywhere > First Person**) **after** your weapon system and its hand IK. Connect **Pose Valid** to
   **Held Item Sync Valid** and **Pose** to **Held Item Sync Pose**, both on the Traverse Anywhere anim instance. The
   node moves the held bone and re-solves both arms so each hand keeps its grip. It does nothing on the holder's own
   machine, before the first update, and while nothing is held.
3. **Equip and holster.** Call **Set Holding Item** on the component when the player equips and holsters, so copies
   stop overriding while the hands are empty. Without a call it reads as holding, and the bone simply follows the hand.
4. **The source mesh.** The holder reads the bone from the first skeletal mesh that has it and an animation instance,
   skipping the first-person owner body. The presentation component sets it for you; otherwise call
   **Set Source Mesh**.

**For SKG:** SKG attaches the weapon at `ik_hand_gun` and places the hands on it, so the defaults fit. Put the node after
SKG's procedural layer, and call **Set Holding Item** wherever your game equips and holsters a weapon.

Measured in two-player PIE on all four backends, the copy held the bone on average within 0.3 cm of the holder's, with
rotation under 1° in 95% of frames. Without the sync, the copy's own hand sat 1.4 to 4.3 cm away on average.
In the shooter project, aiming down sights matched exactly and the hands stayed on the grip. PIE has no network lag;
with real lag the copy shows the motion a network moment later, as it does all other movement.

The settings are in the [first-person reference](#first-person-camera-blueprint).

## Camera

A steady camera is created for the local player. It stays steady during ordinary locomotion, and during traversal, airborne motion, landing and crouch it follows the animated head, then returns smoothly. With the extras it also follows the head through **slides, hit reactions, ragdoll and getting up**, and turns the view toward the get-up direction.

Built-in limits keep a headless body from showing itself: the player cannot look further down than **65°** below level, and while the head is physically followed the view stays in a window around the head. Your own gameplay can use the same head follow and add its own limits with the [first-person camera functions](#first-person-camera-blueprint), which also lists the settings you can tune.

**Other characters.** The view never goes inside another player's body: a tackle can end with your head against the other player, and the eye is kept **Other Character Clearance Cm** (5 cm) outside their physics bodies, returning smoothly once they move away. Turn it off with **Keep Clear Of Other Characters** on the first-person camera component.

**Starts and stops.** Locomotion starts and stops lean the upper body well forward, which carried the head, and with
it the arms, past the steady eye. The eye now stays at least **Min Eye Lead Over Head Cm** (15 cm) in front of the head,
pushing forward only, so held arms do not sweep through the view. Set it to 0 to turn it off.

Existing crouch input is kept; a crouch binding is added only if your pawn has none.

**Your own movement modes.** If your pawn has a mode where the animation moves the head and the body must keep its
pose, such as a climb your own movement code runs, your first-person backend can report it by overriding
`FirstPersonFollowsHead()` on `ITraversalFirstPersonPawnInterface`. The view then follows the animated head, as it does
when airborne, and your body stays aligned with the world mesh. Report it only while the mode lasts, and not as
airborne as well.

**Leans and other body poses your code drives.** If your pawn leans, or holds another pose that should move the eye,
your first-person backend can override `FirstPersonEyeAdjustment()` on `ITraversalFirstPersonPawnInterface`. It returns
an offset in the pawn's own frame (X forward, Y right, Z up, in cm) and a view roll in degrees (positive tips the right
side down). The camera adds the offset to the eye, swept against the world so it cannot pass into a wall, and adds the
roll to the view. It does this before the animation updates, so a weapon system that reads the camera sees the
adjustment in the same frame. While the eye follows the animated head (aiming, traversal), the offset fades out, because
the head already carries the pose; the roll stays. Return false when there is nothing to add.

## Lean

Full GASP pawns lean left and right (**Q** and **E** by default), armed or unarmed, standing or crouched, idle or
walking, in first and third person. A **Traversal Lean** component is added at runtime to every pawn with a Traversal
Action component (**Auto Add Lean Component** in Project Settings > Plugins > Traverse Anywhere Lean). Add it to your
pawn yourself to change its settings.

**Multiplayer.** The lean is predicted on all four movement systems: your machine sends its lean with your moves and the
server steps the same lean, so the server's copy (its hitboxes) leans with you. Other players see the amount from the
movement system's own replication.

**The pose.** Setup puts a **Traversal Lean** node in front of foot placement in the generated graphs. It rolls the
spine about a pivot above the hips, gives part of the roll back through the neck so the head stays nearer level, and
keeps the feet planted. Unarmed, the arms mostly follow the torso (**Arm Counter Fraction**, 0.3): the arm on the
dipped shoulder comes in alongside the body and the other sits a little out. 1 keeps the arms hanging straight down,
which looks drunk on a rolled torso; 0 lets them move with it. Holding an item, the item rides the chest at the hip and
the head while aiming, and the arms are re-solved onto its grip. Graphs made before the lean get the node with **Add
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

## First-person action selection

The variant uses its own chooser. Spinning and twisting hurdle and vault rows are left out to keep the first-person view comfortable; climbs keep the **300 cm** ceiling. The third-person chooser is unchanged. If you still see a twisting action in first person, check that the pawn really uses the generated first-person chooser.

## Update old imports and variants

Finger retarget corrections are shared by the traversal and full GASP imports: re-import existing baked animations to receive them. Recreate older first-person variants to receive their mesh-specific fingertip probes and rig changes. Check visible hands, fingers and feet on the mesh you ship; a shared skeleton alone does not prove contact on every mesh.
