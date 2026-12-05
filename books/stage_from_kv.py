"""Build ./dist (public static assets) from the live BOOKS KV namespace. Read-only on KV.
Needs env CLOUDFLARE_API_TOKEN (Workers KV read). Never copies index.html or book-data.js."""
import os, json, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor
A = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "4679bb21f13d7a85e83c68ea96972c34")
NS = "300c649da8424f6e86522549cb0b89f4"
BASE = f"https://api.cloudflare.com/client/v4/accounts/{A}/storage/kv/namespaces/{NS}"
# KV_DIR=<backup>/kv/BOOKS builds from a local backup (self-hosted server) instead of the live KV
KV_DIR = os.environ.get("KV_DIR")
if KV_DIR:
    LOCAL = {k["n"]: os.path.join(KV_DIR, k["f"]) for k in json.load(open(os.path.join(KV_DIR, "index.json")))}
else:
    import requests
    S = requests.Session(); S.headers["Authorization"] = "Bearer " + os.environ["CLOUDFLARE_API_TOKEN"]
OUT = os.environ.get("OUT_DIR") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "dist")
SECRET = {"index.html", "book-data.js"}
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from patch_app import patch, patch_css

def get(k):
    if KV_DIR:
        if k not in LOCAL: raise SystemExit("missing in backup: " + k)
        return open(LOCAL[k], "rb").read()
    for _ in range(5):
        r = S.get(BASE + "/values/" + urllib.parse.quote(k, safe=""))
        if r.status_code == 200: return r.content
    r.raise_for_status()

def keys(prefix):
    if KV_DIR: return sorted(k for k in LOCAL if k.startswith(prefix))
    out, cur = [], None
    while True:
        p = {"prefix": prefix, "limit": 1000, **({"cursor": cur} if cur else {})}
        j = S.get(BASE + "/keys", params=p).json(); out += [k["name"] for k in j["result"]]
        cur = j["result_info"].get("cursor")
        if not cur: return out

def write(path, data):
    name = path.rsplit("/", 1)[1]
    if name in SECRET: return
    if name == "app.js": data = patch(data.decode("utf-8")).encode("utf-8")
    if name == "app.css": data = patch_css(data.decode("utf-8")).encode("utf-8")
    f = OUT + path; os.makedirs(os.path.dirname(f), exist_ok=True); open(f, "wb").write(data)

books = json.loads(get("pack:/_meta/books.json"))
nos = sorted(b["no"] for b in books)
n_files = 0
for n in nos:
    ks = [k for k in keys(f"asset:/band{n}/") if k.rsplit("/", 1)[1] not in SECRET]
    if ks:  # A1 style: one key per file
        with ThreadPoolExecutor(8) as ex:
            for k, v in zip(ks, ex.map(get, ks)): write(k[len("asset:"):], v); n_files += 1
        continue
    idx = json.loads(get(f"pack:/band{n}/index")); v = idx.pop("__v")
    by_chunk = {}
    for p, (c, o, l) in idx.items(): by_chunk.setdefault(c, []).append((p, o, l))
    for c, items in by_chunk.items():
        if all(p.rsplit("/", 1)[1] in SECRET for p, _, _ in items): continue
        buf = get(f"pack:/band{n}/{v}/{c}")
        for p, o, l in items:
            if p.rsplit("/", 1)[1] not in SECRET: write(p, buf[o:o + l]); n_files += 1
    print("band", n, "ok", flush=True)
import shutil; shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), "_headers"), os.path.join(OUT, "_headers"))
# precise transcript timings (align_timing.py) next to each band's app.js
TIM = os.path.join(os.path.dirname(os.path.abspath(__file__)), "timing")
for n in nos:
    f = os.path.join(TIM, f"band{n}.json")
    if os.path.exists(f) and os.path.isdir(os.path.join(OUT, f"band{n}")):
        shutil.copy(f, os.path.join(OUT, f"band{n}", "timing.json")); print("timing", n)
# dabei reader layer (code only: no book content), added to every book page by the Worker
RD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "reader")
os.makedirs(os.path.join(OUT, "_dabei"), exist_ok=True)
for f in ("reader.js", "reader.css", "kursbuch.js", "kursbuch.css"): shutil.copy(os.path.join(RD, f), os.path.join(OUT, "_dabei", f))
# publishers' covers for the library (private repo only: kursbuch/covers; the public copy has none and skips this)
CV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kursbuch", "covers")
if os.path.isdir(CV): shutil.copytree(CV, os.path.join(OUT, "_dabei", "covers"), dirs_exist_ok=True)
leaks = [r for r, _, fs in os.walk(OUT) for f in fs if f in SECRET]
assert not leaks, leaks
print("files", n_files, "bands", nos)
