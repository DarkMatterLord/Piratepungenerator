# Destruction vs Digestion

An animated music video for a rap battle in four rounds. It is one web page,
`destruction-vs-digestion.html`, that plays the song `song.mp3` from the same folder. Keep the two
files together and open the page in a browser; it needs no server and no network.

- **The god's rounds (1 and 3)** are storm-lit divine scenes: a violet cat god of destruction with an
  aura, a destruction orb, lightning and visions. Floating comic panels show what he is mocking.
- **The cat's rounds (2 and Final)** play out panel by panel on a Sunday-funnies newspaper page, with
  the lyrics in thought balloons.
- The characters are original designs drawn in code. This is an unofficial fan-made parody, and the
  lyrics were supplied by the requester.

## Watching

Press play. The song is the soundtrack, and every line, comic panel and highlighted word is timed to
the vocals (the measured times live in `src/sync.js`). If `song.mp3` is missing, the page falls back
to a synthesized score with estimated timing.

| Key | Action |
| --- | --- |
| Space | Play / pause |
| ← / → | Previous / next line |
| M | Music on / off |
| X | Sound effects on / off (thunder, pops and so on; off by default over the song) |
| C | Captions on / off |
| F | Fullscreen |

## Retiming, or using another recording

**Timing** opens a row of tools:

- **Start tapping** restarts the song; press Space the moment each line begins to retime it by hand.
  Lines you do not reach keep their measured times. **Reset timings** goes back to the built-in ones.
- **Copy timings** and **Paste timings** move hand-tapped timings between browsers.
- **Other audio file** plays a different recording instead. Its lines stretch evenly across the
  audio until you tap them in.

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
| `sync.js` | when each line and word is sung in `song.mp3` (generated; see below) |
| `main.js` | the player: clock, controls, song playback and hand timing |

Rebuild after editing:

```sh
python3 rap-battle/build.py
```

`sync.js` holds one start time per timeline cue and one per lyric word, in seconds. The times were
measured by aligning the lyrics to the vocals with a speech-recognition model, then checked by eye
and ear. If the song changes, regenerate them or use the Timing tools in the page.

## About `song.mp3`

`song.mp3` is a constant-bitrate (256 kbps) copy of the supplied song, the same length to the
sample. The supplied file was variable-bitrate, and browsers jump to the wrong place in such files
(up to 1.7 seconds off in Chromium), which put the lyrics out of step after skipping around. To use
another recording as the built-in song, encode it the same way:

```sh
ffmpeg -i original.mp3 -map 0:a -c:a libmp3lame -b:a 256k song.mp3
```

A browser can only jump around in the song if the host can send any part of the file on request.
Where a host cannot, the page fetches the whole file into memory once and plays it from there.

Fonts: Cinzel, Comic Neue and Bangers, under the SIL Open Font License 1.1 (see `src/fonts/`).
