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


# Fully jointed puppets (full-body acting)

The section above is enough for a puppet that only wiggles.  A puppet that really ACTS - walks, sits, kneels, points,
puts its hands on its hips, turns its head - needs limbs with elbows and knees.  `cuts/mabel.py` (biped) and
`cuts/pinkie.py` (pony) are the worked examples: read them next to this text.  The acting itself is generic
(`cutpose.py`): once a puppet declares its limbs with `R.role(...)`, the whole pose library, the walk / run / trot
cycles, the rap gestures and the auto-grounding work on it.  A puppet without roles keeps the old wiggle animation.

## Tools (run from `mvp/`)

    python3 tools/gridzoom.py NAME out.png x0 y0 x1 y1 [zoom] [step]    the ORIGINAL picture, enlarged, with a pixel grid
    python3 tools/basezoom.py NAME out.png x0 y0 x1 y1 [zoom] [step] [PIECE]   the BODY with all limbs lifted off
                                                                        (or one piece) - shows holes, crumbs, patches
    python3 tools/pieces.py NAME out.png [scale]                        every piece on one sheet + the limb-less body
    python3 tools/posedbg.py NAME out.png [hpx] 'label|{"upF": (40,0,0,1,1), "loF": (-30,0,0,1,1)}' ...   raw part turns
    python3 tools/sheet.py NAME out.png [--hpx 300] [--cols 6] [--W 1.5] [--H 1.25] stand point sit ...  named poses, set
                                                                        down on the ground as the video shows them
                                                                        ('pose@anim@beat@emo' for one cell)
    python3 tools/strip.py NAME out.png walk [--n 12] [--beats 2]       an animation mode over time (walk run trot rap
                                                                        bounce idle float sad tremble)

Read the pictures you make.  Work zoomed in (gridzoom / basezoom at zoom 4-6) whenever you pick coordinates.

## What the engine offers

* `parent='upF'` on a piece: a chain.  Forearm on upper arm, hand on forearm, shin on thigh.
* `caps=[(x, y, r)]`: a round end at a joint.  BOTH segments that meet at a joint get the same disc (centre = the joint
  = the child's `pivot`, r = half the limb's width there), so that the bent joint is round instead of showing two
  straight cuts.  The disc only takes pixels of the limb's own colour.
* `shapes=[...]` laid UNDER the cut art of a piece, `over=[...]` laid over it: coloured-paper shapes that complete what
  the picture does not show - the top of an upper arm that was hidden behind the body
  (`('cap', shoulder, elbow, r0, r1, FILL, INK, lw)`), an outlined rim round the joint disc
  (`('circ', joint, r + 3, FILL, INK, lw)` on the segment that lies further back, so a bent elbow has an outline).
  Shapes: `('poly', pts, fill, line, lw, smooth)`, `('cap', p0, p1, r0, r1, fill, line, lw)`, `('circ', c, r, fill, line, lw)`,
  `('line', pts, colour, lw, smooth)`.  A colour is `'#rrggbb'` or a point `(x, y)` of the picture to sample.
* `under='clear', kb=0, cg=5`: cut the limb CLEAN out of the body (nothing of it stays behind).  Then repair the body:
  `R.patch(shapes, 'under')` paints only where the body is now empty (fill the hole a lifted arm left with sweater
  colour), `R.patch(shapes, 'over')` paints on top (redraw the outline of the shoulder / the hem / the jaw that the limb
  used to interrupt).  `R.erase('trimX', poly, seeds=..., tol=..., grow=...)` removes leftovers for good (a crumb of
  outline, a sliver of sleeve).
* `z`: pieces with z > 0 lie over the body (ascending), z < 0 behind it (closer to 0 = nearer the body).  The arm /
  leg on the far side of the body is normally z < 0; give it `shapes` that continue it up under the body.
* `R.clone('thN', 'thF', dx=-60, dy=0, z=-4, shade=1/0.9)`: a copy of a piece, shifted - the second leg when the
  picture only shows one, the far hind leg of a pony.  `shade` darkens (<1) or lightens the copy.
* `R.drawn(name, pivot, tip, shapes, parent=..., group=..., variant=...)`: a piece made of coloured paper only (a
  pointing hand, a fist: `from cut import hand`; `hand('point' | 'fist' | 'flat', wrist, angle, size, SKIN, INK)` -
  draw it pointing the way the forearm points in the picture).
* `group='handF', variant='open' | 'point' | 'fist'`: interchangeable pieces; the pose picks one (`hF='point'`).
* `hide=True`: a piece that only shows when a pose asks for it (`vis={'kick': 1}`).
* `face=True` on a head cut out as a rigid piece (ponies: the head then really turns on the neck); its `plus=[dict(
  poly=..., seeds=..., tol=...)]` adds the mane that hangs down over the body.  Soft zones on the head take `piece='head'`.
* A turn value may have a 6th number: stretch along the limb (the acting code uses it to lengthen foreshortened pony
  legs to standing length - you do not set it yourself).

## Roles: telling the acting code what is what

Bipeds (anything that stands on two legs, `kind='human'` or a two-legged creature):

    R.role('armF', 'upF', 'loF', 'handF')     # the arm on the side the character FACES (screen-right if faces=+1)
    R.role('armB', 'upB', 'loB', 'handB')     # the other arm
    R.role('legN', 'thN', 'shN')              # the leg nearer to the viewer
    R.role('legF', 'thF', 'shF')              # the leg further away
    R.anchor('heelN', x, y, on='shN'); R.anchor('toeN', x, y, on='shN')    # sole of each foot (lowest points)
    R.anchor('heelF', x, y, on='shF'); R.anchor('toeF', x, y, on='shF')
    R.anchor('seat', x, y)                    # what touches the ground when it sits

Four-legged (`kind='pony'`, also pigs, alligators ...):

    R.role('legFN', up, lo); R.role('legFF', up, lo)      # Front leg Near the viewer / Far
    R.role('legBN', up, lo); R.role('legBF', up, lo)      # Back (hind) legs
    R.anchor('hoofFN', x, y, on=lo) ... 'hoofFF', 'hoofBN', 'hoofBF'      # sole of each hoof
    R.anchor('seat', x, y)                                # underside of the rump
    R.meta['axis'] = -32      # slope of the body in the picture, degrees: 0 = level, negative = front end higher
    R.meta['centre'] = (x, y) # middle of the trunk (stays put when the body pitches)
    R.meta['rest_aims'] = {'BF': (140, 150)}   # optional: direction (upper, lower) a cloned leg should have in the
                                               # picture's own pose ('rear' / 'open'), see below for directions

A role may have 1 piece (stiff limb), 2 (upper + lower) or 3 (+ hand).  Leave a role out if the limb cannot be made
(the pose library then simply does not move it).  The segment tips are set automatically (each segment ends at the
next joint); give the LAST segment a `tip=` at the far end of the limb along its axis (middle of the sole / hand).

Directions ("aims") used by the pose library, for a character that faces right: 0 = forward, 90 = straight down,
-90 = straight up, 180 = backward.  You never write turns by hand: `sheet.py NAME out.png stand point sit kneel run`
shows what the library does with your limbs.  If the joints are in the right places the poses are right.

## Recipe

1. Look at the picture (gridzoom).  Decide for each limb: where is the shoulder / hip (a little inside the body), the
   elbow / knee (middle of the limb, on its centre line), the wrist.  A limb the picture hides (far arm behind the
   body, legs under a robe) can be a `clone` of the visible one or `drawn` capsules in the limb's colours.
2. Cut the segments: polygons that cross the limb at the joints (cut ALONG the joint line: the elbow line is the
   shared edge of both polygons), seeds on the limb's flat colours, `caps` at the shared joint on both, child gets
   `parent=`.  Limbs in front of the body: `under='clear', kb=0, cg=5`; then look at `basezoom` of the body and
   repair it with `patch` / `erase` until the limb-less body looks like a finished drawing (no holes, no crumbs,
   outline complete where the limb used to cover it).
3. `pieces.py`: each piece must contain its limb segment completely (with outline) and nothing else.
4. Roles + contact anchors, then `sheet.py NAME out.png stand open point cheer hips sit kneel sad run` and
   `strip.py NAME out.png walk`.  At rest (`open` for a biped drawn with raised arms, otherwise the pose that
   matches the picture) the puppet must look like the picture.  Check the bent joints: round, outlined, no gaps, no
   straight cut edges showing; the feet reach the ground in `stand`; nothing floats.
5. Keep every anchor the old description had (the shots use `head_top face mouth eye chest feet handL handR hoofFL
   hoofFR cutie back tail star`), moving hand / hoof anchors onto the new last segments (`on='handF'`).
   Keep the eyes, the mouth, the head / hair / ear / tail zones as they are unless they are in the way.

## Acceptance (jointed puppet)

* `python3 tools/sheet.py NAME out.png stand open point cheer hips think sad sit kneel bow run shock` - every cell is
  a believable drawing of the character in that pose: no holes in the body, no stray crumbs, no detached limbs.
* `python3 tools/strip.py NAME out.png walk` (biped) / `trot` (four-legged): legs alternate, feet on the ground.
* The untouched pose still matches the original picture.
* `STYLE=cutout python3 check.py 0 1e9 1` (from `mvp/`) still runs with `errors 0`.
