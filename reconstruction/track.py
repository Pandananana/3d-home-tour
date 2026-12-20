import cv2 as c
import numpy as np

c.setNumThreads(4)
v = c.VideoCapture("input.mov")
if not v.isOpened():
    raise FileNotFoundError("input.mov")
total = int(v.get(c.CAP_PROP_FRAME_COUNT))
j = 0
tracks = []
i = 0
f = 0
prev = None
best = None
b = 0
while True:
    ok, img = v.read()
    if not ok:
        break
    img = c.resize(img, (960, 540), interpolation=c.INTER_AREA)
    g = c.cvtColor(img, c.COLOR_BGR2GRAY)
    if prev is not None:
        p, s, e = c.calcOpticalFlowPyrLK(
            prev, g, ps, None, winSize=(19, 19), maxLevel=3
        )
        keep = (
            (s.ravel() > 0)
            & (e.ravel() < 22)
            & (p[:, 0] > 6)
            & (p[:, 0] < 954)
            & (p[:, 1] > 6)
            & (p[:, 1] < 534)
        )
        ps = p[keep]
        ids = ids[keep]
    else:
        ps = np.zeros((0, 2), np.float32)
        ids = np.zeros(0, np.int64)
    if len(ps) < 760:
        mask = np.ones_like(g) * 255
        for x, y in ps.astype(int):
            c.circle(mask, (int(x), int(y)), 11, 0, -1)
        p = c.goodFeaturesToTrack(g, 950 - len(ps), 0.004, 12, mask=mask, blockSize=5)
        if p is not None:
            ps = np.vstack([ps, p[:, 0, :]])
            ids = np.r_[ids, np.arange(j, j + len(p))]
            j += len(p)
    t = v.get(c.CAP_PROP_POS_MSEC) * 0.001
    score = c.Laplacian(g, c.CV_32F).var()
    if score > b:
        best = (img, ps, ids, t, i)
        b = score
    if t >= (f + 1) * 0.25 or i == total - 1:
        im, points, ix, time, k = best
        c.imwrite("frames/%04d.jpg" % f, im, [c.IMWRITE_JPEG_QUALITY, 94])
        tracks.append([points, ix, time, k])
        b = 0
        f += 1
    prev = g
    i += 1
    if i % 600 == 0:
        print(i, t, len(ps), j, flush=True)
assert i == total, (i, total)
import pickle

pickle.dump(tracks, open("tracks.pkl", "wb"))
print("total", i, t, f)
