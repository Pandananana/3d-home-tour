"""Recreate the public stills and map traces. Run from the repository root."""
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


def extract(item):
    name, path, time, gamma = item
    command = ['ffmpeg', '-loglevel', 'error', '-y']
    if time is not None:
        command += ['-ss', str(time)]
    filters = ['scale=1600:1440:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos']
    if gamma:
        filters += [f'eq=gamma={gamma}:saturation=0.95', 'unsharp=5:5:0.55']
    subprocess.run(command + ['-i', str(source / path), '-map', '0:v:0', '-map_metadata', '-1',
                              '-frames:v', '1', '-vf', ','.join(filters), '-q:v', '3',
                              str(output / f'{name}.jpg')], check=True)


if __name__ == '__main__':
    map_data()
    photos = [(str(i), f'photos/photo-{i:02}.jpg', None, None)
              for i in (1, 2, 3, 4, 8, 13, 15, 17, 19, 21, 22, 27)]
    photos.append(('bath', 'photos/photo-14.jpg', None, None))
    for file, gamma, shots in [
        ('main', 1.38, dict(utility=9.7, pantry=19.5, kitchen=32.5, room=61.5, hatch=72,
                            middle=96.6, living=111.6, stairs=134, bedroom=157.3, landing=144,
                            services=208.3, center=229.5, hall=242, west=260,
                            long=272, entry=304, shower=321)),
        ('outbuildings', 1.1, dict(garage=16.7, workshop=42, store=72.5)),
        ('outside', 1.06, dict(solar=15, yard=94, meadow=105.6, path=206,
                               paddock=255, shelter=314, garden=387))
    ]:
        photos.extend((name, f'videos/{file}.MOV', time, gamma) for name, time in shots.items())
    with ThreadPoolExecutor(4) as workers:
        list(workers.map(extract, photos))
