import os
import pickle
import sys

import numpy as np
import pycolmap as p

tracks = pickle.load(open("tracks.pkl", "rb"))


def create(db):
    c = p.Camera.create_from_model_name(1, "SIMPLE_RADIAL", 384, 960, 540)
    c.has_prior_focal_length = True
    db.write_camera(c, True)
    r = p.Rig(rig_id=1)
    r.add_ref_sensor(c.sensor_id)
    db.write_rig(r, True)
    pairs = open("pairs.txt", "w")
    for i, (pts, ids, t, k) in enumerate(tracks):
        im = p.Image(name="%04d.jpg" % i, image_id=i + 1, camera_id=1)
        db.write_image(im, True)
        fr = p.Frame(rig_id=1, frame_id=i + 1)
        fr.add_data_id(im.data_id)
        db.write_frame(fr, True)
        db.write_keypoints(i + 1, pts + 0.5)
        for step in [1, 2, 3, 4, 6, 9, 13, 18, 24]:
            j = i - step
            if j < 0:
                break
            _, a, b = np.intersect1d(
                tracks[j][1], ids, assume_unique=True, return_indices=True
            )
            if len(a) < 23:
                break
            db.write_matches(j + 1, i + 1, np.column_stack([a, b]).astype(np.uint32))
            print("%04d.jpg" % j, im.name, file=pairs)
    pairs.close()


if sys.argv[1] == "db":
    with p.Database.open("run.db") as db:
        create(db)
    o = p.TwoViewGeometryOptions()
    o.ransac.max_error = 2.3
    o.ransac.min_num_trials = 20
    o.ransac.max_num_trials = 500
    p.verify_matches("run.db", "pairs.txt", o)
else:
    name = sys.argv[1]
    os.makedirs(name, exist_ok=True)
    o = p.IncrementalPipelineOptions()
    o.num_threads = 4
    o.extract_colors = False
    o.min_model_size = 7
    o.mapper.init_min_tri_angle = 7
    o.mapper.init_min_num_inliers = 55
    o.ba_local_max_refinements = 1
    o.ba_global_max_refinements = 1
    o.ba_global_frames_ratio = 1.36
    o.ba_global_points_ratio = 1.5
    o.ba_global_max_num_iterations = 17
    o.ba_local_max_num_iterations = 11
    o.image_names = [
        "%04d.jpg" % i
        for i in range(
            int(sys.argv[2]) * 4,
            min(len(tracks), int(sys.argv[3]) * 4),
            int(sys.argv[4]),
        )
    ]
    o.random_seed = 3
    res = p.incremental_mapping("run.db", "frames", name, o)
    for i, m in res.items():
        print(i, m.summary(), m.cameras[1], flush=True)
