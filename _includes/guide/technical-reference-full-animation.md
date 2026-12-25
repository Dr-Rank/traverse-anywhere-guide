Full animation library preparation, MetaHumans, regenerating a pawn, first person and GMC, in detail.

### 9.8 Full animation library preparation and installation

The guided setup wizard runs these steps for you (see *Create a pawn with full animations*). By hand, open **Tools →
GASP & Traverse Anywhere → Advanced tools → Full animation setup**, choose the movement system and the saved skeletal mesh
that should receive the animation library.
Set the GASP source project folder, then choose **Preview changes** and **Prepare animation library**. Three isolated native
workers convert the assets, prepare their final package paths, and reload the complete graph for
verification. You can continue using the editor while they run. The selected mesh and backend stay
locked until preparation finishes or you discard that preparation.

When the job is ready, **Install verified library** publishes its byte-verified assets
into `Content/TraverseAnywhere/FullAnimation/<Skeleton>__<Mesh>/<Backend>`. It includes an owned
native pawn for the chosen movement system, with animation context, movement input and settings.
The setup window selects that pawn and the Content Browser highlights its `BP_GameMode`.
Complete the pawn's traversal setup rows, then select that game mode on your test map.
Different meshes, skeletons and backends have separate owned directories. An occupied full
library is refused safely. Your existing gameplay pawn is not automatically converted.

**Memory.** The first worker (Build) is the largest: it converts all of GASP's roughly 1,300
animations (with the ragdoll, interaction and slide extras) and holds them until it saves them.
It frees each animation's cached editor data as soon as that animation is finished. Measured for a
MetaHuman body (Kellan, Windows working set): the Build worker peaked at about 11.4 GB and the
editor, which stays open beside the workers, at about 11.5 GB - about 16.4 GB together. A UE5 or
UE4 mannequin needs less. We recommend 32 GB of RAM; on a 16 GB machine close every other
application before preparing and expect Windows to page to disk, which makes it slower. To keep the
cached data instead, for example to compare against an earlier preparation, add
`TraverseAnywhere.Setup.ReleaseBakedAnimationMemory=0` under `[ConsoleVariables]` in
`Config/DefaultEngine.ini`. The output is the same either way.

**Disk.** Preparation works in `Saved/TraverseAnywhere/GaspWorkers/<job>`. Its two graph snapshots (about 3 GB together)
are deleted once the library is installed; the job's reports and logs (a few MB) stay. Snapshots left behind by an
installed job from an earlier version are removed the next time setup starts. A job that was prepared but never
installed keeps its snapshots, so it can still be continued; delete its folder by hand if you abandon it.

When a supported mesh omits IK foot helpers already present in its skeleton, full import can
create a verified compatibility mesh inside its owned graph directory. It preserves the selected
mesh, shared skeleton, existing bone indices, skin weights, materials, triangles and LOD data.
The saved graph and native pawn use that owned mesh; ownership still identifies the selected mesh.
Ordinary traversal libraries are shared only when the nonempty reference hierarchy and pose match;
a different mesh pose has a separate library and chooser.

Each newly prepared main animation Blueprint stores its own motion-matching default in
`TraverseAnywhereLocomotionMode` (0). The source project-wide locomotion selector is bypassed;
one library cannot switch another library’s default. Existing mesh-tag overrides are preserved.
This setting is applied to isolated worker copies before saving, and the final native verifier
checks the saved graph and compiled default before approving installation.

**Back up your project before installation.** The installer adds the source gameplay tag definitions
and compatible redirects to `Config/DefaultGameplayTags.ini`, preserving the existing configuration
text and replication settings. It enables importing tags from configuration. Conflicting redirects,
read-only configuration, altered verification evidence or changed target assets refuse installation.
Any previous tag configuration is retained byte for byte under the job's
`Saved/TraverseAnywhere/GaspWorkers/<Job>/tag-install/<Attempt>` directory. If asset publication fails,
the installer restores the previous tag bytes or the previous absence of the file. A concurrent
external edit is preserved and reported for manual recovery instead of being overwritten.

Closing the window cancels an active preparation and retains its logs. Successful installations
remain in Content. Replacing an installed library in place, converting an existing gameplay pawn automatically and
applying a different locomotion mode to an installed graph are not supported: regenerate the pawn
instead (below). Ordinary traversal reimport remains supported.

### MetaHumans

Traverse Anywhere animates a MetaHuman **natively**: the GASP animations are retargeted offline onto the MetaHuman's own
skeleton when setup runs, so the pawn's mesh *is* the MetaHuman body and nothing is retargeted at runtime. (Epic's Game
Animation Sample drives MetaHumans by live retargeting through a hidden mannequin.)

**Choose the MetaHuman Blueprint** (for example GASP's `BP_Kellan`, or the `BP_<Name>` a MetaHuman export gives you) as the
new pawn's mesh in the wizard, or as `mesh` / `Mesh=` in a scripted setup. Setup finds its **Body** mesh, sets up on that,
and after the library is installed adds the MetaHuman's other parts to the new pawn: the clothing (torso, legs, feet) follows
the body through a **Traversal Leader Pose** component, the face keeps its own Animation Blueprint, and the hair, eyebrows
and other grooms stay on the face. The body's skin materials and the LOD sync settings come across too. Your MetaHuman
Blueprint and its assets are never changed.

Setup also handles the parts of a MetaHuman that need it on an offline-animated body:

- **Ragdoll.** MetaHuman's stock physics asset is far too large for a ragdoll (its pelvis alone holds about 44 litres), so
  setup builds a human-proportioned ragdoll fitted to the MetaHuman's bones.

Every physics asset setup generates has one-way elbows and knees: each bends in its own plane, from 5 degrees past straight to 150 degrees bent, and never backwards. They
keep those limits in the "Free" constraint profile the physical get-up and interactions run on, where every other joint is
free. Before this, a pushing arm bent backwards at the elbow for a few frames in most get-ups. The bend plane comes from the
reference pose, with the mesh facing +Y (the mannequin import's facing): a limb whose reference pose bends the other way is
left as it was. When a character's own physics asset has every body it needs but its elbows or knees can bend backwards
(the UE5, UE4 and UEFN mannequins), setup gives the new pawn a copy of that asset with only the hinges added: the bodies
stay exactly as authored, and your original asset is never changed.

The physical get-up also never drives an elbow past its hinge. Some get-up animations straighten the arm that pushes the
body up a few degrees past straight, and under the body's weight the physics went further still. While the get-up runs,
an elbow the animation straightens is aimed a little inside its hinge (`Get Up Elbow Cap Margin`, 25 degrees by default),
so the loaded arm settles straight rather than bent backwards. Turn it off with `Cap Get Up Elbows` on the ragdoll
component. The animation itself is not changed.
- **Body correctives.** MetaHuman's body post-process Blueprint (its knee, elbow and shoulder correctives) runs from Pose
  Assets tied to the original body. Setup makes its own copies retargeted to the pawn's body, so the correctives stay on and
  the body does not distort.

Requirements, as the Game Animation Sample enables them: the engine plugins **HairStrands** (grooms), **RigLogic** (face
rig), **Live Link** and **Live Link Control Rig** (the face Animation Blueprint has a Live Link Pose node; without Live Link
the project does not even package). Setup names any that are off and will not start until they are enabled.

A MetaHuman that is already one full-body mesh (a baked or combined MetaHuman) can be chosen directly as a skeletal mesh.
Do **not** choose a MetaHuman's body mesh on its own when its clothing is separate: that body is often only the uncovered
skin (hands and feet), and the pawn would show floating hands and feet.

### Controls and strafing

Every generated pawn (CMC, GMC, NP Mover and Chaos Mover) comes with an `IMC_Movement` and these input actions. Rebind them
in `IMC_Movement`, or point the pawn's input action properties at your own.

| Action | Keyboard and mouse | Gamepad | How it works |
|---|---|---|---|
| Move, Look | WASD, mouse | Left stick, right stick | |
| Jump (traverses when a traversal is in front) | Space Bar | Face button bottom | Press |
| Sprint | Left Shift | Left stick click | Hold |
| Walk | Left Alt | Left shoulder | **Toggle**: each press switches walking on or off |
| Crouch | Left Ctrl | Face button right | Hold |
| Strafe | Caps Lock | Right stick click | **Toggle**: each press switches strafing on or off |
| Aim | Right mouse button | Left trigger | Hold; faces the view while held |
| [Lean](#lean) left, right | Q, E | | Hold, or toggle if the player chooses |

The optional extras add their own, on the keyboard only:

| Action | Keyboard | Comes with | How it works |
|---|---|---|---|
| Ragdoll | X | Ragdoll and get-up | Press to go limp, again to get up |
| Get up | G | Ragdoll and get-up, or takedowns | Press while down |
| Shove | F | Takedowns | Press near another pawn |
| Takedown | T | Takedowns | Press near another pawn |

Pawns generated by earlier versions have Ragdoll on R. That still works; to move it, change the key of `IA_Ragdoll` in the
pawn's `IMC_Movement` to X.

**Strafing** means the pawn faces the view while it moves, as GASP's **Wants To Strafe** does; otherwise it faces the way it
moves. A pawn starts strafing, as GASP's sample does: **Strafe By Default** in the pawn's class defaults is on. Untick it
for a pawn that starts facing the way it moves. Blueprints can read and change it with **Get Wants To Strafe**, **Set Wants To Strafe** and
**Toggle Strafe** on the pawn. Call them on the machine that controls the pawn (the owning player, or the server for AI): the
choice travels with the pawn's predicted movement. A first-person pawn always strafes, whatever this is set to.

Pawns generated before the Strafe toggle also start strafing and switch Strafe and Walk on each press, but they keep their
own `IMC_Movement`, so Strafe has no gamepad button until you add one or regenerate the pawn.

### Regenerating a pawn after a Traverse Anywhere update

Setup never overwrites a library it already installed: an occupied
`Content/TraverseAnywhere/FullAnimation/<Skeleton>__<Mesh>/<Backend>` folder is refused. To pick up a setup fix from an
update, close any level that uses that pawn, delete that one folder (your own assets are not in it), and run setup again with
the same choices. Anything you added to the generated pawn by hand must be added again, so keep your own changes in a child
Blueprint of the generated pawn.

The contact data is baked from the pawn's traversal montages and mesh. If you change either (re-import, edit or retarget
them), run **Predicted hand contact** again so the prediction follows the new animation.

### First-person setup

The guided setup wizard creates first-person pawns on every movement system (see *Create a first-person character*).
For a pawn you have already set up, complete its normal traversal setup, then use **Create first-person
variant** in the setup window. It creates a child pawn and owned animation, chooser, rig and
material assets under `/Game/TraverseAnywhere/FirstPerson`. Assign the new pawn to your
GameMode's **Default Pawn Class**. The selected pawn and its shared source assets are preserved.

**Use Full GASP animation** is selected by default and recommended for turn in place.
Prepare Full animation setup first and select its generated pawn. Uncheck this option to
keep an existing traversal animation setup. Generation is disabled during PIE.

The first-person graph runs **state machine locomotion** by default (`TraverseAnywhereLocomotionMode` 1), which turns in
place on every backend. **Full motion matching** (0) stays selectable with a warning: the first-person actor faces the
view at once, so the motion-matching query never shows a turn, and with Relaxed databases it never left the idle until
the stand idle and turn-in-place databases were given GASP's Dense cost biases. `SetFirstPersonLocomotionMode` switches an
existing graph; `AddTurnInPlaceHoldToAnimationGraph` routes `ShouldTurnInPlace`'s angle test through
`FirstPersonTurnAngleReached` (50° to start, held to 15° while a turn-in-place database plays);
`AddRelaxedDirectionsToLocomotionChooser` gives CMC's Relaxed chooser its directional rows. A CMC simulated proxy
reports its smoothed mesh yaw as its view rotation, so the trajectory motion matching predicts from does not step with
each network update.

The same pawn contains an owner-only first-person body and a world mesh visible to other
players. The owner body copies the evaluated world pose before applying its view adjustments;
its independent animation graph is required for the owner rig, so it does not use shared
Leader Pose buffers. The world mesh continues evaluating when hidden from its owner. The
construction script sets the mesh ownership and pose dependency. Existing crouch input is
retained; missing crouch input is added. The camera follows the head during traversal,
airborne motion, landing recovery and crouch, with smoothed transitions back to the steady
locomotion view. The eye also stays **`OtherCharacterClearanceCm`** (5 cm) outside other characters' physics bodies,
measured from their bones so it does not depend on their collision settings: a tackle can end with the attacker's head
against the victim, and the view would otherwise go inside them. The push grows by at most **`OtherCharacterPushSpeed`**
(900 cm/s; 0 = at once) and eases back at `OtherCharacterReturnSpeed` (60 cm/s); it never moves the eye into level geometry.
While the head follows the physical body (ragdoll, get-ups, interactions), the eye trails its target by at most
**`PhysicalEyeMaxLagCm`** (15 cm) and each frame's move is limited to the head's own move plus
**`PhysicalEyeMaxCatchUpSpeed`** (600 cm/s), so a lunge never releases a held-back eye in one frame; the near edge of the
view may brush the player's own neck or the other character for a frame or two instead. Camera geometry always wins:
walls and floors can still move the eye at once. Turn it off with
`bKeepClearOfOtherCharacters` on the first-person camera component. Physics bodies sit inside the visible mesh, so
every body clearance, the player's own body included, adds **`BodySkinAllowanceCm`** (8 cm; UE5 Manny's skin lies up to
4.1 cm outside its bodies, and at 4 cm a tumbling upper arm still came within 3 cm of the eye). Without it a tackled player's own chest and arm folded into the eye at the impact. Raise it for
characters with bulky clothing or loose-fitting physics assets. Parts under the world mesh that draw the head
(a MetaHuman's face and hair, eyebrow and beard grooms, and anything attached at the head or neck) are hidden from the
owner too; other players still see them, and clothing stays visible to the owner. First-person chooser rows exclude the selected spinning and twisting hurdle/vault actions, leave ordinary third-person selection unchanged, and retain
the 300 cm upper climb range.

The anatomical finger correction is shared by ordinary traversal and Full GASP import. Generated Full GASP first-person
variants bake the selected mesh's fingertip skin weights into their owned animation graph: bounded arm reach,
complete-hand skin clearance and residual finger articulation keep planted fingertips outside the obstacle while
retaining hand contact. Equipped weapons, arbitrary rigs and custom movement graphs need your own checks.

### GMC preparation and reference projects

**Back up your project before using Traverse Anywhere.** Custom input, movement, animation,
camera and gameplay systems may break or behave differently after setup. Work on a copy or
source-control checkpoint and verify your own game before adopting the changes.

The GMC development route requires a compatible licensed GMC installation plus project-local
[GMCMotion](https://github.com/Dr-Rank/GMCMotion) and
[GMCAbilitySystem (GMAS), `clear-fixes` branch](https://github.com/Dr-Rank/DeepWorlds_GMCAbilitySystem/tree/clear-fixes)
(the latest DeepWorlds GMAS plus a crash fix and clean UE 5.8/5.9 builds).
GMAS must be installed; using its gameplay abilities is optional. Keep one copy of each plugin,
enable the prerequisites and restart after a matching-engine rebuild. The GMC setup panel checks
the descriptors and enabled/loaded state; missing or conflicting prerequisites block preparation.

**Every GMC level needs GMC's level services:** exactly one `AGMC_Aggregator` and one `AGMC_WorldTimeReplicator`
actor (Blueprint children are fine) in the persistent level. The world-time replicator is how a GMC client keeps its
clock in step with the server; the aggregator ticks and finds GMC's actors efficiently. With the editor open on a
gameplay level, run **`TraverseAnywhere.Setup.GMC.CheckLevel`** to count them, or
**`TraverseAnywhere.Setup.GMC.PrepareLevel`** to add whichever is missing (as `BP_GMCAggregator` and
`BP_GMCWorldTimeReplicator` under `/Game/TraverseAnywhere/GMC/LevelServices/`), then save the level. Existing actors are
kept, and duplicates are reported rather than removed. Traverse Anywhere's GMC game mode also spawns a world-time
replicator at runtime when a level has none, but it cannot add the aggregator; place both.

GMCv2_Demo **with Traverse Anywhere added** and GMCLocomotion are useful integration references
when a custom project behaves differently. Compare the actual pawn parent, native movement
component, input, Animation Blueprint, chooser and mesh tick settings. Use the matching tested
versions; do not overwrite a custom pawn to imitate the reference. The original demo does not
include Traverse Anywhere by itself.

**GMC moving platforms:** the *GMC based movement* chapter covers the platform and pawn settings GMC needs and how to check the result.

The maximum climb height is **300 cm**, including the first-person chooser. Height alone does not
guarantee a climb: depth, ledge width, collision, headroom, landing room and animation selection
must also be valid.

### GMC: ragdoll, get-ups and interactions

A generated GMC pawn runs the same Animation Blueprint as the Chaos and NP Mover pawns (GASP's Mover graph with
Traverse Anywhere's traversal changes), fed by GMCMotion's trajectory predictor, and the same ragdoll component
(`UTraversalGaspRagdollComponent`, via the GMC extras adapter). Some things differ on GMC, because GMC moves the capsule
itself every move:

- **Interactions play as animation.** Shoves, tackles and takedowns are montages on kinematic bodies on GMC
  (`SupportsPhysicalInteractions` is false), as GMCMotion plays them; the knockdown at the end keeps the animation's
  momentum. On the other backends the pair's bodies react physically.
- **The capsule follows the body through GMCMotion's ragdoll mode.** Two settings tune it:
  - **`CapsuleCatchUpSpeed`** (GMC extras motion adapter, default 400 cm/s): how much faster than its own last-frame
    motion the capsule may move toward the body. A target that jumps (a tackle handing over to the falling body) is
    reached over a few frames instead of one, which keeps the camera and other players' view steady. 0 = no limit.
  - **`StandingFollowSpeed`** (the GMC Animation Blueprint's class defaults, default 150 cm/s): a follow slower than this
    is predicted as standing by the trajectory, so standing up does not start a step. The pawn's velocity still reports
    the real speed for gameplay.
- **The mesh stays detached during a physical get-up.** GMC moves the capsule with a physics teleport every move, which
  would snap attached simulating bodies to their pose; the mesh is re-attached when the get-up hands back.
- **No automatic slope slide on a traversable object.** **`bNoAutoSlopeSlideOnTraversables`** (Traversal GMC Movement,
  default on): GMCMotion's steep-slope slide does not start by itself while the pawn stands on an object's fitted pawn
  collision. Convex pieces follow the shape, so a rounded sandbag or rock top has faces steeper than the slide's start
  angle, and a pawn that had just mantled onto one would slide sideways off it instead of walking on. A slide the player
  asks for (crouch while sprinting) still starts there, and one already running carries on. Off: GMCMotion decides as
  it does everywhere else.

**Known limits on GMC** (measured with two networked machines, 150 ms lag and 3 % packet loss):

- **A client that stalls for a long time is frozen on the server for about as long again.** While a client hangs (an
  editor loading on its first frames hung 18-30 s in testing), GMC's server moves its pawn with stand-in moves stamped
  with the server's clock; when the client resumes, GMC discards its real moves until the client's clock catches up,
  then corrects the client back to the server's position (7-18 m in testing). This is GMC's own behaviour, also seen in
  GMCLocomotion and with the level services placed; it does not happen on Chaos Mover.
- **Small client corrections under packet loss.** With packet loss the owning client is occasionally corrected by a
  few centimetres, now and then more, typically during sharp changes of direction. This is GMC's network code with its
  default settings, which Traverse Anywhere does not change.
