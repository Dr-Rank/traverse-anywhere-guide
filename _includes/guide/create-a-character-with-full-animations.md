Choose this route for a prepared motion-matching animation library and a **new generated pawn** for your selected mesh. Your existing pawns are only read, never changed.

## True offline retargeting — no dynamic runtime retargeting

GASP & Traverse Anywhere prepares **retargeted animation assets for your chosen supported skeleton** during import. The generated character uses that target-skeleton library directly in game. It does not depend on **Retarget Pose From Mesh** to convert another skeleton's live animation pose every frame.

GASP's runtime character-retargeting workflow uses a source character to drive a different mesh dynamically; Epic's [GASP MetaHuman example](https://dev.epicgames.com/documentation/en-us/metahuman/runtime-retargeting#runtimeparentskeletalmeshretargetinginthegameanimationsampleproject) documents this approach. GASP & Traverse Anywhere instead prepares the assets for the target skeleton ahead of gameplay.

| | GASP runtime character-retargeting workflow | GASP & Traverse Anywhere generated setup |
| --- | --- | --- |
| When retargeting happens | During gameplay, from the source mesh's current pose. | During offline asset preparation. |
| What the target plays | A pose dynamically retargeted from another skeleton. | Animation assets prepared for its own skeleton. |
| Runtime cross-skeleton retarget layer | Used to drive the target mesh. | Not required by the generated setup. |

Motion matching, IK and motion warping still run during gameplay; they are separate from cross-skeleton retargeting.

The import lines your character's arms up with GASP's before it retargets, so a body whose reference pose holds the arms lower than GASP's (the UE4 mannequins, for example) does not end up with its arms pressed against its sides in idles and turns. The hands stay where GASP puts them.

## Create the pawn in guided setup

Enable **MovieSceneAnimMixer** and **Mover** in **Edit > Plugins** before starting full GASP setup. If the wizard flags a missing plugin, enable it and restart the editor. This also applies when the animation library is already installed. See [Full GASP dependencies](#full-gasp-dependencies).

1. Open **Tools > GASP & Traverse Anywhere**. Choose **Create a new pawn from a mesh**, select the skeletal mesh and choose a movement system.
2. On **Animation**, select the source Game Animation Sample project and the traversal style. Use **Copy mesh into my project** if setup asks for a writable copy.
3. On **View & Extras**, choose first or third person and the extras you want on the new pawn. First person also offers camera limits. To change the generated extras later, set up a new pawn.
4. On **Review your setup**, select **Set up my pawn**. Watch conversion, preparation and verification. Select **Install verified GASP library** when prompted. If Unreal asks you to restart, reopen the same project and choose **Continue setup**.

<div class="shots"><figure><a class="wizard-shot" href="assets/images/wizard-redesign-03-view-and-extras.webp"><img src="assets/images/wizard-redesign-03-view-and-extras.webp" alt="Current wizard View and Extras page showing a first-person pawn with all extras selected" width="1100" height="682" loading="lazy"></a><figcaption><strong>View &amp; Extras.</strong> Choose the view and extras before the wizard generates the pawn. Click or tap the screenshot for the full-size image.</figcaption></figure></div>

## Use a MetaHuman from the Game Animation Sample

GASP & Traverse Anywhere animates a MetaHuman **natively**: the GASP animations are retargeted offline onto the MetaHuman's own skeleton, so the pawn's mesh *is* the MetaHuman body and nothing is retargeted at runtime. (Epic's sample drives its MetaHuman by live retargeting through a hidden mannequin.) [Epic's GASP MetaHuman guide](https://dev.epicgames.com/documentation/unreal-engine/adding-a-metahuman-to-the-game-animation-sample-project-in-unreal-engine?application_version=5.8)

Start with **Kellan**, the sample MetaHuman.

1. If you are working in another project, right-click `BP_Kellan` in the sample's Content Browser and choose **Asset Actions > Migrate**. Keep its dependencies selected so the body, face, clothing, grooms and materials arrive together, and choose the destination project's **Content** folder. [Epic's asset migration guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/migrating-assets-in-unreal-engine)
2. Enable the engine plugins a MetaHuman needs, as the sample enables them: **HairStrands** (grooms), **RigLogic** (face rig), **Live Link** and **Live Link Control Rig** (the face Animation Blueprint uses Live Link; without it the project does not package). The wizard names any that are off and does not start until they are enabled.
3. In the wizard, choose **Create a new pawn from a mesh** and select the **MetaHuman Blueprint** itself (`BP_Kellan`), not its body mesh. Choose your movement system, **First person** or **Third person**, and the extras, then install the verified library.

Setup finds the Blueprint's **Body** mesh and sets up on that. After the library is installed it adds the MetaHuman's other parts to the new pawn: the clothing (torso, legs, feet) follows the body, the face keeps its own Animation Blueprint, and the hair, eyebrows and other grooms stay on the face. The body's skin materials and LOD sync settings come across too. Your MetaHuman Blueprint and its assets are never changed.

It also handles what an offline-animated MetaHuman needs:

- **Ragdoll.** MetaHuman's stock physics asset is far too large for a ragdoll, so setup builds a human-proportioned ragdoll fitted to the MetaHuman's bones.
- **Body correctives.** The body's knee, elbow and shoulder correctives run from Pose Assets tied to the original body. Setup makes its own copies retargeted to the pawn's body, so the correctives stay on and the body does not distort.

**Do not choose a MetaHuman's body mesh on its own when its clothing is separate.** That body is often only the uncovered skin, and the pawn would show floating hands and feet. A MetaHuman that is already one full-body mesh (baked or combined) can be chosen directly as a skeletal mesh.

Packaged first-person gameplay checks covered Kellan on CMC and General Movement Component (GMC), and a second imported MetaHuman body on CMC. The CMC body-motion and camera review also passed.

### Create your own MetaHuman

You can also start with a custom body, face, outfit and hair from MetaHuman Creator.

1. Enable **MetaHuman Creator** under **Edit > Plugins**, restart if prompted, and check that your Unreal installation includes the Creator Core Data. In the Content Browser, right-click an empty area and choose **MetaHuman > MetaHuman Character**. Open the character asset, choose a preset and customize it. [Epic's MetaHuman project requirements](https://dev.epicgames.com/documentation/metahuman/requirements-and-configuration-settings-for-metahumans-in-unreal-engine)
2. In **MetaHuman Creator**, select **Download Texture Sources** and **Create Full Rig**. Open **Assembly**, choose **UE Optimized** for a gameplay pawn, use the **AnimBP** output if the choice is shown, and click **Assemble**. Save the generated assets. [Epic's character creation guide](https://dev.epicgames.com/documentation/metahuman/creating-a-metahuman-character-in-unreal-engine?application_version=5.8) · [Epic's assembly options](https://dev.epicgames.com/documentation/metahuman/assembly?application_version=5.8)
3. Select the resulting **MetaHuman Blueprint** in the wizard, as for Kellan above.

Check the face, grooms and clothing at several camera distances, and from another player's view if your game is multiplayer.

## Try the generated pawn

When **Guided setup is complete** appears, use **Open pawn** to inspect the Blueprint or **Open test level** to choose a map. For a quick playtest, select the generated **BP_GameMode** in the map’s **GameMode Override** in **World Settings**, then press Play.

## Run the steps manually

Open **Advanced tools** and expand **Full animation setup: create a new pawn**. Set the **GASP project**, select the movement system and saved target mesh, and choose the extras. Use **Preview changes**, **Prepare animation library** and **Install verified library** in that order. You can then select the generated pawn and run the remaining checks in Advanced tools. See [The setup window](#setup-window).

## What the library contains

Locomotion animations and the Animation Blueprint's supporting choosers, Pose Search data, mirroring and settings for the target, plus the animation states, input and physics assets for any extras you ticked.

Generated libraries are kept separate per target mesh, skeleton and backend under **Content/TraverseAnywhere/FullAnimation**. The preparation report gives the exact destination. An occupied destination is reported, not overwritten. Closing setup cancels an active preparation and keeps its logs.

**Memory.** Preparation converts all of GASP's roughly 1,300 animations (with the ragdoll, interaction and slide extras). Its first stage is the largest: about 11.4 GB for a MetaHuman body, with the editor beside it at about 11.5 GB, about 16.4 GB together. A UE5 or UE4 mannequin needs less. We recommend 32 GB of RAM; on a 16 GB machine close every other application before preparing and expect it to be slower while Windows pages to disk. Preparation's working files (about 3 GB) are deleted once the library is installed; only its reports and logs stay in `Saved/TraverseAnywhere/GaspWorkers`.

## Regenerate a pawn after an update

Setup never overwrites a library it already installed. To pick up a setup fix from a GASP & Traverse Anywhere update, close any level that uses that pawn, delete its one folder `Content/TraverseAnywhere/FullAnimation/<Skeleton>__<Mesh>/<Backend>` (your own assets are not in it), and run setup again with the same choices. Anything you added to the generated pawn by hand must be added again, so keep your own changes in a child Blueprint of the generated pawn.

A generated pawn is a starting point. Bring your own gameplay across deliberately and test it before replacing an existing character.
