"""Prepare the supplied character pictures (already cut from their backgrounds) for the cutout puppets:
copies ../refs/*.png -> cutouts/, retouching scan/AI artifacts.  Usage: python3 tools/prep_cutouts.py [name ...]"""
import os, sys, glob
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, '..', 'refs'); DST = os.path.join(ROOT, 'cutouts')


def inpaint_dark(im, poly, thr=40, grow=2, radius=5):
    """remove dark line work inside poly (picture coords) by inpainting from the surrounding colour"""
    bgr = np.ascontiguousarray(im[..., :3])
    zone = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(zone, [np.array(poly, np.int32)], 255)
    med = cv2.medianBlur(bgr, 31)
    diff = (med.astype(np.int32) - bgr.astype(np.int32)).max(axis=2)
    mask = ((diff > thr) & (zone > 0)).astype(np.uint8) * 255
    mask = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1)))
    mask &= cv2.dilate(zone, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    im[..., :3] = cv2.inpaint(bgr, mask, radius, cv2.INPAINT_TELEA)
    return int((mask > 0).sum())


def clean_alpha(im, lo=70, hi=215, erode=0):
    a = im[..., 3].astype(np.float32)
    a = np.clip((a - lo) * 255.0 / (hi - lo), 0, 255).astype(np.uint8)
    if erode: a = cv2.erode(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * erode + 1, 2 * erode + 1)))
    # drop specks
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 128).astype(np.uint8), 8)
    big = st[1:, cv2.CC_STAT_AREA].max() if n > 1 else 0
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < max(40, big * 0.0004): a[lab == i] = 0
    im[..., 3] = cv2.GaussianBlur(a, (0, 0), 0.7)
    return im


FIX = {}
def fix(name):
    def d(fn): FIX[name] = fn; return fn
    return d


@fix('mabel')
def _mabel(im):
    # the stray double line on the cheek beside the mouth is an artifact of the supplied picture: paint it out
    n = inpaint_dark(im, [(327, 250), (337, 250), (337.5, 290), (334, 318), (327, 334), (313, 331), (311, 300), (318, 268)],
                     thr=22, grow=3, radius=6)
    print('  mabel: cheek line removed (%d px)' % n)
    return im


if __name__ == '__main__':
    os.makedirs(DST, exist_ok=True)
    names = sys.argv[1:] or [os.path.basename(f)[:-4] for f in sorted(glob.glob(os.path.join(SRC, '*.png')))]
    for n in names:
        im = cv2.imread(os.path.join(SRC, n + '.png'), cv2.IMREAD_UNCHANGED)
        if n in FIX: im = FIX[n](im)
        im = clean_alpha(im)
        cv2.imwrite(os.path.join(DST, n + '.png'), im)
        print(n, im.shape)
