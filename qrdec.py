import sys
from PIL import Image

def load(path):
    im = Image.open(path).convert('L')
    w, h = im.size
    px = im.load()
    TH = 140
    b = [[1 if px[x, y] < TH else 0 for x in range(w)] for y in range(h)]
    return b, w, h

def runs(row):
    out = []
    cur = row[0]; start = 0
    for i in range(1, len(row)):
        if row[i] != cur:
            out.append((cur, start, i - start)); cur = row[i]; start = i
    out.append((cur, start, len(row) - start))
    return out

def find_finders(b, w, h):
    cands = []
    for y in range(h):
        row = b[y]
        rr = runs(row)
        for i in range(len(rr) - 4):
            seg = rr[i:i+5]
            if [s[0] for s in seg] != [1,0,1,0,1]:
                continue
            L = [s[2] for s in seg]
            tot = sum(L)
            u = tot / 7.0
            if u < 1.0:
                continue
            if abs(L[2] - 3*u) > 1.5*u:
                continue
            if any(abs(L[k] - u) > 1.2*u for k in (0,1,3,4)):
                continue
            cx = seg[2][1] + seg[2][2] / 2.0
            cands.append((cx, y, u))
    # cluster
    clusters = []
    for cx, y, u in cands:
        for c in clusters:
            if abs(c['x'] - cx) < 3*u and abs(c['y'] - y) < 3*u:
                c['pts'].append((cx, y, u))
                c['x'] = sum(p[0] for p in c['pts'])/len(c['pts'])
                c['y'] = sum(p[1] for p in c['pts'])/len(c['pts'])
                break
        else:
            clusters.append({'x': cx, 'y': y, 'pts': [(cx, y, u)]})
    clusters = [c for c in clusters if len(c['pts']) >= 3]
    clusters.sort(key=lambda c: -len(c['pts']))
    return clusters[:6]

def main(path):
    b, w, h = load(path)
    cl = find_finders(b, w, h)
    print("clusters:", [(round(c['x'],1), round(c['y'],1), len(c['pts'])) for c in cl])
    if len(cl) < 3:
        print("FAIL: finders"); return
    cl = cl[:3]
    # order: TL = min x+y ; TR = max x ; BL = max y
    cl.sort(key=lambda c: c['x'] + c['y'])
    tl = cl[0]
    rest = cl[1:]
    rest.sort(key=lambda c: c['x'])
    tr = rest[-1]; bl = rest[0]
    if rest[0]['y'] > rest[1]['y']:
        tr, bl = rest[0], rest[1]
    import math
    d1 = math.dist((tl['x'], tl['y']), (tr['x'], tr['y']))
    d2 = math.dist((tl['x'], tl['y']), (bl['x'], bl['y']))
    unit = sum(p[2] for c in cl for p in c['pts']) / sum(len(c['pts']) for c in cl)
    N = round((d1 + d2) / 2.0 / unit) + 7
    module = (d1 + d2) / 2.0 / (N - 7)
    print("unit", round(unit,3), "N", N, "module", round(module,3))
    if (N - 21) % 4 != 0:
        print("FAIL: bad N"); return
    ox = tl['x'] - 3.5 * module
    oy = tl['y'] - 3.5 * module
    def mod(r, c):
        x = ox + (c + 0.5) * module
        y = oy + (r + 0.5) * module
        xi, yi = int(round(x)), int(round(y))
        if 0 <= xi < w and 0 <= yi < h:
            return b[yi][xi]
        return 0
    # format info
    bits = 0
    for i in range(6):
        bits = (bits << 1) | mod(8, i)
    bits = (bits << 1) | mod(8, 7)
    bits = (bits << 1) | mod(8, 8)
    bits = (bits << 1) | mod(7, 8)
    for i in range(5, -1, -1):
        bits = (bits << 1) | mod(i, 8)
    data = bits ^ 0x5412
    ecl = (data >> 13) & 3
    mask = (data >> 10) & 7
    print("fmt raw", bin(bits), "ecl", ecl, "mask", mask)
    # function-module map
    isfn = [[False]*N for _ in range(N)]
    def setf(r, c):
        if 0 <= r < N and 0 <= c < N:
            isfn[r][c] = True
    for r in range(9):
        for c in range(9):
            setf(r, c)
    for r in range(9):
        for c in range(N-8, N):
            setf(r, c)
    for r in range(N-8, N):
        for c in range(9):
            setf(r, c)
    for i in range(N):
        setf(6, i); setf(i, 6)
    # alignment patterns
    v = (N - 21) // 4 + 1
    if v > 1:
        pos = [6]
        step = 0
        # standard alignment positions
        tbl = {2:[6,18],3:[6,22],4:[6,26],5:[6,30],6:[6,34],7:[6,22,38],8:[6,24,42],9:[6,26,46],10:[6,28,50]}
        if v in tbl:
            pos = tbl[v]
        else:
            cnt = v // 7 + 2
            step = 26 if v >= 32 else 24 if v >= 25 else 22 if v >= 18 else 20 if v >= 11 else 18
            size = N - 13
            p = [6]
            cur = N - 7
            for _ in range(cnt - 1):
                p.append(cur); cur -= step
            pos = sorted(p)
        for a in pos:
            for bb in pos:
                if (a == 6 and bb == 6) or (a == 6 and bb == N-7) or (a == N-7 and bb == 6):
                    continue
                for dr in range(-2, 3):
                    for dc in range(-2, 3):
                        setf(a+dr, bb+dc)
    # dark module
    setf(N-8, 8)
    # read codewords
    def maskf(r, c, m):
        if m == 0: return (r + c) % 2 == 0
        if m == 1: return r % 2 == 0
        if m == 2: return c % 3 == 0
        if m == 3: return (r + c) % 3 == 0
        if m == 4: return (r // 2 + c // 3) % 2 == 0
        if m == 5: return (r * c) % 2 + (r * c) % 3 == 0
        if m == 6: return ((r * c) % 2 + (r * c) % 3) % 2 == 0
        if m == 7: return ((r + c) % 2 + (r * c) % 3) % 2 == 0
        return False
    bitslist = []
    col = N - 1
    upward = True
    while col > 0:
        if col == 6:
            col -= 1
        rows = range(N-1, -1, -1) if upward else range(N)
        for r in rows:
            for c in (col, col-1):
                if not isfn[r][c]:
                    v2 = mod(r, c)
                    if maskf(r, c, mask):
                        v2 ^= 1
                    bitslist.append(v2)
        upward = not upward
        col -= 2
    codewords = []
    for i in range(0, len(bitslist) - 7, 8):
        byte = 0
        for k in range(8):
            byte = (byte << 1) | bitslist[i+k]
        codewords.append(byte)
    print("codewords", len(codewords), codewords[:20])
    # parse segments
    bs = ''.join(str(x) for x in bitslist)
    pos = 0
    out = b''
    while pos + 4 <= len(bs):
        mode = int(bs[pos:pos+4], 2); pos += 4
        if mode == 0:
            break
        if mode == 4:
            cb = 8 if v <= 9 else 16
            cnt = int(bs[pos:pos+cb], 2); pos += cb
            data_bits = bs[pos:pos+8*cnt]; pos += 8*cnt
            out += bytes(int(data_bits[i:i+8], 2) for i in range(0, 8*cnt, 8))
        elif mode == 2:
            cb = 9 if v <= 9 else 11
            cnt = int(bs[pos:pos+cb], 2); pos += cb
            alpha = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:"
            s = ''
            n = cnt
            while n >= 2:
                v3 = int(bs[pos:pos+11], 2); pos += 11
                s += alpha[v3 // 45] + alpha[v3 % 45]
                n -= 2
            if n == 1:
                v3 = int(bs[pos:pos+6], 2); pos += 6
                s += alpha[v3]
            out += s.encode()
        else:
            print("mode", mode, "at", pos)
            break
    print("PAYLOAD:", out.decode('utf-8', 'replace'))

main(sys.argv[1])
