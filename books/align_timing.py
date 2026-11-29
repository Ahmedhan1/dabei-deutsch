"""Precise transcript timing for every book chapter.

The book transcripts carry start times in whole seconds (often several lines share one second),
so the highlighted line runs ahead or skips lines. This tool aligns every transcript line to the
word-level timings of the original YouTube captions (json3) and writes, per band,
  timing/band<N>.json = {"v": 1, "chapters": {"<kap>": {"n": <segments>, "video": "<id>", "t": [...], "e": [...]}}}
with start (t) and end (e) in seconds (2 decimals). The app uses them instead of the rounded times.

Read-only on the book data. Usage:
  python3 align_timing.py <book-data.js files...> --out timing/   [--report]
Caption sources: 01_sources/captions_json3/<id>*.json3 and 01_sources/captions_web/<id>.json3
"""
import bisect, difflib, functools, glob, json, math, os, re, sys, unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CAP_DIRS = [os.path.join(ROOT, "01_sources", "captions_json3"), os.path.join(ROOT, "01_sources", "captions_web")]
WORD_S = 0.32          # assumed length of an unmatched word (s)
WIN_BEFORE = 3.0       # a line is searched from this many seconds before its rounded start ...
WIN_AFTER = 9.0        # ... to this many seconds after it (rounded starts are early by ~1 s)
EXPECTED_SHIFT = 1.0   # ties go to the candidate closest to rounded start + this
MIN_SHARE = 0.5        # share of a line's words (in order) that must be found
MIN_GAP = 0.08         # starts are strictly increasing by at least this
TAIL_GAP = 3           # a matched tail word more than this many caption words away is dropped
GAP_PEN = 1.0          # score penalty per skipped caption word inside a match
DIST_PEN = 1.5         # score penalty per second away from where the line is expected
ANCHORS = 3            # a line may start on one of its first words (ASR misses words)
NO_CAPS_SHIFT = 1.1     # typical lateness of real speech vs. the rounded starts (measured)
KW_LEAD = 0.25         # a spoken keyword card lights up this much before its words


def norm(w):
    w = unicodedata.normalize("NFKC", w).lower().replace("ß", "ss")
    w = re.sub(r"[^\wäöü]+", "", w)
    return w


def tokens(text):
    text = re.sub(r"\[[^\]]*\]", " ", text)            # [Musik], [Lachen]
    return [t for t in (norm(x) for x in re.split(r"[\s\-–—/…]+", text)) if t]


def caption_file(vid):
    for d in CAP_DIRS:
        for f in sorted(glob.glob(os.path.join(d, glob.escape(vid) + "*.json3"))):
            return f
    return None


def caption_words(path):
    """[(start_s, end_s, token)] from a json3 file (word offsets if present, else spread over the event)."""
    d = json.load(open(path, encoding="utf-8"))
    evs = [e for e in d.get("events", []) if e.get("segs") and any(s.get("utf8", "").strip() for s in e["segs"])]
    out = []
    for i, e in enumerate(evs):
        t0, dur = e.get("tStartMs", 0), e.get("dDurationMs", 0)
        segs = [s for s in e["segs"] if s.get("utf8", "").strip()]
        word_level = any("tOffsetMs" in s for s in segs[1:]) or (len(segs) == 1 and len(tokens(segs[0]["utf8"])) <= 1)
        if word_level:
            for s in segs:
                for tk in tokens(s["utf8"]):
                    out.append([(t0 + s.get("tOffsetMs", 0)) / 1000, None, tk])
        else:
            # one text block per event (manual / non-word captions): spread its words over the time
            # the block is spoken, i.e. until the next block starts (blocks overlap while rolling)
            nxt = evs[i + 1].get("tStartMs", t0 + dur) if i + 1 < len(evs) else t0 + dur
            span = max(300, min(dur, nxt - t0) if nxt > t0 else dur)
            tks = [tk for s in segs for tk in tokens(s["utf8"])]
            for j, tk in enumerate(tks):
                out.append([(t0 + span * j / max(1, len(tks))) / 1000, None, tk])
    out.sort(key=lambda x: x[0])
    for i, w in enumerate(out):  # word end = next word start, capped
        nxt = out[i + 1][0] if i + 1 < len(out) else w[0] + 0.6
        w[1] = min(nxt, w[0] + 1.2)
    return out


@functools.lru_cache(maxsize=200000)
def same(a, b):
    """Caption words are automatic speech recognition: accept small spelling differences."""
    if a == b:
        return True
    if min(len(a), len(b)) >= 4 and (a.startswith(b) or b.startswith(a)):
        return True
    if min(len(a), len(b)) >= 4 and abs(len(a) - len(b)) <= 3:
        return difflib.SequenceMatcher(None, a, b).ratio() >= 0.75
    return False


def best_pairs(tk, W, off, j, lim):
    """Weighted in-order matching (LCS) of line tokens tk[off:] against caption words W[j:lim],
    with tk[off] fixed on W[j]. Weight = word length, so 'Manuel' beats 'ich'+'bin'."""
    A = tk[off + 1:]; B = W[j + 1:lim]; na, nb = len(A), len(B)
    if not na or not nb:
        return [(off, j)]
    D = [[0] * (nb + 1) for _ in range(na + 1)]
    for x in range(na - 1, -1, -1):
        for y in range(nb - 1, -1, -1):
            v = D[x + 1][y] if D[x + 1][y] >= D[x][y + 1] else D[x][y + 1]
            if same(A[x], B[y]):
                v2 = len(A[x]) + D[x + 1][y + 1]
                if v2 > v: v = v2
            D[x][y] = v
    m, x, y = [(off, j)], 0, 0
    while x < na and y < nb:
        if same(A[x], B[y]) and D[x][y] == len(A[x]) + D[x + 1][y + 1]:
            m.append((off + 1 + x, j + 1 + y)); x += 1; y += 1
        elif D[x + 1][y] >= D[x][y + 1]:
            x += 1
        else:
            y += 1
    return m


def align_chapter(ch, words):
    """Local, in-order alignment.
    1. Every line is looked up only near its rounded start (WIN_BEFORE .. WIN_AFTER s), after the
       previous matched line, anchored on one of its first ANCHORS words; its words must follow in
       order (fuzzy). Repeated phrases elsewhere in the video cannot pull a line to the wrong place.
    2. Lines without a trustworthy match are laid over the caption words that no matched line used
       between their neighbours (that is where they are being said), by their word counts.
    3. Silent title cards (keyword lines that are not spoken) light up just before the next line."""
    T = ch["transcript"]; n = len(T)
    seg_tok = [tokens(s.get("text", "")) for s in T]
    kw = [s.get("kind") == "keyword" for s in T]
    W = [w[2] for w in words]; WT = [w[0] for w in words]
    start, end, span = [None] * n, [None] * n, [None] * n
    lastj, last_start, prev_end, matched_words, total_words = 0, -1.0, 0.0, 0, 0
    for i, tk in enumerate(seg_tok):
        if not tk:
            continue
        k = len(tk); total_words += k
        t_old = float(T[i].get("t", 0))
        lo = max(bisect.bisect_left(WT, t_old - WIN_BEFORE), lastj)
        hi = bisect.bisect_right(WT, t_old + WIN_AFTER)
        need = k if (k <= 2 or kw[i]) else max(2, math.ceil(k * MIN_SHARE))
        best = None
        for j in range(lo, hi):
            off = next((q for q in range(min(ANCHORS, k)) if same(W[j], tk[q])), None)
            if off is None or (off and k <= 2):
                continue
            m = best_pairs(tk, W, off, j, min(len(W), j + int(1.3 * k) + 4))
            # drop stray tail matches far from the rest (they belong to the following lines)
            for z in range(1, len(m)):
                if (m[z][1] - m[z - 1][1]) - (m[z][0] - m[z - 1][0]) > TAIL_GAP and z >= max(1, need):
                    m = m[:z]; break
            wscore = sum(len(tk[q]) for q, _ in m)                 # long (content) words count more
            gaps = (m[-1][1] - m[0][1]) - (m[-1][0] - m[0][0])      # caption words skipped inside
            # speech is sequential: expect the line right after the previous one, not before its rounded start
            expect = max(t_old + EXPECTED_SHIFT, prev_end)
            key = (wscore - GAP_PEN * max(0, gaps) - DIST_PEN * abs(WT[j] - off * WORD_S - expect),)
            if best is None or key > best[0]:
                best = (key, m)
        if best and len(best[1]) >= need and (k <= 2 or len(best[1]) >= 2):
            m = best[1]; (q0, j0), (q1, j1) = m[0], m[-1]
            s0 = max(0.0, WT[j0] - q0 * WORD_S - (KW_LEAD if kw[i] else 0.0))
            if s0 > last_start:
                start[i] = s0; end[i] = words[j1][1] + (k - 1 - q1) * WORD_S; span[i] = (j0, j1)
                if not kw[i]: prev_end = words[j1][1]
                last_start = s0; matched_words += len(m)
                if not kw[i]: lastj = j1 + 1          # the next line starts after these words (a card consumes none)
    # 2./3. unmatched runs between matched neighbours
    filled = 0
    i = 0
    while i < n:
        if start[i] is not None:
            i += 1; continue
        a = i - 1 if i > 0 else None
        b = i
        while b < n and start[b] is None:
            b += 1
        run = list(range(i, b)); filled += len(run)
        nb = b if b < n else None
        t_lo = start[a] + MIN_GAP if a is not None else 0.0
        t_hi = start[nb] if nb is not None else max(t_lo + 3.0 * len(run), float(T[run[-1]].get("t", 0)) + 3.0)
        # caption words between the neighbours that no matched line used
        ja = (span[a][1] + 1) if a is not None and span[a] else bisect.bisect_left(WT, t_lo)
        jb = span[nb][0] if nb is not None and span[nb] else bisect.bisect_left(WT, t_hi)
        free = [WT[j] for j in range(ja, jb) if t_lo <= WT[j] < t_hi]
        spoken = [r for r in run if not kw[r]]
        wts = [max(1, len(seg_tok[r])) for r in spoken]
        tot, acc = sum(wts), 0
        for r, wgt in zip(spoken, wts):
            share = acc / tot if tot else 0.0
            if free:
                start[r] = free[min(len(free) - 1, int(share * len(free)))]
            else:
                start[r] = t_lo + (t_hi - t_lo) * share
            acc += wgt
        for r in run:
            if kw[r]:
                nxt_t = next((start[x] for x in range(r + 1, n) if start[x] is not None), t_hi)
                prv_t = next((start[x] for x in range(r - 1, -1, -1) if start[x] is not None), 0.0)
                start[r] = max(prv_t + MIN_GAP, nxt_t - 1.2)
        i = b
    # safety net: a spoken line whose words are not heard while it is highlighted falls back to
    # its rounded start (or that + the chapter offset) when its words are heard there instead
    def heard(i, a, b):
        tk = seg_tok[i]
        lo, hi = bisect.bisect_left(WT, a - 0.4), bisect.bisect_right(WT, b + 0.4)
        win = W[lo:hi]
        return sum(1 for t in tk if any(same(t, x) for x in win)) / max(1, len(tk))
    shifts = sorted(start[i] - float(T[i].get("t", 0)) for i in range(n) if span[i])
    shift = shifts[len(shifts) // 2] if shifts else EXPECTED_SHIFT
    for i in range(n):
        if kw[i] or len(seg_tok[i]) < 3:
            continue
        nxt = start[i + 1] if i + 1 < n else start[i] + 5
        if heard(i, start[i], min(end[i] if end[i] else nxt, nxt)) >= 0.5:
            continue
        lo_ = start[i - 1] + MIN_GAP if i else 0.0
        for cand in (float(T[i].get("t", 0)) + shift, float(T[i].get("t", 0))):
            if lo_ < cand < nxt - MIN_GAP and heard(i, cand, nxt) >= 0.5:
                start[i] = cand; end[i] = None; break
    # strictly increasing starts; ends not past the next start
    for i in range(1, n):
        if start[i] <= start[i - 1]:
            start[i] = start[i - 1] + MIN_GAP
    for i in range(n):
        nxt = start[i + 1] if i + 1 < n else None
        e = end[i] if end[i] is not None else (nxt if nxt is not None else start[i] + 3)
        if nxt is not None:
            e = min(e, nxt)
        end[i] = max(e, start[i] + 0.05)
    return [round(x, 2) for x in start], [round(x, 2) for x in end], filled, matched_words / max(1, total_words)


def estimate_chapter(ch, shift=NO_CAPS_SHIFT):
    """No captions for this video: rounded start + the typical offset, and lines that share a
    second are spread over the time until the next different start by their word counts."""
    T = ch["transcript"]; n = len(T)
    t = [float(s.get("t", 0)) for s in T]
    start = [0.0] * n; i = 0
    while i < n:
        j = i
        while j + 1 < n and t[j + 1] == t[i]:
            j += 1
        nxt = t[j + 1] if j + 1 < n else t[i] + 3.0 * (j - i + 1)
        wts = [max(1, len(tokens(T[k].get("text", "")))) for k in range(i, j + 1)]
        acc = 0
        for k, wg in zip(range(i, j + 1), wts):
            start[k] = t[i] + shift + (nxt - t[i]) * acc / sum(wts); acc += wg
        i = j + 1
    for i in range(1, n):
        if start[i] <= start[i - 1]:
            start[i] = start[i - 1] + MIN_GAP
    end = [start[i + 1] if i + 1 < n else start[i] + 3 for i in range(n)]
    return [round(x, 2) for x in start], [round(x, 2) for x in end]


def load_book(path):
    s = open(path, encoding="utf-8").read()
    m = re.search(r"window\.BOOK\s*=\s*", s)
    return json.loads(s[m.end():].rstrip().rstrip(";"))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "timing"
    args = [a for a in args if a != out]
    os.makedirs(out, exist_ok=True)
    tot = {"chapters": 0, "no_caps": 0, "segs": 0, "filled": 0}
    for p in args:
        book = load_book(p); no = book["book"]["no"]; res = {}
        for ch in book["chapters"]:
            vid, T = ch.get("video_id"), ch.get("transcript") or []
            if not vid or not T:
                continue
            f = caption_file(vid)
            if not f:
                t, e = estimate_chapter(ch)
                res[str(ch["kap"])] = {"n": len(T), "video": vid, "t": t, "e": e, "est": 1}
                tot["no_caps"] += 1; print(f"  band{no} kap{ch['kap']} {vid}: no captions -> estimated", file=sys.stderr); continue
            t, e, filled, cov = align_chapter(ch, caption_words(f))
            res[str(ch["kap"])] = {"n": len(T), "video": vid, "t": t, "e": e}
            tot["chapters"] += 1; tot["segs"] += len(T); tot["filled"] += filled
            if "--report" in sys.argv:
                print(f"  band{no} kap{ch['kap']:>2} {vid} segs {len(T):>3} word-coverage {cov:.0%} interpolated {filled}")
        json.dump({"v": 1, "chapters": res}, open(os.path.join(out, f"band{no}.json"), "w"), separators=(",", ":"))
        print(f"band{no}: {len(res)} chapters")
    print(json.dumps(tot))


if __name__ == "__main__":
    main()
