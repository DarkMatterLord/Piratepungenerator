# Mabel Pines vs Pinkie Pie — rap battle music video

A 7:17 lyric-synced, fully code-generated music video for the supplied song.

`Mabel_vs_Pinkie_Rap_Battle_720p.mp4` is a compact 720p copy of the finished video (the master render is 1080p).

Every character on screen is a **puppet rig drawn and animated in code** (`chars/*.py`): vector shapes generated in
Python, rasterised once per body part, then posed frame by frame (bones, expressions, blinking, lip-sync from the
word timings). The reference artwork was used for design reference only — no pixels from it are in the video or
in this folder.

## Layout

| Path | What it is |
| --- | --- |
| `chars/` | The cast: Mabel, Pinkie and 19 supporting rigs (`ponybase.py` / `ponyparts.py` are the shared pony kit) |
| `rig.py`, `anim.py` | Rig system (parts, bones, variants, anchors) and procedural animation / lip-sync |
| `engine.py`, `kit.py`, `base.py` | Frame compositor, effects and text kit, shot helpers |
| `r1.py` … `r4.py` | One function per lyric line: Round 1, Round 2, Round 3, Final Round + outro |
| `shots.py`, `render.py`, `render_all.sh` | Timeline assembly and rendering |
| `data/timing.json` | Word-level lyric timings; `data/audio_feat.json` beat / energy track |
| `scenes/`, `props/` | Code-generated backgrounds (`make_scenes.py`) and prop art |
| `emoji/`, `fonts/` | Emoji prop graphics and display fonts (see credits) |

## Rendering

Needs Python 3 with `numpy`, `opencv-python`, `Pillow`; `ffmpeg`; Node with `@resvg/resvg-js` (`npm install`).
Put the song at `../audio/song.mp3` (it is not stored in this folder), then:

```
python3 render.py still 120.5 frame.png      # one frame
python3 check.py                             # smoke-test every shot
./render_all.sh ../out/final 18 medium       # full video (RS=1.5 for 1080p)
```

## Credits

* Emoji graphics: [Twemoji](https://github.com/jdecked/twemoji) © Twitter, Inc and other contributors, licensed
  under CC-BY 4.0.
* Fonts: Bangers, Luckiest Guy, Anton, Permanent Marker, Bungee (Google Fonts, OFL / Apache 2.0), DejaVu Sans.
* Fan-made parody. Gravity Falls © Disney. My Little Pony © Hasbro.
