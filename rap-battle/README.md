# Destruction vs Digestion

An animated rap battle in four rounds, built as one self-contained web page:
`destruction-vs-digestion.html`. Open it in a browser; it needs no server and no network.

- **The god's rounds (1 and 3)** are storm-lit divine scenes: a violet cat god of destruction with an
  aura, a destruction orb, lightning and visions. Floating comic panels show what he is mocking.
- **The cat's rounds (2 and Final)** play out panel by panel on a Sunday-funnies newspaper page, with
  the lyrics in thought balloons.
- The characters are original designs drawn in code. This is an unofficial fan-made parody, and the
  lyrics were supplied by the requester.

## Watching

Press play. A procedural soundtrack is built in (orchestral for the god, jazz and funk for the cat).

| Key | Action |
| --- | --- |
| Space | Play / pause (during tap sync: mark the next line) |
| ← / → | Previous / next line (during tap sync: undo / tap) |
| M | Soundtrack on / off |
| C | Captions on / off |
| F | Fullscreen |

## Using your own song

1. **Load song** and pick an audio file. The lyrics stretch evenly across the song.
2. For exact timing, open **Tap sync**, press **Start tapping**, then press Space the moment each line
   begins. The timings are saved in your browser. **Copy timings** and **Paste timings** move them
   between browsers.

## Editing

The page is generated from `src/`:

| File | Contents |
| --- | --- |
| `core.js` | tweens, camera, particles, text measuring |
| `audio.js` | Web Audio soundtrack styles and sound effects |
| `art-god.js` | the god rig (poses, expressions, orb) and divine props |
| `art-comic.js` | the comic cast and props |
| `panels.js` | comic panel backgrounds, balloons and the panel builder |
| `scenes.js` | title, round cards, arena, comic page and ending scenes |
| `script.js` | the timeline: every lyric line and how it is staged |
| `main.js` | the player, controls, song loading and tap sync |

Rebuild after editing:

```sh
python3 rap-battle/build.py
```

Fonts: Cinzel, Comic Neue and Bangers, under the SIL Open Font License 1.1 (see `src/fonts/`).
