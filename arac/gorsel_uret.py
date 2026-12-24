"""gorsel/ klasöründeki resimleri js/sahne.js'teki 3D modellerden üretir.
Kullanım: python arac/gorsel_uret.py [taslak] [sahne ...]      (pip install playwright gerekir)"""
import base64, functools, http.server, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright
KOK = pathlib.Path(__file__).resolve().parent.parent
class Sunucu(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
sunucu = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sunucu, directory=str(KOK)))
threading.Thread(target=sunucu.serve_forever, daemon=True).start()
arg = sys.argv[1:]; taslak = "taslak" in arg; istenen = [a for a in arg if a != "taslak"]
BOY = {"kupa": (1100, 1100), **{k: (1200, 1000) for k in ("filtre", "cappuccino", "espresso", "latte")}, "dag": (1600, 1000), "ates": (1600, 1000), "demleme": (1300, 1000), "cekirdek": (1300, 1000)}
cikti = KOK / "gorsel"
if taslak: cikti = KOK.parent / "taslak"
cikti.mkdir(exist_ok=True)
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", args=["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"])
    s = t.new_page(); s.on("console", lambda m: m.type in ("error", "warning") and print("  tarayıcı:", m.text[:400])); s.on("pageerror", lambda e: print("  hata:", e))
    s.goto(f"http://127.0.0.1:{sunucu.server_port}/arac/render.html"); s.wait_for_function("window.hazir", timeout=20000); print(s.evaluate("gpu"))
    for ad in istenen or BOY:
        w, h = BOY[ad]; n = 96
        if taslak: w, h, n = w // 2, h // 2, 16
        b = time.time(); u = s.evaluate("([a,w,h,n])=>ciz(a,w,h,n)", [ad, w, h, n]); d = base64.b64decode(u.split(",")[1]); (cikti / f"{ad}.webp").write_bytes(d); print(f"{ad}: {len(d)//1024} KB, {time.time()-b:.1f} sn", flush=True); time.sleep(1.5)
    t.close()
