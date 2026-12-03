"""Cut the reference images into transparent sprites used by the renderer."""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
R, O = sys.argv[1], sys.argv[2]

def key_white_bg(path, out, thr=232, feather=1.2, grow=0):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(np.float32)
    white = (a.min(axis=2) >= thr)
    lab, n = ndi.label(white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    if grow: bg = ndi.binary_dilation(bg, iterations=grow)
    alpha = (~bg).astype(np.float32)
    alpha = ndi.gaussian_filter(alpha, feather)
    alpha = np.clip((alpha - 0.5) * 2.2 + 0.5, 0, 1) * (~bg)      # erode the halo slightly
    # de-fringe: darken edge pixels that were blended with white
    edge = (alpha > 0) & (alpha < 1)
    rgb = a.copy(); 
    k = alpha[..., None]
    rgb = np.where(edge[..., None], np.clip((rgb - 255 * (1 - k)) / np.maximum(k, 0.05), 0, 255), rgb)
    outim = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    im2 = Image.fromarray(outim, 'RGBA')
    bb = im2.getbbox(); im2 = im2.crop(bb); im2.save(out); print(out, im2.size, 'bbox', bb)

key_white_bg(f'{R}/felix.jpg', f'{O}/felix.png', thr=236)
key_white_bg(f'{R}/inkdemon.jpg', f'{O}/inkdemon.png', thr=240)
for n in ['bendy2d', 'bendy3d']:
    im = Image.open(f'{R}/{n}.webp').convert('RGBA'); bb = im.getbbox(); im = im.crop(bb); im.save(f'{O}/{n}.png'); print(n, im.size, 'bbox', bb)
for n, src in [('felix_shadow', 'felix_shadow.png'), ('bendy_shadow', 'bendy_shadow.png')]:
    Image.open(f'{R}/{src}').convert('RGB').save(f'{O}/{n}.jpg', quality=93)
Image.open(f'{R}/cartooncat.jpg').convert('RGB').save(f'{O}/cartooncat.jpg', quality=95)
