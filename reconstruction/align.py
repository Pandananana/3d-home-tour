"""Place disconnected COLMAP tracks in the common X,Z house frame.
Run from the reconstruction work directory. Coordinates are illustrative.
"""

import json
from pathlib import Path

import numpy as np

out = Path(__file__).resolve().parent.parent / "review"
sections = [
    ("outside/0", 0, 31.5),
    ("outside/1", 31.5, 38.2),
    ("down/2", 38.2, 52.8),
    ("down/0", 52.8, 134.6),
    ("down/1", 134.6, 152.7),
    ("loft/0", 152.7, 177),
    ("up/0", 177, 209),
]


# Each section has its own arbitrary scale. Registration uses the gables,
# facade, thresholds and stair landings. The turn on the stairs has strong
# scale drift, so the two ends of the flight are fixed independently.
def place(segment, t, x, z):
    if segment == 0:
        return 11.84 + 2.43 * x, 8.28 + 2.43 * z
    if segment == 1:
        return 11.63 + x, 0.82 + 1.15 * z
    if segment == 2:
        return 9.28 + 1.057 * x, 2.817 + 0.95 * z
    if segment == 3:
        u = np.interp(
            x,
            [-10.27, -6.32, -0.26, 2.94, 5.23, 10.72],
            [-9.85, -5.85, 0.01, 2.75, 4.64, 9.82],
        )
        v = (
            np.interp(z, [-4.54, -0.5, 0, 3.85], [-3.89, -0.48, 0.01, 3.89])
            if t < 80
            else np.interp(z, [-4.14, 0, 3.85], [-3.88, 0.035, 3.88])
        )
        return u, v
    if segment == 4:
        return np.interp(
            x, [-1.56, -0.765, 0.28, 3.34], [-2.61, -0.72, 0.95, 4.64]
        ), z * 1.082 - 0.16
    if segment == 5:
        return 2.385 * x - 2.986, 2.3 * z + 0.686
    if segment == 6:
        return 0.696 * x + 5.123, z * 0.98 - 0.588


data = []
for s, (name, t0, t1) in enumerate(sections):
    d = np.load(name + "/cloud.npz")
    for t, (x, _, z), (u, _, v) in zip(d["t"], d["c"], d["d"]):
        if t0 <= t < t1:
            a, b = place(s, t, x, z)
            data.append([round(float(q), 3) for q in [t, a, b, np.arctan2(v, u), s]])
(out / "route.js").write_text(
    "const route=" + json.dumps(data, separators=(",", ":")) + "\n"
)
print(len(data), "registered views used")
