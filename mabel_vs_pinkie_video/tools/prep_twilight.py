"""Twilight Sparkle: put the contour line back.

The supplied picture (../refs/twilight.png) lost its outline when it was cut from its background: the alpha stops
INSIDE the purple / navy contour (body, legs, wings, ear, tail and the right edge of the mane have no outline, the
edge is ragged) and the feather lines of the far wing and the creases at the top of the legs are transparent grooves
that split the figure into loose islands.  The colour data under the transparent pixels still holds the original
drawing on its flat lilac background, so the outline can be restored:

  * every pixel close to the old cut edge that is not background (or ground-shadow) coloured becomes opaque again;
  * the grooves (their colour was smeared) get a contour line drawn back along their middle;
  * the horn glow is left exactly as it was.

Usage: python3 tools/prep_twilight.py [out.png]     reads ../refs/twilight.png, writes cutouts/twilight.png
(Same size and coordinates as before.  tools/prep_cutouts.py would overwrite the result with the unrepaired
picture: run this script again after it.)"""
import os, sys
import numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, '..', 'refs', 'twilight.png'); DST = os.path.join(ROOT, 'cutouts', 'twilight.png')

BG = (250, 206, 241)        # flat background of the original drawing (BGR)
SHADOW = (207, 153, 194)    # the ground shadow under the hooves
BODY = (229, 159, 213)      # coat
INK = (182, 98, 157)        # contour line of the coat
GLOW = [(742, 112), (770, 60), (812, 18), (900, 0), (985, 20), (1000, 150), (962, 176), (905, 166), (880, 140)]   # horn glow


def ell(r): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def clean_alpha(a, lo=70, hi=215):
    """the same tidy-up tools/prep_cutouts.py gives every picture"""
    a = np.clip((a.astype(np.float32) - lo) * 255.0 / (hi - lo), 0, 255).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 128).astype(np.uint8), 8)
    big = st[1:, cv2.CC_STAT_AREA].max() if n > 1 else 0
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < max(40, big * 0.0004): a[lab == i] = 0
    return a


def restore(im):
    bgr = im[..., :3].astype(np.int32); a0 = im[..., 3]
    h, w = a0.shape
    opq = (a0 > 128).astype(np.uint8)
    glow = np.zeros((h, w), np.uint8); cv2.fillPoly(glow, [np.array(GLOW, np.int32)], 1)
    dist = cv2.distanceTransform(1 - opq, cv2.DIST_L2, 5)                 # px to the old cut edge (outside it)
    d_bg = np.abs(bgr - np.array(BG)).max(axis=2)
    d_sh = np.abs(bgr - np.array(SHADOW)).max(axis=2)
    yy = np.arange(h)[:, None]
    outside = (d_bg < 24) | ((d_sh < 16) & (yy > 1120))
    cand = ((opq == 0) & (dist <= 15) & ~outside & (glow == 0)).astype(np.uint8)
    # thin spurs (the soft rim of the ground shadow, single-pixel fringes) are not outline
    full = cv2.morphologyEx(opq | cand, cv2.MORPH_OPEN, ell(2)) | opq
    cand &= full
    # only what is attached to the figure
    n, lab, st, _ = cv2.connectedComponentsWithStats(full, 8)
    main = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    full = ((lab == main) | (opq > 0)).astype(np.uint8); cand &= full
    # pin holes inside the figure
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - full, 4)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 160 and glow[lab == i].max() == 0:
            print('  hole filled at', st[i, cv2.CC_STAT_LEFT], st[i, cv2.CC_STAT_TOP], st[i, cv2.CC_STAT_AREA], 'px')
            full[lab == i] = 1; cand[lab == i] = 1; pin = lab == i
            im[..., :3][pin] = cv2.inpaint(np.ascontiguousarray(im[..., :3]), cv2.dilate(pin.astype(np.uint8), ell(2)) * 255, 4, cv2.INPAINT_TELEA)[pin]
            bgr = im[..., :3].astype(np.int32)
    out = im.copy()
    c3 = out[..., :3]
    inkish = (bgr[..., 1] < 128)
    inner = cv2.distanceTransform(full, cv2.DIST_L2, 5)                   # px to the new outer edge (inside it)
    # grooves: restored coat-coloured pixels well away from both the old and the new edge that carry no line of
    # their own -> draw the line back along the middle of the groove
    coat = np.abs(bgr - np.array(BODY)).max(axis=2) < 30
    real = cv2.morphologyEx((inkish & (cand > 0)).astype(np.uint8), cv2.MORPH_OPEN, ell(1)) > 0
    loose = ((cand > 0) & ~real & (coat | inkish) & (dist >= 2.0) & (inner >= 5.0)).astype(np.uint8)
    loose = cv2.morphologyEx(loose, cv2.MORPH_OPEN, ell(1))
    d_real = cv2.distanceTransform(1 - real.astype(np.uint8), cv2.DIST_L2, 5)
    line = loose & (d_real >= 5.0).astype(np.uint8)                       # (next to the real line it is just the seam)
    n, lab, st, _ = cv2.connectedComponentsWithStats(line, 8)             # a groove is long; a nick in the edge is not
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 60: line[lab == i] = 0
    for _ in range(6): line = cv2.dilate(line, ell(1)) & loose            # ... and runs on until it meets the real line
    line = (cv2.dilate(line, ell(1)) & cand) > 0
    c3[line] = INK
    # the old cut edge runs along the inside of the contour line in little steps: smooth them
    fam = lambda c: (np.abs(c.astype(np.int32) - np.array(BODY)).max(axis=2) < 30) | (np.abs(c.astype(np.int32) - np.array(INK)).max(axis=2) < 44)
    med = cv2.medianBlur(np.ascontiguousarray(c3), 5)
    seam = (cv2.dilate(cand, ell(3)) > 0) & (cv2.distanceTransform(opq, cv2.DIST_L2, 5) < 4) & (dist < 4) & fam(c3) & fam(med) & (glow == 0)
    c3[seam] = med[seam]
    # the outermost restored pixels are blended with the background: give them the colour of the line they belong to
    rim = (cand > 0) & (inner < 3.2)
    dark = cv2.erode(np.ascontiguousarray(c3), ell(2))
    c3[rim] = dark[rim]
    a = clean_alpha(a0)
    grown = cv2.erode(full, ell(1)) * 255
    a = np.maximum(a, np.where(cand > 0, grown, 0).astype(np.uint8))
    a[(a0 > 128) & (a < 255) & (cv2.erode(full, ell(2)) > 0)] = 255       # the old soft edge now lies inside the figure
    out[..., 3] = cv2.GaussianBlur(a, (0, 0), 0.7)
    return out, int(cand.sum()), int(line.sum())


if __name__ == '__main__':
    im = cv2.imread(SRC, cv2.IMREAD_UNCHANGED)
    out, n, m = restore(im)
    dst = sys.argv[1] if len(sys.argv) > 1 else DST
    cv2.imwrite(dst, out)
    print('twilight: outline restored (%d px, of which %d px redrawn line) -> %s' % (n, m, dst))
