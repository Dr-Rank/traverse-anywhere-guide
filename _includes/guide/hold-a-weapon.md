Your character can hold, aim, fire and reload weapons by filling in assets, one per weapon. It works in first and third
person, in multiplayer and on all four movement systems. You need no weapon animations and make no Animation Blueprint
changes; your own animations can replace the built-in motion [wherever you want](#weapon-look).

It works with every skeleton Traverse Anywhere supports: the UE5, UE4 and UEFN mannequins, Animan and MetaHumans. A MetaHuman's separate clothing follows, and its sleeves are on the arms in first person. This is an optional plugin and it is off by default.

![The six sample weapons in first and third person](assets/images/weapon-samples.webp)

## Give a pawn weapons

1. Go to **Edit > Plugins**, enable **Traverse Anywhere - Simple Weapon Hold** and restart the editor.
2. In the [setup wizard](#use-the-setup-wizard), tick **Weapons**. With full GASP it also turns on the ragdoll and the hit
   reactions, which shots need. For a pawn you have already set up, open the [setup window](#setup-window) and click **Apply** on
   these rows instead:

   | Row | Adds | What for |
   | --- | --- | --- |
   | **Simple weapon hold** | **Traversal Weapon Hold** | Holding, aiming, carrying and putting away. |
   | **Firing and reloading** | **Traversal Weapon Fire** | Shots, hits, ammunition and reloads. Leave it out to fire with a system of your own. |
   | **Health and damage** | **Traversal Health** | Health, flinching, falling and dying. Leave it out if your game has its own health. |

3. Select the **Traversal Weapon Hold** component and set **Starting Weapon** to one of the samples: **WH_SampleRifle**,
   **WH_SamplePistol**, **WH_SampleSMG**, **WH_SampleShotgun**, **WH_SampleSniper** or **WH_SampleLauncher**. They are in the
   plugin's **Samples** folder; turn on **Show Plugin Content** in the Content Browser's settings to see it.
4. Press Play.

| Action | Keyboard and mouse | Gamepad |
| --- | --- | --- |
| Fire | Left mouse button | Right trigger |
| Aim | Right mouse button | Left trigger |
| Reload | R | X / Square |

To use your own Input Actions, set them on the **Traversal Weapon Fire** component. To send the input yourself, turn off
**Add Input** and call **Start Fire**, **Stop Fire**, **Reload** and the hold component's **Set Aiming**.

## Add your own weapon

A weapon is three assets, and only the first is new for every weapon:

| Asset | Says |
| --- | --- |
| **Traversal Weapon Hold Data** | Which mesh, which sockets, which style, which firing. |
| **Traversal Weapon Style** | How this *kind* of weapon is held and moves. Six come with the plugin; many weapons can share one. |
| **Traversal Weapon Fire Data** | How it shoots, sounds and reloads. Optional. |

1. Open the weapon's static or skeletal mesh and add these sockets. Turn them all the same way: **X along the barrel,
   Z up**. Only the first and the third are needed to begin with.

   | Socket | Where |
   | --- | --- |
   | **Grip_R** | In the pistol grip, where the right hand closes. |
   | **Grip_L** | Under the front, where the left hand holds. Leave it out for a one-handed weapon. |
   | **Sight** | Where the eye looks through the sight. For a scope: its eyepiece, in the middle. |
   | **Muzzle** | The front end: where shots leave, and what is kept out of walls. |
   | **Magazine** | Where the left hand goes to reload. |
   | **Shell** | Where empty cases fly out. |
   | **Bolt** | The handle of a bolt. With it the right hand works the weapon between shots; without it the left hand pumps. |

   On a skeletal mesh a socket can sit on a moving part. A left grip on the pump takes the hand along.
2. In the Content Browser, choose **Add > Miscellaneous > Data Asset** and pick **Traversal Weapon Hold Data**. Set your mesh
   and a **Style** from the plugin's **Styles** folder: **WS_Rifle**, **WS_Pistol**, **WS_SMG**, **WS_Shotgun**, **WS_Sniper** or
   **WS_ShoulderLauncher**.
3. For **Firing**, copy the sample's asset that comes closest (**WF_Sample...**) and change the copy.
4. Save. A warning names any socket that is missing or turned the wrong way.
5. Call **Hold Weapon** with the asset, or set it as the **Starting Weapon**.
6. Click **Tune in Both Views** in the asset to [fit it to the hands](#weapon-look).

Already have a weapon actor? Pass it to **Hold Weapon** as **Weapon Actor**. Its root component's mesh needs the sockets,
and in multiplayer the actor must replicate.

**Scopes.** **Aim Zoom** is how much closer the world looks while aiming: 4 is four times. **Aim Weapon Zoom** is how much
bigger the weapon itself gets in first person, so a scope's eyepiece can fill the view. Divide the player's look speed by
**Get Aim Zoom** to keep aiming steady.

**Third-person camera.** While aiming, the camera moves over the right shoulder, so the character does not cover the target.
Change **Aim Camera Offset** on the Weapon Hold component (closer, right, up), or turn **Aim Over Shoulder** off if your game
moves the camera itself. The camera must be on a spring arm, as it is on Traverse Anywhere's own pawns.

## Firing

Everything is in the **Traversal Weapon Fire Data** asset:

- **Trigger:** single, burst or automatic, and **Rounds Per Minute**. **Cycle Between Shots** is a pump or a bolt.
- **Shot:** damage, falloff over distance, head shots, **Pellets** for a shotgun, and the push on ragdolls and loose objects.
- **Spread** at the hip, aiming and moving. **Get Spread** gives the current value for a crosshair.
- **Recoil** of the view: a random kick, or a **Pattern** that players can learn.
- **Ammunition:** magazine, spare rounds, reload time. **One Round At A Time** loads shells singly, and firing stops the
  loading. **Get Ammo**, **Add Spare Rounds** and **On Ammo Changed** are for your HUD and pickups.
- **Effects:** muzzle flash, tracers, empty cases, smoke, and what a shot leaves behind. **Surface Impacts** gives each
  physical surface of your project its own.
- **Sounds:** firing, empty, reloading, pump or bolt, drawing, putting away, cases and bursts. The samples' sounds are simple
  ones to swap for your own. Leave out those your animations play themselves.

**Rockets, grenades and arrows.** Set **Projectile** to a Blueprint child of **Traversal Weapon Projectile**. Copy
**BP_WeaponHold_SampleRocket** to begin. It sets the speed, fall, blast and trail. The projectile lands where the sight points,
up to its **Sight Range**.

**Launchers that are fired once.** Tick **Single Use** in the style's **Handling**. **Reload** then drops the used launcher and draws
a new one. **WS_ShoulderLauncher** has it on.

**Your game's rules.** Make a Blueprint child of the **Traversal Weapon Fire** component and override **Can Fire** (a menu, a safe
zone) or **Change Damage** (team mates, armour). **On Hit Confirmed** is for a hit marker, **On Fired** and **On Landed** for effects.

**Damage** goes through Unreal's own damage events, so any actor with **Event Any Damage** or **Event Point Damage** takes it. A
Game Mode is needed: without one Unreal ignores damage to pawns. **Traversal Health** makes the character flinch, trip and fall into
[Traverse Anywhere's ragdoll](#ragdoll-and-physical-reactions). Set **When Out** to **Die** or to **Knock Down** (it gets up again),
and **Respawn Seconds** to bring players back.

## Swap, carry and put away

- **Hold Weapon** with another asset puts the first weapon away, then brings up the new one. **Stop Holding** empties the
  hands. **On Weapon Put Away** tells you when a weapon has left them, so you can hide or drop your own actor.
- **Set Low Ready** carries the weapon low, near friends or in a lobby. Sprinting lowers it by itself, from the hold component's
  **Sprint Speed**.
- **Play Action** plays any of the weapon's actions, such as **Inspect** or **Melee**.
- **Set Hands Busy** puts the weapon away during moves of your own that need both hands, such as a ladder. Call it on
  every machine.

## Swing the weapon with your own animation

Normally the plugin moves the chest and arms to hold the weapon, on top of whatever the body plays. A melee swing needs the opposite:
your animation moves the body, and the weapon goes with its right hand. There are two ways to ask for that:

- **A curve, for a montage or animation of your own.** Add a curve named **WeaponFollowsAnimation** to it. At 1 the animation has the
  chest and both arms, at 0 the weapon is held as usual. Ramp it up over the first 0.1 to 0.2 seconds and down again before the end. It works on every
  machine that plays the animation.
- **A Blueprint switch, without editing the animation.** Call **Set Weapon Follows Animation** with true just before you play the
  montage, and with false on its **On Blend Out** and **On Interrupted**. Call it on every machine.

**A bow or a shield, held in the left hand.** Tick **Follow Left Hand** on the weapon's asset, under **Weapon**. During the animation the
weapon then stays in the left hand and the right hand is free to draw the string. The weapon needs its **Grip_L** socket for this.

The fingers stay closed around the grip, and both the player's own view and the body others see follow the swing. The character cannot fire or aim
meanwhile. A root motion montage puts the weapon away unless it has the curve or the switch is on. Ragdolls, getting up and traversal
always win.

In first person the player sees only what the swing brings in front of the camera. For a swing made for that view, use the weapon's
**Melee** slot, which takes a separate first-person animation, and play it with **Play Action**.

## Multiplayer

Call **Hold Weapon**, **Stop Holding**, **Set Aiming**, **Start Fire** and **Reload** on the player's own machine, or on the server
for an AI. Everyone else follows, including players who join late. The player sees their own shot at once; the server
checks it, counts the ammunition and does the damage.

## Traversal, ragdoll and lean

Vaults and hurdles keep the weapon in the right hand while the left hand plants on the obstacle. For moves that need both
hands (mantles, climbs, ragdoll, getting up) the weapon goes onto the character's back or hip, and returns by itself. In first
person it is hidden for that time. Turn off **Hold While Vaulting** to put it away for every traversal.

To free the left hand in an animation of your own, add a curve named **WeaponLeftHandFree** to it: 1 frees the hand, 0
keeps it on the weapon.

A [lean](#lean) tips the weapon with the body, and the sight stays centred while aiming. This needs the **Traversal Lean**
node in the character's graph, which full GASP pawns get at setup.

## If something looks wrong

- **Nothing in the hands:** check the asset has a mesh, and that the Output Log has no weapon hold warning.
- **The weapon points sideways or is upside down:** a socket is turned the wrong way. X goes along the barrel, Z up.
- **It does not fire:** the asset needs a **Firing** asset and the pawn the **Traversal Weapon Fire** component.
- **Shots do no damage:** the level needs a Game Mode, and the target something that takes damage, such as **Traversal Health**.
- **Other players do not see your own weapon actor:** turn on **Replicates** on it.
