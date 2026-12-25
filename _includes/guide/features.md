Explore the traversal tools and the feature set, then follow the setup route for your project. **CMC, GMC, Network Prediction Mover and Chaos Mover** are all first-class movement choices.

<div class="notice dependency"><strong>Using GMC?</strong> GMC is a paid third-party product, sold separately. Purchase, install and enable a compatible GMC version before using GASP & Traverse Anywhere's GMC integration. It is not included with GASP & Traverse Anywhere.</div>

| Feature group | What you will find |
| --- | --- |
| Character setup | A setup window with per-row checks and fixes, a guided setup wizard with live import progress and restart recovery, and copying of engine example pawns. Keep your locomotion or generate a full-animation character. |
| Animation libraries | **True offline retargeting: no dynamic runtime retargeting.** Target-skeleton animation assets, motion matching, pose history and choosers. |
| MetaHumans | Set up a [compatible MetaHuman body](#use-a-metahuman-from-the-game-animation-sample) with baked GASP animations. Use Kellan from the sample or assemble your own MetaHuman as a playable pawn. |
| Styles and traversal | Neutral and Relaxed styles; hurdles, vaults, mantles and climbs; motion warping. |
| Contact and recovery | Hand goals, foot clearance and blending back to locomotion. |
| In-between speeds | Debuffs, slow zones and carried weight that cap a gait between its authored speeds keep playing that gait's loops, with play rate and stride warping fitting the feet, on every movement system. |
| Objects and proxies | One-click object setup, level conversion, fitted ledges and convex pawn collision, hand-editable boxes and pieces with a live ledge preview, fitting at a placed scale, filters and rebuilding that keeps your edits. |
| Movement and multiplayer | **CMC / GMC / Network Prediction Mover / Chaos Mover**, each with native integration. |
| Optional physical features | Three slide types, ragdoll, knockdown and get-up, death ragdolls, hit reactions and injuries. |
| Paired interactions | Shove, tackle and takedown with participant coordination. |
| First-person presentation | An owner-only body, head following through physical motion, configurable look limits and Blueprint camera functions. |
| Third-person view | The feet turn with the view when the character stands still, and strafing is on by default and can be [switched in play](#technical-reference-full-animation). While aiming a weapon, the camera moves over the shoulder. |
| Lean | [Left and right lean](#lean) on **Q** and **E**, predicted in multiplayer on every movement system. |
| Hold a weapon | [Hold, aim, fire and reload](#hold-a-weapon) weapons from one asset per weapon, in first and third person and in multiplayer, and [tune them or add your own animations](#weapon-look) in a window that shows both views (optional plugin). |
| Your own animations | Retarget your own sequences and montages onto another supported skeleton, offline, with finger, hand, knee and vertical-motion corrections. [First-person packs](#retarget-your-own-animations) work too, arms-only ones included. |
| Inspection and integration | Ledge diagnostics, custom queries, traversal events and a [Blueprint reference](#blueprint-reference). |

The feature pictures on the next pages are illustrations, not exact gameplay frames. Original mesh renders include the blue Animan male. Proxy overlays are hidden in gameplay.

**Direct animation on your chosen skeleton:** retargeting happens during asset preparation. The generated setup plays the resulting target-skeleton library directly, without a live cross-skeleton retarget layer. [Read about the setup](#create-a-character-with-full-animations).

See [What's included](#final-release-scope) for the full list, and its known limits. Imports use your separately obtained Unreal Engine 5.8 Game Animation Sample project.
