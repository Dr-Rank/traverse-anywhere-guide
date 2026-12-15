How Traverse Anywhere runs on Mover and Chaos Mover, what is predicted, packaging, and the known limits on every backend.

### 9. Traverse Anywhere on Mover

Network Prediction Mover support is in `TraversalMover`, and Chaos Mover support adds
`TraversalMoverChaos` (§9.1). Install the plugins your movement system needs, then select the pawn
you want to prepare in **Tools → GASP & Traverse Anywhere**. The pawn's movement component determines the
adapter; enabling the plugin does not convert a Character into a Mover pawn.

| Your pawn moves with | Adapter used |
|---|---|
| `ACharacter` + Character Movement | Character adapter |
| Character Mover on Network Prediction | Mover adapter |
| Character Mover on Chaos Mover | Mover adapter with Chaos backend extension |

#### 9.1 Installation

Traverse Anywhere is delivered as separate plugin folders, so a project enables only the movement
systems it uses. Copy them into your project's `Plugins` directory and keep one copy of each:

- `Traversal` and `TraversalGaspExtras`: always (Character movement works with these two alone).
- `TraversalMover`: Network Prediction Mover, and Chaos Mover.
- `TraversalMoverChaos`: Chaos Mover.
- `TraversalGMC` (in `OptionalPlugins/GMC/`): GMC only, and only when the project has GMC, GMCMotion
  and GMAS. Unreal finds plugins only inside `Plugins/`, so copy it there.

The plugins are source plugins and require the matching UE 5.8 C++ toolchain. `TraversalMover` and
`TraversalMoverChaos` enable the engine's Mover and Chaos Mover plugins, which remain experimental in
UE 5.8. Content paths stay under `/Traversal`.

#### 9.2 Setting up a Mover pawn

The pawn needs a **Character Mover component** (`UCharacterMoverComponent`). A pawn with any other Mover component is
refused with one log line, and does not traverse. Then open **Tools → GASP & Traverse Anywhere** on the pawn Blueprint and
press **Fix all**, exactly as for a Character (The setup window). The rows that differ on a Mover
pawn:

- **Jump input** reads Ok when the pawn has a **Traversal Jump Input (Mover)** component (`UTraversalMoverInputComponent`),
  and Fix adds one to the Blueprint. There is nothing to wire: the component reads the pawn's own jump press where Mover
  gathers input, and turns it into a traversal request when there is something to traverse, or leaves it a jump.
  - It must be in the Blueprint, never added at runtime: Mover gathers its input producers at its own `BeginPlay`, and
    Chaos Mover builds its simulation once. A late one says so in the log and does nothing.
  - **Remove `TryTraversal` / `TryTraversalOrJump` from a Mover pawn's jump binding.** On Mover a traversal can start only
    inside the simulation, so `TryTraversal` refuses with a warning and returns false.
- **Traversal Action component** also needs a **Motion Warping** component on the pawn, which Mover hooks up at its own
  `BeginPlay`; Fix adds one if it is missing.
- **In-air pose while traversing** gates the AnimBP's in-air branch. A Mover traversal runs in a movement mode named
  `Traversing` that keeps Mover's air tags (`Mover.IsInAir`, `Mover.IsFlying`), as a Character traversal keeps
  `MOVE_Flying`. Without the gate, an AnimBP such as MoverExamples' `ABP_MannyExtended` blends its flying pose under the
  montage.
- **Chaos Mover only:** the **Async physics** row (Fix all applies it), two **Optional** rows that Fix all never
  applies, **Physics step rate** and **Mesh tick group** (§9.4), and the **Movement plugin** row, which reads Blocked
  if the Chaos adapter module is missing; install and enable `TraversalMoverChaos` (§9.1). **Chaos startup input** installs the
  plugin backend that keeps local commands complete while physics constraints initialize. It
  preserves parent Blueprints and refuses to overwrite custom backend behavior.

The other rows (trace channel, `attach` bone, animations, Pose History, chooser, montage slot, foot IK) are the same as on
a Character.

**What the plugin adds to the pawn at runtime:** a movement mode named `Traversing`, which replaces a mode the pawn
already has under that name (GASP's, for one), and on Chaos Mover the transitions into and out of it. **The montage plays
on Mover's primary visual component**, the mesh Mover moves and warps; a `TraversalMesh` tag on another mesh is ignored,
with one warning.

#### 9.3 What is predicted

Everything. The press travels in Mover's own input command, with no RPC and no client authority:

- On the owning client and the server, the traversal starts **inside the Mover simulation**, as a layered move that plays
  the montage's root motion by simulation time and applies its own warp targets. It replicates, rolls back and
  resimulates with Mover itself.
- **The server validates** the request inside the simulation, with the same checks as the Character path (the montage
  must be one the chooser can produce, the ledges within reach, the warp targets sane). A refused request is corrected
  back by Mover's own correction, and the press does not become a jump.
- The blend-out is decided inside the simulation too, so the server and the client end a traversal on the same step.
- `OnTraversalStarted` / `OnTraversalEnded` fire once per traversal on every machine, other players' pawns included.

That is the difference from the Character path, where the server accepts the owning client's position while it traverses
(§8, *Multiplayer (Character path)*). On Mover there is no such window.

#### 9.4 Chaos Mover: requirements

- **Tick Physics Async** must be on (Project Settings → Engine → Physics). Without it a traversal never starts: the press
  is refused with one warning and stays Mover's own jump.
- **Physics Prediction** must be on for multiplayer. Without it Chaos Mover does not replicate.
- **Stable physics playback:** choose Fix on this Chaos-only setup row, then restart. It saves `p.AsyncPhysicsBlockMode=1` under `[ConsoleVariables]` in `DefaultEngine.ini`. This waits for the physics results interpolation needs when frame times vary; it can increase project-wide CPU waiting. A dated config backup is retained. The row refuses conflicting higher-priority overrides rather than silently changing them. Turning on the plugin does not apply this setting by itself.
- **`ChaosMover.ForceSingleThreadedGT` must stay 1** (its default). At 0, Chaos Mover finalizes off the game thread, where
  Traverse Anywhere does not run: the pawn does not traverse, and the Async physics row reads Blocked.

The **Async physics** row checks the first two, and its Fix turns both on. **30 Hz and 60 Hz physics are tested.**
The engine's default 30 Hz needs no change. The **Physics step rate** row offers 60 Hz as an optional Fix;
from 30 Hz that doubles the async physics steps of the whole project. **Fix all leaves the rate unchanged.** The **Mesh tick
group** row offers Post Physics; Pre Physics stays supported. A traversal's end waits until the pawn shows it: see
Reading the traversal in an AnimBP.

**Use the Chaos startup input setup row.** In UE 5.8, the stock Chaos backend can queue an empty
command while its physics constraint proxies initialize. When physics steps faster than rendering,
that command can reach the initialized falling mode and produce a missing-input warning.
`UTraversalMoverChaosBackend` gathers the pawn's real local command for this pending packet; it
does not synthesize remote input, change the movement modes or alter engine files. A custom backend
must inherit from it to retain its custom behavior. The row automatically replaces only the stock
backend, and an inherited component is changed through the selected child pawn's override.

#### 9.5 Experimental: Hurry Other Players' Traversal Corrections

*Project Settings → Plugins → Traverse Anywhere - Chaos Mover → **Hurry Other Players' Traversal Corrections
(Experimental)**.* **Off by default.**

> Since other players' traversals are replayed (§9.7), the drawn pawn no longer waits for this correction: the setting
> now changes only how quickly the pawn itself (its collision) catches up. It has not been retested with the replay.

On Chaos Mover, another player's pawn learns of each traversal late, in one resimulation. Chaos then slides it from where
it was shown to where it really is, over its render error correction (0.3 s by default), so the hands can miss the ledge
by tens of centimetres (the figures are under the Chaos known limits below). With this setting on, while such a pawn
traverses, the slide becomes an exponential decay timed to finish when the hands reach the ledge. The correction never
moves it faster than **Proxy Max Correction Speed** (default 1000 cm/s), and **Proxy Half Lives To Target** (default 4) sets how much of
the error is left at the ledge. Once the traversal is over, the pawn goes back to Chaos's own correction, with its
settings restored.

Measured on the network test at 1000 cm/s, the hands' error on the other player's pawn fell from 49.8 to 0.5 cm
(HurdleLow, no lag) and from 44.5 to 8.4 cm (MantleLow, 100 ms of lag and 1 % loss). With that lag, the HurdleLow
traversal was learned too late to measure. A faster speed reads more like a snap. The setting does nothing while
`p.RenderInterp.ErrorVelocityCorrection` is on (the engine's own limit).

#### 9.6 Packaging and distribution

- **A pawn class chosen at runtime must be cooked.** The cook follows only what your maps and their game modes reference,
  so a pawn picked from a command line, a menu or a class path string is left out, and does not exist in the packaged
  game. Reference it softly from something the cook follows (a game mode or a data asset in a cooked map), or give it an
  Asset Manager primary asset type with `CookRule=AlwaysCook`. **Additional Asset Directories to Cook** also works, but
  cooks the whole folder. The chooser needs the same care (§8, *Packaging, for your project*).
- **Packaging needs a C++ toolchain**, as for the core plugin (§8).
- **Platforms.** Win64 is tested; other platforms are not.
- **Iris replication is untested and unsupported in the first release.**

#### 9.7 Known limits

**Every Mover pawn, on either backend**

- **One montage move at a time.** Mover's own **Play Montage** node (`PlayMoverMontageCallbackProxy`) cancels a running
  traversal, because Mover runs one montage move at a time. Don't play another Mover montage on a pawn while it
  traverses.
- **A held jump stays consumed until it is released.** A traversal consumes the whole press, its held flag included. A
  feature that reads a held jump (MoverExamples' `BP_FlyingMode`, `BP_AsyncFlyingMode`) therefore stays off after a
  traversal until the player releases jump.
- **The pawn reads as in the air while it traverses.** `IsAirborne`, `IsFlying` and the `Mover.IsInAir` /
  `Mover.IsFlying` tags are true, as `MOVE_Flying` is on a Character. The In-air setup row gates the AnimBP. Gameplay code
  that reacts to being airborne (an air camera, fall damage, zipline entry, AI navigation's `IsFlying`) should check
  **Is Owner Traversing** too.
- **`HasGameplayTag(Mover.AnimRootMotion)` reads false during a traversal**, so that a traversal starting in the air keeps
  its vertical root motion. The more specific `Mover.AnimRootMotion.Montage` still matches: query that instead.
- **Another component writing the jump after ours.** Mover runs the pawn's own input production first and the Traversal
  Jump Input after it, and the component checks that order once at runtime: a warning names any producer that runs
  after it. If another input component writes the jump after ours, turn **`bProduceInputItself`** off on the Traversal
  Jump Input and call its **`ApplyToInput`** as the last step of the pawn's own input production.
- **Change speed through the simulation.** A speed change made at runtime on one machine only desyncs every
  forward-predicted copy (§8, *Multiplayer (Mover)*). That is Mover's rule.
- **Ending on a moving platform is untested.** A traversal hands over straight to walking, without setting a movement
  base or projecting velocity the way Mover's own landing does.
- **A traversal starts two frames after the press** (one frame on a Character). On Chaos Mover the start lands up to a
  quarter of a physics step later again (at 60 Hz; up to a whole step at 30 Hz).
- **Forged requests.** As on the Character path, a modified client can ask for a traversal over any Traversable within
  reach: the server checks the reach, the montage and the warp targets, and nothing more. This is by design.
- **Machines with different meshes.** Each traversal carries the mesh of the machine that made it, and every copy warps
  with that mesh, so a mesh that differs between machines no longer changes the warp. This has only been run in one
  process (PIE, and the packaged course), never across two.

**Network Prediction backend**

Setup uses GASP's Independent ticking (see the Network Prediction settings row). The first three points below apply
only to a project that keeps **Fixed** ticking:

- **About 4 % slower in real time.** Network Prediction's fixed 60 Hz step simulates 16 ms in each 16.7 ms frame, so a
  traversal plays about 4 % slower than its montage in real time. Mover's own animation root motion move does the same.
- **Network Prediction's time dilation** can stall an owning client for a whole step, about one frame in 16, so a pick
  can shift. Fixed-tick smoothing mitigates it.
- **The rendered mesh can sit up to a step behind** the newest simulation state while Network Prediction's fixed-tick
  smoothing and Mover's visual offset smoothing are both on.
- **One animation update per simulation step is assumed.** A mesh that skips pose updates (Update Rate Optimizations)
  drifts toward showing the traversal a step early, and the montage's clock ignores the pawn's Custom Time Dilation.

**Chaos Mover backend**

- **30 Hz physics:** see §9.4. At 30 Hz a traversal starts up to one physics step late, which no fix can avoid, because
  a start waits for the next physics step. 60 Hz is recommended (§9.4).
- **`ChaosMover.ForceSingleThreadedGT 0` is unsupported** (§9.4). Switching it off during a traversal leaves the pawn
  shown as traversing until it is back on. The Async physics row reads the editor's value; a device profile could set it
  differently.
- **Other players' pawns are replayed on the server's path.** Chaos Mover resimulates other players' pawns, so they
  learn of a traversal 6 to 11 frames late, and Chaos then slides the pawn onto the real one over 0.3 s. Traverse Anywhere
  therefore plays such a pawn's montage from where it is shown and draws its mesh on the path the server's traversal took,
  then joins the mesh back to the pawn over 0.5 s, matching its speed. Measured on the network test (no lag, and 100 ms of
  lag with 1 % loss, three runs each): the hands within 0.0-4.1 cm of the ledge, the body at most 5.0 cm into the
  obstacle, and the velocity change at the end at most 81 cm/s. Only the mesh is replayed: the pawn itself (its collision,
  overlaps, and anything that reads the actor's location) still follows Chaos's correction, and can be tens of centimetres
  from the drawn pawn for up to 0.3 s after the start. The owning client's, the server's and the host's views are within
  1 cm.
- **Other players' running pawns** (not traversing) show a steady 55-96 cm render error, and a correction about 0.25 s
  after their input is released. That is consistent with Chaos Mover's own input decay for forward-predicted pawns,
  engine behaviour.
- **One in-air frame on an airborne start.** A traversal that starts in the air (the Catch) can show one in-air AnimBP
  frame, its first, because Chaos learns of the start after that frame's animation. There are none on any other frame,
  and none at all with the mesh in Post Physics.
- **Clearance is measured on the tested obstacles.** Check your own geometry from each approach.
- **With a Pre Physics mesh**, three sprint picks (HurdleDeep, MantleHigh, MantleLow) lead with the other foot than on
  Network Prediction, because the pawn reaches the trigger two frames sooner and the Pose History is a physics step
  behind. Their timing is within tolerance. With Post Physics the picks match.
- **Simulating Traversable objects are not pushed** while the pawn ignores them during a traversal, so an object the pawn
  has overlapped can be thrown clear by depenetration on the first walking step after it.
- **Landing room includes a floating capsule's standing height.** Chaos uses the active character
  mode's target height above the floor for both ledge room checks. Other backends retain capsule
  half height. Missing or invalid backend height never reduces the required capsule clearance.
 
- **Obstacle heights near a step.** The feet are measured from a walkable floor within half the mode's Max Step Height
  (20 cm by default) of the expected floor, so a step up or down near an edge can make an obstacle read up to 20 cm off.
  "Up" is +Z: custom gravity is not supported.
- **Stopping on flat ground.** Chaos Mover's stock walking mode can brake to a stop within one physics step, which
  shows as a jolt when the player lets go. Traverse Anywhere's own native pawn passes the tests' 150 cm/s limit (77 cm/s
  stopping from a run, 50 cm/s from a walk) because its braking is tuned; MoverExamples' Chaos pawn at its defaults
  measured 189 cm/s. Traverse Anywhere never changes your pawn's walking mode. On your own pawn, use Chaos Mover's
  **Smooth Walking** mode (`ChaosSmoothWalkingMode`, experimental in 5.8) for Walking - about 35 cm/s on MoverExamples'
  pawn - or tune Deceleration and Braking Friction Factor in its shared movement settings. Smooth Walking's own
  Acceleration and Deceleration (1500 cm/s² by default) replace the shared ones, and it stops over a longer distance, so
  check your stop animations for foot sliding. Register it before Chaos builds its simulation (below).
- **Movement modes must be registered before Chaos builds its simulation.** Chaos Mover copies the movement modes and
  transitions once. The Traversal Jump Input adds its `Traversing` mode and transitions in time; your own code that swaps
  modes must do the same, or a mode added later is never simulated.
- **Restart advice after the Async physics Fix** does not cover a Chaos backend created as a native default subobject of
  a C++ pawn, or a backend added at runtime: the row reads only the pawn Blueprint's templates.
- **Client-sent layered moves:** only traversal moves are refused (§8, *Multiplayer (Chaos Mover)*). After a rollback
  clears the simulation's blackboard, the first traversal move to start is not checked against the server's record. That
  matters only with client-authoritative physics replication.
- **Chaos Mover without its plugin.** A Chaos Mover pawn in a project with Traverse Anywhere - Mover enabled but not
  Traverse Anywhere - Chaos Mover does not traverse: every press stays Mover's own jump, with one warning per pawn naming
  the plugin. The setup's **Movement plugin** row reads Blocked for such a pawn and says how to enable the plugin; it has
  no Fix.
- **Chaos startup input warnings:** use the **Chaos startup input** setup row. The stock backend
  can queue an empty first command; the Traverse Anywhere backend gathers actual local input
  during initialization. A custom backend must inherit from it to preserve its own behavior.
- **Engine API.** The Chaos plugin uses two engine functions marked internal or experimental, as Chaos Mover itself does.
  A future engine change to them breaks the build rather than failing silently.

**General**

- **Validate each mesh's animation graph** as well as its retargeted clips: a Control Rig can alter a montage pose even
  with foot traces off.
- **Ledges that slope along their length.** Traversal places the whole body at the ledge height measured where it was
  detected; the hands are not adapted one by one. On a ledge that rolls left to right under the hands, the uphill hand sinks
  into it and the downhill hand floats above it, by roughly the slope's tangent times half the hand spacing (about 4-5 cm at
  10 degrees, about 9 cm at 20 degrees). Level ledges and ledges that slope away from the character are unaffected.
  Per-hand ledge adaptation is planned for an update after launch.
- **Iris replication:** untested and unsupported in this release (§9.6).
- **Stock GASP Mover Blueprint conversion:** automatic conversion of `SandboxCharacter_Mover` is not delivered.
  Full animation setup instead creates an owned native pawn with the imported graph (§9.8).
- **Traversal style:** both Neutral and Relaxed libraries are supported. Choose the intended style for each owned import and validate it with that pawn's locomotion.
- **The Standalone Mover backend is untested.** Its options that run the simulation off the game thread are refused:
  the press stays Mover's own jump, with one warning.
- **Undo after a Fix through a new override** of an inherited component leaves the override object orphaned; the next
  Fix reuses it by name. Harmless.
