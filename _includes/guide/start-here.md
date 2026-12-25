**GASP & Traverse Anywhere** brings together character animation, traversal and physical interaction for Unreal Engine 5.8 and 5.9.

**First or Third Person. Your Choice of Supported Skeleton.**

**True offline retargeting. No dynamic runtime retargeting.** The prepared animation library targets your chosen supported skeleton directly, so the character plays its own retargeted assets in game. [How the full animation setup works](#create-a-character-with-full-animations).

Choose **CMC, GMC, Network Prediction Mover or Chaos Mover**. The editor also uses the shorter name **Traverse Anywhere**, for example on its window tab.

Using a MetaHuman? [Start with GASP's Kellan or assemble your own playable MetaHuman pawn](#use-a-metahuman-from-the-game-animation-sample).

Prepare your character, then right-click a static mesh and choose **Make Traversable**. GASP & Traverse Anywhere creates the Blueprint, adds traversal and generates its proxies for you. Drag the new Blueprint into your level and try it.

<div class="notice dependency"><strong>GMC is a paid third-party product.</strong> Purchase, install and enable it separately to use the GMC route. It is not included with GASP & Traverse Anywhere. The other three movement routes do not need it. See <a href="#prepare-a-gmc-project">GMC setup</a>.</div>

## Before making changes

**Back up your project.** Make a source-control commit or a complete project copy before running setup or importing animations. Setup can change shared skeletons, Animation Blueprints and project settings, and your own input, animation, movement and gameplay code may react differently. Test on a copy first. Unreal's Undo is not a replacement for a backup.

## Install

1. Use Unreal Engine **5.8** (tested on 5.8.4) or **5.9** (tested on 5.9.0), with its C++ toolchain (Visual Studio 2022). The plugins are source plugins and compile into your project.

2. Copy the plugins into your project's **Plugins** folder. There are six, all listed under one **Traverse Anywhere** category in **Edit > Plugins**. **Always copy `Traversal` and `TraversalGaspExtras`**, then add the plugin for your movement system:

   <table class="plugin-table" id="plugin-list" role="table" aria-label="Traverse Anywhere plugins">
     <thead role="rowgroup">
       <tr role="row">
         <th scope="col" role="columnheader">Plugin folder</th>
         <th scope="col" role="columnheader">Name in Edit &gt; Plugins</th>
         <th scope="col" role="columnheader">What it adds</th>
         <th scope="col" role="columnheader">When you need it</th>
       </tr>
     </thead>
     <tbody role="rowgroup">
       <tr role="row">
         <th scope="row" role="rowheader"><code>Traversal</code></th>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">Name in Edit &gt; Plugins</span>GASP &amp; Traverse Anywhere</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">What it adds</span>Traversable objects, ledge detection, traversal for Character Movement (CMC), the setup window and wizard, GASP import, first-person presentation</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">When you need it</span>Always</td>
       </tr>
       <tr role="row">
         <th scope="row" role="rowheader"><code>TraversalGaspExtras</code></th>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">Name in Edit &gt; Plugins</span>Traverse Anywhere - GASP Extras</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">What it adds</span>Ragdoll and get-up, hit reactions, injuries, paired interactions and slides, shared by every movement system, with Character Movement support built in</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">When you need it</span>Always (Mover and GMC need it even without extras)</td>
       </tr>
       <tr role="row">
         <th scope="row" role="rowheader"><code>TraversalMover</code></th>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">Name in Edit &gt; Plugins</span>Traverse Anywhere - Mover</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">What it adds</span>Network Prediction Mover, including its extras</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">When you need it</span>NP Mover and Chaos Mover</td>
       </tr>
       <tr role="row">
         <th scope="row" role="rowheader"><code>TraversalMoverChaos</code></th>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">Name in Edit &gt; Plugins</span>Traverse Anywhere - Chaos Mover</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">What it adds</span>Chaos Mover, including its extras</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">When you need it</span>Chaos Mover (with <code>TraversalMover</code>)</td>
       </tr>
       <tr role="row">
         <th scope="row" role="rowheader"><code>TraversalWeaponHold</code></th>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">Name in Edit &gt; Plugins</span>Traverse Anywhere - Simple Weapon Hold</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">What it adds</span>Weapons held, aimed, fired and reloaded in first and third person, with six samples</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">When you need it</span><a href="#hold-a-weapon">Weapons</a> (optional, with any movement system)</td>
       </tr>
       <tr role="row">
         <th scope="row" role="rowheader"><code>TraversalGMC</code></th>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">Name in Edit &gt; Plugins</span>Traverse Anywhere - GMC</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">What it adds</span>General Movement Component, including its extras</td>
         <td role="cell"><span class="plugin-table-label" aria-hidden="true">When you need it</span><a href="#prepare-a-gmc-project">GMC only</a></td>
       </tr>
     </tbody>
   </table>

   **CMC** needs only the first two. **NP Mover** adds `TraversalMover`; **Chaos Mover** adds `TraversalMover` and `TraversalMoverChaos`. For weapons, add `TraversalWeaponHold` with any of them. Copying the whole download's `Plugins` folder is fine. Keep **one copy** of each plugin. Never leave a second copy elsewhere in the project or in the engine.

   <div class="notice dependency"><strong>Copy the GMC plugin only if your project has GMC.</strong> <code>TraversalGMC</code> (kept in <code>OptionalPlugins/GMC</code> in the download) cannot compile without GMC, GMCMotion and GMAS. A Blueprint-only project compiles <strong>every</strong> plugin in its Plugins folder, enabled or not, so the GMC plugin without GMC stops the whole project building with <em>Could not find definition for module 'GMCMotion'</em>. If your project does have GMC, copy <code>TraversalGMC</code> into the project's <strong>Plugins</strong> folder (<code>YourProject/Plugins/TraversalGMC</code>): Unreal only finds plugins inside Plugins, so an <code>OptionalPlugins</code> folder in your project is ignored.</div>


3. Open the project and let it compile. Under **Edit > Plugins**, check that **GASP & Traverse Anywhere** and the backend plugins you copied are enabled, then restart if Unreal asks.

   <div class="notice"><strong>Using NP Mover or Chaos Mover?</strong> Enabling either Traverse Anywhere Mover plugin also enables Epic’s <strong>Mover Examples</strong> plugin. After restarting Unreal, you can find the example base pawns, <code>AnimatedMannyPawn</code> (Network Prediction Mover) and <code>ChaosMannyPawn</code> (Chaos Mover), in <code>/MoverExamples/Pawns</code>. You can add Traverse Anywhere to either one: setup copies it into your project first. See <a href="#use-mover">Use NP Mover or Chaos Mover</a>.</div>

4. For animation imports, have a separately obtained, extracted **Unreal Engine 5.8 Game Animation Sample (GASP)** project on disk. You select its folder as the **GASP project** in setup. You can save it in **Editor Preferences > Plugins > Traverse Anywhere Import**.

   <div class="notice"><strong>On Unreal Engine 5.9?</strong> Install the plugins the same way: from Fab, choose your 5.9 engine with <strong>Install to Engine</strong>, or copy them into your project, where they compile for 5.9 the first time you open it. For imports, use the <strong>Unreal Engine 5.8</strong> Game Animation Sample project, exactly as downloaded. Setup identifies GASP by its project's engine version and checks its files, and a 5.9 editor reads them as they are. Never open or convert that project in 5.9: converting it rewrites its files and setup then refuses it. Setup only reads the folder, so you never need to open it. Mover and Chaos Mover are still experimental in 5.9.</div>

## Open the setup window

Open **Tools > GASP & Traverse Anywhere** in the level editor, or press **GASP & Traverse Anywhere** on the toolbar of any pawn Blueprint. The window opens as a **Traverse Anywhere** tab. See [The setup window](#setup-window) for a tour.

![The GASP & Traverse Anywhere button on a Blueprint editor toolbar](assets/images/blueprint-toolbar-button.webp)

## Find your way around

| **I want to...** | **Read...** |
| --- | --- |
| Choose my movement system | [CMC, GMC, NP Mover and Chaos Mover](#choose-your-movement-system) |
| Be guided through setup | [Use the setup wizard](#use-the-setup-wizard) |
| Set up an engine example pawn | [Copy an engine pawn into your project](#copy-into-project) |
| Keep my character's locomotion | [Set up an existing character](#set-up-an-existing-character) |
| Prepare a full animation library | [Create a pawn with full animations](#create-a-character-with-full-animations) |
| Climb objects in my level | [Make an object traversable](#make-an-object-traversable) |
| Adjust a generated object | [Adjust proxies and ledges](#adjust-proxies-and-ledges) |
| Add slides, physical reactions or interactions | [Optional GASP features](#optional-gasp-features) |
| Lean left and right | [Lean](#lean) |
| Hold, aim and fire weapons | [Hold a weapon](#hold-a-weapon) and [your own weapon look and animations](#weapon-look) |
| Retarget my own animations | [Retarget your own animations](#retarget-your-own-animations) |
| Play in first person | [Create a first-person character](#create-a-first-person-character) |
| Drive the camera, ragdoll or interactions from Blueprint | [First-person camera functions](#first-person-camera-blueprint) and [Blueprint reference](#blueprint-reference) |
| Solve a problem | [Test and troubleshoot](#test-and-troubleshoot) |
