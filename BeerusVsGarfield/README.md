# Beerus vs Garfield — animated rap battle

A 6½-minute narrative animation synced to the rap battle track, drawn entirely in code (Canvas 2D, no images, no libraries).

- **Beerus's rounds (1 and 3)** are cinematic anime: palace, cosmos, wasteland, auras, hakai.
- **Garfield's rounds (2 and 4)** are newspaper comic strips: three-panel gags, thought bubbles, Ben-Day dots, sound effects.

## Run it

Serve this folder with any static server and open `index.html`:

```
cd BeerusVsGarfield
python3 -m http.server 8000
```

The song is not committed to the repository. Put the track at `audio/battle.mp3` (6:31). Without it the animation still plays, silently, on a wall clock.

Controls: space = play/pause, ← → = seek 5 s, 1–4 = jump to a round, F = full screen. `index.html?t=120` renders a single still frame.

## Layout

| File | What it is |
| --- | --- |
| `js/timing.js` | Generated lyric timing: every line and word, beat grid, vocal loudness envelope |
| `js/show.js` | Timeline engine. Every frame is a pure function of song time, so seeking is exact |
| `js/beerus.js`, `js/dbcast.js` | Beerus rig (poses, expressions, lip-sync) and the supporting Dragon Ball cast |
| `js/garfield.js` | Garfield rig, Odie, Jon, Nermal, Pooky and the props |
| `js/fx.js`, `js/bkit.js`, `js/captions.js` | Cosmic effects, Beerus scene kit, kinetic lyric captions |
| `js/comic.js` | Comic-strip layer: page, panels, bubbles with word-by-word reveal, sound effects, panel camera |
| `js/scenes_r1.js` … `js/scenes_r4.js` | The four rounds |
| `fonts/` | Self-hosted fonts (Cinzel, Cinzel Decorative, Bangers, Comic Neue, Anton) under the SIL Open Font License; licence texts in `fonts/licenses/` |

This is a fan parody. Beerus and the Dragon Ball characters belong to Akira Toriyama / Toei Animation; Garfield and friends belong to Jim Davis / Paws, Inc.
