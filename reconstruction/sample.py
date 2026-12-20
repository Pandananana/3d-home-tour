import cv2
import numpy as np
import pycolmap as p


def project(name, frames):
    m = p.Reconstruction(name)
    d = np.load(name + "/cloud.npz")
    ids = sorted(m.images)
    for i in frames:
        j = ids.index(i + 1)
        im = cv2.imread("frames/%04d.jpg" % i)
        pix = np.array([q.xy for q in m.images[i + 1].points2D if q.has_point3D()])
        xyz = (
            (
                np.array(
                    [
                        m.points3D[q.point3D_id].xyz
                        for q in m.images[i + 1].points2D
                        if q.has_point3D()
                    ]
                )
                - d["origin"]
            )
            @ d["b"]
            * d["scale"]
        )
        for r in range(6):
            for c in range(9):
                a = np.linalg.norm(pix - [c * 105 + 50, r * 90 + 42], axis=1)
                sel = np.argsort(a)[:8]
                if a[sel[2]] > 55:
                    continue
                u, v = np.median(pix[sel], axis=0).astype(int)
                x, y, z = np.median(xyz[sel], axis=0)
                txt = "%.1f,%.1f" % (x, z)
                cv2.circle(im, (u, v), 4, (0, 255, 255), -1)
                origin = (min(max(u - 29, 1), 880), max(v - 6, 13))
                cv2.putText(im, txt, origin, 0, 0.44, (0, 0, 0), 3)
                cv2.putText(im, txt, origin, 0, 0.44, (0, 255, 255), 1, cv2.LINE_AA)
        cv2.imwrite("xyz%d.jpg" % i, im)


project(
    "down/0",
    [
        217,
        225,
        244,
        255,
        279,
        295,
        317,
        322,
        367,
        374,
        383,
        396,
        421,
        443,
        460,
        472,
        481,
        495,
        518,
        529,
        534,
    ],
)
project("down/2", [159, 181, 203])
project("down/1", [546, 575, 587])
project("up/0", [722, 754, 785, 800, 821])
project("loft/0", [632, 659, 671, 689])
