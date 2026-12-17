"""Import the approved L3–L5 working drawings. Only the import needs NumPy.

python3 tools/import-tower-survey.py <unpacked plan directory containing 数据 and 底图>
The site and tests read the committed, metre-based survey. No local paths are published.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path

import numpy as np

root = Path(__file__).resolve().parents[1] / 'docs/public/atlas/white-tower'


def select(record, fields):
    return {k: record[k] for k in fields.split()}


def sample(field, u, v):
    x, z = math.floor(u), math.floor(v)
    if not (0 <= x < field.shape[1] - 1 and 0 <= z < field.shape[0] - 1):
        raise ValueError('coordinate outside terrain')
    dx, dz = u - x, v - z
    a, b = field[z:z + 2, x:x + 2].astype(float)
    return round(float((1-dz)*((1-dx)*a[0]+dx*a[1]) + dz*((1-dx)*b[0]+dx*b[1])), 3)


def run(source):
    hashes = {}

    def read(name):
        f = source / '数据' / (name + '.json')
        raw = f.read_bytes()
        hashes[name] = hashlib.sha256(raw).hexdigest()
        return json.loads(raw)

    atlas = json.loads((root / 'atlas.json').read_bytes())
    terrain = source / '底图/地形标高-米.npz'
    hashes['地形标高-米'] = hashlib.sha256(terrain.read_bytes()).hexdigest()
    with np.load(terrain, allow_pickle=False) as grid:
        land, ridge = grid['land_h'], grid['ridge_h']
        origin, rot, offset = grid['origin_xz'], grid['rs_to_xz'], grid['ridge_origin']
        lo = np.array([grid['land_x'][0], grid['land_z'][0]])
        land_step, ridge_step = grid['land_gap'], grid['ridge_gap']

    def height(p, rural):
        if rural:
            return sample(land, *((p - lo) / land_step))
        return sample(ridge, *((((p - origin) @ rot.T) - offset) / ridge_step))

    def heights(points, rural):
        return [height(p[:2], rural) for p in points]

    neighbourhood = read('街口与门前巷')
    rooms = read('入口层平面')
    hamlets = read('山道与聚落')
    lanes = read('村镇支巷')['streets']
    transport = read('主城交通')
    tower = read('白塔与展场')
    events = read('居民与互动')
    streets = read('坡道与台阶')['segments']
    for key, folded in read('三处折返梯').items():
        street = streets[folded['id']]
        if street[folded['part']]['mode'] != '折返梯':
            raise ValueError((key, 'switchback no longer matches the plan'))
        street[folded['part']] = dict(folded, turn=key)

    homes = {}
    for item in lanes:
        i = item['door']
        x, z, y, w, d, yaw, *_ = hamlets['outlots'][i]
        a, b = math.cos(yaw), math.sin(yaw)
        outline = [[round(x + w*a*u - d*b*v, 4), round(z + w*b*u + d*a*v, 4)]
                   for u, v in [(-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5), (-.5, -.5)]]
        key = f'H{i:03}'
        if item['id'] != f'D{i}' or abs(atlas['sections'][key]['base'] - y) >= .001:
            raise ValueError((key, 'entry or base no longer matches the plan'))
        homes[key] = dict(select(item, 'connects points w length'), outline=outline,
                          ground=heights(item['points'], True))

    for door in neighbourhood['doors']:
        key = 'B%03d' % door['id']
        walk = door['walk']
        homes[key] = dict(connects=door['to'], points=[p[:2] for p in walk],
                          w=door['width'], ground=heights(walk, False),
                          floors=[p[2] for p in walk])
    if len(atlas['sections']) != 474 or len(homes) != 463:
        raise ValueError('incomplete section or entry table')
    for key, s in atlas['sections'].items():
        # Verify the published section before combining it with new ground samples.
        pts = np.linspace(s['a'], s['b'], 33)
        error = max(abs(x - y) for x, y in zip(heights(pts, key.startswith('H')), s['heights'], strict=True))
        if error > .005:
            raise ValueError((key, 'terrain differs from published profile', error))

    floors = {}
    for f in rooms['floors']:
        data = select(f, 'sheet name origin orientation datum width depth door doorW outline rooms')
        data['fixtures'] = [[q['tag'], part['loop'], part['voids']] for q in f['fixtures'] for part in q['geometry']]
        floors['B%03d' % f['lot']] = data
    routes = {}
    for key, r in transport['roads'].items():
        routes[key] = select(r, 'a b name w graphLink afterDeparture')
        if 'service' in r:
            routes[key]['service'] = r['service']
    paper = dict(source=hashes, homes=dict(sorted(homes.items())), floors=floors,
                 market=rooms['market'], events=events['points'], daily=events['routes'],
                 gates=neighbourhood['gates'], tower=tower, transit=transport['transport'],
                 streets=streets, routes=routes, settlements=hamlets['settlements'],
                 paths={p['id']: select(p, 'a b name w points') for p in hamlets['regionalPaths']},
                 piers=read('沿岸接驳')['wharves'])
    target = root / 'detail/survey.json'
    # One record per line makes changed entrances and dimensions reviewable.
    def compact(value):
        return json.dumps(value, ensure_ascii=False, allow_nan=False, separators=(',', ':'))
    def lines(value):
        if not isinstance(value, dict):
            return compact(value)
        return '{\n' + ',\n'.join(compact(k) + ':' + compact(v) for k, v in value.items()) + '\n}'
    target.write_text('{\n' + ',\n'.join(compact(k) + ':' + lines(v) for k, v in paper.items()) + '\n}\n',
                      encoding='utf8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    run(parser.parse_args().source)
