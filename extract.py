"""Prepare only reviewed stills with no audio, location or original metadata."""
import concurrent.futures
import subprocess
from pathlib import Path

source = Path('raw/lillebaeltvej-6/videos/main.MOV')

# Timestamp in seconds, optional crop at the original 1920x1080 resolution, gamma
shots = {
    'front':(14.4,'crop=1856:1044:0:0',1),
    'terrace':(21,None,1),
    'garden':(30,None,1),
    'hall':(117,'crop=1520:856:250:140',1.1),
    'snug':(136,None,1),
    'shower':(121.5,None,1.05),
    'dining':(80,None,1.1),
    'reading':(91,None,1.09),
    'guest':(97,'crop=1424:802:138:138',1.15),
    'office':(106,None,1.3),
    'kitchen':(66.3,'crop=1430:804:490:200',1.04),
    'utility':(39,None,1.11),
    'stairs':(149,None,1.22),
    'loft':(164,None,1.4),
    'gallery':(158,None,1.2),
    'bath':(179,'crop=1120:630:710:210',1.1),
    'bedroom':(197.6,None,1.1),
    'wardrobe':(203,None,1.04)
}

def extract(item):
    name,(time,crop,gamma)=item
    filters = [crop,'scale=1280:720:flags=lanczos',f'eq=gamma={gamma}:saturation=0.93','unsharp=5:5:0.55']
    subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(time),'-i',str(source),'-map','0:v:0','-map_metadata','-1','-frames:v','1','-vf',','.join(filter(None,filters)),'-q:v','3',f'photos/{name}.jpg'],check=True)

if __name__ == '__main__':
    Path('photos').mkdir(exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        list(pool.map(extract,shots.items()))
