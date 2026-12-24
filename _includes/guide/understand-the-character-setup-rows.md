You do not need to build these pieces by hand when setup can apply them. This is what the main rows prepare.

| **Row** | **What it is for** |
| --- | --- |
| Traversable trace channel | Lets your pawn find traversable objects without interfering with other collision channels. |
| 'attach' bone | An animation reference bone the traversal clips need on the target mesh. The confirmation names the shared skeleton affected. |
| Traversal animations | Imports and bakes the traversal clips for the selected character. |
| Traversal Action component | Adds the character's traversal logic. Its movement adapter is picked automatically at runtime. |
| Jump input | Tries traversal when you press jump; otherwise uses the character's normal jump. Custom input graphs may need manual wiring. |
| Pose History | Links the pose history the chooser uses to pick an animation that fits the current pose. |
| Chooser | Selects a suitable traversal animation for the obstacle and approach. |
| Montage slot | Connects traversal playback to the Animation Blueprint's output. |
| Foot IK while traversing | Stops ordinary floor IK from pulling the feet out of the traversal pose. |
| In-air pose while traversing | Prevents flying or airborne movement flags from selecting an unwanted pose during traversal. |
| Foot clearance against obstacles | Helps keep the legs clear of supported obstacle collision. |
| Simple weapon hold | Optional: adds the component that lets the pawn [hold and aim a weapon](#hold-a-weapon). Shown while the Simple Weapon Hold plugin is enabled. |
| Firing and reloading | Optional: adds the component that fires and reloads the held weapon. Shown with the row above. |
| Health and damage | Optional: gives the pawn health, so that shots make it flinch, fall and die. Leave it out if your game has its own health system. |
| GASP level blocks | Adds the Traversable component to recognised Game Animation Sample level-block Blueprints already in your project. |
| Project settings the character's assets need | Shown when an asset on the pawn asks for project settings, such as a MetaHuman's face. **Fix all** adds the missing rendering settings to `DefaultEngine.ini` (keeping a dated backup) so the face displays properly; restart the editor afterwards. These settings apply to every skeletal mesh in the project. Plugins the assets need, such as RigLogic, are reported, never enabled for you. |

Movement-specific rows appear only for the backend that needs them: physics and startup rows for Chaos Mover, a Network Prediction settings row for Network Prediction Mover, and prerequisite rows for GMC. See [Use Mover](#use-mover) and [GMC setup](#prepare-a-gmc-project).

A row gives manual guidance (**Info**) when your Blueprint differs from what setup can change automatically, and **Needs attention** when something else must happen first. Its text always says what.
