import os
import pickle
import sys

import pycolmap as p

tracks = pickle.load(open("tracks.pkl", "rb"))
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
        int(sys.argv[2]) * 4, min(len(tracks), int(sys.argv[3]) * 4), int(sys.argv[4])
    )
]
o.random_seed = 42
o.ba_refine_focal_length = False
o.mapper.abs_pose_refine_focal_length = False
res = p.incremental_mapping("fine.db", "frames", name, o)
for i, m in res.items():
    print(i, m.summary(), m.cameras[1], flush=True)
