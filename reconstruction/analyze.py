import os
import pickle
import sys

import cv2
import matplotlib.pyplot as plt
import numpy as np
import pycolmap as p

tracks = pickle.load(open("tracks.pkl", "rb"))


def normalize(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def axis(ns, weights, u, extra=[]):
    for t in [0.14, 0.08, 0.045, 0.025, 0.012, 0.007]:
        a = np.abs(ns @ u)
        w = weights * np.exp(-((a / t) ** 2))
        M = ns.T @ (ns * w[:, None])
        for e in extra:
            M += np.outer(e, e) * weights.sum()
        q = np.linalg.eigh(M)[1][:, 0]
        u = q * np.sign(q @ u)
    return u


def lines(i):
    f = "lines/%04d.npy" % i
    if os.path.isfile(f):
        return np.load(f)
    img = cv2.imread("frames/%04d.jpg" % i, 0)
    ls = cv2.createLineSegmentDetector().detect(img)[0].reshape(-1, 4)
    np.save(f, ls)
    return ls


def solve(name, tref, degrees, scale=None):
    m = p.Reconstruction(name)
    ts = sorted(m.images)
    rots = np.array([m.images[j].cam_from_world().rotation.matrix() for j in ts])
    c = np.array([m.images[j].projection_center() for j in ts])
    times = np.array([tracks[j - 1][2] for j in ts])
    ix = np.argmin(abs(times - tref))
    ns = []
    weights = []
    for i, j in enumerate(ts):
        l = lines(j - 1)
        lens = np.linalg.norm(l[:, :2] - l[:, 2:], axis=1)
        l = l[lens > 29]
        lens = lens[lens > 29]
        a = np.c_[m.cameras[1].cam_from_img(l[:, :2]), np.ones(len(l))]
        b = np.c_[m.cameras[1].cam_from_img(l[:, 2:]), np.ones(len(l))]
        ns.extend(normalize(np.cross(a, b)) @ rots[i])
        weights.extend(lens**1.55)
    ns = np.array(ns)
    weights = np.array(weights)
    y = axis(ns, weights, normalize(np.median(rots[:, 1], axis=0)))
    a = normalize(np.cross(y, rots[ix, 2]))
    b = np.cross(a, y)
    theta = np.linspace(-np.pi / 4, np.pi / 4, 181)
    vals = [
        np.sum(
            weights * np.exp(-(((ns @ (a * np.cos(t) + b * np.sin(t))) / 0.026) ** 2))
        )
        for t in theta
    ]
    t = theta[np.argmax(vals)]
    x = axis(ns, weights, a * np.cos(t) + b * np.sin(t), [y])
    z = np.cross(x, y)
    ang = np.deg2rad(degrees)
    B = np.array(
        [-x * np.sin(ang) + z * np.cos(ang), y, z * np.sin(ang) + x * np.cos(ang)]
    ).T
    cen = np.median(c, axis=0)
    coords = np.array([pt.xyz for pt in m.points3D.values()])
    pts = (coords - cen) @ B
    path = (c - cen) @ B
    vec = rots[:, 2] @ B
    # estimate scale from floor height histogram relative to camera
    hist, edges = np.histogram(
        pts[:, 1], bins=180, range=np.quantile(pts[:, 1], [0.01, 0.995])
    )
    if scale is None:
        scale = (
            1.58 / edges[int(len(hist) * 0.7) + np.argmax(hist[int(len(hist) * 0.7) :])]
        )
    print(name, scale, "heights", np.round(edges[np.argsort(hist)[-12:]] * scale, 2))
    pts *= scale
    path *= scale
    print("time range", times[0], times[-1])
    np.savez(
        name + "/cloud.npz",
        p=pts,
        c=path,
        d=vec,
        t=times,
        b=B,
        origin=cen,
        scale=scale,
        rots=rots @ B,
    )
    return pts, path, vec, times


def graph(name, pts, path, vec, times):
    fig, axs = plt.subplots(
        2, 1, figsize=(15, 10), gridspec_kw={"height_ratios": [3, 1]}
    )
    for ax, k in zip(axs, [2, 1]):
        ax.scatter(pts[:, 0], pts[:, k], s=0.34, c="#1a2c42", alpha=0.59)
        ax.plot(path[:, 0], path[:, k], "r.-", lw=0.8)
        for i in range(0, len(times), max(1, int(1.4 / np.median(np.diff(times))))):
            x = path[i, 0]
            y = path[i, k]
            dx = 0.42 * vec[i, 0]
            dy = 0.42 * vec[i, k]
            ax.arrow(x, y, dx, dy, color="darkgreen", head_width=0.06)
            ax.text(x + dx, y + dy, "%.1f" % times[i], color="#3922c4", fontsize=8)
        xmin, xmax = np.quantile(pts[:, 0], [0.015, 0.985])
        ymin, ymax = np.quantile(pts[:, k], [0.015, 0.985])
        ax.set_xlim(xmin - 0.3, xmax + 0.3)
        ax.set_ylim(ymax + 0.3, ymin - 0.3)
        ax.set_aspect("equal", "box")
        ax.grid(alpha=0.3)
    fig.tight_layout()
    fig.savefig(name + "/plan.jpg")
    plt.close(fig)


if __name__ == "__main__":
    name = sys.argv[1]
    graph(name, *solve(name, *map(float, sys.argv[2:])))
