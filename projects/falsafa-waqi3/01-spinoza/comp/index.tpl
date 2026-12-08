<!doctype html>
<html lang="ar" dir="rtl" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<title>الورث اللي ما كيتسجلش عند العدول · Prof Zakaria Faykhi</title>
<script src="assets/gsap.min.js"></script>
<script src="assets/draw.js"></script>
<script src="assets/rig.js"></script>
<script src="assets/scenes.js"></script>
<style>
@font-face { font-family: "Alexandria"; src: url("assets/fonts/alexandria-arabic-900-normal.woff2"); font-weight: 900; }
@font-face { font-family: "Alexandria"; src: url("assets/fonts/alexandria-latin-900-normal.woff2"); font-weight: 900; unicode-range: U+0000-00FF; }
@font-face { font-family: "PlexAr"; src: url("assets/fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2"); font-weight: 600; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: #2B241C; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #2B241C; direction: rtl; }
.shot { position: absolute; inset: 0; overflow: hidden; background: #2B241C; }
.shot svg { position: absolute; inset: 0; width: 1080px; height: 1920px; }
.cap { position: absolute; left: 130px; right: 200px; text-align: center; }
.cap.top { top: 320px; }
.cap.bot { top: 1060px; }
.cap span.t { display: inline-block; font: 600 50px/1.55 "PlexAr", sans-serif; color: #F5F3EE; background: rgba(11,11,12,.55);
  padding: 8px 26px; border-radius: 18px; text-shadow: 0 0 2px rgba(0,0,0,.95), 0 2px 10px rgba(0,0,0,.8); }
.cap .y { background: #FFC400; color: #0B0B0C; padding: 0 10px; border-radius: 6px; text-shadow: none; }
.cap .as { display: block; font: 600 36px/1.4 "PlexAr", sans-serif; color: #C9C4BA; margin-bottom: 10px; text-shadow: 0 2px 8px rgba(0,0,0,.9); }
.ph { position: absolute; inset: 0; overflow: hidden; }
.ph img { position: absolute; left: -60px; top: -80px; width: 1200px; height: 2080px; object-fit: cover; object-position: 50% 22%; }
.nm { position: absolute; right: 200px; top: 330px; font: 600 40px/1 "PlexAr", sans-serif; color: #E8E3D8; text-shadow: 0 2px 10px #000; }
.lesson { position: absolute; left: 130px; right: 200px; top: 560px; text-align: center; color: #F5F3EE; }
.lesson .chip { display: inline-block; font: 600 38px/1 "PlexAr"; padding: 16px 30px; border: 3px solid rgba(245,243,238,.6); border-radius: 999px; }
.lesson .lt { font: 900 120px/1.3 "Alexandria"; margin-top: 30px; }
.lesson .ls { font: 600 46px/1.3 "PlexAr"; color: #D9D4CA; }
.y { background: #FFC400; color: #0B0B0C; padding: 0 14px; border-radius: 10px; }
.paper { position: absolute; left: 150px; right: 210px; top: 380px; height: 860px; background: #EFE4CC; color: #1D1D22; text-align: center;
  padding: 90px 50px; box-shadow: 0 30px 80px rgba(0,0,0,.55); border: 4px solid rgba(12,9,7,.9); }
.paper .pk { font: 600 34px/1 "PlexAr"; color: #8A6A40; }
.paper .pt { font: 900 104px/1.35 "Alexandria"; margin: 24px 0 10px; }
.paper .pq { font: 600 48px/1.5 "PlexAr"; }
.paper .pc { font: 600 36px/1.45 "PlexAr"; color: #6A5A40; margin-top: 50px; }
.sig { position: absolute; left: 0; right: 0; top: 820px; text-align: center; direction: ltr; }
.sig .sn { font: 900 60px/1 "Alexandria"; letter-spacing: 18px; color: #F5F3EE; }
.sig .sl { width: 120px; height: 8px; background: #FFC400; margin: 40px auto; }
.sig .sh { font: 600 38px/1 "PlexAr", sans-serif; color: #8F8A80; }
#vig { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 42%, transparent 45%, rgba(0,0,0,.7)); z-index: 20; pointer-events: none; }
#grain { position: absolute; inset: -40px; opacity: .2; mix-blend-mode: overlay; z-index: 21; pointer-events: none;
  background: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>"); }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="__END__" data-width="1080" data-height="1920">
__SHOTS__
__CAPS__
  <div id="vig" data-layout-ignore></div>
  <div id="grain" data-layout-ignore></div>
  <audio id="voice" class="clip" src="assets/audio/voice.wav" data-start="0" data-track-index="4" data-volume="1"></audio>
  <audio id="music" class="clip" src="assets/audio/m22.mp3" data-start="0" data-duration="__END__" data-track-index="5" data-volume="0.11" data-fade-in="1.5" data-fade-out="2.5"></audio>
__SFX__
</div>

<script>
{
  window.__ENV = __ENV__;
  const SHOTS = __SHOTLIST__, CT = __CAPTIMES__;
  const { S, DEFS } = window.SCENES;
  SHOTS.forEach(([id]) => { const el = document.getElementById(id + 'svg'); if (el && S[id]) el.innerHTML = DEFS + S[id].build(); });

  const tl = gsap.timeline({ paused: true });
  SHOTS.forEach(([id, a, b]) => { if (S[id]) S[id].anim(tl, a, b); });

  // short fade into each shot
  SHOTS.forEach(([id, a], i) => { if (i > 0) tl.fromTo('#' + id, { opacity: 0 }, { opacity: 1, duration: 0.14, ease: 'none' }, a); });

  // photo shot (Spinoza): slow push + name
  tl.fromTo('#s18img', { scale: 1.0 }, { scale: 1.1, duration: 7.5, ease: 'none', transformOrigin: '50% 30%' }, 72.68);
  tl.fromTo('#s18name', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 }, 72.9);
  // lesson + paper + signature
  tl.fromTo('#s25card', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, 113.0);
  tl.fromTo('#s26card', { y: 900, rotation: 6 }, { y: 0, rotation: -2, duration: 0.6, ease: 'back.out(1.2)' }, 117.95);
  tl.fromTo('#s27sig', { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power1.out' }, 121.5);

  // captions rise in
  document.querySelectorAll('.cap').forEach((c, i) => {
    tl.fromTo(`#${c.id} .t`, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'power3.out' }, CT[i][0]);
    const as = c.querySelector('.as'); if (as) tl.fromTo(`#${c.id} .as`, { opacity: 0 }, { opacity: 1, duration: 0.3 }, CT[i][0]);
  });

  // film grain jitter (deterministic)
  for (let f = 0; f < __END__ * 30; f += 2) tl.set('#grain', { x: ((f * 37) % 80) - 40, y: ((f * 53) % 80) - 40 }, f / 30);

  window.__timelines = window.__timelines || {};
  window.__timelines['main'] = tl;
}
</script>
</body>
</html>
