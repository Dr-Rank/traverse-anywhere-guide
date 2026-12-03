## Two separate Mover choices

**Network Prediction Mover** and **Chaos Mover** are separate first-class routes alongside **CMC** and **GMC**. Both are offered in the wizard and in Full animation setup, with the same extras. Neither needs the paid GMC product.

For **Network Prediction Mover**, copy `Traversal`, `TraversalGaspExtras` and `TraversalMover`. For **Chaos Mover**, add `TraversalMoverChaos` as well. Each Mover plugin includes its own extras. Do not install older separate adapter plugins alongside them.

## Try the engine's example pawns

Enabling either Traverse Anywhere Mover plugin automatically enables Epic’s **Mover Examples** plugin. After restarting Unreal, you can find the base pawns `AnimatedMannyPawn` (Network Prediction Mover) and `ChaosMannyPawn` (Chaos Mover) in `/MoverExamples/Pawns`, and you can add Traverse Anywhere to either. They are engine content, so setup copies one into your project before changing it. See [Copy an engine pawn into your project](#copy-into-project).

## Select the actual pawn

Setup detects the pawn's backend and shows the rows that backend needs.

## Chaos Mover rows

| **Row** | **What to do** |
| --- | --- |
| Async physics | Apply the required physics and prediction settings. Follow any restart advice before multiplayer testing. |
| Stable physics playback | Supports steady playback with uneven frame times. It changes a project-wide setting, saves a backup and needs a restart. |
| Physics step rate | **Optional.** Read the trade-off before choosing a rate. Apply required changes leaves it alone. |
| Mesh tick group | **Optional.** Ticking the mesh after physics makes Chaos Mover's animation order match Network Prediction's. The row explains the cost. |
| Movement plugin | Enable the Chaos Mover integration and restart if it is not loaded. |
| Chaos startup input | Apply the supported backend fix. A custom backend may need a manual connection to keep its own behaviour. |

Save before changing project-wide physics settings. If a row stays blocked after a restart, read its reason: a platform configuration or a higher-priority override can change the effective setting.

## Network Prediction Mover rows

**Network Prediction settings:** setup gives the project the Network Prediction settings the Game Animation Sample ships with: **Independent** ticking, with other players' pawns **Interpolated**. With the engine's default forward-predicted pawns, in a two-player test at 150 ms lag and 3% packet loss, the other player's pawn jumped 1 to 2.3 m whenever it started to move and was rolled back at the start of every paired interaction; with GASP's settings neither happens.

These settings are **project-wide**: every Network Prediction simulation in the project uses them. Apply changes only Preferred Ticking Policy and Simulated Proxy Network LOD, keeps every other Network Prediction setting, and takes effect from the next Play. Undo cannot revert it: set the two values back in **Project Settings > Network Prediction**. Chaos Mover does not use Network Prediction and never shows this row.

## Test in your game

Check approach, traversal and stopping at the frame rates you expect players to use. Test other players' views as well as the owning player. A custom Chaos pawn may need its braking tuned for a comfortable stop.

On remote Chaos pawns, the displayed mesh follows the traversal path and blends back to the corrected capsule. Gameplay collision still uses the capsule, so keep damage, overlaps and other gameplay checks on the intended collision.

## Multiplayer on Mover

**Remote players on a listen server (Network Prediction Mover).** A listen server runs each remote client's moves as they arrive, so on the host's screen that player's capsule moves in uneven steps and the mesh shudders. Mover has no listen-server smoothing of its own, so Traverse Anywhere adds one: on the host, a remote player's mesh is carried on at the pawn's velocity and eased onto the capsule. Only the host's drawing changes; the simulation, the capsule and every client's view are untouched, and it stands aside while the ragdoll or an interaction owns the mesh. Console: `TraverseAnywhere.Mover.ListenServerSmoothing 0` turns it off, `.Time` (default 0.1 s) sets the easing and `.MaxDistance` (default 100 cm) the distance beyond which the mesh snaps.

**Other players' pawns (Chaos Mover).** Chaos Mover normally predicts other players' pawns a round trip ahead, so such a pawn overshoots every stop (99 to 122 cm at 150 ms lag and 3% loss) and learns of each traversal late. Traverse Anywhere draws them by **Predictive Interpolation** instead, following the server's states: 0 to 5 cm past each stop in the same test, and at 15% loss. The server also sends each pawn's latest traversal by ordinary replication, so a traversal plays on watching clients even when its input was lost; every traversal's peak height matched the performer's to the centimetre. Your own pawn and every pawn on the server are unchanged. To keep Chaos Mover's own behaviour, untick **Project Settings > Plugins > Traverse Anywhere - Chaos Mover > Interpolate Other Players**.

**A late traversal request (Chaos Mover).** If the packet carrying a client's traversal is lost and its reliable copy reaches the server after the frame it was made for, the server starts the traversal on arrival, after the same checks, and the client is corrected by the delay (at most about 50 cm early in the traversal at 30% loss). A request later than `TraverseAnywhere.ChaosMover.LateRequestStartMs` (default 500 ms) is cancelled and the client's traversal is undone.

**Chaos press distance:** on a networked Chaos pawn, a traversal press from too far away for the pawn to brake in time is refused before braking, and the press stays a normal jump. Press closer to the obstacle.

## Spectators on Network Prediction Mover

For NP multiplayer spectators, use **ATraversalGaspNPSpectatorPawn**. Network Prediction needs a suitable locally controlled NP pawn to correct remote players, so test spectator views as well as active players.

## Moving platforms on Mover

A traversal onto a moving platform is played in the platform's frame on both Mover backends: the climb follows the platform while it plays, and the pawn rides it afterwards. Give the platform a **Traversable** component and make its blocking collision **Movable**.

- **Network Prediction Mover:** during the climb, the pawn is based on the platform with Mover's own based movement, so client and server compare positions relative to the platform. A client whose copy of the platform lags the server's is not corrected for that lag.
- **Chaos Mover:** the climb follows the platform's pose, which the game thread publishes for the physics thread every frame.

Watching clients show a remote pawn where Mover's interpolation puts it. This is the same while the pawn just rides the platform, so a platform replicated separately from the pawn can look offset from it at high speed.

**Fast platforms on Chaos Mover:** riding a platform that is moved on the game thread and replicated as ordinary actor movement desyncs Chaos prediction at high speed, whether or not the pawn traverses. For fast platforms on Chaos, move the platform inside Chaos's networked physics.
