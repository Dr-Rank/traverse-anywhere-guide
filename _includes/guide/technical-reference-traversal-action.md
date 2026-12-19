The Traversal Action component detects an obstacle in front of a pawn, chooses a montage and plays it, on any supported movement system. The setup window configures it for you; this chapter is the full reference.

### 8. Traversal Action (any pawn)

`Traversal` (above) only ever answers "where are this obstacle's ledges?" The `TraversalAction`
module is the part that acts on that answer: it detects an obstacle in front of any pawn, chooses a
montage for it through a Chooser table (including a Pose Search column, so the montage can be picked
by motion matching, not just by a rule table), applies motion-warping targets, and plays it — on
**any** pawn whose movement system has an adapter, GASP or not.

#### One-component setup

1. Add a **Traversal Action** component (class `UTraversalActionComponent`) to the pawn.
2. Set its **Chooser** to a `UChooserTable` whose rows return `UAnimMontage` and read/write
   `FTraversalChooserInputs` / `FTraversalChooserOutputs` (below), or let the setup window's
   **Chooser** row build one (see The traversal chooser).
3. From the jump input, call `TryTraversal()` first, and only send the normal jump when it returns
   **false**. `TryTraversal()` returns `true` when it found an obstacle, chose a montage and started
   playing it — there is nothing else to wire for the happy path. On a Character, `TryTraversalOrJump()`
   is the one-node form: it calls `TryTraversal()` and falls back to `Jump()` itself, so there is only
   one node to wire from the jump input at all.

That is the whole per-pawn integration. `TryTraversal()` only ever does anything on the **locally
controlled pawn** (the owning client, or the server for its own or an AI pawn's); calling it on a
pawn you do not control returns `false` — the other machines learn about a traversal through the
component's own replication, not by being asked to detect it themselves.

#### The setup window

One window takes a pawn Blueprint from nothing set up to ready to traverse: pick it, and every step
below shows its own status with a **Fix** button, plus **Fix all**. **Fix all** fixes every **Fixable** row; it
never makes an **Optional** row's change (a trade-off that is yours to choose), and names such rows instead. Open it from **Tools → GASP & Traverse
Anywhere**, or from **GASP & Traverse Anywhere** on a pawn Blueprint editor's own toolbar.

| Step | What Detect checks | What Fix does | What Blocked means |
|---|---|---|---|
| Traversable trace channel | A trace channel named `Traversable` resolves live | Adds it (default response Ignore) to the project's collision settings and reloads it live, no restart needed — falling back to **Restart needed** only if the running editor still cannot resolve it | An object channel of that name exists instead; a saved entry is invalid; all 50 custom channels are already in use |
| `attach` bone | The mesh and its skeleton both have `attach` as a direct child of the root bone, at the identity transform | Asks first — listing the skeleton, every other mesh on it and its animation count — then adds the bone (or, if only the mesh already has it, merges it into the skeleton) and saves | `attach` exists with the wrong parent or transform (fix it by hand — nothing is changed automatically); the mesh's bone hierarchy is not compatible with its skeleton; the mesh or skeleton is read-only |
| Traversal animations | The output folder holds all 60 of GASP's traversal montages and their 58 sequences on the pawn's skeleton, each with Traverse Anywhere's blend-out, no GASP notify and no dependency outside the skeleton and the output folder, and the retargeter uses the current `attach` pin mode, pins the IK bones to their FK bones and keeps vertical motion absolute | Asks first, then imports GASP's traversal animations onto the pawn's skeleton (see Importing GASP's traversal animations) | No GASP project folder is set; the folder is not the GASP release this editor imports, or is missing files; the mesh has no `attach` bone yet; a file the import would copy in already exists with different contents; the output folder holds same-named assets the import did not write; the output folder holds a copy of Epic's retargeter made by an earlier version (move `RTG_GASP_To_<Skeleton>`, `IK_GASP_UEFN_GASP` and `IK_<Skeleton>_GASP` away); the output folder is engine content or one of GASP's own folders |
| Traversal Action component | The pawn Blueprint has a `UTraversalActionComponent` | Adds one through the editor's own Add Component path, compiles, saves | The pawn Blueprint is read-only |
| Async physics *(shown only when the pawn's movement system needs it: Chaos Mover)* | **Tick Physics Async** (without it traversals never start) and **Physics Prediction** (without it they do not replicate) are on in Project Settings → Engine → Physics; it also reports the physics step rate (30 Hz by default; Traverse Anywhere is tested at 60 Hz; the **Physics step rate** row below offers 60 Hz) | Turns them on, in the running editor and in `DefaultEngine.ini`, writing only those two keys; after turning Physics Prediction on it reads **Restart needed** until the editor restarts, but only for a pawn that may not replicate until then: one whose Chaos backend is a Blueprint class, or a backend component on the pawn. A backend made from a C++ `BackendClass` reads the setting when the pawn spawns and needs no restart; that row reads Ok and says so. The restart matters only for multiplayer testing in that editor, never for single-player play or a packaged game. Physics Prediction is project-wide, but the row judges only its own pawn, so check the row of each pawn you test in multiplayer. Physics Prediction turned on by hand gets no restart advice. It never changes the step rate (that is the Physics step rate row's optional Fix). Undo cannot revert it. ⚠ A platform config such as `Config/Windows/WindowsEngine.ini` that turns either off overrides `DefaultEngine.ini`, and the row comes back after the restart: remove the setting there | `ChaosMover.ForceSingleThreadedGT` is 0 (a known limit: Chaos Mover then finalizes off the game thread, where Traverse Anywhere does not run); set it back to 1 and the row is Fixable or Ok again. **Fix all** skips the row and names it. A `DefaultEngine.ini` that cannot be checked out or written makes the Fix fail and say why, leaving the running editor's settings as they were |
| Stable physics playback *(Chaos Mover only)* | `p.AsyncPhysicsBlockMode=1` is saved in `DefaultEngine.ini` and active in this process. Chaos needs a future physics result to interpolate smoothly when render frame times vary | Explicit **Fix**, including **Fix all**, saves the setting under `[ConsoleVariables]`, retaining a dated byte-for-byte config backup. Restart before play; the row reads **Restart needed** until the saved setting is active. This affects all asynchronous physics in the project and may increase CPU waiting under load. It leaves the physics step rate and interpolation delay unchanged. To reverse it, restore the backup or your previous value and restart. Back up your project before setup | Missing engine support, a conflicting higher-priority override, or read-only config. Fix refuses during Play and verifies the write; failed verification restores the original file. Enabling the plugin alone never changes the setting |
| Physics step rate *(shown only when the pawn's movement system needs Tick Physics Async: Chaos Mover)* | **Optional, never required.** The async physics step (Project Settings → Engine → Physics → Framerate → Async Fixed Time Step Size) is shown with an optional 60 Hz setting. Chaos traversal is tested at 30 and 60 Hz; the engine's default 30 Hz needs no change | Only when you choose it (**Fix all never changes the step rate**): writes `AsyncFixedTimeStepSize=1/60` to `DefaultEngine.ini` and the running editor, and nothing else. ⚠ **The cost is project-wide:** every async physics simulation in the project then steps at 60 Hz, so going from 30 Hz **doubles the async physics steps, and their CPU cost, for the whole project**, not just for traversing pawns. Each world reads the rate when its physics starts, so it applies from the next Play without a restart. Undo cannot revert it; set it back in Project Settings. A platform config that sets the step overrides `DefaultEngine.ini` | Never: the row is Optional or Ok. A `DefaultEngine.ini` that cannot be checked out or written makes the Fix fail and say why, leaving the running editor's step rate as it was |
| Mesh tick group *(shown only when the pawn's movement system advises one: Chaos Mover)* | **Optional, never required.** The traversal mesh ticks in **Post Physics** or later, after Chaos Mover finalizes the movement in End Physics. A mesh in Pre Physics (the engine's default) animates before the movement it shows: a traversal still works, but its start waits for the frame's animation task, and the chooser reads a Pose History a physics step behind, so some picks lead with the other foot than on Network Prediction. Post Physics restores Network Prediction's order (movement, then animation). The row reads **Optional**, never Fixable, and **Fix all never makes this change**: it names the row instead. Pre Physics stays supported. The cost of Post Physics: anything that reads the mesh's bones or sockets in Pre Physics or During Physics (an attached weapon or camera, a trace or IK from a bone, gameplay code calling `Get Socket Location`) reads the previous frame's pose, and the mesh's physics-asset bodies (hit detection) move to the pose after the physics step, so that step collides with the previous frame's pose | Only when you click its own **Fix** (or run `TraverseAnywhere.Setup.Fix <Pawn> MeshTickGroup`): sets the mesh's Tick Group to Post Physics on the pawn Blueprint itself (its own template, or its override of an inherited one: the parent Blueprint is never changed), compiles, saves. Undo reverts it, or set **Tick Group** back in the mesh's Details panel. It changes only that Blueprint: a child Blueprint with its own override of the mesh keeps its own tick group (in the editor until the child is reloaded, and for good once the child is saved), so run the row on each such child too | Never Blocked: a pawn Fix cannot write (read-only or engine content, compile errors, a parent with **Editable when Inherited** off on the mesh) reads **Info** with the reason |
| Network Prediction settings *(shown for a Network Prediction Mover pawn)* | The project uses the Network Prediction settings GASP ships with: **Independent** ticking, with other players' pawns (simulated proxies) **Interpolated**. With forward-predicted proxies, in a 150 ms + 3 % loss two-player test, the other player's pawn jumped 1-2.3 m whenever it started to move and was rolled back at the start of every paired interaction; with GASP's settings neither happens. These settings are **project-wide**: every Network Prediction simulation in the project uses them. Chaos Mover does not use Network Prediction and never shows this row | **Fix all** applies it (the wizard's review page says so): sets only Preferred Ticking Policy and Simulated Proxy Network LOD in `Config/DefaultNetworkPrediction.ini`, keeps every other Network Prediction setting, verifies the saved file, and takes effect from the next Play. Undo cannot revert it: set the two values back in **Project Settings → Network Prediction** | A read-only config file, or an engine whose settings do not accept the values: nothing is changed and the row says why |
| Project settings the character's assets need *(shown when an asset on the pawn carries an Asset Guideline: a MetaHuman's face mesh)* | The project settings the pawn's own assets list in their Asset Guideline, checked exactly as the editor's **Missing Project Settings!** warning checks them. For a MetaHuman these are `r.GPUSkin.Support16BitBoneIndex=True`, `r.GPUSkin.UnlimitedBoneInfluences=True`, `r.SkinCache.CompileShaders=True` and `SkeletalMesh.UseExperimentalChunking=1` under `[/Script/Engine.RendererSettings]`; without them the editor shows that warning and the face may not display properly. These are project-wide rendering settings: they apply to every skeletal mesh in the project. Plugins the assets need (RigLogic for a MetaHuman) are reported, never enabled | **Fix all** applies it: writes only the missing keys into the config file the asset names (`DefaultEngine.ini`), keeping every other line and a dated backup of the file, and verifies the saved file. The settings are read when the editor starts, so the row reads **Restart needed** until you restart; the first start compiles the new skinning shaders. Undo cannot revert it: restore the backup, then restart | A read-only config file, or a setting an asset asks to be kept in a file other than a project `Default*.ini` (set it by hand); or a plugin the assets need is not enabled (enable it in **Edit → Plugins**; setup never edits the project file) |
| Movement plugin *(shown for Chaos Mover)* | The Chaos traversal extension, **Traverse Anywhere - Chaos Mover** (`TraversalMoverChaos`), is loaded for a pawn whose Mover component simulates on Chaos Mover. Detection reads the backend class and registered extension. Hidden for a Network Prediction Mover pawn and for a Character | None: install `TraversalMoverChaos` (and `TraversalMover`) in the project's `Plugins` folder, enable it in **Edit → Plugins** and restart the editor (§9.1). A Fix would have to edit your project file, so the row never offers one | The plugin is not enabled: the pawn never traverses, and every jump press stays Mover's own jump (at runtime the Traversal Jump Input logs one warning per pawn naming the plugin) |
| Chaos startup input *(shown only for Chaos Mover)* | The backend is `TraversalMoverChaosBackend` or a subclass, which gathers real local input while physics constraints initialize | Replaces the stock Chaos backend on the selected pawn, compiles and saves. An inherited component receives a child override; the parent and siblings stay unchanged. Fix all applies this required row | The Chaos adapter plugin is disabled; several Chaos components exist; the pawn is read-only or cannot compile; or a custom backend would lose its behavior if replaced. Custom backends must derive from `UTraversalMoverChaosBackend`; they are never replaced automatically |
| Jump input | Any event graph already calls `TryTraversalOrJump` or `TryTraversal` | Only for exactly one `Jump` call, on self, enabled, fed from an Enhanced Input Started or Triggered pin: replaces it with `TryTraversalOrJump`, compiles, saves | Needs the Traversal Action component first, or the Blueprint has compile errors — anything else (no Jump call, several, a disabled or indirect one) is Info with instructions instead, and is never changed automatically |
| Pose History | A Linked Anim Graph node running `ABP_TraversalPoseHistory` (or a subclass of it) reaches Output Pose | Inserts a Linked Anim Graph node running it between Output Pose and whatever fed it, compiles, saves | No AnimBP (or a native C++ anim class); a template or child AnimBP; the AnimBP is read-only or already fails to compile; no Output Pose in its AnimGraph |
| Chooser | The component uses this skeleton's traversal chooser, built from the plugin's data and unchanged (a marker on the asset, plus a full comparison with the data) | Builds `CHT_Traversal_<Skeleton>` and `PSS_Traversal_<Skeleton>` beside the imported montages and sets the chooser on the component; asks first before rebuilding an edited or out-of-date one (the old pair is kept as `…_Backup_N`) or switching from another chooser, which is never modified (see The traversal chooser) | No Traversal Action component; the pawn Blueprint is read-only or has compile errors; the component is inherited from a parent Blueprint that has **Editable when Inherited** off; a traversal montage is missing (run Traversal animations first); the skeleton lacks `attach`, `foot_l` or `foot_r`; something Fix cannot replace is at the chooser's or schema's name (an asset of another kind, one that will not load, or a `…_TAImport` leftover) |
| Montage slot | A Slot node named after the chooser's montages (or `DefaultSlot`) feeds the Pose History link, or Output Pose if there is no link yet | Inserts one there — registering the slot name on the AnimBP's target skeleton if it does not already know it — compiles, saves | A same-named slot already runs elsewhere in the AnimBP; the skeleton that would gain the slot is read-only; plus every Pose History Blocked case, since it edits the same graph |
| Foot IK while traversing | `ShouldDoIKTrace` is gated, together with the known foot-only `CR_Mannequin_FootIK` evaluation Alpha. Bool uses **False While Traversing**; float Alpha uses **Zero While Traversing**. Unknown rigs and unsupported bindings receive by-hand guidance | Preserves the existing source link or typed value outside traversal, gates it during traversal, compiles, verifies every eligible input and saves. Takes failed edits back. Stopping traces alone can leave cached rig offsets altering the pose; an incompatible rig still needs a matching target hierarchy | Every Pose History Blocked case, since it edits the same AnimBP |
| In-air pose while traversing | Nothing in the AnimBP picks a pose (a state transition, a pose select, an anim node input) from a reading the pawn's movement adapter says a traversal turns on, unless it goes through **False While Traversing**. On Mover those readings are `IsAirborne`, `IsFlying` and `HasGameplayTag` / `HasGameplayTagInState` with `Mover.IsInAir` or `Mover.IsFlying` (the Traversing mode keeps Mover's air tags, as a Character traversal keeps `MOVE_Flying`); on a Character, `IsFlying`. The readings are followed through reroutes, NOT/AND/OR and bool member variables. Info, with what to wire by hand, where the row cannot follow them: an interface, cast or struct, mode enums or names, linked anim layers in other assets, the post-process AnimBP, a tag fed by a link | Puts False While Traversing on the reading itself, so every transition, pose select and binding downstream reads the ground state while traversing; compiles, checks nothing still picks an in-air pose ungated, saves, and takes the change back if not. The details list every reader the gate flips. It never rewrites a property binding (reported as Info instead) | Gating would change a foot-IK input that is not a known enable switch (it could turn IK **on** during traversals); feed that IK through False While Traversing by hand first (the Foot IK row does this for `ShouldDoIKTrace`), then Fix this row. Plus every Pose History Blocked case, since it edits the same AnimBP |
| Foot clearance against obstacles | One connected Traversal Foot Clearance control on the final pose path | Adds local/component pose conversions and a leg-only control, compiles and saves the AnimBP; restores its original connection if compilation or saving fails. Supports actual box collision and generated proxies, with bounded one-frame prediction for Chaos Pre Physics meshes. Root motion and hands remain unchanged | Missing traversal component, disconnected/duplicate controls or unsupported graph. Nonstandard leg names require manual selection. Complex triangles, spheres, capsules and convex collision are not approximated |
| GASP level blocks *(shown only if a `LevelBlock_Traversable` Blueprint exists in the project)* | Its component tree contains a `UTraversableComponent` | Adds one, with auto-configured collision, to every such Blueprint, compiles, saves | A matching Blueprint is listed by the Asset Registry but could not be loaded |

The `attach` bone fix always asks first — it changes the mesh's shared skeleton, and its GUID, in
place, and neither that skeleton commit nor the trace-channel fix's config writes can be undone with
**Edit → Undo**; the row says so and the confirmation names what else is on that skeleton.

`TraverseAnywhere.Setup.Report <PawnBlueprintPath> [GASP=<folder>]`,
`TraverseAnywhere.Setup.FixAll <PawnBlueprintPath> [ConfirmSkeletonChange] [ConfirmImport] [ConfirmChooser] [GASP=<folder>]`
and `TraverseAnywhere.Setup.Fix <PawnBlueprintPath> <StepId> [the same tokens]` (one row, by the id the report prints; the
headless way to choose an **Optional** row's change) run the same checks headless from the console — `FixAll` refuses outright, before touching anything, if
the path does not resolve to a pawn Blueprint, and without `ConfirmSkeletonChange` the `attach` bone fix
is skipped as unconfirmed rather than applied. Without `ConfirmChooser` a chooser is not rebuilt or
switched (building the first one needs no token).

#### Scripted guided setup (scripts, tools and AI agents)

Everything the guided setup wizard asks for can also be chosen by a script, an editor tool or an AI agent working through an
editor bridge. The scripted route builds the same plan and runs the same setup the wizard runs (`FTraversalWizardRun`); only
the clicks are replaced. It needs an editor (it is editor-only), and Python or the console to reach it.

**From Python** (`unreal.TraversalSetupScripting`). Python needs the engine's **Python Editor Script Plugin** enabled (Edit >
Plugins, then restart); a new project has it off, and without it `unreal.TraversalSetupScripting` does not exist. The console
route below needs no plugin.

```python
opts = unreal.TraversalScriptedSetupOptions()
opts.create_new_pawn = True
opts.mesh = "/Game/Characters/Hero/SKM_Hero.SKM_Hero"     # project content; see copy_asset_into_project
opts.backend = unreal.TraversalScriptedBackend.GMC
opts.gasp_folder = "C:/Projects/GameAnimationSample"
opts.auto_install = True
preview = unreal.TraversalSetupScripting.preview_guided_setup(opts)   # the review page: can_start, blocker, stages, changes
# Unreal's Python returns the error text only when the call SUCCEEDS (as ""), and None when it fails:
if unreal.TraversalSetupScripting.start_guided_setup(opts) is None:
    print(unreal.TraversalSetupScripting.get_guided_setup_status().message)  # why it did not start
status = unreal.TraversalSetupScripting.get_guided_setup_status()     # state, message, progress, completed, manual_steps
```

| Function | The wizard's |
|---|---|
| `preview_guided_setup(options)` | Review page: whether setup can start (and why not), the resolved backend and mesh, the stages, what will change |
| `start_guided_setup(options)` | **Set up my pawn**. Returns `None` if setup did not start (read `get_guided_setup_status()` or the preview's `blocker`); `install_verified_library` and `resume_guided_setup` work the same way |
| `get_guided_setup_status()` | The setup page: `Running`, `ReadyToInstall`, `NeedsRestart`, `Failed`, `Complete`, with progress while the library is prepared |
| `install_verified_library()` | **Install verified GASP library** (or set `auto_install`) |
| `resume_guided_setup(auto_install)` | **Continue setup** after a restart or a pause |
| `pause_guided_setup()` | **Pause setup** |
| `copy_asset_into_project(path, root)` | **Copy into my project**, for project content too: the asset and everything it depends on from its plugin (or `/Game`), references repointed, saved |
| `make_traversable(static_mesh_path)` | The Content Browser's **Make Traversable** |
| `rebuild_traversable(blueprint_path)` | The Traversable's **Rebuild proxies** (keeps hand edits; save afterwards) |
| `rebuild_traversable_discarding_hand_edits(blueprint_path)` | **Rebuild, discarding hand edits** (save afterwards) |
| `rebuild_traversable_at_scale(blueprint_path, scale)` | **Fit proxies to this instance's scale**, at the scale you give (save afterwards) |

The options are the wizard's choices: a new pawn from `mesh` (always full GASP; a skeletal mesh or a MetaHuman Blueprint, see
"MetaHumans" below) or an existing `pawn` (its movement system is
detected; `full_gasp` builds the separate motion-matching pawn), `backend` (CMC, NPMover, ChaosMover, GMC), `relaxed_traversal`,
`relaxed_locomotion` (full GASP on CMC), `first_person`, the extras (`slide`, `ragdoll`, `physical_hit_reactions`,
`interactions`, `camera_limits`), `gasp_folder` (empty: Editor Preferences' folder), `optional_checks` (`MeshTickGroup`,
`GaspLevelBlocks`, as the review page offers them) and `auto_install`.

**From the console** (any bridge that can run a console command, or `-ExecCmds`):

```
TraverseAnywhere.Setup.Wizard.Preview Mesh=/Game/Characters/Hero/SKM_Hero.SKM_Hero Backend=GMC GASP="C:/Projects/GameAnimationSample"
TraverseAnywhere.Setup.Wizard.Start   Mesh=/Game/Characters/Hero/SKM_Hero.SKM_Hero Backend=GMC GASP="C:/Projects/GameAnimationSample" AutoInstall
TraverseAnywhere.Setup.Wizard.Status
TraverseAnywhere.Setup.Wizard.Install | .Resume [AutoInstall] | .Pause
TraverseAnywhere.Setup.CopyIntoProject <AssetPath> [Destination=<folder>]
TraverseAnywhere.MakeTraversable <StaticMeshPath>
```

`Start` and `Preview` take `Pawn=<path>` or `Mesh=<path>`, `Backend=CMC|NPMover|ChaosMover|GMC`, `FullGasp`, `RelaxedTraversal`,
`StandardLocomotion` (CMC: GASP's standard databases instead of the default Relaxed ones), `FirstPerson`, `Extras=Slide,Ragdoll,Hits,Interactions,CameraLimits`, `GASP=<folder>`,
`Optional=MeshTickGroup,GaspLevelBlocks` and `AutoInstall`. An argument they do not know refuses the command:
a setup that changes assets never runs on a misread choice.

**Following a run without a bridge:** while it runs, its status is written to `Saved/TraverseAnywhere/ScriptedSetup.json` after
every change (and about once a second while the library is prepared), and each step is logged as
`LogTraversal: TraverseAnywhere.Setup.Wizard: ...`.

**What stays the same as the wizard:**
- Choices are checked as the wizard's pages and review page check them: a supported pawn or a mesh with a skeleton, a valid
  Game Animation Sample folder, no play session, engine or plugin content copied into the project first, and the extras only
  on a full GASP pawn. A GMC choice also needs GMC, GMCMotion and GMAS loaded before anything starts.
- Full GASP, from the wizard or a script, needs the engine plugins **MovieSceneAnimMixer** and **Mover** enabled: GASP's
  character Animation Blueprint uses them. The sample's own project enables both, a new project does not, and without them
  the library preparation fails with missing script packages. Setup refuses to start and names the ones that are off;
  enable them in Edit > Plugins and restart the editor.
- Every consent the wizard's review page gives (the `attach` bone on the selected skeleton, the GASP import into the reviewed
  folder, the generated chooser) is given for exactly the reviewed choices, as the wizard gives it. Nothing else is approved.
- A setting that needs a restart stops the run at `NeedsRestart`. Save, restart the editor, then `resume_guided_setup`. The
  scripted route and the wizard share one checkpoint, so either can continue a setup the other started.
- One setup at a time: the wizard window will not start while a scripted setup runs, and the reverse.
- If Unreal shows its "import detected source content changes" notice during setup, it can be dismissed (Don't Import), as in
  the wizard; it does not block a scripted run.

#### Importing GASP's traversal animations

The **Traversal animations** row puts GASP's traversal montages on your skeleton. Point it at a clean
Game Animation Sample project: the window's **GASP project** row, or **Editor Preferences → Plugins →
Traverse Anywhere Import (this machine)**. Fix asks first. It then copies 127 GASP files into your
project, retargets the 60 montages and the 58 sequences they play onto your skeleton, and writes them
to `/Game/TraverseAnywhere/Traversal/<Skeleton>/`. It removes GASP's Blueprint and Pose Search
notifies and puts **Traversal Blend Out** where GASP's blend-out was. It adds the
`FastFeet_InstantRoot` blend profile to your skeleton last, and deletes the copied files.

A montage that plays to its end, which happens when you finish a traversal without movement input,
blends into locomotion over 0.5 s with every bone together, so the legs settle into the idle stance.
GASP's own end blend is 0.25 s with the legs moving faster still. That snaps the hips into GASP's
idle stance over feet that stay planted. Traversal Blend Out still uses `FastFeet_InstantRoot`, so
running off the top keeps GASP's quick hand-over to the run.

- **Order.** The row needs the `attach` row done first: the retarget needs the bone on your mesh.
- **GASP is only read.** Nothing in the GASP folder is ever written.
- **What is kept.** `IK_GASP_UEFN`, `IK_<Skeleton>` and `RTG_GASP_To_<Skeleton>` stay in the output
  folder, so you can retarget more animations with them. `IK_GASP_UEFN`'s preview mesh was one of the
  copies, so it opens without one; its retarget data is intact.
- **Output folder.** The window's **Import to** row, or **Project Settings → Plugins → Traverse
  Anywhere Import → Output Folder**. The default is `/Game/TraverseAnywhere/Traversal/{Skeleton}`;
  `{Skeleton}` becomes the skeleton's name. Imports belong to the exact skeleton asset. Different
  skeletons with the same short name get separate folders (`_2`, `_3`, and so on); meshes sharing
  one skeleton reuse its animations. Reimporting one skeleton leaves the others' animations alone.
- **Pin mode.** The retargeter's Pin Bones op carries `attach` in **Project Settings → Plugins →
  Traverse Anywhere Import → Attach Pin Mode**, `CopyGlobalPosition` by default. A measured A/B chose
  it: the same 24-run course passed 21/24 with Global and 18/24 with `CopyLocalPosition`. The difference
  was the body clipping into the obstacle; the hands landed the same in both modes. Changing the mode
  makes the row Fixable again, and Fix re-imports.
- **IK bones.** A second Pin Bones op sets `ik_foot_root`, `ik_foot_l`, `ik_foot_r`, `ik_hand_root`,
  `ik_hand_gun`, `ik_hand_l` and `ik_hand_r` to their FK bones (global position and rotation, copied
  from your skeleton), as Epic's own retargeters do, so foot IK that targets `ik_foot_*` follows the
  feet. IK bones your mesh lacks are skipped. A retargeter an earlier import made without this op makes
  the row Fixable, and Fix adds the op, keeps your other ops, and re-imports.
- **Arm pose.** A retargeter the import creates lines your upper and lower arms up with GASP's in its
  target retarget pose (the IK Retargeter's chain-to-chain **Auto Align**, arm chains only; hands keep
  their own orientation). The arm chains copy rotations relative to that pose, so a reference pose whose
  arms hang lower than GASP's would otherwise press the arms to the body in every clip, most visibly in
  idles and turns. Measured on the UE4 male mannequin, whose reference arms hang 8° lower: the standing
  idle's upper arms sit 16.6° and 12.5° off the body (GASP's own 17.2° and 12.4°) instead of 11.4° and
  5.4°, with the hands where they were. The full animation library's bake aligns the same way. A
  retargeter you already have keeps its retarget pose.
- **Vertical motion.** The retargeter's Pelvis Motion op keeps vertical motion absolute while horizontal
  motion stays scaled by the height difference: `ScaleVertical` = GASP's pelvis height / yours, a global Z
  offset of yours − GASP's, and `Affect IK Vertical` 1. With 5.8's defaults a taller character's root rose
  6 % further than the animation, so a climb ended about 9 cm above its ledge and dropped in one frame.
  A retargeter an earlier import made without it makes the row Fixable; Fix sets those four values
  (`Blend To Absolute Offset` Z back to 0, and your own global Z offset replaced, which the row and the
  confirmation say), keeps the op's other settings, and re-imports. The row is Blocked instead, saying
  what to change, when the maths cannot hold: the op disabled, a floor constraint, a vertical blend to the
  source or a translation alpha other than 1 on it, an enabled Scale Source op, a current retarget profile
  that overrides ops or poses, or a retarget pose with a vertical root offset.
  **Known limit:** the legs are GASP's, scaled by your height, while the pelvis now moves by GASP's own
  vertical distance, so in a deep crouch on flat ground planted feet end about (s − 1) × the crouch depth
  off the floor, s being your pelvis height over GASP's. Measured on Manny (s = 1.06): +3.1 cm at a 52 cm
  crouch (the default retarget put the same foot 0.8 cm into the floor). A skeleton 20 % shorter than GASP's
  would sink about 8 cm per 40 cm of crouch. The row and the import report say so when s is more than
  10 % from 1.
- **Hand contact.** The editor's `Traversal Hand Contact` op runs inside Run IK Rig. It preserves
  GASP's authored hand goal heights while keeping the target rig's horizontal reach, rotation and
  other IK settings. This prevents Manny's longer arms from putting his hands above the ledge.
  Existing imports without the op become Fixable: run Traversal animations again to update their
  baked sequences and montages. No runtime retargeting is required. The target must have mapped arm
  IK goals; chains without goals retain their existing behavior. If you edit or disable this op,
  remove it before re-importing so the import can recreate its contact settings.
  Its serialized types belong to the runtime module so imported retargeter assets also load cleanly
  in packaged games. Existing editor-owned type names redirect automatically; their goals and baked
  animations are retained without overwriting the files. The game does not evaluate this retargeting op.
- **Finger animation.** The shared importer preserves the authored finger bends on the supported
  mannequins, accounting for their different bone axes and animated finger offsets. It changes only
  the finger rotations; palm placement, arm/IK targets, other bone transforms, curves and root motion
  retain the existing bake. This applies to traversal clips and full-animation locomotion, including
  additive poses. Older retargeted traversal sets show as out of date: run the **Traversal animations**
  row again to rebuild them. Existing full-animation libraries need a fresh import; they are not
  silently edited in place. Finger articulation checks do not replace gameplay contact checks on
  a customer's mesh and obstacles.
- **Blend profile.** A skeleton that already has a `FastFeet_InstantRoot` keeps its own. Bones the
  skeleton lacks are skipped and listed.
- **A project already built on GASP** (the pawn on `SK_UEFN_Mannequin`) needs no GASP folder. The row
  copies GASP's own montages into the output folder and fixes the copies up; GASP's assets are only
  read.
- **Console.** `TraverseAnywhere.Setup.FixAll <pawn> [ConfirmSkeletonChange] [ConfirmImport]
  [ConfirmChooser] [GASP=<folder>]`. Without `ConfirmImport`, nothing is imported. Quote a folder with spaces:
  `GASP="F:/My Projects/GASP"`. Inside `-ExecCmds="…"`, use single quotes instead, which the engine
  turns into double quotes.
- **No Undo.** Files are copied, saved and deleted, which **Edit → Undo** cannot revert. Commit
  first.
- **On failure.** A failed first import removes everything it wrote. A re-import writes the new set
  beside the old one and then swaps it in, so your own assets follow to the new montages. A failure
  *after* that swap keeps the new set, because your references already point at it. The rest is
  still rolled back: the blend profile, the retargeter and the copied files. The row then says the
  animations were replaced but not verified: run Fix again.

#### The traversal chooser

The **Chooser** row builds what the Traversal Action component chooses montages with, on your
skeleton, and sets it on the component.

- **What it builds.** A Pose Search schema, `PSS_Traversal_<Skeleton>` (trajectory, the plugin's own
  `attach` ledge channels, and the feet), and a chooser, `CHT_Traversal_<Skeleton>`: a root table leading
  to Hurdles, Mantles and Vaults, each with an inline Pose Search database whose rows are the 34 CMC
  montages. Both go beside the imported montages. The data is what GASP's `CHT_TraversalMontages_CMC`
  holds, shipped in the plugin's manifest (never read from the PDF guide), with grounded climb rows
  increased from the previous **250 cm** limit to **300 cm** to include standard shipping containers. The
  running-climb sampling ends at **0.60 seconds** instead of 0.51: this lets a closer approach
  select the next pose and resolves the isolated NP Mover's 30 FPS running-climb clearance failure.
  The clips, sampling rate and other sampling ranges are unchanged. Existing generated choosers become out of date;
  run the Chooser row's Fix to rebuild them and keep the previous pair as a backup.
- **Order.** It runs after Traversal animations, because it needs all 34 montages, and before Montage
  slot, which reads its slot from the chooser's montages.
- **What counts as ours.** The chooser carries a marker, and the marker must be current for this
  data, this skeleton and this version of the plugin. The chooser must also be unedited: the row
  compares every row, column, cell, database and schema channel with the data. Changing only a debug
  colour or a preview mesh does not count as an edit. A **duplicate** of our chooser carries no marker,
  so it counts as yours: the row never modifies it, and asks before switching away from it. A chooser of ours that you renamed or moved stays Ok.
- **Asking first.** Rebuilding an edited or out-of-date chooser keeps the previous pair as
  `…_Backup_N`. Switching from another chooser never modifies the one you had. GASP's own chooser
  binds GASP's structs rather than Traverse Anywhere's, so on this component it chooses nothing, and
  the question says so. In the window, Fix shows a dialog. From the console, add `ConfirmChooser`.
- **Re-importing GASP's animations** (the Traversal animations row) repoints the chooser to the new
  montages, and the row stays Ok. The chooser's saved file already names them, so saving it again is
  optional.
- **No Undo.** Assets are created, saved and replaced, which **Edit → Undo** cannot revert. Commit
  first. An empty Pose History (nothing recorded yet) still chooses, without pose matching, and says
  so once in the log; see *Pawns traversing unrendered on a server* under
  What the AnimBP needs.

#### Character blend-in tuning

**Max Character Montage Blend In Time**, on the Traversal Action component under Animation, is a
per-pawn playback limit in seconds. Its default **0** keeps the authored duration. A positive limit
retains any shorter authored blend and preserves the montage's blend curve, mode and profile;
it never changes the animation assets. It applies to Character Movement only. Mover blends on
its simulation clock and uses its own contact deadline.

A long transition can mix a running pose into the traversal until a foot reaches the obstacle.
The isolated UE4 and Animan fixtures clear that transition with **0.15 seconds**. Test the whole
course at both 30 and 60 FPS before adopting it: the same limit regresses the stock UE5 fixture's
sprint hurdle. Shortening blend-in cannot fix an intersection present in the fully weighted pose.

#### The adapter is picked for you

The component never talks to a movement system directly — it goes through an abstract
`UTraversalMovementAdapter`, and unless you set `AdapterClass` yourself, it asks every loaded adapter
class whether it handles this pawn and takes the best match (see `TraversalMovementAdapter.h` for the
selection and tie-breaking rules). Today that means **Character movement**
(`ACharacter` + `UCharacterMovementComponent`) out of the box, and Mover's Character Mover component
through the included **Mover adapter** (§9), and GMC (with GMCMotion) through the optional **Traverse Anywhere
GMC** adapter, which needs the separately installed GMC plugin (see "GMC preparation and reference projects").
The adapter extension point remains available; nothing in this module or its setup changes when an adapter arrives; a pawn on an unsupported
movement system just logs one clear error and `TryTraversal()` always returns `false`.
"Loaded" is literal: selection walks the adapter classes already in memory (`GetDerivedClasses`), so an
adapter in a Blueprint or in a plugin module that has not been loaded yet is never considered — load it
first, or set `AdapterClass`.

An obstacle's height — what the chooser picks a hurdle, a mantle or a climb from — is measured from the pawn's
**feet**, which the adapter reports (`GetFootLevel`): the capsule's bottom by default, as Character movement and
Mover's default backend stand the capsule on the floor. A movement system that floats the capsule answers with where
the feet really are, or every obstacle would read that much lower: Chaos Mover holds the capsule's centre its mode's
**target height** above the floor (95 cm on MoverExamples' Chaos pawn, whose capsule is 85 cm to its bottom), so
Traverse Anywhere – Chaos Mover measures, on the ground, from the floor straight under the pawn that Chaos Mover's own
query found, raised by the 2 cm that Character movement and Mover's default backend keep their capsule above the floor
(1.9-2.4 cm) - the heights GASP's traversal data was authored against - and in the air from that target height below the
pawn. So the same obstacle reads the same on every backend (68 cm for a 70 cm box). On the test course no pick changed.

#### What the AnimBP needs

The **GASP & Traverse Anywhere** setup window (Tools → GASP & Traverse Anywhere, or **GASP & Traverse Anywhere** on a
pawn Blueprint's toolbar) does both for you, along with the steps below. By hand, the AnimBP needs
two things:

1. **A montage slot** in the final pose — the traversal montages play through it like any other
   montage, so root motion still goes through your movement system's own path.
2. **`ABP_TraversalPoseHistory`** (shipped in `Content/TraversalAction/`) linked into the graph **in
   front of Output Pose** — a Linked Anim Graph node is the intended way in. It supplies the Pose
   History the chooser's Pose Search column searches against. Without it, `ChooseAction` still runs,
   but the chooser's Pose Search rows have no history to match and choose nothing from them (no history at all; an empty one still chooses).

**Pawns traversing unrendered on a server.** The history only fills while the mesh evaluates its
animation, and a Character's mesh does not while nobody renders it (`AlwaysTickPose`, the engine
default). So an AI or other server-controlled pawn on a dedicated server — or one off-screen on a listen
server — keeps an empty history: it still traverses, but the chooser picks without pose matching, and
the component says so once in the log (`LogTraversalAction`). For pose-matched picks there, set the
mesh's **Visibility Based Anim Tick Option** to **Always Tick Pose and Refresh Bones**. That costs a
full pose evaluation every frame for every such pawn, rendered or not, so weigh it against how many
there are.

#### The chooser context

Every evaluation passes three context entries, in order: a context object, `FTraversalChooserInputs`
(read) and `FTraversalChooserOutputs` (write). **Type `ContextData[0]` as `UObject`, not a narrower
class** — the object is the pawn's `UAnimInstance` when one exists, otherwise its skeletal mesh
component, otherwise the `UTraversalActionComponent` itself, and a chooser typed to reject any of the
three chooses nothing and logs a `LogChooser` error. It is never the pawn actor: Pose Search's own
context handling only knows an anim instance or an actor component.

#### Multiple skeletal meshes on one pawn

The base adapter's `GetMesh()` looks for a skeletal mesh component tagged with the literal Component
Tag **`TraversalMesh`**, falling back to the first skeletal mesh component found when none is tagged
— correct only when the pawn has exactly one. On a pawn with several (weapon meshes, first-person
arms, a leader-pose follower), tag the one that should actually play traversal montages. **The
Character adapter does not use this at all** — it always plays through the character's own `GetMesh()`
mesh, ignoring the tag, because that is unambiguous for an `ACharacter` regardless.

#### The blend-out notify

`UAnimNotifyState_TraversalBlendOut` is this plugin's replacement for GASP's Blueprint
`BP_NotifyState_MontageBlendOut`, which calls an interface only GASP's own pawn implements and so
silently does nothing anywhere else. Ours reads the pawn through its `UTraversalActionComponent`'s
adapter instead, so it works on any supported movement system. Put it on the traversal montages where
GASP's notify was, choose a `BlendOutCondition` (`ForceBlendOut`, `WithMovementInput`, `IfFalling`),
and it stops the montage early once that condition holds.

The stop uses the owned montage's blend-out rather than resetting the animation graph. Both
ordinary state-machine locomotion and full motion matching have been checked through climb exit
with held movement and released movement, on representative CMC and Chaos pawns. The observed
poses recover progressively into walking or idle. This is not a guarantee for every custom graph: 
your montage slot must remain connected to the locomotion output, and project code must not replace
the AnimBP, stop all montages or reset the graph at traversal end. Validate that handoff on your pawn.

#### Where a hurdle lands

A hurdle's landing is warped to the floor behind the obstacle whenever its montage has a `BackFloor`
warp window, even when it has no `BackLedge` window, as GASP does. GASP's non-V2 run hurdles are like
that. Without a `BackLedge` window, the landing is pushed from the back ledge by the whole
`Distance_From_Ledge` value at the `BackFloor` window's end. GASP instead reuses the back-ledge distance it
stored for an earlier hurdle, so its landing depends on history. Traverse Anywhere always uses the value a
fresh GASP component starts with, 0, so the same hurdle lands in the same place every time.

#### `OnTraversalStarted` / `OnTraversalEnded`

Both delegates fire on **every machine** that plays the traversal — the owning client, the server,
and every simulated proxy — so they are meant for cosmetics (camera shake, sound, particles), not
gameplay. Anything that must happen once (damage, scoring, replicated state) needs to be gated on
`GetOwnerRole() == ROLE_Authority`/`HasAuthority()`, or it runs once per machine instead of once per
traversal.

#### Reading the traversal in an AnimBP

`UTraversalAnimationLibrary` (category *Traversal | Animation*) has three thread-safe pure nodes an AnimGraph can
call on a worker thread: **Is Owner Traversing**, **False While Traversing** (bool input, except false while
traversing), and **Zero While Traversing** (float Alpha, unchanged outside traversal and zero during it). These
nodes preserve the buyer's existing enable/Alpha value outside traversal. They read a record the component keeps on
every machine that plays the traversal, so they are right on simulated proxies too.

**False While Traversing** is also false while Traverse Anywhere's ragdoll holds the body: through the ragdoll and its
get-up, on every machine. GASP's Mover foot rig (`CR_Biped_FootPlacement`), which this node gates, otherwise kept the
feet planted through a get-up from the back and re-solved the knees, bending them into the floor; the physical drives then
lifted the hips 15-20 cm before the get-up began (measured on UE4 Female, Chaos Mover; 3.5 cm at most with the rig held).
A reading gated by the *In-air pose* row reads grounded then too. Is Owner Traversing and Zero While Traversing are
unchanged.

The *Foot IK while traversing* row gates the template's `ShouldDoIKTrace` and its rig evaluation Alpha. Merely stopping
floor traces can leave cached rig offsets deforming the pose. The automatic whole-rig gate is limited to the known
foot-only `CR_Mannequin_FootIK`; an arbitrary buyer rig may also animate the upper body. For other foot IK, gate its
bool enable with False While Traversing or float Alpha with Zero While Traversing by hand. A copied foot rig must have
a hierarchy and reference pose compatible with the target mesh; this gate does not retarget a mismatched rig.

The row never deletes a property binding. A `ShouldDoIKTrace` bound to one bool member of the AnimBP is rebuilt as that
member's getter feeding the gate. Any other binding is left alone and reported as Info with what to do by hand. The
row also reports an input left unexposed (a Control Rig variable not ticked under Input) rather than wiring it. Linked
anim layers and the mesh's post-process AnimBP are not searched.

The timing follows GASP's: its Foot Placement goes to in-air mode on `MOVE_Flying` for the whole montage and returns at
blend-out. There are two differences, both by design. GASP keeps foot **locking** on in the air, while the gate turns
the template's foot IK off entirely. GASP also springs the IK back in, while the gate switches it back; the only
smoothing is the template rig's own interpolation of its offsets.

On Chaos Mover, a traversal's end waits until the pawn **shows** it. Chaos Mover finalizes each frame between two
physics results. It takes the movement mode and layered moves from the newer result, but the gameplay tags that
`IsAirborne`, `IsFlying` and `HasGameplayTag` read from the older one. So for a frame or two after the traversal's move
is gone, the pawn still reads in the air. Traverse Anywhere – Mover keeps `Is Owner Traversing` true (and
`OnTraversalEnded` unsent) until those tags have left the Traversing mode's. That keeps an AnimBP gated by False While
Traversing out of its in-air pose after every traversal. The wait is one frame on a 60 Hz physics step, and two at
30 Hz, never more than one physics step. Network Prediction pawns end at once, as before. A jump press during the wait
is judged as it would be after the end, because the simulation has already left the traversal: it starts a traversal
when there is one to take, and is Mover's own jump otherwise, exactly as on Network Prediction.

A custom movement adapter must clear its `IsTraversing()` flag **before** it calls
`HandleTraversalEnded()` (`TraversalMovementAdapter.h`). The component records the end before it broadcasts
`OnTraversalEnded`, so a listener that starts the next traversal keeps the foot IK off. An adapter that reports
the end while still traversing trips an ensure, and the end is recorded anyway.

#### The third-person camera

Traverse Anywhere's pawns (Character, Network Prediction Mover, Chaos Mover and GMC) carry the same camera arm,
`UTraversalSmoothSpringArmComponent` (`CameraArm`, 300 cm, follows the controller). It is the engine's spring arm with
its collision result eased instead of applied in one frame: cresting a ramp into a slope slide, a stock arm snaps
1-2 m toward the character in a single frame when the slope behind rises into it.

| Property | Default | |
|---|---|---|
| `PushInSmoothTime` | 0.1 s | closing onto a new obstruction (critically damped); 0 = at once |
| `PullOutSmoothTime` | 0.4 s | easing back out once it clears; 0 = at once |
| `MaxTrailRiseCm` | 150 cm | a trailing camera that would be inside geometry, or would lose sight of the character, rises by up to this much to a clear point; if none is clear it snaps like the stock arm. The camera is never left inside geometry |
| `MaxPushInLagCm` | 0 | optional limit on how far the camera may trail the obstruction (0 = none) |

Set both times to 0 for the stock spring arm. With the view level, a steep downhill slope still brings the camera close
behind the character: that is the slope, not the arm.

#### Multiplayer (Character path)

The server does not trust the client. It is the component (`UTraversalActionComponent`), not the
Character adapter, that validates: `TryTraversal()` on the owning client starts playing immediately and
sends the result to the server, whose component runs `ValidateRemoteResult` before accepting it and
multicasting it to everyone else:

- `PlayRate` is always forced back to `1`, never taken from the client.
- `StartTime` is clamped into `[0, montage length]`.
- the montage must be one this pawn's `Chooser` could actually have produced — collected once per
  chooser by iterating every row — otherwise the request is a client choosing its own animation.
- the front ledge must be within reach of the server's own copy of the pawn (the longest configured
  trace, plus offsets, plus the pawn's radius, plus slack for client-ahead-of-server), the ledge
  normals must be unit length, and any back ledge / back floor must be within a sane span of the front
  ledge — otherwise the request is rejected as an implausible or exploited warp target.
- the action type must be set (never `None`), and a vault or hurdle must have a back ledge.
- a rejected or failed start sends `Client_TraversalRejected` back to the owning client (sequence-
  matched, so a late rejection can never cancel a newer traversal the client has since started). The
  client cancels its montage and does **not** jump instead: the press was already spent on the
  traversal. And
  server starts from one owning client are rate-limited to about 3 per second (`MinServerStartInterval`
  = 0.3 s) so a modified client cannot make the server fan out reliable multicasts arbitrarily fast.

Obstacles are **not** required to be replicated actors: a runtime-spawned, non-replicated
`UTraversableComponent` actor works. When the obstacle's `HitComponent` does not replicate it arrives
null, and the receiving machine re-finds it for itself (`ResolveHitComponent`) with a short trace into
the front ledge. A **non-null** `HitComponent` is not re-checked by the proxies: they trust it as the
server sent it. Only the server re-checks one — `ValidateRemoteResult` clears a client's
`HitComponent` that is not a traversable obstacle at the front ledge, and `ResolveHitComponent` then
runs because it is null.

⚠ **Known limitation, inherited from GASP's own design:** for the duration of a Character-path
traversal, the server accepts the **owning client's position** (client-authoritative movement,
switched off again shortly after blend-out). `ValidateRemoteResult` bounds what the server and every
other client are willing to *play* — it cannot bound where a modified client's position actually ends
up during that window. This applies to the Character path only: the Mover and GMC adapters replicate the
traversal through their own movement systems.
An adapter whose movement system
replicates the traversal itself (`HandlesReplication()` returns true) starts it with
`StartTraversalFromMovementSystem(Result)` from its own update, on each machine it decides the traversal
runs on; `ComputeCheckResult` and `ChooseAction` are side-effect free for it to call. It must replicate
the chosen montage and start time rather than re-choose on other machines: Pose Search chooses from each
machine's own pose history.

#### Multiplayer (Network Prediction Mover): remote players on a listen server

A listen server runs each remote client's moves as they arrive, so on the host's screen that client's capsule moves in uneven
steps (0, 12, 0, 12 cm a frame at a sprint) and its mesh shudders. The Character Movement Component hides this with its
listen-server smoothing; Mover has none, so Traverse Anywhere adds one: on a listen server the Traversal Jump Input gives every
Network Prediction Mover pawn a `UTraversalMoverListenServerSmoothing`, which, while the pawn is controlled by a remote client,
carries the mesh on at the pawn's velocity and eases it onto the capsule. Only the host's drawing changes - the simulation, the
capsule and every client's view are untouched - and it stands aside while Traverse Anywhere's ragdoll or an interaction owns
the mesh, or any of its bodies simulate. Measured at a sprint: the drawn mesh moves 3.7-6.4 cm a frame where the capsule moves
0-21 cm. Console: `TraverseAnywhere.Mover.ListenServerSmoothing 0` turns it off, `.Time` (default 0.1 s) sets the easing,
`.MaxDistance` (default 100 cm) the distance beyond which the mesh snaps.

#### Multiplayer (Mover): change speed through the simulation

Changing a Mover pawn's speed at runtime on one machine only (a max speed set on the server's copy, say) desyncs every copy
that forward-predicts it - the owning client, and other players' simulated proxies wherever they are forward-predicted
(Network Prediction's Forward Predict setting, or Chaos Mover with **Interpolate Other Players** off) - so route speed changes through the input command or the sync state, where every copy applies them
on the same simulation frame: that is Mover's rule, not Traverse Anywhere's.

#### In-between speeds (debuffs, slow zones, carried weight)

Game Animation Sample's locomotion clips are authored at three standing speeds per set: walk, run and sprint (the Relaxed set
every Traverse Anywhere backend uses by default: **165, 375 and 585 cm/s**). Games rarely keep to them - a chilled, exhausted
or overburdened character, mud, snow or a carried body cap the speed anywhere in between. Base GASP then searches its databases
for clips moving at that speed, and between two gaits only the transitions between them do: a sprint capped at 420-500 cm/s
plays the run-to-sprint transitions back to back and the feet slide (measured: ~90% of the time on transitions, 23-74 cm/s of
foot slip).

Traverse Anywhere fixes this on every backend (CMC, Network Prediction Mover, Chaos Mover and GMC), in its animation instance
and graphs - nothing to wire:

- **The search sees the authored speed.** While a pawn moves slower than its gait's authored speed, motion matching searches as
  if it moved at that speed (the Pose Search history's trajectory speed multiplier), so it plays the gait's loop, starts and
  stops instead of hunting transitions. A pawn faster than authored is searched as it is.
- **The steps fit the real speed.** The clips' own play-rate range (0.85-1.15) and stride warping match the feet to the ground:
  stride warping shortens the stride below that range and may lengthen it up to `MaxStrideScale` above it. Setup adds stride
  warping to the CMC graph too (GASP's Mover graph already has it).
- **Other players see it too.** On GMC the server's current max speed reaches other players' copies with the gait, so their
  trajectory is predicted at the capped speed, not the gait's default.

Measured on all four backends, on both the server's and the client's view: walk 60-220, run 150-500 and sprint 420-800 cm/s play
their loop clips with no transition hunting.

**Settings** (the animation Blueprint's class defaults, *Traverse Anywhere | Locomotion*):

- `bMatchAuthoredGaitSpeed` (on) - the search behaviour above; off is GASP's own.
- `AuthoredWalkSpeed`, `AuthoredRunSpeed`, `AuthoredSprintSpeed` (0 = GASP's Relaxed 165/375/585) - set them if your databases'
  loops were authored at other speeds. Setup writes 200/500/700 for a CMC pawn built on GASP's standard CMC databases.
- `MaxGaitSpeedScale` (3) - how far below its gait's speed a pawn is still searched as that gait.
- `MaxStrideScale` (1.25) - the longest stride stride warping may make.

**CMC locomotion now defaults to the Relaxed databases**, like the Mover and GMC backends, so every backend's gait speeds match
its clips. Choose *Standard GASP locomotion* in the wizard (or `StandardLocomotion` in a scripted setup) for GASP's standard CMC
databases (authored at 200/500/700 cm/s, which Traverse Anywhere's CMC gait speeds of 165/375/600 reach through stride warping).
A CMC pawn set up with an earlier version keeps its graph: regenerate it (see *Regenerating a pawn after a Traverse Anywhere
update*) to get the Relaxed databases and stride warping.

**Blend space root motion (Traversal Blend Space Root Motion node).** GASP's pose-match chooser plays the forward walk and run
loops as slope blend spaces. A blend space played by a blend stack reaches the sample graph with no root motion, and
Orientation Warping and Steering both work from root motion: below 10 cm/s Orientation Warping aims the legs straight ahead,
so a strafing character running diagonally forward had its legs facing the capsule and its feet sliding sideways while the
loop played. Setup puts this node directly after every **Blend Stack Input**. It reads the asset that sample plays and, for a
blend space, writes the samples' blended root motion for the frame (mirrored with the pose). It writes only when the
incoming root motion is slower than `FillBelowSpeed` (1 cm/s), so sequences, and any blend space whose root motion already
arrives, pass through unchanged. Measured: on forward-left and forward-right the warp now holds -45 and +45 degrees while the
slope loop plays (it faded to 0 before). For a graph set up earlier, regenerate it or add the node by hand, after the Blend
Stack Input and before Orientation Warping.

**Applying a speed change**

- Change the speed where the backend simulates it, on every machine that simulates the pawn: a Mover pawn's through its input
  command or sync state (above); a CMC pawn's on the server and the owning client alike (CMC does not replicate its max speed); a
  GMC pawn's in its movement (the gait speeds, or `MaxDesiredSpeed` during the move) - Traverse Anywhere passes the server's value
  on to other players' copies.
- Prefer multiplicative debuffs (a percentage of each gait's speed) to flat ones: a flat -60 cm/s leaves a sprint at 90% but a walk
  at 64% of its clips' speed.
- Below about a third of a gait's speed, change gait instead (walk rather than a crawling run), or keep a small floor speed while
  the character can still move.
- A state that should *look* different (a limp, an exhausted shuffle, a heavy carry, wading) needs its own animations: add a
  database for it and a chooser row selecting it on your own state variable. Speed matching makes any speed look right; it does
  not change the character's style.

#### Multiplayer (Chaos Mover): other players' pawns

Chaos Mover draws every pawn by **Resimulation** (`ChaosMoverBackend.cpp:51-60`): a client predicts another player's pawn a
round trip ahead from that player's last input. Such a pawn overshoots every stop by about speed x round trip and is then
pulled back - measured at 150 ms + 3 % loss, 99-122 cm past each stop - and learns of each traversal late. Traverse Anywhere
therefore draws other players' Chaos Mover pawns by **Predictive Interpolation**, which follows the server's states (the mode
the engine's own `UNetworkPhysicsSettingsComponent` offers as Sim Proxy Rep Mode): 0-5 cm past each stop in the same test,
and at 15 % loss. Your own pawn, and every pawn on the server, are unchanged.

A pawn drawn that way is never resimulated, so a traversal whose start its own simulation missed (lost input) would never
play. The server therefore also sends each pawn's latest traversal by ordinary replication (`UTraversalMoverChaosProxyRelay`,
added by the server to each networked Chaos Mover pawn), and the client plays any traversal the pawn did not start itself on
the server's recorded path. Measured: every traversal's peak height on the watching client matches the performer's to the
centimetre, at 3 % and at 15 % loss.

The same component sends each pawn's crouch stance: such a pawn stops receiving the server's Mover state once its body
comes to rest, so a player who stood up while standing still (for example at the end of a slide) was drawn crouched on
other screens until they moved again.

To keep Chaos Mover's own behaviour, untick **Project Settings → Plugins → Traverse Anywhere - Chaos Mover → Other players →
Interpolate Other Players** (`bInterpolateOtherPlayers`). It is read when a pawn becomes another player's on a client (half a
second after it spawns as one, so a pawn about to be possessed locally is never switched).

#### Multiplayer (Chaos Mover): a traversal request that arrives late

A client's traversal starts at once on its own screen and travels to the server in its input, with a reliable copy alongside.
When the packet carrying the input is lost and the reliable copy arrives after the simulation frame it was made for, the
server can no longer start the traversal on that frame. It starts it on arrival instead, after the same checks at its own
position, and the client's prediction is corrected by the delay. Measured at 150 ms + 30 % loss: late requests of
100-367 ms all completed, and the client's correction was at most about 50 cm, early in the traversal. A request later than
`TraverseAnywhere.ChaosMover.LateRequestStartMs` (default 500 ms) expires, and the client's traversal is undone, as every
late request once was (seen at 3 % loss, about 1 press in 50). Setting it to 0 restores that behaviour.

#### Multiplayer (Chaos Mover): client-sent layered moves

⚠ **Known limit, an engine matter:** Chaos Mover queues on the server whatever layered moves a client puts
in its input command (`FChaosNetLayeredMovesQueue`), with no authority check. Traverse Anywhere – Chaos Mover
refuses a client-sent **traversal** move at its start, before it reads anything, and the server's copy runs
only the traversal it validated and made itself. Every **other** layered move type — the engine's own and
your project's — can still be sent this way; guarding them is up to the engine or to your project.

#### Listen servers (Character path)

On a listen server, the host sees a client's traversing mesh trail its capsule by about 19-28 cm. That is the engine's
listen-server smoothing (`p.NetEnableListenServerSmoothing`), not the traversal; with smoothing off, the mesh and the
capsule coincide. The body can clip an obstacle by a few centimetres where the animation itself does, as GASP's does.

#### Packaging, for your project

- **Keep the chooser referenced from cooked content.** The traversal chooser and its Pose Search databases are cooked
  only because something that is cooked references them. The component's **Chooser** property on your pawn
  Blueprint does. If you spawn the pawn only through a soft reference, or set the chooser at runtime by path, the
  cook can leave the chooser out. Traversal then chooses nothing, and it logs that only at Verbose. In that case,
  reference the chooser from cooked content, or add its folder to **Project Settings → Packaging → Additional Asset
  Directories to Cook** (`DirectoriesToAlwaysCook`).
- **Packaging needs a C++ toolchain.** The editor runs the precompiled plugin with no compiler (see Quick start), but
  packaging is different. Traverse Anywhere is a code plugin that is off by default, and enabling it gives even a
  Blueprint-only project its own game target, which the packaging step compiles. Install Visual Studio with the
  game-development C++ workload before you package. GASP's own plugins probably require this already.
