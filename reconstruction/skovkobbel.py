"""Prepare the listing photographs and map traces. Run from the repository root."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import math
import subprocess
import xml.etree.ElementTree as ET

source = Path('raw/skovkobbel-2')
output = Path('photos/skovkobbel')
output.mkdir(parents=True, exist_ok=True)

# Referenced to the centre of the ridge. X follows the ridge towards the sea.
def project(pair):
    lon, lat, *_ = map(float, pair.split(','))
    east = (lon - 10.01305) * 64055
    south = (54.957195 - lat) * 111320
    angle = math.radians(20.5)
    c, s = math.cos(angle), math.sin(angle)
    return [round(east*c - south*s, 2), round(east*s + south*c, 2)]


def map_data():
    doc = ET.parse(source / 'maps/land.kml')
    traces = {}
    for name, tag in [('boundary', 'Polygon'), ('walk', 'LineString')]:
        coords = doc.find(f'.//{{*}}{tag}//{{*}}coordinates')
        traces[name] = [project(p) for p in coords.text.split()]
    Path('src/skovkobbel/site.json').write_text(json.dumps(traces, indent=2) + '\n')


def extract(number):
    photo = source / 'photos' / f'photo-{int(number):02}.jpg'
    scale = 'scale=1600:1440:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(photo),
                    '-map', '0:v:0', '-map_metadata', '-1', '-frames:v', '1',
                    '-vf', scale, '-q:v', '3', str(output / f'{number}.jpg')], check=True)


if __name__ == '__main__':
    map_data()
    photos = json.loads(Path('src/skovkobbel/listing.json').read_text())
    with ThreadPoolExecutor(4) as workers:
        list(workers.map(extract, photos))
