## Set up GMC based movement on a moving platform

Based movement lets a pawn move with the surface it is standing on. Prepare the GMC level services first. On the pawn's **GMC Organic Movement** component, open **Movement → Operation → Based Movement → Source**, then choose a source that matches how your platform moves.

Add a **Traversable** component to the platform Blueprint. Attach the visible mesh, blocking collision and any traversal proxies to the part that moves so the ledge stays aligned during the climb. [Prepare traversal collision]({{ '/#make-an-object-traversable' | relative_url }}).

### Relative for a replicated platform

1. Use a platform Actor with a **Movable** collision root. Enable **Replicates** and **Replicate Movement** on the platform Blueprint itself, and drive the platform transform on the server. A platform that starts replicating at runtime also works. If you make its root **Movable** at runtime, call **Start Replicated Root Pose History** on its **Traversable** component on the server once it is Movable and before anyone climbs it. The server checks a climb on a moving platform against the poses it recorded for that platform, and a platform made Movable later has no record until you start it.
2. Set the pawn's **Source** to **Relative**. The server validates attachment and GMC synchronizes the pawn relative to the base.
3. **If the platform's root is a plain Scene component** rather than its collision, turn off **Use Attach Parent As Base** under **Based Movement → Relative** on the pawn's GMC Organic Movement component. With it on (GMC's default), GMC takes the outermost attach parent as the base, finds no collision there and never bases the pawn, so the pawn stays behind while the platform moves away. With it off, the base is the component the pawn stands on, such as the platform mesh or a generated traversal proxy.
4. Start with a platform that translates slowly without rotating through the boarding point. A stationary boarding phase gives you a useful control if your route produces corrections. Test turns, tilts and faster routes separately.

**Fast platforms.** Relative suits slow or server-driven platforms. The faster the platform moves, the further it travels between the moment the client starts a climb and the moment the server runs it, and the server runs the client's move against the platform's position at that later moment. Traverse Anywhere checks the client's view of the platform against the server's recent record of it, so the climb is accepted, but at speed the owner is still corrected once as the climb starts: about 50 cm at 300 cm/s with 150 ms of lag. For a fast platform on a fixed route, use **Velocity** with a GMC rollback platform below, which rewinds the platform to each move's time. In the same test it had no correction during the climb.

After a climb, Traverse Anywhere also handles running or dropping off the platform's edge: the owning client releases the base and the server accepts the same release, so the pawn leaves without a correction. Boarding or leaving a platform by walking, with no climb involved, uses GMC's own base change, which GMC does not predict in Relative mode. Expect a small correction there.

### Velocity for a predictable platform

A **GMC Rollback Platform** is moved by GMC itself rather than by Unreal's actor replication. Every machine computes its position from GMC's synchronized clock, so the client can predict the ride and replay it exactly. Use it for a platform with a fixed back-and-forth route. For a server-driven route that changes with gameplay, start with Relative.

### Set up a GMC rollback platform for climbing

1. Run **Prepare GMC level services** on the level, so it has an **Aggregator** and a **World Time Replicator**. The rollback platform registers with the Aggregator and moves by the World Time Replicator's synchronized clock.
2. Create a Blueprint whose parent class is **GMC Rollback Platform**, or duplicate **BP_MovingPlatform_BasedMovementDemo** from the GMCv2 Based Movement Demo.
3. Give it a **Movable** primitive as its root, such as the platform's Static Mesh or a Box. GMC bases the pawn on this root and reads the platform's velocity from the actor, so the root must be a primitive component, not a plain Scene component.
4. Put the climbable part under that root: the obstacle mesh and its blocking collision, plus a **Traversable** component, all set to Movable. You can also attach an existing traversable Blueprint to the platform (**Keep World** transform). Prepare its collision as for any obstacle. [Make an object traversable]({{ '/#make-an-object-traversable' | relative_url }}).
5. Set the route in the Blueprint's **Movement** defaults:
   - **Linear Velocity**: direction and speed in cm/s. GMC's default is 200 cm/s along X.
   - **Linear Move Duration**: how long it moves before reversing, in seconds.
   - **Angular Velocity**: GMC's default spins the platform at 20°/s around Z. Set it to zero for a platform that should only slide.
6. Place the platform in the level. A level-placed platform has the same name on the host and every client, which GMC needs to refer to it over the network. You do not need to tick **Replicates** or **Replicate Movement** for it. If you spawn it at runtime instead, spawn it on every machine with the same fixed name and mark it as a net startup actor (**bNetStartup**). Otherwise GMC cannot identify it, and the owning client is corrected repeatedly.
7. On the pawn's GMC Organic Movement component, set **Based Movement → Source** to **Velocity**. Leave **Use Attach Parent As Base** on (the default), so the base is the platform's root.
8. Test with the steps below. A rollback platform follows its route from the start of play, so give it a route that is safe to board at any point.

**Mixing modes in one level.** The source belongs to the pawn and applies before GMC finds a base. Use separate approach areas and switch the pawn's source early enough for the change to reach the client before it can climb. Use rollback platforms in Velocity areas. [GMCv2 Based Movement manual](https://grimtec.net/gmcv2-documentation-manual-based-movement/).

### Verify your boarding point

Run a listen server with two clients. Have each client climb while the other watches, then repeat with simulated lag and packet loss. Check the owner, host and observer views. During the climb, watch the hands against the moving ledge. At the top, check that the pawn stays grounded, rides with the platform and avoids a landing animation, and that the feet stay planted on the platform as it moves, with the knees bending forwards. Walk off deliberately to confirm that a real drop still lands normally.

The tested setup used a platform moving sideways at 25 cm/s and reversing every 2.4 s, with 100 ms simulated lag and 1% packet loss, and again with 150 ms lag and 3% loss. With **Relative**, the first-person pawn with a UE5 mannequin body and with a MetaHuman body ran a 1.25 m mantle and a 2.5 m climb at walk and run. Each either stopped on top or carried on across the platform, which at run speed took it off the far edge. Every case finished grounded on the owner, host and observer views with no position correction. With **Velocity**, a GMC rollback platform on the same route carried a mantling pawn with no correction. At 300 cm/s with 150 ms lag and 3% loss, a GMC rollback platform carried a 1.25 m mantle and a 2.5 m climb with no correction during the climb; running on off its far edge at that speed gave one correction from GMC's own base change. Relative at the same speed gave one correction of about 50 cm as each climb started. Use the same setup as a reference when testing your own platform, especially if it moves faster or rotates.
