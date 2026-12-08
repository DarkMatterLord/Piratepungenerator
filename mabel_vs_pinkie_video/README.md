# Mabel Pines vs Pinkie Pie — rap battle music video

A 7:17 lyric-synced, fully code-generated music video for the supplied song, in **two editions** that share the
same shots, timing, backgrounds, effects and captions and differ only in how the characters are made:

| Edition | Characters | Render with |
| --- | --- | --- |
| **Rig edition** (default) | Puppet rigs **drawn and animated in code** (`chars/*.py`): vector shapes generated in Python, rasterised once per body part, then posed frame by frame (bones, expressions, blinking, lip-sync from the word timings). The reference artwork was used for design reference only; no pixels from it are in this edition. | `./render_all.sh out` |
| **Paper cutout edition** | The **supplied pictures themselves** (`cutouts/*.png`), each snipped into a paper puppet by a hand-written description (`cuts/*.py`). Mabel, Pinkie, Dipper, Cool Dipper, Bill, Waddles, the gnomes, Maud, Cranky, Rainbow Dash and Twilight are fully jointed: upper arms, forearms, hands, thighs and shins (or all four pony legs, knees included) are separate pieces pinned together with brass fasteners, so they really act: they walk, trot and run in and out, sit, kneel, crouch, bow, leap, point, grab, hug, shrug, cower, flex, dance and turn round (the paper is flipped over). Heads, hair and tails bend, paper eyelids blink, paper eyebrows, blush, tears, sweat drops, sparkles and heart / star / spiral eyes are stuck on for some fifty expressions, and the mouth is a swappable paper piece that is resized, bent into a frown (the teeth stay on top), swapped for a drawn shape or replaced by a lip line for lip-sync. The rest of the walk-on cast (Stan, Ford, Robbie, Cheese, Fluttershy, Rarity, Starlight, Matilda, Gummy, Spike) are simpler bend-and-sway puppets with the same faces, expressions and flips. | `STYLE=cutout ./render_all.sh out_cutout` |

The cutout edition adds its own staging on top of the shared shots: characters are snipped out of a notebook page by
scissors, lowered on threads, popped up on rods, hang on threads when they fly, shots change with a page turn, hits
throw paper scraps, the Pinkie clones unfold like a chain of paper dolls, and everything gets a paper edge, a lifted
shadow, stop-motion wobble and paper grain.

It also has its own acting. Every lyric shot gives the two leads a sequence of body poses and expressions timed to
the words (`kit.seq(u, 'think', t_word, 'point', ...)`, `emo=...`), entrances and exits on foot (`enter='walk'`,
`'trot'`, `'run'`), paper-flip turn-arounds (`kit.turn`, `kit.flipflop`) and dance cycles on the beat (`kit.dance`).
Poses are written as aims (which way each limb segment points) in `cutpose.py`; a small solver turns them into joint
angles, keeps feet, hooves, knees or the seat on the ground and blends between poses, so one pose library works for
every jointed puppet, human or pony. A shot that asks for nothing still gets a rap-gesture cycle, weight shifts and an
attitude that follows the emotion.

Three characters (Maud Pie, Starlight Glimmer, Cheese Sandwich) had no supplied picture; their cutouts are printed
from the code-drawn versions. Applejack joined the cast later, also without a picture: she is drawn in code on the
shared pony kit (`chars/applejack.py`) and stands with the rest of Pinkie's friends (Twilight, Rainbow Dash, Rarity,
Fluttershy and Spike) in every scene that shows them. A character with no cutout is shown as its code-drawn rig in
the cutout edition too.

## Layout

| Path | What it is |
| --- | --- |
| `chars/` | The cast: Mabel, Pinkie and 20 supporting rigs (`ponybase.py` / `ponyparts.py` are the shared pony kit) |
| `rig.py`, `anim.py` | Rig system (parts, bones, variants, anchors) and procedural animation / lip-sync |
| `cutouts/`, `cuts/` | Cutout edition: the supplied pictures and one puppet description per character (`cuts/AUTHORING.md` explains the format) |
| `cut.py`, `cutanim.py`, `paper.py` | Cutout puppet engine (pieces, soft zones, eyelids, mouth swap), expressions and legacy acting, and the paper-craft look and effects |
| `cutpose.py`, `faces.py` | Full-body acting for jointed puppets (pose library, aim solver, grounding, gaits, gestures) and the stuck-on face extras (brows, blush, tears, symbol eyes, drawn mouths) |
| `cuttool.py` | Authoring helper for cutout puppets: coordinate grids, mask overlays, pose / face test sheets |
| `engine.py`, `kit.py`, `base.py` | Frame compositor, effects and text kit, shot helpers |
| `r1.py` … `r4.py` | One function per lyric line: Round 1, Round 2, Round 3, Final Round + outro |
| `shots.py`, `render.py`, `render_all.sh` | Timeline assembly and rendering |
| `data/timing.json` | Word-level lyric timings; `data/audio_feat.json` beat / energy track |
| `scenes/`, `props/` | Code-generated backgrounds (`make_scenes.py`) and prop art |
| `emoji/`, `fonts/` | Emoji prop graphics and display fonts (see credits) |
| `tools/` | Helpers: emoji import; puppet review sheets (`sheet.py` poses, `strip.py` motion strips, `emos.py` expressions, `pieces.py`, `posedbg.py`, `basezoom.py`, `gridzoom.py`); and `prep_*.py`, which tidied the supplied pictures for the cutout edition (removed the stray line on Mabel's cheek, restored Twilight's lost outline, cleaned Bill's fringe); they read the original pictures from `../refs` |
| `Mabel_vs_Pinkie_Rap_Battle_720p.mp4` | The rig edition, 720p |
| `Mabel_vs_Pinkie_Rap_Battle_Cutout_720p.mp4` | The paper cutout edition, 720p (rendered before Applejack joined the cast) |

## Rendering

Needs Python 3 with `numpy`, `opencv-python`, `Pillow`; `ffmpeg`; Node with `@resvg/resvg-js` (`npm install`).
Put the song at `../audio/song.mp3` (it is not stored in this folder), then:

```
python3 render.py still 120.5 frame.png      # one frame
python3 check.py                             # smoke-test every shot
./render_all.sh ../out/final 18 medium       # full video (RS=1.5 for 1080p)

STYLE=cutout python3 render.py still 120.5 frame.png          # the same frame, cutout edition
STYLE=cutout RS=1.5 ./render_all.sh ../out/cutout 18 medium   # full cutout edition at 1080p
python3 cuttool.py sheet pinkie sheet.png                     # test sheet of one cutout puppet
python3 cuttool.py rev pinkie rev.png                         # compact review: joints overlay + poses + faces
python3 tools/sheet.py mabel poses.png stand sit kneel point cheer sad   # pose sheet of a jointed puppet
python3 tools/strip.py pinkie trot.png trot                   # motion strip (walk / trot / run / rap / bounce)
python3 tools/emos.py mabel faces.png                         # every expression
```

## Credits

* Emoji graphics: [Twemoji](https://github.com/jdecked/twemoji) © Twitter, Inc and other contributors, licensed
  under CC-BY 4.0.
* Fonts: Bangers, Luckiest Guy, Anton, Permanent Marker, Bungee (Google Fonts, OFL / Apache 2.0), DejaVu Sans.
* Fan-made parody. Gravity Falls © Disney. My Little Pony © Hasbro.
