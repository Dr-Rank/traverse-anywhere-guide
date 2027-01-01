These are the Blueprint functions and events you are most likely to connect to your own gameplay. **Server** means the function only works on the server (it is marked *Authority Only* and does nothing on a client). For camera controls, see [First-person camera functions](#first-person-camera-blueprint).

## Traversal: Traversal Action component

| Function or event | Where to call it | What it does |
| --- | --- | --- |
| **Try Traversal Or Jump** | Locally controlled pawn | Detects, chooses and starts a traversal. On a Character with nothing to traverse, it jumps instead. Returns whether a traversal started. This is the node setup wires into your jump input; keep **Stop Jumping** on release. |
| **Try Traversal** | Locally controlled pawn | The traversal attempt only. Returns false when there is nothing to traverse, so your own jump can run. Use it on non-Character pawns, whose movement system owns jumping. |
| **Is Traversing** | Anywhere | True while a traversal plays. |
| **On Traversal Started** / **On Traversal Ended** | Bind on any machine | Events for cosmetics such as camera shake, sound or particles. They fire on every machine that plays the traversal, so do not run gameplay rules from them. |

The traversal calls return false on machines that do not control the pawn; the other machines hear about it through the plugin's replication.

**In an Animation Blueprint:** **Is Owner Traversing**, **False While Traversing** and **Zero While Traversing** gate foot IK, in-air poses and similar values during traversal. The setup rows insert them for you.

**On a traversable object:** the Traversable component's **Get Measured Height** returns the object's estimated climb height. **Get Trace Type By Name** finds the *Traversable* trace channel for your own traces.

**Settings on the Traversal Action component** worth knowing:

| Setting | Default | What it does |
| --- | --- | --- |
| **Keep Running Direction (Vault, Hurdle)** | 45° | A vault or hurdle taken at an angle to the pawn's running direction keeps that direction, up to this angle, instead of turning to face the ledge. Beyond it the pawn turns to face the ledge. 0 always faces it. |
| **Keep Running Direction (Mantle, Climb)** | 0° | The same for mantles and climbs. 0 (GASP's behaviour) always turns to face the ledge, which gives the cleanest hand placement. |

## Third-person camera: Traversal Smooth Spring Arm

Every generated pawn's camera hangs on a **Traversal Smooth Spring Arm** (`CameraArm`, 300 cm). It is the engine's spring arm with its collision eased instead of applied in one frame, so cresting a ramp into a slope slide no longer snaps the camera 1–2 m toward the character.

| Setting | Default | What it does |
| --- | --- | --- |
| **Push In Smooth Time** | 0.1 s | How quickly the camera closes onto a new obstruction. 0 = at once. |
| **Pull Out Smooth Time** | 0.4 s | How quickly it eases back out once the obstruction clears. 0 = at once. |
| **Max Trail Rise Cm** | 150 cm | A trailing camera that would be inside geometry, or lose sight of the character, rises by up to this much to a clear point. The camera is never left inside geometry. |
| **Max Push In Lag Cm** | 0 | Optional limit on how far the camera may trail the obstruction (0 = none). |

Set both times to 0 for the engine's own spring arm. A steep downhill slope still brings the camera close behind the character with the view level: that is the slope, not the arm.

## Ragdoll, hits and death: Traversal Gasp Ragdoll component

Added to pawns created with the ragdoll, hit-reaction or interaction extras.

| Function | Where | What it does |
| --- | --- | --- |
| **Add Hit Impulse** (Impact Velocity, Impact Location, Imparted Energy) | Server | Report an impact, such as a bullet, projectile or blow. A standing pawn plays a hit reaction on the hit limb, or is knocked down once enough hits add up. A knocked-down pawn's nearest body is kicked. **This is the usual entry point from your damage code.** |
| **Trigger Ragdoll** (Injury, Impulse, Impulse Location) | Server | Knock the pawn down directly. Injury chooses how it recovers: None, Limp, Stunned, Head Face, Head Back, Body Front or Groin. Ignored when the pawn is dead or already ragdolling. |
| **Exit Ragdoll** (Force) | Server | Get up now. Force skips the "on the floor" check. By default, players get up by pressing the component's **Get Up Action** input once they are still on the floor, and AI pawns get up by themselves after **Bot Get Up Delay** (3 s). Tick **Players Get Up Automatically** to treat players like AI. |
| **Trigger Death Ragdoll** | Server | The pawn dies: a limp ragdoll that never gets up. **Call it from your own death logic.** On GMC pawns with GMAS the GMC extras do it for you. |
| **Request Toggle Ragdoll** | Owning client or server | Input helper: fall when standing, get up when down. |
| **Is Dead**, **Is Ragdolling**, **Is Getting Up**, **Get Ragdoll Phase** | Anywhere | Current state. The phase is None, Ragdoll, Getting Up, Dead or Interacting. |
| **Is Out Of Player Control** | Anywhere | True while knocked down, getting up, or on the receiving end of a shove, tackle or takedown. Disable your own input or abilities while it is true. |
| **Is Actor Ragdolling** (Actor) | Anywhere | Static helper. Use it rather than *Is Simulating Physics*, which the physical hit-reaction layer also turns on. |
| **Is Death Ragdoll Active** (Actor) | Anywhere | Static helper to run death logic **once**, not every tick on a corpse. |

## Paired interactions

| Function | Where | What it does |
| --- | --- | --- |
| **Request Interaction** (Type) | Owning client or server | Input helper: try a Shove, Tackle or Takedown against the characters in front. |
| **Try Interaction** (Type, Target) | Server | Start an interaction now, optionally against one Target. Returns false when nothing could start. |
| **Can Do Character Interaction** | Anywhere | This pawn can start one: on the ground, no montage playing, not aiming. |
| **Can Be Interacted With** | Anywhere | This pawn can be a target (on the ground). |
| **Find Interactable Characters** | Anywhere | Characters within 2 m, 50 cm up or down, 60° in front and unobstructed. |

Your game decides **when** an interaction is allowed (input, targeting, teams, cooldowns). Health, damage and death rules stay yours.

## Strafing: generated pawns

| Function | Where | What it does |
| --- | --- | --- |
| **Get Wants To Strafe** | Anywhere | Whether the pawn faces the view while it moves. |
| **Set Wants To Strafe**, **Toggle Strafe** | The machine that controls the pawn | Changes it. **Strafe By Default** in the pawn's class defaults is how it starts. A first-person pawn always strafes. |

## Lean: Traversal Lean component

| Function | Where | What it does |
| --- | --- | --- |
| **Get Lean Amount** | Anywhere | The lean now, from -1 to 1. |
| **Set Lean Input** (Axis) | Owning client, or server for an AI | Leans without the component's own input action. |
| **Block Lean** (Reason, Block), **Is Lean Blocked** | Owning client and server alike | Stops leaning during a state of your game, such as downed. |
| **Get Lean Speed Scale** (Walking) | Anywhere | Multiply your movement speed by it. |

## Weapons and health

These come with the optional [Simple Weapon Hold](#hold-a-weapon) plugin; **Traversal Health** is in the GASP Extras plugin.
**Owner** means the player's own machine, or the server for an AI.

| Weapon Hold component | Where | What it does |
| --- | --- | --- |
| **Hold Weapon** (Weapon, Weapon Actor), **Stop Holding** | Owner | Takes a weapon out, or empties the hands. |
| **Set Aiming**, **Set Low Ready** | Owner | Aims, or carries the weapon low. |
| **Play Action**, **Play Hold Animation**, **Stop Hold Animation** | Owner | Plays one of the weapon's actions, or an animation of your own. |
| **Set Hands Busy** | Every machine | Puts the weapon away during a move of your own. |
| **Set Weapon Follows Animation** | Every machine | While true, your animation has the chest and both arms, and the weapon stays in its right hand (the left one with **Follow Left Hand** on the weapon's asset): for [melee swings of your own](#hold-a-weapon). The curve **WeaponFollowsAnimation** does the same. |
| **Get Held Weapon**, **Is Aiming**, **Get Aim Zoom**, **Get Muzzle** | Anywhere | The current weapon and how it is held. |
| **On Weapon Put Away**, **On Weapon Dropped**, **On Hold Animation Ended** | Bind on any machine | Events for your own weapon actors and effects. |

| Weapon Fire component | Where | What it does |
| --- | --- | --- |
| **Start Fire**, **Stop Fire**, **Reload**, **Cancel Reload** | Owner | The trigger and the reload. |
| **Get Ammo**, **Get Ammo Of**, **Is Reloading**, **Get Spread** | Owner and server | For your HUD, and to save a weapon's rounds. |
| **Set Ammo**, **Add Spare Rounds** | Server | Sets the rounds, or adds the ones picked up. |
| **Can Fire**, **Change Damage** | Override | Your game's rules: when a shot is allowed, and how much it hurts. |
| **On Ammo Changed**, **On Reload Started**, **On Reload Ended**, **On Out Of Ammo**, **On Hit Confirmed** | Bind on the owner | For your HUD, a hit marker and sounds. |
| **On Fired**, **On Landed** | Bind on any machine | For effects. |

| Traversal Health component | Where | What it does |
| --- | --- | --- |
| **Get Health**, **Is Alive** | Anywhere | The current state. |
| **Heal** (Amount) | Server | Adds health. It does not bring the dead back. |
| **On Health Changed**, **On Health Out** | Bind on any machine | For a health bar, and for a death or knockdown. |

## Networking rules of thumb

- Call **Server** functions from server-side code, such as your damage handling, a server RPC or the GameMode.
- The owning-client helpers (**Request ...**) send their own server request.
- The camera functions are local to the owning player.
- Movement and traversal replication are handled by your movement backend and the plugin. Test with the server, the owning client and a remote observer.
