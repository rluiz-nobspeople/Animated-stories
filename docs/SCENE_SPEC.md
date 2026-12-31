# Scene format

Status: built in phase 1 (2026-12-31). `content/<slug>/script.json` is the whole video: narration, captions, staging, who does what, props, music. `src/short.html` is a generic player that reads it. A new video is a new `script.json`; code changes only when a video needs a new library piece.

The pilot, `content/perdi-a-sala/script.json`, is the worked example for everything below.

## The file

```json
{
  "slug": "perdi-a-sala",
  "title": { "pt": "...", "en": "..." },
  "source": { "title": "...", "author": "...", "url": "...", "published": "..." },
  "voices_used": { "pt": "duarte", "en": "fable" },
  "cast": [ { "role": "presenter", "character": "teal-wavy" }, { "role": "client-1", "character": "coral-bob" } ],
  "scenes": [ ... ]
}
```

`cast` gives every role in the story a character from the library. The order matters: each staging seats the cast in this order (the first role is the lead).

## One record per scene

```json
{
  "n": 2,
  "sees": "Screen shows A solved, audience thinks B?",
  "line": { "pt": "Estava a resolver um problema que eles não tinham.", "en": "I was solving a problem they did not have." },
  "captions": {
    "pt": ["Estava a resolver um problema", "*que eles não tinham.*"],
    "en": ["I was solving a problem", "*they did not have.*"]
  },
  "staging": "front",
  "cut": "none",
  "music": "doubt",
  "screen": [ { "prop": "letter-card", "args": { "letter": "A", "solved": true } } ],
  "props": [
    { "keep": "clock" },
    { "prop": "thought-cloud", "where": "audience", "at": 0.45, "until": "out-0.2", "args": { "letter": "B", "question": true } }
  ],
  "cast": {
    "presenter": [
      { "at": 0.15, "pose": "hold" },
      { "at": 0.5, "pose": "neck", "ease": "over" },
      { "at": 0.55, "motion": "rub" }
    ],
    "client-2": [ { "at": 0.1, "pose": "hold" }, { "at": 0.4, "pose": "yawn", "hold": 0.85 } ]
  }
}
```

| Field | Meaning |
|---|---|
| `n` | Scene number, counting from 1. One scene is one narration line |
| `sees` | One sentence for humans: what the viewer sees. The player ignores it |
| `line` | What the narrator says, per language. `src/voice.py` reads this |
| `captions` | Chunks shown one at a time, per language. `*...*` marks the highlight |
| `staging` | The set, from the library |
| `cut` | How the scene comes in: `open` (the staging's pieces enter, for a first scene), `none` (carries on), `fade` (a short flash and a whoosh) |
| `music` | The mood, from the library. A new section starts whenever the mood changes |
| `screen` | Props shown on the staging's screen, if it has one |
| `props` | Every other prop |
| `cast` | Per role: poses and motions, in time order |

## Time

One rule makes a scene render in any language: **times are fractions of the narration line's measured length, never seconds.**

- A number is a fraction of this scene's line: `0` is its first sound, `1` its last. Below 0 and above 1 reach into the pause before and after.
- `"in"` and `"out"` are the cut into the scene and the cut out of it, for things that belong to the cut and not to a word.
- `"in+0.15"`, `"out-0.2"`: a cut with a short offset. These are the only seconds in a record. Use them for a stagger of a fraction of a second, never to place something on a word.

How long a transition takes (a pop, a fade, a card turning) is a property of the block, in seconds, and is not written in the record.

## Cast entries

Each role has one list per scene. An entry is a pose, or starts or stops a motion.

| Entry | Meaning |
|---|---|
| `{ "at": 0.14, "pose": "point", "ease": "over" }` | The pose lands at `at`. The move starts at the entry before. `ease`: `io` (default), `over` (overshoots and settles), `out`, `back` |
| `"hold": 0.58` on a pose | Stays in the pose until then |
| `"with": { "lean": 2 }` on a pose | Changes single channels of the pose (channels are listed in `src/rig.js`, `REST`) |
| `{ "at": 0.15, "pose": "hold" }` | Stays as they were until `at`. Needed when a pose from the scene before is held into this one |
| `{ "pose": "chin" }`, no `at` | Only as a character's very first entry: the pose they have had since the film began |
| `"motion": "sway"` on a pose | The motion runs while the pose is held (from `at` to `hold`), or until stopped if there is no `hold` |
| `{ "at": 0.6, "until": 0.86, "motion": "write" }` | A motion over a stretch of this line |
| `{ "at": 0.8, "motion": "sweat" }` ... `{ "at": 0.3, "stop": "sweat" }` | A motion that runs across scenes: started in one, stopped in a later one |
| `{ "at": 0.4, "full": "doze" }` | For motions that build up: the moment they are at full strength |

A pose marked as layered in the library (`yawn`, `ready`, `sink`...) is put on top of the pose before it; any other pose starts from rest.

## Prop entries

| Entry | Meaning |
|---|---|
| `{ "prop": "chart" }` | Declares a prop. It starts at `at` (default `"in"`) |
| `"id": "question"` | A name, needed when a scene has two of the same prop or a later scene keeps it. Default: the prop's name |
| `"until": 0.5` | When it leaves |
| `"where": "audience"` | A place in the staging other than the prop's usual one |
| `"from": "client-1"` | For speech bubbles: whose bubble it is |
| `"args": { ... }` | What the prop shows. Per prop, see `src/library/props.js` |
| `"text": { "pt": "2 dias", "en": "2 days" }` | Text drawn in the prop, per language. Text never lives in the drawing |
| `"events": [ { "at": 0.45, "do": "flip" } ]` | Things the prop does at a moment: `flip`, `show`, `crack` (with `until` and `to`), `shatter`, `flag` |
| `{ "keep": "ice", "events": [ ... ] }` | The prop from an earlier scene is still here, in the state it was left in. May add events or an `until` |

A prop is visible only in the scenes that declare or keep it.

## Captions

Chunks are shown one at a time, timed by character count across the line. On a staging of the `card` kind (the end card) all chunks stay, each comes in at its own time, and the highlighted chunk is the punch line:

```json
"captions": { "pt": ["Uma boa história não começa quando falas.", "*Começa quando ouves.*"], "en": ["...", "*...*"], "at": [0.02, 0.58] }
```

## The library (`src/library/`)

| Library | File | In it today |
|---|---|---|
| Stagings | `stagings.js` | `front` (screen, lead beside it, three in the front row), `side` (lead standing, three behind a table), `end-card` |
| Cast | `cast.js` | `teal-wavy`, `coral-bob`, `navy-beard`, `mustard-curls`. Each has a look and a personal rhythm (blink, talk, clap) |
| Poses | `poses.js` | Presenting: `point`, `point-low`, `neck`, `stop`. Talking: `uneasy`, `ask`, `listen`, `notes`, `warm`, `give`. Bored: `chin`, `cross`, `phone`, `table`. Won over: `wake`, `attentive`, `happy`, `hands-up`, `chest`, `clap`. Plus `rest`. Layered: `ready`, `sink`, `yawn`, `eyes-up`, `glance-up`, `say-hand`, `say-point`, `say-open` |
| Motions | `motions.js` | `sway`, `rub`, `sweat`, `tap`, `doze`, `scroll`, `nod`, `write`, `talk`, `clap` |
| Props | `props.js` | On the screen: `chart`, `letter-card`, `blackout`, `flip-cards`. Badges: `clock`, `calendar-chip`. `thought-cloud`, `speech-bubble`, `ice-wall`, `mountain` |
| Music moods | `moods.json` | `confident`, `doubt`, `stop`, `listen`, `build`, `release`, `resolve` |
| Look | `style.js` | Palette and shared filters. Becomes the channel profile in phase 3 |

Pointer, notepad and phone are pose channels (`ptr`, `pad`, `ph`), not props. Sounds belong to props: the clock, a card turning, the ice breaking, the end-card punch line and every `fade` cut emit a cue, and `src/audio.py` knows what each cue sounds like.

Needed soon: close-up, full-screen chart, text card and outdoors stagings; 8 to 10 people so videos do not share a cast; 20 to 30 small animated metaphors; lively, intense, serious and celebration moods.

## Adding a piece

- **Pose or motion**: add it to the library file, with anticipation, eased action, overshoot, settle and return, and pass `node src/render.js check` (docs/MOTION.md).
- **Prop**: an entry in `props.js` with `svg` (the drawing, placed from the staging's spot), `draw` (what moves, as a function of time) and, if it makes a sound, `cues`.
- **Staging**: an entry in `stagings.js` with its slots (where the cast stands), its spots (where props can go) and its drawing.
- **Mood**: an entry in `moods.json`.

The player stops with a plain message when a script names something the library does not have, when times are out of order, or when a language is missing.

## Channel profile (phase 3, not built)

```json
{
  "name": "to be decided",
  "language": "pt-PT",
  "palette": { "bg": "#F1E8DA", "ink": "#22304A", "accent": "#D9654B", "second": "#E3B55A", "third": "#3F7F74" },
  "fonts": { "caption": "Fraunces 900", "ui": "Inter 700" },
  "voices": { "female": "raquel", "male": "duarte" },
  "cast": ["teal-wavy", "coral-bob", "navy-beard", "mustard-curls"],
  "captions": { "size": 76, "position": "top", "max_lines": 4 },
  "credits": []
}
```

Today the palette is in `src/library/style.js` and the caption typography in the CSS of `src/short.html`.

## Acceptance test

```
node scripts/accept.js pt 1
node scripts/accept.js en 1
```

Renders the hand-coded pilot (commit `dbf4d1f`, the code behind v3) and the generic player side by side, with the line lengths v3 was rendered at, and compares the picture pixel for pixel (at the middle of every line, around every cut, and on every frame with `1`) and the motion check number for number. About five minutes per language on every frame.

Phase 1 result: Portuguese identical on all 1138 frames; English identical on 1205 of 1208, and on the other three (705 to 707) one label, "2 days later", sits a fraction of a pixel apart. That comes from the browser's font cache, not from the player: the exact size a text is drawn at can depend on which texts the page drew earlier. The test shows such a frame again in a clean browser, where the two players are identical, and lists it in the report. The note in `scripts/accept.js` has the measurements.

It stays useful as a regression test: after a change to the engine or to a library piece the pilot uses, it has to pass again.
