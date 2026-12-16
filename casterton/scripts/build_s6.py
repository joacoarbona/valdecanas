"""S6 (Casterton: more sports): the places of cricket, athletics, swimming and The Epic, added to course.json as 's6'.

Run on its own (python3 casterton/scripts/build_s6.py: reads and rewrites casterton/game/data/course.json, about 20 s) or from
build_assets_casterton.py (add_s6(course)). Everything comes from OpenStreetMap (casterton/data/osm.json.gz) and the
buildings already built (buildings.json):
  - track: the school's playing field (landuse=recreation_ground, sport=cricket;rugby;athletics) gets a summer grass track
    painted on it, as prep schools do: a 200 m oval with 6 lanes and a 100 m straight along one side, placed where it fits
    best inside the field, off the hockey pitch, the cricket nets and the buildings.
  - pool: the school's indoor pool (leisure=swimming_pool, location=indoor, length 16.8 m). No building is mapped round it,
    so the game builds the pool hall on the mapped rectangle; the pool itself is 16.8 m with 4 lanes.
  - cricket: two grounds: the school field (the square in the middle of the track) and Kirkby Lonsdale Cricket Ground.
  - runs: The Epic (the Year 7 and 8 fell race, 7 miles) and a short one (2 miles), the cheapest way along the mapped
    paths and tracks (a fell race likes paths and tracks and keeps off the tarmac), from the school up to the fell and back.
"""
import os, sys, json, math, gzip, heapq
import numpy as np
from pyproj import Transformer
from shapely.geometry import Polygon, Point, LineString, box
from shapely import affinity
from scipy.spatial import cKDTree

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ZONE = os.environ.get('ZONE', 'casterton')   # S7: Sedbergh has only the runs (the Wilson Run and its training climb)
D = os.path.join(ROOT, ZONE, 'data'); OUT = os.path.join(ROOT, ZONE, 'game', 'data')
meta = json.load(open(os.path.join(D, 'meta.json'))); CX, CY = meta['centre_bng']
ll = Transformer.from_crs('EPSG:4326', 'EPSG:27700', always_xy=True)
def loc(g): e, n = ll.transform(g['lon'], g['lat']); return (e - CX, CY - n)
CORE = (-3000.0, -3000.0, 6000.0)
def log(*a): print(*a, flush=True)
def r1(v): return round(float(v), 1)

# a 200 m oval (lane 1 measured 0.3 m out from the kerb): straights S, bends of radius R; 6 lanes of 1.0 m; the 100 m runs
# down the home straight (+v side) and finishes where it meets the bend
TR = {'S': 40.0, 'R': 19.0, 'lanes': 6, 'lw': 1.0, 'sprint': 100.0}

def ways(els):
    nodes = {e['id']: e for e in els if e['type'] == 'node'}
    def pts(e):
        if 'geometry' in e: return [loc(g) for g in e['geometry'] if g]
        return [loc(nodes[n]) for n in e.get('nodes', []) if n in nodes]
    return pts

def oval(cx, cz, a, S, R, out=0.0):
    """the oval's outline (a polygon), straights along angle a"""
    P = []
    for k in range(0, 181, 6):
        t = math.radians(-90 + k); P.append((S / 2 + (R + out) * math.cos(t), (R + out) * math.sin(t)))
    for k in range(0, 181, 6):
        t = math.radians(90 + k); P.append((-S / 2 + (R + out) * math.cos(t), (R + out) * math.sin(t)))
    g = Polygon(P); g = affinity.rotate(g, a, origin=(0, 0), use_radians=True); return affinity.translate(g, cx, cz)

def track_shape(cx, cz, a):
    S, R, n, lw = TR['S'], TR['R'], TR['lanes'], TR['lw']
    o = oval(cx, cz, a, S, R, n * lw + 1.5)
    # the 100 m straight: home straight (+v), from 100 m before the finish (x = S/2) to 8 m past it
    x0 = S / 2 - TR['sprint'] - 4; x1 = S / 2 + 8
    st = box(x0, R - 0.5, x1, R + n * lw + 1.5)
    st = affinity.translate(affinity.rotate(st, a, origin=(0, 0), use_radians=True), cx, cz)
    return o.union(st)

def build_track(field, avoid):
    best = None
    c = field.centroid; mr = field.minimum_rotated_rectangle; R = list(mr.exterior.coords)[:4]
    e1 = math.atan2(R[1][1] - R[0][1], R[1][0] - R[0][0]); e2 = math.atan2(R[2][1] - R[1][1], R[2][0] - R[1][0])
    angs = []
    for base in (e1, e2):
        for d in range(-24, 25, 3): angs += [base + math.radians(d), base + math.pi + math.radians(d)]
    minx, minz, maxx, maxz = field.bounds
    inner = field.buffer(-2.0)
    for a in angs:
        for cx in np.arange(minx, maxx, 4.0):
            for cz in np.arange(minz, maxz, 4.0):
                if not field.contains(Point(cx, cz)): continue
                sh = track_shape(cx, cz, a)
                if not inner.contains(sh): continue
                if any(sh.intersects(q) for q in avoid): continue
                m = field.exterior.distance(sh)
                if best is None or m > best[0]: best = (m, cx, cz, a)
    return best

def build_pool(els, pts, blds):
    for e in els:
        t = e.get('tags', {})
        if t.get('leisure') == 'swimming_pool' and t.get('location') == 'indoor' and e['type'] == 'way':
            P = Polygon(pts(e))
            if not P.is_valid or P.area < 120: continue
            c = P.centroid
            if math.hypot(c.x, c.y) > 400: continue
            mr = list(P.minimum_rotated_rectangle.exterior.coords)[:4]
            e1 = math.hypot(mr[1][0] - mr[0][0], mr[1][1] - mr[0][1]); e2 = math.hypot(mr[2][0] - mr[1][0], mr[2][1] - mr[1][1])
            if e1 >= e2: L, Wd, a = e1, e2, math.atan2(mr[1][1] - mr[0][1], mr[1][0] - mr[0][0])
            else: L, Wd, a = e2, e1, math.atan2(mr[2][1] - mr[1][1], mr[2][0] - mr[1][0])
            pl = float(t.get('length', '16.8') or 16.8)
            L = max(L, pl + 5.0); Wd = max(Wd, 13.0)
            # keep the hall off the buildings that are there: slide it away along its short axis if it overlaps
            cx, cz = c.x, c.y; vx, vz = -math.sin(a), math.cos(a)
            def hall(cx, cz): return affinity.translate(affinity.rotate(box(-L / 2, -Wd / 2, L / 2, Wd / 2), a, origin=(0, 0), use_radians=True), cx, cz)
            for k in range(0, 13):
                hit = [b for b in blds if hall(cx, cz).intersects(b)]
                if not hit: break
                q = hit[0].centroid; s = 1 if (cx - q.x) * vx + (cz - q.y) * vz >= 0 else -1
                cx += s * vx * 0.75; cz += s * vz * 0.75
            return {'c': [r1(cx), r1(cz)], 'a': round(a, 4), 'L': r1(L), 'W': r1(Wd), 'pl': pl, 'lanes': 4, 'lw': 2.0, 'id': e['id']}
    return None

ROUTE_F = {'bridleway': 0.75, 'track': 0.85, 'path': 1.0, 'footway': 1.1, 'cycleway': 1.0, 'service': 1.1, 'residential': 1.15,
           'unclassified': 1.15, 'tertiary': 1.3, 'secondary': 1.6, 'primary': 2.2, 'trunk': 3.0, 'steps': 1.2}
RUNS = [('epic', 'The Epic (7 millas)', [(-85, 77), (1334, -294), (1900, -700), (1200, 300), (-85, 77)]),
        ('mini', 'The Mini Epic (2 millas)', [(-85, 77), (800, -300), (-85, 77)])]

def build_runs(els):
    m_ = -995 if ZONE == 'sedbergh' else 60     # Sedbergh: the Wilson Run goes out to Cautley and Danny Bridge (OSM reaches 1 km past the core)
    inC = lambda q: CORE[0] + m_ < q[0] < CORE[0] + CORE[2] - m_ and CORE[1] + m_ < q[1] < CORE[1] + CORE[2] - m_
    npos = {}; adj = {}
    for el in els:
        if el['type'] != 'way' or not el.get('geometry') or not el.get('nodes'): continue
        t = el.get('tags', {}); hw = t.get('highway'); G, N = el['geometry'], el['nodes']
        for i, nid in enumerate(N):
            if G[i]: npos[nid] = loc(G[i])
        if not hw or hw in ('motorway', 'motorway_link', 'proposed', 'construction', 'abandoned', 'raceway', 'bus_guideway') or t.get('area') == 'yes': continue
        f = ROUTE_F.get(hw, 1.6) * (40 if hw == 'steps' else 1)
        if hw in ('path', 'footway', 'bridleway', 'track'): f *= 0.8
        if hw in ('primary', 'secondary', 'tertiary', 'unclassified', 'residential'): f *= 1.6
        if t.get('access') in ('private', 'no'): f *= 6
        for i in range(len(N) - 1):
            if not G[i] or not G[i + 1]: continue
            pa, pb = loc(G[i]), loc(G[i + 1]); L = math.hypot(pb[0] - pa[0], pb[1] - pa[1])
            adj.setdefault(N[i], []).append((N[i + 1], L * f)); adj.setdefault(N[i + 1], []).append((N[i], L * f))
    ids = [n for n in adj if n in npos and inC(npos[n])]; kd = cKDTree(np.array([npos[n] for n in ids]))
    def near(q): return ids[kd.query(q)[1]]
    def dij(a, b, used):
        dist = {a: 0.0}; prev = {}; hq = [(0.0, a)]
        while hq:
            d, u = heapq.heappop(hq)
            if u == b: break
            if d > dist.get(u, 1e18): continue
            for v, c in adj.get(u, ()):
                if v not in npos or not inC(npos[v]): continue
                nd = d + c * (4 if v in used else 1)        # come back another way
                if nd < dist.get(v, 1e18): dist[v] = nd; prev[v] = u; heapq.heappush(hq, (nd, v))
        if b not in dist: return None
        p = [b]
        while p[-1] != a: p.append(prev[p[-1]])
        return p[::-1]
    out = []
    for rid, nm, wps in RUNS:
        seq = []; used = set(); stops = []
        for i in range(len(wps) - 1):
            p = dij(near(wps[i]), near(wps[i + 1]), used)
            if not p: seq = None; break
            used |= set(p); seq += p if not seq else p[1:]; stops.append(len(seq) - 1)
        if not seq: log('run failed', rid); continue
        P = [npos[n] for n in seq]
        res = [P[0]]; acc = 0.0                              # every 4 m
        for i in range(len(P) - 1):
            ax, az = P[i]; bx, bz = P[i + 1]; L = math.hypot(bx - ax, bz - az); s = 4.0 - acc
            while s < L: res.append((ax + (bx - ax) * s / L, az + (bz - az) * s / L)); s += 4.0
            acc = L - (s - 4.0)
        res.append(P[-1])
        Ln = sum(math.hypot(res[i + 1][0] - res[i][0], res[i + 1][1] - res[i][1]) for i in range(len(res) - 1))
        out.append({'id': rid, 'n': nm, 'L': round(Ln), 'p': [c for q in res for c in (r1(q[0]), r1(q[1]))]})
    return out

def add_s6(course):
    if ZONE == 'windermere': return course     # S8: Windermere has the lake instead (build_s8.py)
    els = json.load(gzip.open(os.path.join(D, 'osm.json.gz')))['elements']; pts = ways(els)
    if ZONE == 'sedbergh':
        # the Wilson Run (The Ten): from Lupton House east up Ten Mile Lane and Green Hill, down to Thursgill, on to Cautley,
        # round under Baugh Fell to Danny Bridge and back along the Garsdale road to Library Corner; and the school's climb of Winder
        def at(nm, d):
            for e in els:
                if e.get('tags', {}).get('name') != nm: continue
                if e['type'] == 'node': return loc(e)
                if e.get('geometry'): g = e['geometry']; return loc(g[len(g) // 2])
            return d
        lup, lib = (-86, -291), at('Sedbergh Library', (-178, -324))
        RUNS[:] = [('wilson', 'The Wilson Run', [lup, at('Thursgill', (2230, -1615)), at('Saint Mark, Cautley', (3223, -2782)), at('Danny Bridge', (3922, 527)), lib]),
                   ('winder', 'Entrenamiento: subida al Winder', [lup, at('Winder', (-508, -1473)), lib])]
        course['s6'] = {'runs': build_runs(els)}
        log('runs', [(r['id'], r['L']) for r in course['s6']['runs']])
        return course
    blds = []
    try:
        for b in json.load(open(os.path.join(OUT, 'buildings.json'))):
            g = Polygon(b['e'])
            if g.is_valid: blds.append(g)
    except Exception as e: log('no buildings', e)
    s6 = {}
    # the school's playing field and what must stay clear on it
    field = None
    for e in els:
        t = e.get('tags', {})
        if 'athletics' in t.get('sport', '') and e['type'] == 'way':
            P = Polygon(pts(e))
            if P.is_valid and P.area > 5000: field = P; break
    avoid = []
    for p in course.get('pitches', []):
        if p['k'] in ('hockey', 'football', 'rugby'):
            bx = box(-p['L'] / 2 - 2, -p['W'] / 2 - 2, p['L'] / 2 + 2, p['W'] / 2 + 2)
            avoid.append(affinity.translate(affinity.rotate(bx, p['a'], origin=(0, 0), use_radians=True), p['c'][0], p['c'][1]))
    for e in els:
        t = e.get('tags', {})
        if t.get('sport') == 'cricket_nets' and e['type'] == 'way': avoid.append(Polygon(pts(e)).buffer(2))
    avoid += [b.buffer(3) for b in blds if field is not None and b.distance(field) < 30]
    if field is not None:
        best = build_track(field, avoid)
        if best:
            m, cx, cz, a = best
            s6['track'] = {'c': [r1(cx), r1(cz)], 'a': round(float(a), 4), 'S': TR['S'], 'R': TR['R'], 'lanes': TR['lanes'], 'lw': TR['lw'],
                           'sprint': TR['sprint'], 'margin': r1(m)}
            log('track', s6['track'])
            # the cricket square in the middle of the oval, its boundary as far as the field lets it
            b = min(55.0, field.exterior.distance(Point(cx, cz)) - 3)
            s6['cricket'] = [{'id': 'colegio', 'n': 'Campo del colegio', 'c': [r1(cx), r1(cz)], 'a': round(float(a), 4), 'r': r1(b)}]
        else: log('no room for the track')
    for p in course.get('pitches', []):
        if p['k'] == 'cricket' and p.get('n'):
            s6.setdefault('cricket', []).append({'id': 'kirkby', 'n': p['n'], 'c': p['c'], 'a': p['a'], 'r': r1(min(55.0, p['L'] / 2 - 4))})
            break
    pool = build_pool(els, pts, blds)
    if pool: s6['pool'] = pool; log('pool', pool)
    s6['runs'] = build_runs(els)
    log('runs', [(r['id'], r['L']) for r in s6['runs']])
    course['s6'] = s6
    return course

if __name__ == '__main__':
    path = os.path.join(OUT, 'course.json')
    course = json.load(open(path))
    add_s6(course)
    json.dump(course, open(path, 'w'), separators=(',', ':'), ensure_ascii=False)
