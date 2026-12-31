# Motion: rig, gestures and checks

Why this exists: Claude sees still frames, never motion. Movement has to be judged once by Ricardo and then reused, with mechanical checks in between.

## Character design

- Stylised figures inspired by the illustrations in Ricardo's 2017 storytelling article: tall head, column body, tapered legs, tube arms, flat colour, no outline, three-quarter view. They are new drawings, not copies.
- Rejected on the way: flat paper-cut blobs ("for children"), then realistic busts (arms anatomically wrong). Stylisation solved the anatomy problem; realism did not.
- Palette "A, warm paper": cream background, navy, coral, mustard, teal, light paper grain.
- A figure is drawn facing left. `dir: -1` mirrors it. Hands are given in the figure's own space, so poses work mirrored.

## Rig (in `src/rig.js`; `src/gestures.html` has its own copy for the demo reel)

- Two bones per arm, 96 units each, solved with inverse kinematics from shoulder to a hand target. Bones never stretch.
- Hands travel on arcs: poses are interpolated in polar form around the shoulder.
- The elbow side is chosen per key pose (low and away from the body). When it changes between two poses, the elbow swings through the arm line, which reads as foreshortening, instead of jumping.
- Follow-through: the head is evaluated 0.07 s behind the body.
- Channels per pose: both hand targets, lean, head, bob, squash, brows, smile, eyelids, pupils, mouth open, plus props in hand (pointer, notepad, phone) and the sweat drop.

## Gesture structure

Every gesture is: rest, anticipation (a small move the opposite way), action with about 7% overshoot, settle, hold, return. Actions ease in; the first version started at full speed and the checks caught it.

Base library (demo in `src/gestures.html`, 2.6 s each): point, shrug, hand on the back of the neck, cross arms, lean in to listen, reveal. In the short there are also: stop, ask, take notes, give, chin on hand, phone, attentive, happy, hands up, hand on chest, clap.

In the player the library is two files. `src/library/poses.js` holds the named poses a script can ask for: the ones above, plus the small ones that used to be written inline in the pilot and now have names (`rest`, `uneasy`, `wake`, and the layered `ready`, `sink`, `yawn`, `eyes-up`, `glance-up`, `say-hand`, `say-point`, `say-open`). `src/library/motions.js` holds what moves while a pose is held: `sway`, `rub`, `sweat`, `tap`, `doze`, `scroll`, `nod`, `write`, `talk`, `clap`. Each person in `src/library/cast.js` has their own blink, talk and clap rhythm so nobody moves in step.

Gestures are driven by the script: each line has an intent (confident, in doubt, listening, reveal) that picks the gesture, and the gesture lands at a fraction of the line's measured length, so it lands on the same word in every language. How a script writes this is in docs/SCENE_SPEC.md.

## Automatic checks

`node src/render.js check` samples every frame and reports per arm:

- `vmax`: peak hand speed. Flag above 2800 units per second.
- `elbowJump`: how much further the elbow moved than the hand in one frame. Flag above 14.
- `outOfReach`: frames where the hand target was beyond the arm's reach.

`node src/gestures.js check` does the same for the demo reel and also confirms bone length never exceeds 96.

Rows are named by staging and role (`side/client-3 F` is the far arm of the third client in the side view).

Fix every flag or say plainly which one is left. A marginal flag left in v3: the clap of the third client in scene 7 (`side/client-3 F`, elbow jump 14.2 in PT and 14.7 in EN, against a limit of 14).

## What still needs a human

- Whether a fast gesture reads as energy or as hurry (point, hand on neck and reveal are fast at the peak).
- Whether the gesture fits the line.
- Ricardo approves each gesture once, from the demo reel and the key-pose sheet. After that, videos only combine approved gestures.

## Next

- More gestures as stories need them. For hard ones, Ricardo can film himself and the key poses are traced from frames.
- Profile and back views. Everything is three-quarter today.
