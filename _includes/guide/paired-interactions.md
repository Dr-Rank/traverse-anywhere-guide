**Extra · CMC / GMC / Network Prediction Mover / Chaos Mover**

Shove, tackle and takedown are coordinated two-character actions, with matching animations for both participants and server-authoritative state.

| Interaction | What happens |
| --- | --- |
| **Shove** | The target is pushed and reacts physically. |
| **Tackle** | A coordinated approach and contact, displacement and the resulting physical response. |
| **Takedown** | Matching attacker and target animations, a transition into the downed state, then recovery and return of control. |

The initiator stays in control. The target is out of control until it has recovered; **Is Out Of Player Control** tells your code when.

## Both participants matter

The plugin picks an eligible partner in front of the initiator (within 2 m, 50 cm up or down, 60° either side, unobstructed), assigns roles and plays both sides from the best-matching paired animation for the initiator's speed. A participant whose movement integration does not support interactions is skipped.

Interactions are tested between two pawns **of the same movement system**. Mixed pairings, such as CMC against GMC, are not established.

The two characters are placed as GASP authored the pair, for characters of GASP's size. Pairs of similar build make contact much as GASP's do. On noticeably smaller characters, such as the UE4 female mannequin, a pushing or grabbing hand can stop several centimetres short of the partner (5 cm typical, up to about 16 cm in this build's measurements), and characters of different sizes meet less exactly. Check the interactions with the characters you ship.

## Connect your game's rules

Trigger an interaction from input with **Request Interaction**, or from server code with **Try Interaction**. Your game decides when it is allowed (targeting, teams, cooldowns) and what it means for health and death. Check refusal when no partner is available or the partner is busy, interruption, completion and return of control. See the [Blueprint reference](#blueprint-reference).

## Multiplayer checks

Watch both characters from the server, both owning clients and a remote observer. They should agree on the pairing and animation, then settle back into normal gameplay.

A takedown or tackle that ends in a knockdown starts the victim's ragdoll at most **Interaction Knockdown Max Speed** (350 cm/s, on the ragdoll component) fast, so the victim falls where the hit lands instead of sliding away.

It also starts at least at the interaction's own speed at that moment (**Interaction Knockdown Momentum**, on), so every kick and tackle carries the victim the same distance on every movement system and machine, and each player's own ragdoll comes to rest where the server's does.
