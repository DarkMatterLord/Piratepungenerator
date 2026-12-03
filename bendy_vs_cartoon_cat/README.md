# BENDY VS. CARTOON CAT — rap battle music video

A 5 min 55 s animated music video for the supplied track, built entirely in code:
every frame is drawn on an HTML canvas, pushed through a WebGL "film / tape" pass,
captured with headless Chromium and encoded with ffmpeg.

**Finished video:** `out/bendy_vs_cartoon_cat.mp4` (1280×720, 24 fps)

![overview](out/overview.jpg)

## The arc

| Time (video) | Section | Look |
|---|---|---|
| 0:00 | Projector start-up, countdown leader, title card | 4:3 nitrate, synthesized projector audio |
| 0:09 | **Round 1 — Bendy, the Dancing Demon** | warm sepia rubber-hose cartoon |
| 1:18 | **Round 2 — "Felix"** | cold silver; his shadow lags, captions occasionally mirror, the disguise slips for single frames |
| 2:34 | The piano dies — Bendy melts, the 4:3 gate tears open to widescreen | |
| 2:37 | **Round 3 — the Ink Demon** | amber on black, ink, silhouettes, machine-heartbeat camera |
| 3:54 | Felix's gloves stretch, the neck elongates, the grin splits | film turns into tape |
| 4:02 | **Final Round — Cartoon Cat** | green-grey found-footage / CCTV, only red survives |
| 5:36 | The projector switches off. Two grins in the dark. | |

The first half is deliberately only *off*; the second half drops the cartoon framing
altogether (aspect ratio, palette, lettering and camera language all change with each reveal).

## Layout

```
assets/ref      the reference images as supplied
assets/img      keyed / cropped sprites (tools/prep_assets.py)
assets/audio    the track
assets/fonts    open-licensed display fonts (woff2)
data/           lyrics.json (per-word timings), features.json (audio envelopes + beat grid)
src/            the film itself
  core.js       timeline, maths, audio-reactive helpers, palettes
  post.js       WebGL pass: grain, scratches, gate, duotone, halation, VHS, glitch
  draw.js       drawing primitives (stage, ink, grins, eyes, claws)
  puppets.js    Bendy, Felix, the Ink Demon, Cartoon Cat rigs
  props.js      set pieces
  captions.js   word-synced lyrics, one lettering style per round
  shots_a..d.js the shot list: pre-roll + R1, R2, R3, R4 + ending
tools/
  align.py, audio_features.py   lyric alignment + audio analysis
  make_audio.py                 projector pre-roll + song + tail
  render.js                     frame renderer / contact sheets
```

## Re-rendering

Needs Node with Playwright (Chromium), ffmpeg, and Python 3 with numpy/scipy/Pillow.

```bash
python3 tools/make_audio.py assets/audio/song.mp3 out/audio_full.wav
node tools/render.js --out out/master.mp4 --scale 0.6666667 --workers 4 --crf 14 --preset veryfast --grain 0.5
# two-pass to stay under GitHub's 100 MB file limit (use -crf 23 instead for a ~210 MB higher-quality file)
ffmpeg -i out/master.mp4 -c:v libx264 -preset medium -b:v 1950k -aq-mode 3 -pix_fmt yuv420p -pass 1 -an -f null /dev/null
ffmpeg -i out/master.mp4 -i out/audio_full.wav -map 0:v -map 1:a -c:v libx264 -preset slow -b:v 1950k -aq-mode 3 \
       -pix_fmt yuv420p -pass 2 -c:a aac -b:a 128k -movflags +faststart -shortest out/bendy_vs_cartoon_cat.mp4

# review helpers (times are song seconds)
node tools/render.js --sheet sheet.jpg --times "30,95,160,250,340" --scale 0.4
node tools/render.js --seq strip.jpg --from 147.4 --to 150.4 --step 0.125
```

`--scale 1` renders 1920×1080. Rendering is deterministic: any frame can be rendered on its own.

## Notes

Fan work. Bendy and the Ink Demon, Felix the Cat and Cartoon Cat belong to their respective
owners; the character art in `assets/ref` and the track in `assets/audio` were supplied for this video.
