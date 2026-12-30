**Extras · CMC / GMC / Network Prediction Mover / Chaos Mover**

## Knockdown, ragdoll and get-up

The server knocks the pawn down into an active ragdoll, and the pawn recovers with a physical get-up into a pose-selected animation. Body, movement capsule and animation hand control back together, so getting up never leaves the pawn offset or unable to move.

Get-up animations are chosen from face-up and face-down clips using pose history. The target mesh needs a fitted physics asset, the Physics Control profile and the retargeted recovery library, all of which full animation setup prepares.

On meshes with shorter arms than GASP's, such as the UE4 female mannequin, the import helps a hand that pushes on the floor reach it: the shoulder turns, then the upper body leans, then the body lowers with the knees bending, and a kneeling body bends at the hips instead, never pushing a knee into the floor. Measured on the four get-ups, Quinn and the UE4 male mannequin keep the same floor contact as GASP's own character, and so does the UE4 female in the rolls and the front get-up. In her back get-up, a hand can still sit up to about 9 cm above the floor on a few push-off frames, where it is beyond her reach.

**Elbows and knees bend one way.** Every physics asset setup generates has one-way elbows and knees, from 5 degrees past straight to 150 degrees bent. When a character's own physics asset has every body it needs but its elbows or knees can bend backwards (the UE5, UE4 and UEFN mannequins), the new pawn gets a copy with only the hinges added; your original asset is never changed. During a get-up, an elbow the animation straightens is also aimed a little inside its hinge, so a loaded pushing arm settles straight instead of bending backwards (**Cap Get Up Elbows** and **Get Up Elbow Cap Margin** on the ragdoll component). While the ragdoll holds the body, GASP's foot placement is held off, so it cannot bend the knees into the floor at the start of a get-up.

**Players** get up by pressing the get-up input once they are still on the floor; **AI pawns** get up by themselves after a short delay. Both are settings on the ragdoll component.

**Staying down.** For a downed state that needs a teammate's help, set **Stay Down** on the ragdoll component on the server before triggering the ragdoll. Every get-up is refused while it is set. Clear it and call **Exit Ragdoll** when the pawn may get up.

## Hit reactions and injuries

Physical hit reactions work **without a full knockdown**: the hit limb reacts and the pawn keeps control. Hits add up, so enough of them in a short time knock the pawn down. The injury type (Limp, Stunned, Head Face, Head Back, Body Front, Groin) changes how strongly the body follows its animation and how it recovers.

Connect reactions to your damage code with **Add Hit Impulse**, or knock a pawn down directly with **Trigger Ragdoll**. Both run on the server. See the [Blueprint reference](#blueprint-reference). GASP & Traverse Anywhere does not define your game's health, damage balance or respawn rules.

## On another player's screen

A client animates the body locally until the ragdoll starts, then follows the server's streamed bodies. At that moment the two can be a metre apart, for example a tackle's victim on its own screen. For the first **Handover Steering Time** (0.5 s) of the ragdoll, a body is steered onto the server's instead of teleported, unless it is more than **Handover Snap Distance** (250 cm) away. The steering starts at **Handover Closing Time** (0.25 s) and eases to the normal **Steering Time** (0.08 s), so a large gap closes in small steps. After that window, bodies farther than **Snap Distance** (60 cm) are teleported, but only once every body has caught up at least once (at most **Handover Max Steering Time**, 2 s), and a snap always moves the whole body together, so a single limb never jumps on its own. All five are settings on the ragdoll component.

## On GMC

GMC pawns run the same Animation Blueprint and ragdoll component as the Mover pawns, with three differences, because GMC moves the capsule itself on every move:

- **Shoves, tackles and takedowns play as animation**, as GMCMotion plays them; the knockdown at the end keeps the animation's momentum. On the other backends the pair's bodies react physically.
- **The capsule follows the body through GMCMotion's ragdoll mode.** **Capsule Catch Up Speed** (GMC extras motion adapter, default 400 cm/s) limits how fast the capsule may close a jump in its target, so the camera and other players' view stay steady. **Standing Follow Speed** (the GMC Animation Blueprint's class defaults, default 150 cm/s): a follow slower than this is predicted as standing, so standing up does not start a step.
- **The mesh stays detached during a physical get-up** and is re-attached when the get-up hands back.

## Death ragdolls

Call **Trigger Death Ragdoll** from your game's authoritative death logic. A dead pawn becomes a limp ragdoll that never takes the get-up path. GMC pawns using GMAS do this from their death state automatically; CMC and Mover pawns do not need GMAS.

## First-person recovery

In first person the camera follows the real, physics-driven head through reactions, ragdoll and getting up. The view stays within a window around the head, so a headless first-person body never shows its own neck, then turns toward the get-up direction and returns smoothly to normal control.

## Check the mesh you ship

Test reactions with and without knockdown, face-up and face-down recovery, death, interruptions and equipment attachments. Check hands, knees and feet on each mesh and physics asset, then test owner, server and remote-player views, with lag and packet loss if your game is networked. A compatible skeleton alone does not prove physical contact on every body shape.
