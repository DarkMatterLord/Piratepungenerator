"""Bill Cipher: take the dashed fringe off his edge.

The supplied picture (../refs/bill.png) was cut out of a cream-coloured background with a dashed selection line:
all round the hat, the limbs and the underside of the triangle a row of pale cream specks sticks to the black
contour, the contour itself is scalloped between them, and a few cream chips are left in the gap between the left
arm and the body.  This script

  * removes every pale (cream / grey) pixel that lies near the cut edge (the eye white is far inside and is kept),
  * smooths the scalloped silhouette (teeth and notches of a few px), keeping the thin arms and legs intact,
  * paints the rim of the silhouette in the contour's own black, so no pale halo is left in the soft edge,
  * drops detached specks.

Usage: python3 tools/prep_bill.py [out.png]     reads ../refs/bill.png, writes cutouts/bill.png
(Same size and coordinates as before.  tools/prep_cutouts.py would overwrite the result with the fringed picture:
run this script again after it.)"""
import os, sys
import numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, '..', 'refs', 'bill.png'); DST = os.path.join(ROOT, 'cutouts', 'bill.png')

NEAR = 16        # px from the cut edge within which pale pixels count as fringe
SMOOTH = 2.6     # sigma (px) of the silhouette smoothing


def ell(r): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def clean(im):
    bgr = im[..., :3].astype(np.int32); a = im[..., 3]
    B, G, R = bgr[..., 0], bgr[..., 1], bgr[..., 2]
    opq = (a > 128).astype(np.uint8)
    # --- pale fringe: cream / grey pixels (the yellow body has hardly any blue, the contour is black) near the edge
    pale = (B > 88) & (bgr.max(axis=2) > 105)
    din = cv2.distanceTransform(opq, cv2.DIST_L2, 5)                  # px from an opaque pixel to the outside
    fringe = (opq > 0) & pale & (din <= NEAR)
    # pale pixels are only fringe if that pale blob really touches the outside (not e.g. a highlight inside)
    n, lab = cv2.connectedComponents(((opq == 0) | fringe).astype(np.uint8), connectivity=8)
    out_lab = np.unique(lab[(opq == 0)])
    fringe &= np.isin(lab, out_lab)
    keep = (opq > 0) & ~fringe
    # dark blends at the foot of a removed speck: one more thin pass over what is now the edge
    din2 = cv2.distanceTransform(keep.astype(np.uint8), cv2.DIST_L2, 5)
    greyish = (B > 40) & (B * 10 > R * 6) & (bgr.max(axis=2) > 55)
    keep &= ~(greyish & (din2 <= 3))
    keep = keep.astype(np.uint8)
    # --- smooth the scalloped silhouette: teeth off, then round what is left (limbs are ~20 px wide: unharmed)
    keep = cv2.morphologyEx(keep, cv2.MORPH_OPEN, ell(3))
    keep = (cv2.GaussianBlur(keep.astype(np.float32), (0, 0), SMOOTH) > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(keep, 8)
    main = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    keep = (lab == main).astype(np.uint8)
    # --- colours: the rim is contour black; anything outside the old opaque area takes the nearest inside colour
    out = im.copy()
    core = cv2.erode(keep & opq & (~fringe).astype(np.uint8), ell(2))
    _, labels = cv2.distanceTransformWithLabels(1 - core, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(core)
    lut = np.zeros((labels.max() + 1, 3), np.uint8); lut[labels[ys, xs]] = im[ys, xs, :3]
    fill = lut[labels]
    out[..., :3] = np.where(core[..., None] > 0, im[..., :3], fill)
    dark = bgr.max(axis=2) < 60
    ink = np.median(im[..., :3][dark & (opq > 0)], axis=0).astype(np.uint8)
    o = out[..., :3].astype(np.int32)
    grey = (o[..., 0] * 100 > o[..., 2] * 42) & (o.max(axis=2) > 22)     # pale / grey: not yellow (hardly any blue), not ink
    out[..., :3] = np.where(((keep > 0) & grey & (din <= NEAR))[..., None], ink[None, None], out[..., :3])
    out[..., 3] = cv2.GaussianBlur(keep * 255, (0, 0), 0.8)
    return out, int(fringe.sum()), int(opq.sum()) - int(keep.sum())


if __name__ == '__main__':
    dst = sys.argv[1] if len(sys.argv) > 1 else DST
    im = cv2.imread(SRC, cv2.IMREAD_UNCHANGED)
    assert im is not None and im.shape[2] == 4, 'missing ' + SRC
    out, nf, nd = clean(im)
    cv2.imwrite(dst, out)
    print('bill: %d fringe px removed, silhouette %d px smaller ->' % (nf, nd), dst, out.shape)
