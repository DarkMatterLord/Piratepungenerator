# ERROR SANS VS. CYN — rap battle music video

A 7 min 22 s animated music video for the supplied track, built entirely in code:
every frame is drawn on an HTML canvas, pushed through a WebGL "broken display" pass,
captured with headless Chromium and encoded with ffmpeg.

**Finished video:** `out/error_sans_vs_cyn.mp4` (1280×720, 24 fps)

![overview](out/overview.jpg)

## The cast

All characters are vector rigs drawn in code (`src/sans.js`, `src/cyn.js`), modelled on the
supplied reference images: Error Sans, Fresh, Blueberry (Underswap Sans), Blueberror and
Cyn / the Absolute Solver, plus classic Sans, N, Uzi and worker/maid drones for the story beats.

![models](out/model_sheet.jpg)

## The arc

| Time (video) | Section | Look |
|---|---|---|
| 0:00 | Title card — the white void against the black one | |
| 0:04 | **Round 1 — Error Sans** | the Anti-Void: white, blue strings, glitch chips, shouting block captions |
| 1:37 | **Round 2 — Cyn** | black void, amber HUD, captions typed like a terminal; she never raises her voice |
| 3:01 | She pokes his forehead. He crashes. | cascade of error windows, "System failure." |
| 3:09 | **Round 3 — Error Sans, rebooted** | panic turning into rage; the white cracks red; a ring of blasters |
| 4:48 | **Round 4 — Cyn** | the white shrinks to an island; the Blueberry / Blueberror story told back to him |
| 6:37 | Translate. Rotate. Scale. Edit. | the Solver takes hold of the rig itself |
| 7:07 | LET ME IN. ×3 | the picture destroys itself, then silence |
| 7:16 | "...Knock knock." | two eyes in the dark; one of them turns into a yellow X |

White is his, black is hers. Every round the black holds more of the frame: a seam, a void,
an island, a plate, a doorway, a sliver, nothing.

## Layout

```
assets/audio    the track
assets/fonts    open-licensed display fonts (woff2)
data/           lyrics.json (per-word timings + stage directions), features.json (audio envelopes + beat grid)
src/            the film itself
  core.js       timeline, maths, audio-reactive helpers
  post.js       WebGL pass: RGB split, block glitch, scanlines, halation, grain
  draw.js       drawing primitives
  sans.js       the skeleton rig and its five skins (error, classic, fresh, berry, berror)
  cyn.js        Cyn, her tentacles and eye glyphs, the drones
  props.js      voids, strings, HUD, set pieces
  captions.js   word-synced lyrics (one lettering style per voice) + stage-direction tags
  shots_a..d.js the shot list: title + R1, R2, R3, R4 + ending
tools/
  lyrics.txt, align.py, fix_lyrics.py   lyric sheet -> per-word timings (from speech-recognition timestamps)
  audio_features.py                     envelopes + beat grid
  make_audio.py                         title pre-roll + song + tail
  render.js                             frame renderer / contact sheets
  model_sheet.js                        the character sheet above
```

## Re-rendering

Needs Node with Playwright (Chromium), ffmpeg, and Python 3 with numpy/scipy.

```bash
python3 tools/make_audio.py assets/audio/song.mp3 out/audio_full.wav
node tools/render.js --out out/master.mp4 --scale 0.6666667 --workers 4 --crf 14 --preset veryfast --grain 0.5
# two-pass to stay under GitHub's 100 MB file limit
ffmpeg -i out/master.mp4 -c:v libx264 -preset medium -b:v 1620k -aq-mode 3 -pix_fmt yuv420p -pass 1 -an -f null /dev/null
ffmpeg -i out/master.mp4 -i out/audio_full.wav -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 1620k -aq-mode 3 \
       -pix_fmt yuv420p -pass 2 -c:a aac -b:a 128k -movflags +faststart -shortest out/error_sans_vs_cyn.mp4

# review helpers (times are song seconds)
node tools/render.js --sheet sheet.jpg --times "30,120,200,300,425" --scale 0.4
node tools/render.js --seq strip.jpg --from 423.9 --to 426.9 --step 0.125
```

`--scale 1` renders 1920×1080. Rendering is deterministic: any frame can be rendered on its own.

## Notes

Fan work. Error Sans and Fresh Sans (Lover of Piggies / CQ), Underswap and its derivatives,
Undertale (Toby Fox) and Murder Drones (Liam Vickers / Glitch Productions) belong to their
respective creators. The song and lyrics were supplied by the project owner. No reference art appears in
the video; it was used only as a design guide for the rigs.
