"""S8 · the lake of the Windermere zone, for course.json (key 'lake'): the piers of Bowness (OpenStreetMap man_made=pier),
where the rowing boats, launches and windsurf boards wait, the lake steamer's berth and its round of the biggest island
(reverse out of the berth, turn, round the island, back in), the car ferry (the short route=ferry across the lake, with its
slipways and the road on each side) and the regatta's gates of buoys round the island. Called from build_assets_casterton.py
with ZONE=windermere (or alone: ZONE=windermere python3 build_s8.py rewrites course.json)."""
import json, math, os, sys
import numpy as np
from shapely.geometry import Polygon, LineString, Point, MultiPolygon, box
from shapely.ops import unary_union, nearest_points

def _parts(g): return [g] if g.geom_type == 'Polygon' else [q for q in getattr(g, 'geoms', []) if q.geom_type == 'Polygon']
def _chaikin(P, it=3, keep=()):
    for _ in range(it):
        Q = [P[0]]
        for i in range(len(P) - 1):
            a, b = P[i], P[i + 1]
            if i in keep or i + 1 in keep:
                Q.append(b if i + 1 in keep else (a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75)); continue
            Q.append((a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25)); Q.append((a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75))
        Q.append(P[-1]); P = Q; keep = ()
    return P
def _ring_from(R, p0, ccw=True):
    """The ring's points starting at the one nearest p0, once round (in the given sense)."""
    c = list(R.coords)[:-1]
    if Polygon(c).exterior.is_ccw != ccw: c = c[::-1]
    j = min(range(len(c)), key=lambda k: (c[k][0] - p0[0]) ** 2 + (c[k][1] - p0[1]) ** 2)
    return c[j:] + c[:j + 1]
def _resample(P, step):
    out = [P[0]]; acc = 0.0
    for i in range(1, len(P)):
        a, b = P[i - 1], P[i]; l = math.hypot(b[0] - a[0], b[1] - a[1])
        if l < 1e-6: continue
        while acc + l >= step:
            f = (step - acc) / l; a = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); out.append(a); l = math.hypot(b[0] - a[0], b[1] - a[1]); acc = 0.0
        acc += l
    if math.hypot(out[-1][0] - P[-1][0], out[-1][1] - P[-1][1]) > 0.5: out.append(P[-1])
    return out

def add_lake(course, ELS, loc, T, poly_of, log=print, center_name='Bowness'):
    ponds = course.get('ponds', []); lakes = [p for p in ponds if p.get('lake')]
    if not lakes: log('lake: none'); return
    main = max(lakes, key=lambda p: Polygon(p['poly']).area); name = main['name']; L = main['level']
    parts = [Polygon(p['poly'], p.get('holes') or []).buffer(0) for p in ponds if p['name'] == name and not p.get('river')]
    lake = unary_union(parts).buffer(3).buffer(-3)
    lake = max(_parts(lake), key=lambda g: g.area)
    core = [p for p in ponds if p.get('lake') and p['name'] == name]
    corep = unary_union([Polygon(p['poly'], p.get('holes') or []).buffer(0) for p in core])
    out = {'name': name, 'level': L}

    # ---- the piers (lines, or areas as their long axis) that reach the lake
    piers = []
    for el in ELS:
        t = T(el)
        if t.get('man_made') != 'pier' or el['type'] == 'node' or not el.get('geometry'): continue
        pts = [loc(q) for q in el['geometry']]
        closed = len(pts) > 3 and math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) < 0.5
        if closed:
            g = Polygon(pts).buffer(0)
            if g.is_empty or g.area < 6: continue
            rr = list(g.minimum_rotated_rectangle.exterior.coords)[:4]
            e1 = math.hypot(rr[1][0] - rr[0][0], rr[1][1] - rr[0][1]); e2 = math.hypot(rr[2][0] - rr[1][0], rr[2][1] - rr[1][1])
            if e1 >= e2: a = ((rr[0][0] + rr[3][0]) / 2, (rr[0][1] + rr[3][1]) / 2); b = ((rr[1][0] + rr[2][0]) / 2, (rr[1][1] + rr[2][1]) / 2); w = e2
            else: a = ((rr[0][0] + rr[1][0]) / 2, (rr[0][1] + rr[1][1]) / 2); b = ((rr[3][0] + rr[2][0]) / 2, (rr[3][1] + rr[2][1]) / 2); w = e1
            if w > 14: continue
            pl = [a, b]
        else:
            pl = pts; w = float(str(t.get('width', '2.6')).split()[0].replace(',', '.') or 2.6) if str(t.get('width', '')).replace('.', '').isdigit() else 2.6
        Ln = LineString(pl)
        if Ln.length < 5 or not Ln.intersects(lake.buffer(2)): continue
        # the end in the lake last
        if lake.contains(Point(pl[0])) and not lake.contains(Point(pl[-1])): pl = pl[::-1]
        piers.append({'p': [[round(x, 2), round(z, 2)] for x, z in pl], 'w': round(min(max(w, 1.6), 6), 1), 'n': t.get('name', ''), 'len': Ln.length})
    log('lake: piers', len(piers))

    # ---- Bowness: the place the craft and the steamer start from
    anchor = None
    for el in ELS:
        t = T(el); n = t.get('name', '')
        if el['type'] == 'node' and center_name.lower() in n.lower() and t.get('place') in ('town', 'village', 'suburb', 'locality', 'neighbourhood'):
            anchor = loc(el); break
    if anchor is None: anchor = (0.0, 0.0)
    rental = None
    for el in ELS:
        t = T(el)
        if t.get('amenity') == 'boat_rental' or t.get('shop') == 'boat_rental':
            p = loc(el) if el['type'] == 'node' else (lambda g: (g.centroid.x, g.centroid.y))(LineString([loc(q) for q in el['geometry']])) if el.get('geometry') else None
            if p and (rental is None or math.hypot(p[0] - anchor[0], p[1] - anchor[1]) < math.hypot(rental[0] - anchor[0], rental[1] - anchor[1])): rental = p
    near = sorted([p for p in piers if p['len'] > 25], key=lambda p: math.hypot(p['p'][-1][0] - anchor[0], p['p'][-1][1] - anchor[1]))
    mainp = max(near[:6], key=lambda p: p['len']) if near else None
    out['piers'] = [{'p': p['p'], 'w': p['w']} for p in piers]
    pier_geo = unary_union([LineString(p['p']).buffer(p['w'] / 2 + 0.3) for p in piers]) if piers else Polygon()

    # ---- the biggest island (a hole of the lake), with its name
    holes = [Polygon(h) for h in (lake.interiors if lake.geom_type == 'Polygon' else [])]
    isle = None
    if holes:
        hb = max(holes, key=lambda g: g.area)
        n_ = ''
        for el in ELS:
            t = T(el)
            if t.get('place') in ('island', 'islet') and t.get('name'):
                g = poly_of(el) if el['type'] != 'node' else Point(loc(el)).buffer(5)
                if g is not None and g.intersects(hb): n_ = t['name']; break
        isle = {'n': n_ or 'la isla', 'c': [round(hb.centroid.x, 1), round(hb.centroid.y, 1)], 'r': round(math.sqrt(hb.area / math.pi), 1), 'poly': hb}
        out['isle'] = {k: v for k, v in isle.items() if k != 'poly'}
    safe = lambda m: lake.buffer(-m)

    # ---- the steamer: berth alongside the main pier's lake end, bow to the shore
    if mainp and isle:
        pl = mainp['p']; E = pl[-1]; S_ = pl[-2]; l = math.hypot(S_[0] - E[0], S_[1] - E[1]) or 1
        din = ((S_[0] - E[0]) / l, (S_[1] - E[1]) / l); per = (-din[1], din[0]); yaw = math.atan2(din[1], din[0])
        best = None
        for side in (1, -1):
            for back in (12, 6, 18, 0, 24):
                off = mainp['w'] / 2 + 3.6 + 0.8
                B0 = (E[0] + din[0] * back + per[0] * side * off, E[1] + din[1] * back + per[1] * side * off)
                hull = Polygon([(B0[0] + din[0] * u - per[0] * v * side * 0 + per[0] * v, B0[1] + din[1] * u + per[1] * v) for u, v in ((-16.7, -3.7), (17, -3.7), (17, 3.7), (-16.7, 3.7))])
                if not safe(1).contains(hull) or hull.intersects(pier_geo): continue
                R = (B0[0] - din[0] * 110, B0[1] - din[1] * 110)
                if not safe(10).contains(LineString([B0, R]).buffer(4)): continue
                score = Point(R).distance(lake.exterior) - abs(back - 12)
                if best is None or score > best[0]: best = (score, side, B0, R)
        if best:
            _, side, B0, R = best
            # U-turn away from the pier: from R (bow to the shore) round to R2 (bow to the lake)
            arc = []
            for sd in (side, -side):
                C = (R[0] + per[0] * sd * 46, R[1] + per[1] * sd * 46); a0 = math.atan2(R[1] - C[1], R[0] - C[0])
                sense = 1 if (-math.sin(a0) * din[0] + math.cos(a0) * din[1]) > 0 else -1     # leave R with the bow still to the shore
                pts = [(C[0] + math.cos(a0 + sense * math.pi * k / 18) * 46, C[1] + math.sin(a0 + sense * math.pi * k / 18) * 46) for k in range(1, 19)]
                if safe(8).contains(LineString([R] + pts)): arc = pts; break
            # round the island and the islets close to it (Belle Isle has holmes a few metres off its shores)
            ring = None; hb = isle['poly']
            for near in (150, 0, 250):
                for d in (30, 45, 60, 80, 110):
                    G = unary_union([hb.buffer(d)] + [h.buffer(d) for h in holes if not h.equals(hb) and h.distance(hb) < near]).buffer(40).buffer(-40)
                    if G.geom_type == 'Polygon' and safe(12).contains(G.exterior): ring = G.exterior; break
                if ring: break
            if arc and ring:
                R2 = arc[-1]; loop = _ring_from(ring, R2, True)
                Ap = (B0[0] - din[0] * 170, B0[1] - din[1] * 170); A2 = (B0[0] - din[0] * 70, B0[1] - din[1] * 70)
                fwd = [R] + arc + loop + [Ap, A2, B0]
                fwd = _chaikin(fwd, 3)
                fwd = _resample(fwd, 6.0)
                fwd[-1] = B0
                ok = safe(4).contains(LineString(fwd[1:-6]))
                rev = [B0, R]
                out['berth'] = [round(B0[0], 2), round(B0[1], 2), round(yaw, 4)]
                out['cruise'] = [[round(x, 1), round(z, 1)] for x, z in rev + fwd[1:]]
                out['crRev'] = round(math.hypot(R[0] - B0[0], R[1] - B0[1]), 1)
                gp = (B0[0] - per[0] * side * (mainp['w'] / 2 + 3.6 + 0.8 - mainp['w'] / 2 + 0.1) + din[0] * -2, B0[1] - per[1] * side * (mainp['w'] / 2 + 3.6 + 0.8 - mainp['w'] / 2 + 0.1) + din[1] * -2)
                out['gang'] = [round(gp[0], 2), round(gp[1], 2)]
                out['berthSide'] = -side   # the pier is on this side of the boat (its local v)
                log('lake: steamer berth', out['berth'], 'path', len(out['cruise']), 'points', round(LineString(out['cruise']).length), 'm, clear' if ok else 'm, NOT CLEAR')
            else: log('lake: no steamer loop', bool(arc), bool(ring))
        else: log('lake: no steamer berth')

    # ---- the regatta: a triangle of buoys in the bay, from just off the boats (a ring round the island would be 3 km: too long
    # for a rowing boat), with a gate at each corner and halfway along each side
    boats_at = rental or (tuple(mainp['p'][0]) if mainp else anchor)
    reg_from = None
    # ---- where the craft wait: a few metres off the shore by the boat hire
    spots = []
    shoreR = max(_parts(corep.buffer(-7)), key=lambda g: g.area).exterior if not corep.is_empty else None
    if shoreR is not None:
        s0 = shoreR.project(Point(boats_at)); Ls = shoreR.length; deep = corep.buffer(-30)
        for k in range(0, 80):
            for sg in (1, -1):
                s_ = (s0 + sg * k * 4.5) % Ls; p = shoreR.interpolate(s_)
                if p.distance(pier_geo) < 4 or any(math.hypot(p.x - q[0], p.y - q[1]) < 4.5 for q in spots): continue
                if not corep.buffer(-5).contains(p): continue
                dp = nearest_points(p, deep.boundary)[1] if not deep.is_empty else p
                spots.append((round(p.x, 1), round(p.y, 1), round(math.atan2(dp.y - p.y, dp.x - p.x), 3)))
                if len(spots) >= 8: break
            if len(spots) >= 8: break
        spots.sort(key=lambda q: math.hypot(q[0] - boats_at[0], q[1] - boats_at[1]))
        out['boats'] = {'row': [list(q) for q in spots[:4]], 'boat': [list(q) for q in spots[4:6]], 'wind': [list(q) for q in spots[6:8]]}
        log('lake: craft', len(spots))
        if spots: reg_from = spots[0]
    if reg_from:
        bx, bz, ya = reg_from; best = None
        for L_ in (240, 210, 180, 150):
            for dy in (0, 0.35, -0.35, 0.7, -0.7):
                n0 = ya + dy; S0 = (bx + math.cos(n0) * 70, bz + math.sin(n0) * 70)
                for sg in (1, -1):
                    P1 = (S0[0] + math.cos(n0 + sg * 0.52) * L_, S0[1] + math.sin(n0 + sg * 0.52) * L_); P2 = (S0[0] + math.cos(n0 - sg * 0.52) * L_, S0[1] + math.sin(n0 - sg * 0.52) * L_)
                    tri = LineString([S0, P1, P2, S0])
                    if safe(22).contains(tri) and not tri.buffer(12).intersects(pier_geo): best = (S0, P1, P2); break
                if best: break
            if best: break
        if best:
            S0, P1, P2 = best; V = [S0, P1, P2]; gates = []
            for i in range(3):
                a, b = V[i], V[(i + 1) % 3]; prv = V[(i - 1) % 3]
                ain = math.atan2(a[1] - prv[1], a[0] - prv[0]); aout = math.atan2(b[1] - a[1], b[0] - a[0])
                yaw = math.atan2(math.sin(ain) + math.sin(aout), math.cos(ain) + math.cos(aout)) if i else aout
                gates.append([round(a[0], 1), round(a[1], 1), round(yaw, 4)])
                m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gates.append([round(m[0], 1), round(m[1], 1), round(aout, 4)])
            Ln = LineString([S0, P1, P2, S0]).length
            out['race'] = {'gates': gates, 'len': round(Ln, 1)}
            log('lake: regatta triangle', round(Ln), 'm')
        else: log('lake: no regatta')

    # ---- the car ferry: the short route=ferry across the lake
    fbest = None
    for el in ELS:
        t = T(el)
        if t.get('route') != 'ferry' or el['type'] != 'way' or not el.get('geometry'): continue
        pts = [loc(q) for q in el['geometry']]; Ln = LineString(pts)
        if not (250 < Ln.length < 1500) or not Ln.intersects(lake): continue
        sc = (t.get('motor_vehicle') == 'yes') * 2 + ('ferry' in t.get('name', '').lower())
        if fbest is None or sc > fbest[2]: fbest = (pts, t, sc)
    if fbest:
        pts, t, _ = fbest; a, b = pts[0], pts[-1]
        if a[0] < b[0]: a, b = b, a; pts = pts[::-1]            # A is the east side (Bowness)
        Ln = LineString([a, b]); inter = Ln.intersection(lake.exterior)
        ip = [inter] if inter.geom_type == 'Point' else list(getattr(inter, 'geoms', []))
        sa = min(ip, key=lambda p: p.distance(Point(a))) if ip else Point(a); sb = min(ip, key=lambda p: p.distance(Point(b))) if ip else Point(b)
        ux, uz = (b[0] - a[0]) / Ln.length, (b[1] - a[1]) / Ln.length
        def road_pt(s, sg):
            best = None
            for el2 in ELS:
                t2 = T(el2)
                if el2['type'] != 'way' or not t2.get('highway') or t2.get('highway') in ('footway', 'path', 'steps', 'bridleway', 'cycleway') or not el2.get('geometry'): continue
                R2 = LineString([loc(q) for q in el2['geometry']])
                d = R2.distance(s)
                if d < 40 and (best is None or d < best[0]): best = (d, R2)
            if best:
                R2 = best[1]; s0 = R2.project(s)
                for ds in (22, -22):
                    p = R2.interpolate(min(R2.length, max(0, s0 + ds)))
                    if not lake.buffer(4).contains(p) and p.distance(s) > 12: return (p.x, p.y)
            return (s.x - sg * ux * 22, s.y - sg * uz * 22)
        def term_name(p):
            bn, bd = '', 300
            for el2 in ELS:
                t2 = T(el2)
                if t2.get('amenity') == 'ferry_terminal' and t2.get('name') and el2['type'] == 'node':
                    q = loc(el2); d = math.hypot(q[0] - p.x, q[1] - p.y)
                    if d < bd: bd, bn = d, t2['name']
            return bn
        ra, rb = road_pt(sa, 1), road_pt(sb, -1)
        out['ferry'] = {'a': [round(sa.x, 1), round(sa.y, 1)], 'b': [round(sb.x, 1), round(sb.y, 1)], 'ra': [round(ra[0], 1), round(ra[1], 1)], 'rb': [round(rb[0], 1), round(rb[1], 1)],
                        'na': term_name(sa), 'nb': term_name(sb), 'n': t.get('name', '')}
        log('lake: ferry', out['ferry'], round(sa.distance(sb)), 'm')
    else: log('lake: no ferry')
    course['lake'] = out

if __name__ == '__main__':
    sys.argv = sys.argv[:1]
    import build_assets_casterton as B
    p = os.path.join(B.OUT, 'course.json'); c = json.load(open(p))
    add_lake(c, B.ELS, B.loc, B.T, B.poly_of, B.log)
    json.dump(c, open(p, 'w'), separators=(',', ':'), ensure_ascii=False)
