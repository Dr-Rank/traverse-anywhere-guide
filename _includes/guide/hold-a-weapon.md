Your character can hold and aim a rifle or a pistol by filling in one asset per weapon. It works in first and third person,
in multiplayer and on all four movement systems. You need no weapon animations and make no Animation Blueprint changes. It
covers **holding and aiming only**: firing, ammunition, damage and choosing weapons are your game's.

The character needs the UE5 mannequin's bone names. This is an optional plugin and it is off by default.

## Try it with the sample weapons

1. Go to **Edit > Plugins**, enable **Traverse Anywhere - Simple Weapon Hold** and restart the editor.
2. Open the [setup window](#setup-window) for your pawn and click **Apply** on the **Simple weapon hold** row. It adds the
   **Traversal Weapon Hold** component to the pawn. You can also add the component by hand.
3. Select the component and set **Starting Weapon** to **WH_SampleRifle** or **WH_SamplePistol**. They are in the plugin's
   **Samples** folder; turn on **Show Plugin Content** in the Content Browser's settings to see it.
4. Press Play. To aim, call **Set Aiming** from your aim input: on when pressed, off when released.

## Add your own weapon

1. Open the weapon's static or skeletal mesh and add these sockets. Turn them all the same way: **X along the barrel,
   Z up**.

   | Socket | Where |
   | --- | --- |
   | **Grip_R** | In the pistol grip, where the right hand closes. |
   | **Grip_L** | Under the front, where the left hand holds. Leave it out for a one-handed weapon. |
   | **Sight** | Where the eye looks through the sight. |
   | **Muzzle** | Optional: the front end, used to pull the weapon back from walls. |

2. In the Content Browser, choose **Add > Miscellaneous > Data Asset** and pick **Traversal Weapon Hold Data**.
3. Choose the **Type** (Rifle or Pistol) first, because it also fills in good starting positions. Then set your mesh.
4. Save. A warning names any socket that is missing or turned the wrong way.
5. Call **Hold Weapon** with the asset, or set it as the **Starting Weapon**.

Already have a weapon actor? Pass it to **Hold Weapon** as **Weapon Actor**. Its root component's mesh needs the sockets,
and in multiplayer the actor must replicate.

**Adjust the look** in the asset: **Hip Position** and **Hip Rotation** (first person), **Sight Distance** (how close the
sight comes while aiming), **Body Hip Position** and **Body Hip Rotation** (what other players see) and **Stow Bone**,
**Position** and **Rotation** (where it hangs on the body).

**Feel** sets sway, walking bob, recoil and aiming time: **Light**, **Medium**, **Heavy**, or **Custom** for your own
values. The sample rifle is Medium and the pistol is Light.

## Swap, put away and fire

- **Hold Weapon** with another asset puts the first weapon away, then brings up the new one. **Stop Holding** empties the
  hands. **On Weapon Put Away** tells you when a weapon has left them, so you can hide or drop your own actor.
- **Play Recoil** is one shot's kick. It is not sent over the network: call it wherever your game shows the shot.
- **Set Hands Busy** puts the weapon away during moves of your own that need both hands, such as a ladder. Call it on
  every machine.

**Multiplayer.** Call **Hold Weapon**, **Stop Holding** and **Set Aiming** on the player's own machine or on the server.
Everyone else follows, including players who join late.

## Traversal, ragdoll and lean

Vaults and hurdles keep the weapon in the right hand while the left hand plants on the obstacle. For moves that need both
hands (mantles, climbs, ragdoll, getting up) a rifle goes onto the character's back and a pistol onto the hip, and returns by itself. In first
person it is hidden for that time. Turn off **Hold While Vaulting** to put it away for every traversal.

To free the left hand in an animation of your own, add a curve named **WeaponLeftHandFree** to it: 1 frees the hand, 0
keeps it on the weapon.

A [lean](#lean) tips the weapon with the body, and the sight stays centred while aiming. This needs the **Traversal Lean**
node in the character's graph, which full GASP pawns get at setup.

## Use your own animations

All of these are optional. They must be for the UE5 mannequin's skeleton and not additive.

- **Hold Animation** and **Aim Animation**: how other players see the character hold and aim this weapon. Give both.
- **Right Fingers** and **Left Fingers**: an animation whose first frame has the fingers as this weapon needs them.
- **Reloads:** call **Play Hold Animation**. It plays the hands' movement on the held weapon, in first and third person
  and on every machine, with no montage slot. Animation notifies run on every machine; notify states do not. **On Hold
  Animation Ended** says whether it finished or was interrupted, for example by a mantle or a weapon swap.
- **Motion:** make a Blueprint child of **Traversal Weapon Motion** and override **Calculate Weapon Offset** to replace the
  built-in sway and bob. The input includes what the built-in motion would do, so you can add to it.

## If something looks wrong

- **Nothing in the hands:** check the asset has a mesh, and that the Output Log has no weapon hold warning.
- **The weapon points sideways or is upside down:** a socket is turned the wrong way. X goes along the barrel, Z up.
- **Other players do not see your own weapon actor:** turn on **Replicates** on it.
