**Version 1.0 · December 2026 · Unreal Engine 5.8 and 5.9**

Everything below is included in version 1.0. Its known limits are listed at the end of this page. Tell us when something does not match what you see.

## Included

| Area | What you get |
| --- | --- |
| Traversal and objects | Hurdles, vaults, mantles and climbs up to 300 cm; automatic ledge queries; moving objects; one-click **Make Traversable**, fitted proxies and convex pawn collision you can adjust by hand, fitting at a placed scale, filters, level conversion tools and editor diagnostics. Very large cliffs need steps you place yourself. |
| Four movement systems | **CMC, GMC, Network Prediction Mover and Chaos Mover**, each with its own native integration. |
| Setup | The [setup window](#setup-window), the [guided setup wizard](#use-the-setup-wizard), per-row checks and fixes, and [copying engine example pawns](#copy-into-project) into your project. |
| Full animation setup | A generated pawn per backend with GASP locomotion, motion matching, pose history, choosers, Pose Search databases, mirroring and warping, prepared with **offline retargeting, no dynamic runtime retargeting**. |
| Supported skeletons | UE5 Manny and Quinn, the UE4 male and female mannequins, the UEFN Mannequin, Animan, and [compatible MetaHuman bodies](#use-a-metahuman-from-the-game-animation-sample) through full animation setup. |
| Slides | Requested slope slide, automatic steep-slope slide and flat crouch slide, with entry, loop and exit animation, on all four backends. |
| Ragdoll and recovery | Active ragdoll, knockdown, physical and motion-matched get-up, and death ragdolls. |
| Physical reactions | Physics Control hit reactions without a full knockdown, and injury-dependent strength. |
| Paired interactions | Shove, tackle and takedown with participant coordination and return of control. |
| Turning and strafing | In first and third person, the feet turn with the view when a full GASP pawn stands still, on all four movement systems. Strafe and Walk are toggles; strafing is on by default and can be set [from Blueprint](#blueprint-reference). |
| Lean | Left and right lean (**Q** and **E**) on every pawn, added automatically: standing or crouched, armed or unarmed, first and third person, predicted on all four movement systems so the server's hitboxes lean with you. Walls stop a lean; hold or toggle is each player's choice. [More](#lean). |
| Weapons | An optional plugin: weapons held, aimed, fired and reloaded in first and third person from one asset per weapon, in multiplayer, with hits, projectiles, damage and sounds. Rifle, pistol, SMG, shotgun, sniper rifle and rocket launcher are included as samples. No animations are needed; your own fit in one at a time, arms-only ones included, with a window that shows both views. In third person the camera moves over the shoulder while aiming. Inventories and pickups are your game's. [More](#hold-a-weapon). |
| In-between speeds | A gait capped between its authored speeds (a debuff, a slow zone, carried weight) keeps playing that gait's loops, with play rate and stride warping fitting the steps. CMC's full GASP pawn uses the Relaxed locomotion clips by default. |
| Your own animations | [Retarget your own Animation Sequences and Montages](#retarget-your-own-animations) onto another supported skeleton with the same corrections the imports use, offline. First-person packs work too, and two popular ones are [specifically calibrated for](#tested-animation-packs). |
| First person | An owner-only body, a steady camera that follows the head through traversal, slides, reactions, ragdoll and get-up, configurable look limits, and [Blueprint camera functions](#first-person-camera-blueprint). |
| Multiplayer | Traversal and the extras replicate for the server, the owning player and remote observers. |

## How it was tested

Each backend's extras pass our automated gameplay suites in the editor: slides, knockdown and get-up, every injury type, hit reactions, shove, tackle and takedown, first-person views, and networked server, owner and observer views, including runs with simulated lag and packet loss. The setup window and wizard have their own automated tests.

**That does not prove your project.** Your own pawn, input, animation, movement settings and gameplay code can behave differently. Back up first, test each feature in your own levels, and report what you find.

## Known limits

| Item | Status |
| --- | --- |
| CMC slide body lean | CMC slides are animated, but do not lean the body into the slope the way the Mover slides do. |
| Per-hand ledge adaptation | Traversal places the body at the ledge height where the ledge was detected; the hands are not adapted one by one. On a ledge that slopes along its length under the hands, the uphill hand sinks in and the downhill hand floats, by about 4 to 5 cm at 10 degrees and 9 cm at 20 degrees. Planned for an update after launch. |
| CMC under heavy lag | The Character Movement Component smooths other players' characters, but not the server's view of a client or the owning player's own corrections. With high latency and packet loss, a traversal can occasionally end with a brief correction pop, typically a few frames. NP Mover, Chaos Mover and GMC use their own prediction and smoothing. |
| Mixed-backend paired interactions | Each backend's interactions are tested with two pawns of the same backend. CMC against GMC, or Mover against CMC, is not established. |
| Very large cliffs | A tall rock is climbed one shelf per press. A cliff without shelves deep enough to stand on is refused; add steps or proxy boxes as shelves ([how](#adjust-proxies-and-ledges)). |
| Iris replication | Untested and unsupported in version 1.0. Use the engine's standard replication. |
| Platforms | Tested on Windows (Win64) only. |
| Mover | Mover and Chaos Mover are experimental in Unreal Engine 5.8 and 5.9. |
| Custom rigs | Retargeting supports the listed skeletons. Other rigs are not prepared automatically. |

GASP assets come from your own, separately obtained Game Animation Sample project. All animation retargeting is offline.
