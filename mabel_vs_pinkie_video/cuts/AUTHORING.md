# Authoring a cutout puppet

A puppet is ONE picture (`cutouts/NAME.png`, RGBA, transparent background) plus a hand-written description
`cuts/NAME.py` that tells the engine (`cut.py`) where the joints are. The engine then lets the animation code
(`cutanim.py`) swing limbs, tilt the head, sway hair and tails, blink, change the expression with paper eyelids
and swap mouth shapes. Finished examples to imitate: `cuts/mabel.py` (human) and `cuts/pinkie.py` (pony).

All coordinates are pixels of the picture (x right, y down). Rotations are degrees, positive = clockwise on screen.

## Tools (run from the `mvp/` directory)

    python3 cuttool.py grid NAME out.png [x0 y0 x1 y1] [zoom]   picture / crop with a labelled pixel grid -> read coordinates
    python3 cuttool.py overlay NAME out.png                     your description drawn over the picture (zones, the
                                                                actual piece masks, seeds, pivots, eyes, mouth, anchors)
    python3 cuttool.py sheet NAME out.png parts 300             every part swung up and down
    python3 cuttool.py sheet NAME out.png poses 300             the stock poses (cheer, point, sad, ow, leap ...)
    python3 cuttool.py sheet NAME out.png face 300              emotions, lip shapes, blink, look
    python3 cuttool.py one NAME out.png "armL=-30,head=8;blink=1,lid=0.4" 700     one state, big
    python3 cuttool.py rev NAME out.png [cell px]               ONE compact review picture: the overlay next to the
                                                                puppet acting (all parts both ways, poses, faces)

Look at the pictures you produce (Read tool). Use `grid` with a crop + zoom to read exact coordinates around a
joint, an eye or the mouth; do not guess coordinates from the full picture.

## The description

    from cut import Cut, ell

    def build():
        R = Cut('NAME', ground=(x, y), faces=+1 or -1, kind='human' | 'pony' | 'creature', height=H)
        ...
        return R

* `ground`: the point on the floor between the feet (lowest foot y).
* `faces`: +1 if the character looks toward the right of the picture, -1 if toward the left (front view: +1).
* `height`: ground y minus the y of the top of the head / hair (thin tips such as ears, a horn or a hat point may
  stick out above). It is what the shots treat as "the character's height".

### Two kinds of moving part

**`R.piece(name, poly, pivot, seeds=[...], ...)`** - a limb cut out as its own rigid paper piece (arm, leg, tail,
wing, held object). It rotates about `pivot` and is drawn over (`z>0`, default) or under (`z<0`) the rest.
* `poly`: a GENEROUS zone: it crosses the limb at the joint and then loops widely around the limb through empty
  space (it may leave the picture: negative / too large coordinates are fine).
* `seeds`: points ON the limb's flat colours (one per differently coloured area: sleeve, hand, shoe ...). The piece
  is everything inside `poly` that is colour-connected to a seed (tolerance `tol`, default 26; a seed may be
  `(x, y, tol)`), then grown by a few px to take the limb's own outline along. So the mask hugs the limb even where
  it lies over hair or body. Without seeds the piece is simply everything inside `poly`. NEVER put a seed on
  something that is not the limb (check with `overlay`: the tinted mask must cover the limb and nothing else).
  If the limb has the same colour as the body it touches, the flood fill leaks into the body: keep `poly` tight
  along that side (the mask is clipped to `poly`).
  For a tail or mane made of many strands in a few colours, let the engine find the seeds:
  `seeds=seeds_like('NAME', poly, [(x, y), ...], step=20, tol=22)` (`from cut import seeds_like`) returns a grid of
  points inside `poly` whose colour matches the colour at one of the reference points.
* `pivot`: the joint (shoulder / hip / tail root), a little INSIDE the body so the cut edge stays hidden.
* `jr`: radius of a round patch of the piece at the pivot (use when the pivot sits on flat colour shared with the
  body, so the joint looks like a paper fastener disc rather than a straight cut). `jb`: radius of a matching
  fixed patch of body colour left on the body under the joint (default 1.7*jr).
* `under` (for `z>0` pieces): what shows where the limb used to lie once it swings away. Default: painted in
  automatically from the surroundings (fine when the limb lies over one flat colour). `'clear'`: nothing - use it
  for a limb that only sticks out into empty space (e.g. a leg or arm with nothing of the body behind it). Along
  the cut line itself the body keeps running a few px under the piece, so no seam shows at rest.
  Or a list of `(colour, poly)`: colour = a point `(x, y)` to sample or `'#rrggbb'`, poly limits where it applies
  (`None` = everywhere under the piece); later entries win. Use it when the automatic fill smears (e.g. an arm
  lying across both hair and a sweater).
* `z<0` pieces (tail, far leg, far wing) sit BEHIND the body: give `extend=20..30` so a plain tab continues under
  the body and no gap opens when it swings.
* `tip`: the far end of the limb (hand / hoof / tail tip); default is found automatically.

**`R.part(name, poly, pivot, feather=14, ramp=None, parent=None, piece=None)`** - a soft zone that bends smoothly
instead of being cut: the head (tilts on the neck), hair / mane, a tail tip, an ear, a wing that cannot be cut
cleanly. `poly` crosses the joint and loops generously around the thing; `feather` is the softness of the zone edge
in px (bigger = smoother bend, use 10..30); `ramp=((x0,y0),(x1,y1))` makes the bend grow gradually from the first
point to the second (for hair, tails, ears: start at the root, end near the tip). `parent='head'` for things that
ride on the head (ears, forelock). `piece='tail'` for a zone that lives inside a piece (a tail tip that curls).
Soft zones cannot swing far and must not sweep over other parts of the picture - for big moves over the body (arms!)
use a piece. The animation clamps every soft zone except the head to +-15 degrees; give a part a tighter limit with
`R.meta['soft_max'] = dict(hairF=6, ear=10)` when it lies over things that should not be dragged along.

### Names matter (the animation finds parts by name prefix)

| prefix | meaning |
|---|---|
| `head` | the head (soft zone; pivot at the neck) |
| `arm...` (`armL`, `armR`) | arms of a biped. For ponies / four-legged: front legs are `legF...` (`legFL`, `legFR`) and act as arms |
| `leg...` (not `legF`) | other legs (`legL`, `legBL` ...) |
| `tail...` | tail (`tail`, `tailtip`) |
| `hair...` / `mane...` | hair that sways |
| `ear...` | ears |
| `wing...` | wings |

Anything else (`hat`, `beard`, `bow` ...) only moves if you write a pose or an `animate` hook for it - fine to add.
Aim for: `head`, every limb that can be separated cleanly, hair / tail / ears for secondary motion. A limb that is
mostly hidden or fused with the body is better left alone than cut badly.

### Face

    R.eye(poly, pupil=(x, y, r), skin=(x, y), angle=0, inner=None, pr=None, cover=None)

one call per visible open eye. `poly`: 8-14 points going round the eye opening just INSIDE its outline (the white +
iris area); `ell(cx, cy, rx, ry, rot_deg, n)` makes an ellipse. `pupil`: centre and radius of the pupil (dark
part) - it gets nudged for eye direction. `skin`: a point of bare skin / fur near the eye (eyelid colour).
`angle`: tilt of the eye. `inner`: +1 if the nose is to the right of this eye, -1 if left (needed for angry/sad
lid tilt when only one eye shows). `cover`: when the eye shuts, how many px beyond the opening the lid also hides -
0 keeps the eye's own outline visible (round outlined cartoon eyes), ponies need about the thickness of the upper
lash line (10-14). Skip eyes hidden by glasses glare / sunglasses / drawn shut.

    R.set_mouth((cx, cy), rx, ry, angle=0, art='open' | 'line', mood='smile' | 'frown' | 'flat', tol=30, skin=None, mmin=0)

only if the mouth is drawn clearly INSIDE the face with skin all round it. The engine lifts the mouth off (everything
inside the ellipse that differs from the skin colour), paints skin under it and sticks it back resized / bent
the other way (frown: the curve reverses, the contents stay put, so upper teeth stay on top) / replaced by a lip line
(shut). `art='line'` for a mouth drawn as a closed line (then it is only bent).
Check `sheet ... face`: if the result is not clean, leave the mouth out (only Mabel and Pinkie talk).

### Anchors (points that follow the puppet; props get attached to them)

    R.anchor('head_top', x, y); R.anchor('handR', x, y, on='armR')

Give every puppet: `head_top`, `face`, `mouth`, `eye`, `chest`, `feet`. Bipeds: `handL`, `handR` (on their arm
pieces if those exist; `handR` is the hand on the picture's right). Four-legged: `hoofFL`, `hoofFR` (front
hooves; `FR` = the one further right in the picture), `back`, `cutie` (flank), `tail`. Unicorns: `horn_tip`.

### Optional

    R.pose('cheer', armL=(-25,), armR=(20,), head=(-4,), root=(0, 0, -8, 0.97, 1.04))    # override a stock pose
    R.meta['look'] = 7          # how many px the pupils travel

Values are `(rot, dx, dy, sx, sy)`, trailing ones may be omitted. Stock pose names: cheer, point, hug, hips, sad,
think, open, ow, leap, cower, wave, punch, sit, shrug, rear, proud, plead. Only override when the generic one
(which raises / lowers arms, tails and ears by a few degrees using each part's auto-detected "up" direction) looks
wrong on your character.

## Acceptance checklist (verify on the sheets, zoomed in where needed)

1. `overlay`: every piece mask covers its limb completely, including the limb's dark outline, and nothing else.
2. `sheet parts`: each part swung +-18 degrees: no torn edges, no ghost outline or crumbs left behind where a
   limb was, no hole or wrong-coloured smear under a lifted limb, no gap opening at the joint, nothing else dragged
   along. The head tilt must not shear the neck / collar visibly.
3. `sheet poses`: all stock poses look like the character holding a different pose (not like a broken picture).
4. `sheet face`: blink closes the eyes cleanly (no eye-white, no black blob); emotions change the lids sensibly;
   pupils stay inside the eye; mouth shapes (if a mouth is set) are clean.
5. Building is quick: `python3 -c "import cut,time; t=time.time(); cut.get_cut('NAME'); print(time.time()-t)"` < 8 s.
