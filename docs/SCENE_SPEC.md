# Scene format (draft for phase 1)

Status: proposal, not built. Today `content/<slug>/script.json` only drives narration and the scenes live in code. Phase 1 moves the rest here and makes `src/short.html` a generic player.

## One record per scene

```json
{
  "n": 2,
  "line": { "pt": "Estava a resolver um problema que eles não tinham.", "en": "I was solving a problem they did not have." },
  "captions": {
    "pt": ["Estava a resolver um problema", "*que eles não tinham.*"],
    "en": ["I was solving a problem", "*they did not have.*"]
  },
  "staging": "front",
  "screen": { "prop": "letter-card", "args": { "letter": "A", "solved": true } },
  "props": [ { "prop": "thought-cloud", "from": "audience", "at": 0.45, "args": { "letter": "B", "question": true } } ],
  "cast": {
    "presenter": [ { "at": 0.15, "pose": "point-low" }, { "at": 0.5, "pose": "neck", "ease": "over" } ],
    "audience-1": [ { "at": 0, "pose": "chin", "drift": "doze" } ],
    "audience-2": [ { "at": 0.1, "pose": "cross" }, { "at": 0.4, "pose": "cross", "with": { "yawn": 1 } } ],
    "audience-3": [ { "at": 0, "pose": "phone" } ]
  },
  "music": "doubt",
  "cut": "none"
}
```

Rules that make it language independent:

- Every `at` is a fraction of the line's measured length, never seconds. Values below 0 or above 1 reach into the pause before or after the line.
- Captions are chunks shown one at a time, timed by character count across the line. `*...*` marks the highlight.
- Text shown inside a scene (chips, labels) lives in the record per language, never in the drawing.

## How a video opens and ends

- The first scene states the problem the video answers (Ricardo's rule, 2027-01-01), on a separator (his word, same day): `"sep": true` on that scene, with `"staging": "blank"` and no cast. The line is narrated over the separator and its caption pieces (`captions`, with `*...*` for the highlight) come up one under the other as they are said, and stay; the first piece is there from the first frame. The type is sized to the longest piece, so write pieces of similar length. Label, monogram and look are one fixed piece in `src/film.html`; `"sep": {"theme": "paper"}` or `"film"` shows the two other looks that were drawn for his choice. It leaves in the cut to scene 2. A record without `sep` plays as before.
- `"outro": { "card": "nbp", "secs": 5, "hook": { "pt": "A tua equipa *não prende a sala?*", "en": "..." } }` at the top of the record adds the NBP card after the last scene, for that many seconds, under the music alone. `hook` is the message of that video, tied to what the video is about (`*...*` is the highlight); without it the sentence on what NBP helps to do becomes the headline. The rest of the card is one fixed piece in `src/film.html` (monogram, that sentence, the three services, address, QR code), in Portuguese or English by the language of the render, upright or landscape by the format. Its fonts come from `npm install` (`@fontsource-variable/archivo`, `@fontsource/jetbrains-mono`). A record without `outro` plays as before.
- `build/meta.json` carries `outro`, the second at which the card starts; `scripts/contact_sheet.py` adds two frames of it to the sheet.

## Libraries the records point at

| Library | In the pilot | Needed soon |
|---|---|---|
| Stagings | `front` (screen, presenter, audience in the foreground), `side` (presenter facing clients across a table), `end-card` | close-up, full-screen chart, text card, outdoors |
| Cast | presenter and three clients, each with skin, hair, clothes | 8 to 10 people so videos do not share a cast |
| Poses | see docs/MOTION.md | grows with each story |
| Props | chart, letter card, dark screen, three flip cards, clock chip, calendar chip, thought cloud, speech bubbles, ice wall, pointer, notepad, phone, mountain | 20 to 30 small animated metaphors |
| Music moods | sections written for this short | lively, intense, serious, celebration |

## Channel profile (one file per channel)

```json
{
  "name": "to be decided",
  "language": "pt-PT",
  "palette": { "bg": "#F1E8DA", "ink": "#22304A", "accent": "#D9654B", "second": "#E3B55A", "third": "#3F7F74" },
  "fonts": { "caption": "Fraunces 900", "ui": "Inter 700" },
  "voices": { "female": "raquel", "male": "duarte" },
  "cast": ["presenter-1", "client-1", "client-2", "client-3"],
  "captions": { "size": 76, "position": "top", "max_lines": 4 },
  "credits": []
}
```

## Acceptance test for phase 1

The pilot short rendered from records alone matches v3 frame for frame at the middle of every line, in both languages, and `render.js check` reports the same flags.
