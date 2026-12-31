---
name: rigged-character-motion
description: Use when animating stylised characters in an HTML/SVG scene film: an arm rig with fixed bones, a reusable gesture library, gestures timed to narration, and automatic motion checks.
---

# Rigged character motion for scene films

You see still frames, never motion. So movement is built from parts that are judged once by a person and then reused, with mechanical checks in between. Use with `html-scene-film-render` (every scene exposes `window.seek(t)`).

## Character design that survives animation

- Stylise. Tall head on a column body, tapered legs, tube arms, flat colour, three-quarter view. Arms that bend as a whole are forgiving; attempts at realistic shoulders, elbows and hands drawn in SVG were rejected twice.
- Draw every figure facing left and mirror with a negative x scale. Give hand positions in the figure's own space so poses work mirrored.
- Face channels: brows (height and tilt), eyelids, pupils, mouth curve, mouth open. Small eyes with a lid line read as adult; big round eyes read as a child.
- Give each person a distinct silhouette: hair shape, glasses, beard, clothes.
- Outline the hands slightly so they read when they pass over skin or a same-colour sleeve.

## Rig

- Two bones per arm of fixed, equal length. Solve the elbow from shoulder and hand target (circle intersection). Clamp targets just inside full reach.
- Interpolate hand targets in polar form around the shoulder, taking the short way round. Hands then travel on arcs.
- Pick the elbow side per key pose with a rule (lower, and away from the body). When the side changes between two poses, interpolate a signed factor from -1 to 1 so the elbow swings through the arm line. In 2D that looks like foreshortening. Do not let it flip in one frame.
- For a short anticipation pose, keep the elbow side of the pose before it.
- Draw the far arm over the torso and under the head, the near arm over everything. An arm drawn behind the torso disappears when it crosses the body.
- Follow-through: evaluate the head a few hundredths of a second behind the body.
- Things held in a hand (pointer, notepad, phone) are children of the hand with an opacity channel.

## Gestures

Structure of every gesture: rest, anticipation (a small move the other way), action, about 7% overshoot, settle, hold, return to rest.

- The action must ease in as well as out. An ease that starts at full speed looks like a snap and shows up as a huge acceleration in the checks.
- Give big moves more time. A hand that crosses most of the body in under half a second is at the limit.
- One main gesture per narration line, with holds between gestures. Nothing moves without a reason; breathing bob and irregular blinks are enough for idle.
- Name every pose and keep it in one library. Build a demo reel (about 2.5 s per gesture, name on screen) and a key-pose sheet (five moments per gesture). The person approves each gesture once.
- Useful base set: point, shrug, hand on the back of the neck, cross arms, lean in to listen, reveal. Then stop, ask, take notes, give, chin on hand, phone, hands up, clap.
- For a hard gesture, ask the person to film it and trace the key poses from frames.

## Timing to narration

- Each line has an intent (confident, in doubt, listening, reveal) that picks the gesture.
- Key times are fractions of the line's measured length, including values a little below 0 or above 1 for the pauses. The same gesture then lands on the same word in every language.
- Talking mouths for characters who "speak" without a voice: a fast open and close oscillation inside the window.

## Automatic checks

Have `seek` return, per character and arm, the elbow and hand positions and whether the target was out of reach. Sample every frame and report:

- peak hand speed, and the time it happens;
- elbow jump: how much further the elbow moved than the hand in one frame;
- frames out of reach;
- bone length, which must never exceed the bone.

Starting thresholds in rig units at 30 fps: flag hand speed above 2800 per second and elbow jump above 14. Do not compare across cuts. Fix flags (usually by giving the move more time) or name the ones you leave.

Then look at a contact sheet of the key poses. Typical finds: a hand hidden behind the body, a hand the same colour as what is behind it, a prop crossed by a bubble, a label overlapping a subtitle.

## Reporting

Say that you checked poses and numbers, not motion. Name the gestures that are fast at the peak and the transit frames that look odd (for example an arm passing straight out to the side on the way back from the head), so the person knows where to look.
