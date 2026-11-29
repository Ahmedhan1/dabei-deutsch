"""Patches applied to every band's app.js (A1, A2, B1, B2) when building dist/.
Each patch must match exactly once, otherwise the build stops."""
import re

# Transcript follows the video: position measured relative to the transcript box,
# scroll only when the active line changes, and pause for 8 s whenever the reader
# scrolls or touches the transcript themselves.
NEW_POLL = r'''function startPoll(ch) {
    clearInterval(pollTimer);
    let last = -1;
    pollTimer = setInterval(() => {
      const box = $(".transcript");
      if (box && !box._egUser) {
        box._egUser = true;
        const pause = () => { box._egUntil = Date.now() + 8000; };
        ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"].forEach(ev => box.addEventListener(ev, pause, { passive: true }));
      }
      if (!player || !player.getCurrentTime) return;
      const t = player.getCurrentTime(); let idx = -1;
      ch.transcript.forEach((s, i) => { if (s.t <= t + 0.3) idx = i; });
      const segs = $$(".seg");
      if (idx !== last) { if (segs[last]) segs[last].classList.remove("on"); last = idx; if (segs[idx]) segs[idx].classList.add("on"); }
      if (idx < 0 || !segs[idx]) return;
      const el = segs[idx];
      if (!follow || !box || Date.now() < (box._egUntil || 0) || box.scrollHeight <= box.clientHeight) return;
      const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
      const h = Math.min(el.offsetHeight, box.clientHeight - 60);
      if (top < box.scrollTop + 30 || top + h > box.scrollTop + box.clientHeight - 30) {
        const target = Math.max(0, top - Math.max(30, Math.min(box.clientHeight / 3, box.clientHeight - h - 30)));
        box.scrollTo({ top: target, behavior: Math.abs(target - box.scrollTop) > box.clientHeight ? "auto" : "smooth" });
      }
    }, 400);
  }
  '''

PATTERN = re.compile(r"function startPoll\(ch\) \{.*?\n  (?=function stopPlayer\(\))", re.S)


def patch(js: str) -> str:
    n = len(PATTERN.findall(js))
    if n != 1:
        raise SystemExit(f"app.js transcript patch: expected 1 match, got {n}")
    js = PATTERN.sub(lambda m: NEW_POLL, js)
    return js.replace("setInterval(chk, 5 * 60e3); chk();", "setInterval(chk, 30 * 60e3);")


# Reserve space for scene images inside the transcript so lazy loading does not shift the lines.
CSS_ADD = "\n.tframe img{aspect-ratio:16/9;object-fit:cover;background:rgba(127,127,127,.15)}\n.transcript{overscroll-behavior:contain}\n"


def patch_css(css: str) -> str:
    return css if ".tframe img{aspect-ratio" in css else css + CSS_ADD
