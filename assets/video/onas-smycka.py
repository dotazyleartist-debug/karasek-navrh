# Klidná smyčka do hero stránky O nás (1. 12. 2026, Mark: „to video chce lépe udělat“).
# Proč vlastní: dřív tam bylo stejné hero-pc.mp4 jako na úvodu. Skutečné videozáběry v podkladech nejsou,
# takže jde o pomalý průlet třemi JINÝMI fotkami realizací, než má úvod (úvod: 17372, 24199, 18873, 23329).
# Klid: 3 záběry po 3,6 s, nájezd jen 1,00 → 1,05, prolnutí 1,2 s (smoothstep), kruhová smyčka, žádný tvrdý střih.
# Ztmavení dělá CSS přechod .oh-s na stránce, video je jen mírně ztlumené (0,9), ať poster i video sedí k sobě.
# Výstup: onas-pc.mp4 (H.264 High 4:2:0, faststart), onas-pc.webm (VP9), onas-pc-poster.jpg, onas-mobil-poster.jpg.
# Použití: python onas-smycka.py
import subprocess, numpy as np, cv2, os
here = os.path.dirname(os.path.abspath(__file__))
FOTO = ["23311", "24141", "17845"]
# (zoom od, zoom do, střed x od→do, střed y od→do)
POHYB = [(1.00, 1.05, .50, .52, .52, .50), (1.05, 1.00, .50, .47, .50, .50), (1.00, 1.05, .48, .52, .50, .50)]
MOB_X = [.42, .50, .50]
W, H = 1600, 900
FPS, STEP, FADE = 30, 3.6, 1.2
SEG = STEP + FADE
DUR = STEP * len(FOTO)               # 10,8 s
N = int(round(DUR * FPS))
imgs = [cv2.imread(os.path.join(here, "..", "foto", f + ".jpg")).astype(np.float32) for f in FOTO]

def frame_of(i, tau, w, h, mob=False):
    img = imgs[i]; ih, iw = img.shape[:2]
    z0, z1, x0, x1, y0, y1 = POHYB[i]
    p = min(max(tau / SEG, 0), 1)
    p = p * p * (3 - 2 * p) * .5 + p * .5     # měkký rozjezd i dojezd
    z = z0 + (z1 - z0) * p
    if w / h > iw / ih: cw = iw; ch = iw * h / w
    else: ch = ih; cw = ih * w / h
    cw /= z; ch /= z
    cx = (x0 + (x1 - x0) * p) * iw
    cy = (y0 + (y1 - y0) * p) * ih
    if mob: cx = MOB_X[i] * iw
    cx = min(max(cx, cw / 2), iw - cw / 2); cy = min(max(cy, ch / 2), ih - ch / 2)
    s = w / cw
    M = np.float32([[s, 0, -(cx - cw / 2) * s], [0, s, -(cy - ch / 2) * s]])
    return cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

def tone(f): return np.clip(f * 0.9, 0, 255).astype(np.uint8)

import tempfile
raw = os.path.join(tempfile.gettempdir(), "_onas-smycka.rgb")   # ~1,4 GB dočasně, mimo repo
with open(raw, "wb") as fo:
    for n in range(N):
        t = n / FPS
        layers = []
        for i in range(len(FOTO)):
            tau = (t - STEP * i + FADE) % DUR      # záběr i je celý vidět od STEP*i
            if tau < SEG: layers.append((tau, i))
        layers.sort(key=lambda x: -x[0])
        acc = None
        for tau, i in layers:
            f = frame_of(i, tau, W, H)
            a = min(1.0, tau / FADE); a = a * a * (3 - 2 * a)
            acc = f if acc is None else acc * (1 - a) + f * a
        g = tone(acc)
        fo.write(g.tobytes())
        if n == int(FADE * FPS):
            cv2.imwrite(os.path.join(here, "onas-pc-poster.jpg"), g, [cv2.IMWRITE_JPEG_QUALITY, 76])
# mobilní poster (na mobilu se video nespouští)
cv2.imwrite(os.path.join(here, "onas-mobil-poster.jpg"), tone(frame_of(0, FADE, 720, 1280, True)), [cv2.IMWRITE_JPEG_QUALITY, 80])
inp = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", raw]
subprocess.run(inp + ["-c:v", "libx264", "-preset", "slow", "-crf", "29", "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.1",
                      "-g", "90", "-movflags", "+faststart", "-an", os.path.join(here, "onas-pc.mp4")], check=True)
subprocess.run(inp + ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "40", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2",
                      "-pix_fmt", "yuv420p", "-an", os.path.join(here, "onas-pc.webm")], check=True)
os.remove(raw)
print("hotovo", N, "snimku")
