## A useful first test

Use a simple block in a clear level. Try walking, running and sprinting approaches, then both sides of an irregular object. Watch hand placement during contact, leg clearance, landing and the blend back to walking or idle. Repeat while holding movement and while releasing it. Test packaged gameplay and multiplayer if your game uses them.

## Setup

| **What you see** | **What to check** |
| --- | --- |
| The project will not compile after copying the plugins: *Could not find definition for module 'GMCMotion'* (or another module) | A plugin in your project's Plugins folder needs something that is not installed. Remove `TraversalGMC` unless the project has GMC, GMCMotion and GMAS. A Blueprint-only project compiles every plugin in Plugins, enabled or not, and also every engine Marketplace plugin, so the module the message names may belong to another product. |
| A row says **Needs attention** | Read its text: usually another row must be applied first, or the asset is read-only. Apply the earlier row, then **Check again**. |
| A row says a pawn or mesh is **engine content** | Engine and plugin content is read-only. For an engine pawn, use **Copy into my project** ([how](#copy-into-project)). For a project pawn whose *mesh* is engine content, give the pawn a mesh from your project, or build a new pawn in Full animation setup, which copies the mesh first. |
| The Mover example pawns are missing from the pawn picker | Restart Unreal after enabling your Traverse Anywhere Mover plugin. In the picker’s settings, turn on **Engine Content** and **Plugin Content**. In older plugin versions, enable **Mover Examples** manually. |
| The Message Log opens during a copy | Normal. Unreal checks the copies as they are saved. See [What Unreal shows while it copies](#copy-into-project). |
| Extras are not offered | Extras are built into **new** pawns only. Choose a new pawn in the wizard, or tick them in Full animation setup. An amber line under the checkboxes gives any reason one cannot be generated. |
| *Your pawn moves with X, not Y* | The movement system you chose does not match the pawn. Choose the pawn's own movement system, choose a pawn that uses the one you want, or set up a new pawn from a mesh. |
| A movement choice is greyed out in the wizard | With an existing pawn, only the movement system that pawn uses can be chosen. |
| Preview and Prepare are greyed out | Choose the **GASP project** folder and a saved **Target skeletal mesh** first. An engine or plugin mesh must be copied into your project first (**Copy mesh into my project**). |
| Full import will not install | Read its preparation report. Check the source folder, the saved target mesh, write access and whether the destination already holds a library. |
| GMC unavailable or red in the GMC panel | Purchase and install the paid GMC plugin separately; enable compatible GMC, GMCMotion and GMAS, then rebuild and restart. GMCMotion alone does not provide GMC. |
| Changes are lost after restarting Unreal | Applied changes are in memory until you save. **File > Save All**. |

## Traversal and objects

| **What you see** | **What to check** |
| --- | --- |
| Normal jump instead of traversal | Recheck the pawn's rows, jump input, chooser and the Traversable trace channel. Use the generated object Blueprint, not the original static mesh actor. |
| Object detected but no climb | Check height, usable depth, ledge width, headroom, landing room and available animations. Update an older chooser if setup reports it. |
| Hands sit too high | Update the baked traversal animations if the import row asks. Check the selected mesh and any custom rig that changes the pose. |
| Feet pull away or enter the object | Check the Foot IK and Foot clearance rows, the rig's compatibility and the object's actual collision. |
| Latches or raised corners spoil a climb | Rebuild proxies with the side-shelf and top/ledge height controls. Check the result from each approach. |
| Overlapping objects offer a ledge inside another object | Select them and use **Cull Covered Traversal Proxies**. |
| A big rock or cliff is refused, or the press just jumps | Large cliffs often have no shelf deep enough to stand on, or the next ledge is too far in. Build steps with your own rocks or platforms, or add Traversal Proxy Boxes as shelves (see *Big rocks and cliffs* in [Adjust proxies and ledges](#adjust-proxies-and-ledges)). |
| The pawn sinks into a rough rock, or stands above it | Rebuild with **Fitted Pawn Collision Shape** set to **Convex** (the default), which follows the rock closely. Boxes stand proud of a rough surface. |
| A scaled-up object has coarse ledges or a missing recess | Select the placed actor and press **Fit proxies to this instance's scale** on its Traversable. |
| A ledge you removed comes back after Rebuild | Untick **Offers Ledges** (or **Blocks the Pawn** on a convex piece) instead of deleting it. |
| Proxy buttons unavailable | Stop Play. Use a writable Blueprint and read the button tooltip for inherited-proxy or selection conflicts. |
| Pose snaps at the end | Keep the montage slot connected to locomotion. Check custom code that stops montages twice, replaces the Animation Blueprint or resets its state. |
| Chaos Mover: a press far from the obstacle just jumps | A networked Chaos press is refused when the pawn could not brake in time. Press closer. |

## Extras and first person

| **What you see** | **What to check** |
| --- | --- |
| Feet slide or the walk/run looks wrong at a reduced speed | Check the gait speeds against the clips (walk 165, run 375, sprint 585 cm/s for the Relaxed set). Apply speed changes on every machine that simulates the pawn, prefer percentage debuffs, and below about a third of a gait's speed switch to a slower gait. A CMC pawn from an earlier build needs setup re-run. |
| Slide does not start or ends in the wrong stance | Check the slide type you expect (requested, automatic or flat), slope and speed, crouch input and the slide animation states. Compare owner and remote views. |
| Ragdoll or get-up fails | Check the physics asset, Physics Control, recovery animations, pose history and animation-state wiring. Players get up with the get-up input once still. |
| A fix from an update does not appear on a generated pawn | Setup never overwrites an installed library. [Regenerate the pawn](#create-a-character-with-full-animations): delete its one FullAnimation folder and run setup again. |
| GMC: a client that hung for a long time is frozen on the server, then corrected far back | GMC's own behaviour after a long client stall (also seen in GMCLocomotion); the server discards the client's moves until its clock catches up. It does not happen on the other backends. |
| Hits do nothing | **Add Hit Impulse** and **Trigger Ragdoll** only work on the server. Call them from server-side damage code. |
| A strafing, aiming or first-person character runs backwards or sideways with forward clips and no direction-change stops (most visible on other players) | Fixed in this update: the graph's **Movement Direction** used to be left at forward. It is now chosen as GASP chooses it, from the input direction relative to the facing, on every machine. If you feed the graph from your own code, update to this build. |
| A strafing or aiming character running diagonally forward has legs pointing straight ahead while it moves at an angle, its feet sliding sideways ("on ice") | Fixed in this update. GASP plays the forward walk and run loops as slope blend spaces, and a blend space reached the blend stack with no root motion, so Orientation Warping left the legs facing the capsule. Setup now adds a **Traversal Blend Space Root Motion** node after every **Blend Stack Input**. A graph generated before this update needs setup run again, or add the node yourself directly after each Blend Stack Input, before Orientation Warping. |
| In first person, turning fast while aiming swings the support arm across the view (or shows the inside of the arm), and the view drifts back | GASP's body lags a fast turn (turn in place and a smoothed aim offset), and the head-following aim camera goes with it. Add **Traversal Upper Body Stabilise** after Offset Root Bone with its Alpha driven by **Is Owner View Active**; see *Fast turns while holding a weapon* in Create a first-person character. |
| In multiplayer, other players see someone's weapon away from where that player holds it (most visible while aiming down sights) | The weapon system's sway and sight alignment run on every machine, but only the holder has the camera and input they come from. Add the **Traversal Held Item Sync** node after the weapon system and connect it to **Held Item Sync Valid** / **Held Item Sync Pose**; see *Held items in multiplayer* in Create a first-person character. |
| A paired action is refused | Check both participants: on the ground, in front, within 2 m, not busy, and on a supported movement system. |
| First-person view stays limited | Your own **Start Camera ... Restrictions** need matching **Stop** calls. The built-in limits release when the action ends. |
| Camera functions do nothing | The camera exists only for the locally controlled player. Check **Is Valid** on Get Component by Class, and call from the owning client. |
| Retargeting my own animations is refused | Check the [supported skeleton list](#retarget-your-own-animations), including compatible MetaHuman body meshes. The selected animations must share one skeleton and the target must use a different one. Change the suffix or folder if a copy already exists. |

Test each extra on its own and in the combinations you intend to ship, including with all extras off. Cover third and first person, the meshes and physics assets you ship, server, owner and remote views, spectators, lag and packet loss, and packaged gameplay.

## Reporting a problem

Include your Unreal version, movement system, pawn and mesh names, the row's message or the Output Log, and the smallest steps that reproduce it. Screenshots help for camera and animation issues. For detailed animation-selection rules, see the [Chooser reference](assets/downloads/chooser-reference.pdf). Keep your project backup until your own gameplay checks are complete.

Support is through the **Execute Games Discord**: [discord.gg/zchWCSCCqf](https://discord.gg/zchWCSCCqf). Post in the Traverse Anywhere support channel with the details above.
