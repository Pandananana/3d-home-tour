import pickle
from concurrent.futures import ThreadPoolExecutor

import cv2 as c
import numpy as np
import pycolmap as p

tracks = pickle.load(open("tracks.pkl", "rb"))
c.setNumThreads(1)


def read(i):
    img = c.imread("frames/%04d.jpg" % i, 0)
    kp, d = c.SIFT_create(nfeatures=1200, contrastThreshold=0.018).detectAndCompute(
        img, None
    )
    return np.array([k.pt for k in kp], dtype="f") + 0.5, np.sqrt(
        d / (d.sum(1, keepdims=True) + 0.001)
    )


images = range(len(tracks))
with ThreadPoolExecutor(6) as ex:
    keys = list(ex.map(read, images))
print("sift complete", flush=True)
# Query across the whole sequence for returns to previous spaces.
samples = np.vstack([d[:130] for pts, d in keys]).astype("f")
rows = np.concatenate([np.repeat(i, len(d[:130])) for i, (pts, d) in enumerate(keys)])
tree = c.flann_Index(samples, dict(algorithm=1, trees=4))
pairs = set()
for i in images:
    idx, dist = tree.knnSearch(keys[i][1][:130], 16, params=dict(checks=48))
    votes = np.bincount(rows[idx].ravel(), minlength=len(tracks))
    votes[max(0, i - 25) : i + 26] = 0
    for j in np.argsort(-votes)[:7]:
        if votes[j] > 18:
            pairs.add(tuple(sorted([i, int(j)])))
    for j in range(i + 1, min(len(tracks), i + 6)):
        pairs.add((i, j))
print(len(pairs), "pairs", flush=True)


def match(pair):
    i, j = pair
    good = c.BFMatcher().knnMatch(keys[i][1], keys[j][1], k=2)
    ms = [
        (m.queryIdx + len(tracks[i][0]), m.trainIdx + len(tracks[j][0]))
        for m, n in good
        if m.distance < 0.73 * n.distance
    ]
    return i, j, ms


with p.Database.open("fine.db") as db, open("fine.txt", "w") as file:
    cam = p.Camera.create_from_model_name(1, "SIMPLE_PINHOLE", 438, 960, 540)
    cam.has_prior_focal_length = True
    db.write_camera(cam, True)
    r = p.Rig(rig_id=1)
    r.add_ref_sensor(cam.sensor_id)
    db.write_rig(r, True)
    for i in images:
        im = p.Image(name="%04d.jpg" % i, image_id=i + 1, camera_id=1)
        db.write_image(im, True)
        fr = p.Frame(rig_id=1, frame_id=i + 1)
        fr.add_data_id(im.data_id)
        db.write_frame(fr, True)
        db.write_keypoints(i + 1, np.vstack([tracks[i][0] + 0.5, keys[i][0]]))
    with ThreadPoolExecutor(6) as ex:
        for i, j, ms in ex.map(match, sorted(pairs)):
            _, a, b = np.intersect1d(
                tracks[i][1], tracks[j][1], assume_unique=True, return_indices=True
            )
            if len(a) + len(ms) < 23:
                continue
            mt = np.vstack(
                [np.column_stack([a, b]), np.array(ms).reshape(-1, 2)]
            ).astype(np.uint32)
            db.write_matches(i + 1, j + 1, mt)
            print("%04d.jpg %04d.jpg" % (i, j), file=file)
o = p.TwoViewGeometryOptions()
o.ransac.max_error = 2.3
o.ransac.min_num_trials = 20
o.ransac.max_num_trials = 500
p.verify_matches("fine.db", "fine.txt", o)
