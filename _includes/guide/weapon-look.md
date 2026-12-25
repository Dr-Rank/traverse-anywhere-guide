The built-in motion needs no animations. This page is how you make it your own: drag the weapon and the hands into place,
change how heavy it feels, and put in your own animations one at a time. What you leave empty goes on using the built-in motion,
and everything keeps working with vaults, leans and ragdolls.

## The tuning window

Open it with **Tune in Both Views** in a weapon asset, from the asset's right-click menu, or from **Tools > Weapon Tuning**. It shows the
weapon as its player sees it and as everyone else does, side by side. You do not need to press Play.

![The weapon tuning window with the sample rifle in both views](assets/images/weapon-tuning.webp)

- **Pose** chooses hip, aiming, crouched, sprinting, low ready, walking or running. **Doing** adds an action, such as a reload.
  Press **Play**, or drag the slider to look at one moment.
- **Drag** the weapon or a hand with the gizmo, in either view. **Move** and **Turn** switch the gizmo (also **W** and **E**). While aiming,
  the sight stays in the middle of the view, so you only choose how close it comes.
- **Changes go to** this weapon alone, or to its style and so to every weapon with that style.
- **Make my own style** copies the style next to your weapon. Do this before you change a style that came with the plugin:
  an update would replace your changes.
- The rest of the values are on the right: fingers, elbows, sway, recoil, firing. **Ctrl+Z** undoes. Press **Save** when done.

## A new kind of weapon

Copy the style that comes closest, or press **Make my own style**, and tune it. A style holds:

| Part | What it sets |
| --- | --- |
| **Right Hand**, **Left Hand** | Where the palm sits on the grip and how far each finger closes. |
| **First Person** | Where the weapon is in view at the hip, aiming, sprinting and low; which way the elbows point. |
| **Handling** | How heavy it feels: **Light**, **Medium**, **Heavy**, or **Custom** for sway, breathing, steps, landing, recoil and aiming time. |
| **Third Person** | The same positions for everyone else, and how far the chest turns behind the weapon. |
| **Stowed** | Where it hangs on the body while both hands are needed. |
| **Animations** | Your own, below. |

A single weapon can differ from its style: tick a box under **Different From The Style** in the weapon asset.

## Use your own animations

Drop an animation into a slot in the tuning window and look at it at once. Each slot takes up to three:

| Animation | Seen by | Made for |
| --- | --- | --- |
| **Everyone else's view** (Body) | Other players and a third-person camera | The UE5 mannequin's skeleton, whole body. |
| **The player's own view** (First Person) | The player, in first person | The whole body, or **arms alone**. |
| **The weapon's own mesh** (Weapon) | Everyone | The weapon's own skeleton: slide, bolt, magazine. Actions only. |

**Poses:** hip, aim, crouched, sprint, low ready, walk and run. One frame is enough for a pose. Walk and run keep pace with the
character. **Actions:** draw, put away, fire, dry fire, reload, reload when empty, single rounds, cycle, inspect, melee and replace.
Sequences, montages and additive animations work, with no montage slot to set up. The legs always stay with your character's
own movement.

**Animations of arms alone.** Animations from first-person packs can go straight into the First Person slot if their arms have the
mannequin's bone names. For arms with other names, [retarget them](#retarget-your-own-animations) onto your character first: right-click,
**Retarget with Traverse Anywhere**. See [First-person animations](#first-person-animations) for how that works and which
packs are [tested](#tested-animation-packs). If the hands sit too low or too close, change **Eye Offset** (under the asset's animations, in **Advanced**).

**No third-person version?** **Make third-person copy** turns the player's own animation into one for everyone else's view and puts it in the slot.
It is a starting point: the arms follow the first-person animation, so check it and touch it up in the animation editor.

**Animations that carry the weapon on a bone.** Many packs have a bone for the weapon, such as **ik_hand_gun**. Set **Weapon Bone** to
its name and the weapon and both hands go exactly where the animator put them. If your weapon was not the one they were made with,
press **Fit weapon to its bone**, then drag the weapon until it sits right.

**When the rounds are in.** Put a **Traversal Rounds In** notify in a reload animation at the moment the magazine goes in. Ammunition
counts from then on.

An animation with no slot plays with **Play Hold Animation**. **On Hold Animation Ended** says whether it finished or was
interrupted, for example by a mantle or a weapon swap.

## Motion of your own

For sway or movement that the settings do not cover, make a Blueprint child of **Traversal Weapon Motion Layer**, override
**Calculate Weapon Offset**, and add it to the style's **Motion Layers**. It gets the view's turning speed, the character's velocity, the step,
landings and shots, together with the motion so far, and returns what the weapon should do: add to it, scale it, or replace it.
Layers run in order, on the player's own machine.

## If something looks wrong

- **The hands do not follow a drag:** your animation decides them. The line under the slots says so.
- **An animation is refused:** its skeleton has other bones. Retarget it first.
- **Your changes hit every rifle:** they went to the style. Undo, set **Changes go to** to **This weapon**, and drag again.
- **An arm shows its inside at the edge of the view:** point that elbow further out, or bring the sight a little further from the eye.
