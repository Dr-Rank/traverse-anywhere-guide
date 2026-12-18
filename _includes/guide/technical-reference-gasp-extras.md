The GASP extras (ragdoll and get-up, hit reactions, paired interactions, slides and the first-person physical head) are in the `TraversalGaspExtras` plugin, which is off by default. This chapter covers how they differ from GASP's own, the backend adapters, the network settings and the console commands.

### What these extras add over GASP's own

GASP 5.8 already has paired interactions (shove, tackle, takedown), a ragdoll mode with get-ups and a slide. What changes:

| | GASP 5.8 | Traverse Anywhere |
|---|---|---|
| Who decides an interaction | the machine that pressed the button starts it and plays both montages locally, no server check | the server starts it, builds both pawns' paths and replicates them; a client only sends a clock the server bounds (no cheating) |
| Ragdoll | simulated separately on every machine | simulated on the server, pose streamed to clients, which steer onto it |
| Ragdoll capsule | its target comes from client input | follows the server's body |
| Network delay | none handled | lag compensation, start smoothing and join-ahead hide the round trip; a client's own knockdown is predicted at the montage's notify |
| A body at rest | keeps following the ragdoll animation (legs pedal on its back) | lies still once settled; get-ups by pose search from where it lies |
| Movement systems | Mover | Character Movement, Network Prediction Mover, Chaos Mover and GMC through one interface |

### Movement backends

The extras never talk to a movement component directly. Everything goes through `ITraversalGaspMotionExtras`
(`TraversalGaspMotionExtras.h`), implemented by the pawn or by exactly one of its components:

| Backend | Adapter | |
|---|---|---|
| GMC | `TraversalGMCExtras` module in the `TraversalGMC` plugin (also carries the GMAS integration below) | built |
| NP Mover | `TraversalMoverExtras` module in `TraversalMover` | built |
| CMC | `TraversalCMCExtras` module in this plugin | built |
| Chaos Mover | `TraversalMoverChaosExtras` module in `TraversalMoverChaos` | built |

**Without an adapter, a knockdown or an interaction is refused** and logged
(`TA_RAGDOLL refused: <pawn> has no Traverse Anywhere motion backend`); targets without one are never picked as
interaction partners. It never falls back to another backend. A death ragdoll is still allowed, because it never
moves the capsule.

### Network settings: a client's ragdoll taking over

On a client, the body is animated locally until the ragdoll starts, around that machine's own capsule; from then on it
follows the server's streamed bodies. The two can be a metre apart at that moment (a tackle's victim on its own screen).
Bodies farther than **`SnapDistance`** (60 cm) from the server's are normally teleported, but for
**`HandoverSteeringTime`** (0.5 s) after the ragdoll starts a body is teleported only beyond **`HandoverSnapDistance`**
(250 cm) and otherwise steered there. The steering starts at **`HandoverClosingTime`** (0.25 s) and eases back to
**`SteeringTime`** (0.08 s) by the end of the window, so a large gap closes in small steps. A longer closing time is
smoother but leaves the body further from the server's for a moment; `HandoverClosingTime` equal to `SteeringTime`
gives the fastest closing. Kinematic bodies are moved onto the shown pose before the ragdoll starts simulating.
The larger snap distance stays in force after the window until every body has been within `SnapDistance` once, for at
most **`HandoverMaxSteeringTime`** (2 s), and a snap always moves every body together: a single body still far off at the
window's end (a takedown victim's head, 60 cm away while the rest had arrived) was otherwise teleported alone, a visible
neck snap.

An interaction's knockdown (a takedown or tackle) starts its ragdoll with every body at most
**`InteractionKnockdownMaxSpeed`** (350 cm/s) fast. On the server's own pawn the bodies follow the interaction's capsule
path, which races away from the attacker just before the knockdown, and the victim otherwise slid 4-6 m. 0 turns the cap off.
It also starts at least at the path's speed there, along the path (**`bInteractionKnockdownMomentum`**, on): a pawn whose
capsule stood still at the knockdown - on GMC, the server's copy of a remote client's victim - was otherwise kicked only
20-70 cm where every other pawn travels 2-3 m, and that client then saw its own body pulled back across the floor.

A client's **own** attack ragdolls at its montage's knockdown notify; anyone else's waits **`ClientKnockdownGraceSeconds`**
(0.15 s of montage) for the server's ragdoll phase first. The client's own attack runs ahead of the server's, so waiting
only let the montage land the dive and the body came to rest about a metre short of the server's. On the server, a remote
client's attack montage closes the gap to that client's clock over **`RemoteInitiatorMontageCatchUpTime`** (0.5 s,
0.75-1.5x play rate, 0 turns it off), so its pose matches its capsule when the ragdoll takes over.

On CMC the server lines an interaction up on its own and the owning client enters it a little later, so the client's pawn
is corrected at the start (0.5-3 m). While an interaction plays, and for any correction into one, the owning client shows
such a correction as a short glide of its mesh (`InteractionCorrectionSmoothingTime`, 0.15 s, on the Traverse Anywhere CMC
movement component) instead of a jump; the interaction's bodies stay kinematic until the glide has faded. Positions are
corrected exactly as before: only that client's drawing changes.

Also on CMC, a remote client's get-up holds its capsule on the server until that client's own get-up clock arrives (at most
`RemoteInitiatorStartGrace`, 0.5 s), as an interaction's start does: the server's get-up starts a little further along, and
the host saw the capsule jump ahead and back.

### GMC and GMAS

This plugin depends on neither. GMAS-only behaviour (the State.Dead tag, lethal damage still in flight, ragdoll
effects, ending abilities at a knockdown, no interaction while aiming, the GMC mesh tick order) is exposed as
protected virtual hooks on the component and implemented by the `TraversalGMCExtras` subclass (a module of the `TraversalGMC` plugin, so GMC users who
want these extras need nothing more); GMC users already install GMAS and GMCMotion for Traverse Anywhere.

A subclass can also keep a ragdoll moving after it has settled. `ServerUpdateCorpseExtras` (protected, virtual) runs on
the server on every ragdoll tick, before the pose is streamed. Use it for extra forces such as buoyancy for a body in
water. Return true while it is still moving the body, so the settle check does not freeze it.

### Other pieces

- `UTraversalGaspAnimNotify_TriggerRagdoll` - knocks the pawn down from a montage (the shove/tackle/takedown hand-over).
- `ATraversalGaspZeroGZone` - pawns inside float through the backend's `SetGravityScale`, and so do their ragdolls.
- `UTraversalGaspPhysicsComponent` - applies authored Physics Control profiles to a mesh. It only orchestrates the
  profiles; movement, replication and cameras belong to the adapters.

### Console

| Command | |
|---|---|
| `TraverseAnywhere.Ragdoll.Knockdown [self\|others\|all] [Impulse] [Delay]` | knock pawns down (server world) |
| `TraverseAnywhere.Ragdoll.GetUp [self\|others\|all] [Delay]` | force knocked-down pawns up |
| `TraverseAnywhere.Ragdoll.Report [Delay]` | phase and mesh attachment of every pawn |
| `TraverseAnywhere.Ragdoll.FirstPerson [0\|1]` | first-person ragdoll on the local pawn, from the next knockdown |
| `TraverseAnywhere.Ragdoll.Trace [Seconds]` | per-frame phase, view and camera of the local pawn |
| `TraverseAnywhere.Ragdoll.TraceBones [Seconds]` | per-frame bones and mesh of ragdolling pawns |
| `TraverseAnywhere.Ragdoll.PhysicsLayer [-1\|0\|1]` | standing pawns' profile: -1 the component default, 0 Kinematic, 1 PhysicalAnimation |

### Logging

Per-event diagnostics (`TA_...` lines: knockdowns, get-ups, interaction starts, smoothing) are Verbose and hidden by
default; so is the paired-contact recorder, which costs nothing unless enabled. Turn them on with
`-LogCmds="LogTraversalGaspRagdoll Verbose"` or `log LogTraversalGaspRagdoll Verbose` in the console. Warnings are always
logged.
