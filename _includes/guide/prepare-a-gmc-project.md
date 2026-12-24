**GMC is one of GASP & Traverse Anywhere's four movement routes**, alongside CMC, Network Prediction Mover and Chaos Mover, with full animation setup, traversal, the extras and first person.

<div class="notice dependency"><strong>Separate paid product required.</strong> General Movement Component (GMC) is a paid third-party product. You must purchase a compatible GMC version and install and enable it to use GASP & Traverse Anywhere with GMC. A GASP & Traverse Anywhere purchase does not include GMC or replace that purchase. Installing GMCMotion alone does not supply GMC.</div>

[Go straight to GMC based movement]({{ '/gmc-based-movement.html' | relative_url }}).

## Install the prerequisites

1. Back up your project. **Purchase and install a compatible licensed GMC version** for your engine (Unreal Engine 5.8 or 5.9). On 5.9, use a GMC build whose plugin descriptor names 5.9: Unreal skips loading a plugin built for another engine version, and setup then reports GMC as not loaded. Keep one copy of each plugin.

2. Install a compatible [GMCMotion](https://github.com/Dr-Rank/GMCMotion) in your project's Plugins folder. Use the version matching your GASP & Traverse Anywhere release; older versions may lack movement features it needs.

3. Install [GMCAbilitySystem (GMAS), `clear-fixes` branch](https://github.com/Dr-Rank/DeepWorlds_GMCAbilitySystem/tree/clear-fixes). It is the latest DeepWorlds GMAS plus a crash fix and clean builds on UE 5.8 and 5.9. The integration requires GMAS; using its gameplay abilities in your own game is optional.

4. Copy `Traversal`, `TraversalGaspExtras` and `TraversalGMC` into your Plugins folder. `TraversalGMC` includes the GMC extras. In the download it is in `OptionalPlugins/GMC`, kept apart so that projects without GMC still compile: copy it into your project's **Plugins** folder (`YourProject/Plugins/TraversalGMC`). Unreal only finds plugins inside Plugins, so an `OptionalPlugins` folder in your project is ignored.

5. Enable GMC, GMCMotion, GMAS and the GASP & Traverse Anywhere plugins, rebuild, then restart Unreal.

## Check the GMC panel

When you choose **GMC** in the wizard or in Full animation setup, the setup window lists each requirement in **green** (installed, enabled and loaded) or **red**, with what to do: install one copy, enable it and restart, or rebuild. A folder on disk is not enough; each plugin must be valid, enabled and loaded.

**Every GMC gameplay level needs GMC's level services:** exactly one **Aggregator** and one **World Time Replicator** in its persistent level. The World Time Replicator keeps each client's clock in step with the server; the Aggregator ticks and finds GMC's actors efficiently. With a gameplay level open, **Check GMC level services** counts them and **Prepare GMC level services** adds whichever is missing. Existing actors are kept, and duplicates are reported rather than removed. Read the Output Log for the counts, then save the level. Traverse Anywhere's GMC game mode also spawns a World Time Replicator at runtime when a level has none, but it cannot add the Aggregator, so place both.

## Set up the pawn

Choose [existing-character setup](#set-up-an-existing-character) to keep your own GMC locomotion, or [full animation setup](#create-a-character-with-full-animations) for a generated GMC pawn with the extras you tick. On GMC pawns using GMAS, the death ragdoll follows the GMAS death state automatically.

Holding a direction in the air steers the pawn but does not make it faster than its run. To let GMC's own air acceleration decide,
turn off **No Speed Gain In Air** on the movement component (**Traverse Anywhere > Movement**).

{% include guide/gmc-based-movement.md %}

## Keep your custom pawn safe

Compare against [GMCLocomotion](https://github.com/Dr-Rank/GMCLocomotion) or a GMC demo pawn with GASP & Traverse Anywhere added, using matching tested versions. The original GMC demo does not contain it.

Do not replace or reparent a custom gameplay pawn just to clear a warning. Keep your movement subclasses, weapons, abilities, inventory and camera logic, and follow what blocked rows say. CMC and both Mover routes do not need GMC, GMCMotion or GMAS.
