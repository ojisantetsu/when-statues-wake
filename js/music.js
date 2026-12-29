/* 背景音樂：開頭播一次，接著在 [循環起點, 循環終點] 之間無縫重複。
   交疊的淡出淡入已經預先做進音檔（見 README），這裡只要設定 loopStart／loopEnd。 */
{
const LOOP = { menu1: [7.628, 76.603], menu2: [25.708, 108.812], sky: [7.753, 75.753], land: [9.073, 89.738], sea: [26.408, 91.218], space1: [14.988, 70.493], space2: [19.248, 98.648], end1: 0, end2: 0 };
const SETS = { menu: ['menu1', 'menu2'], sky: ['sky'], land: ['land'], sea: ['sea'], space: ['space1', 'space2'], end: ['end1', 'end2'] }, VOL = .5;
let ac, on = true, want = null, cur = null, level = 1, job = 0, duck, last = {};
const ramp = (p, v, s) => { const t = ac.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + s) };
const drop = s => { const c = cur; cur = null; if (!c) return; if (c.el) { c.el.pause(); return } ramp(c.g.gain, 0, s); try { c.src.stop(ac.currentTime + s + .05) } catch {} };
const pick = n => { const a = SETS[n], b = a.filter(k => k !== last[n]), k = (b.length ? b : a)[Math.floor(Math.random() * (b.length || a.length))]; return last[n] = k };
const decode = b => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no) });
async function start() {
  if (!ac || !on || !want || (cur && cur.name === want)) return;
  const id = ++job, name = want, k = pick(name), url = `audio/${k}.mp4`, L = LOOP[k]; drop(1.2);
  try {
    const r = await fetch(url); if (!r.ok) throw Error(r.status); const buf = await decode(await r.arrayBuffer()); if (id !== job || !on) return;
    const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buf; if (L) { src.loop = true; src.loopStart = L[0]; src.loopEnd = L[1] }
    g.gain.value = 0; src.connect(g).connect(duck); src.start(); ramp(g.gain, 1, name === 'end' ? .05 : .8); cur = { name, k, src, g };
  } catch { /* 直接用檔案開啟時瀏覽器不准 fetch，改用一般播放器（接點會有極短的停頓） */
    if (id !== job || !on) return; const el = new Audio(url); el.volume = VOL * level; el.ontimeupdate = () => { if (L && el.currentTime > L[1] - .12) el.currentTime = L[0] }; el.play().catch(() => {}); cur = { name, k, el };
  }
}
window.Music = {
  init(c) { if (ac) return; ac = c; duck = ac.createGain(); duck.gain.value = VOL * level; duck.connect(ac.destination); start() },
  play(n) { want = n; start() },
  /* 掌機、敲鐘時調小；0 = 完全讓出聲音 */
  duck(v = 1, s = .6) { level = v; if (cur && cur.el) cur.el.volume = VOL * v; if (ac) ramp(duck.gain, VOL * v, s) },
  enable(v) { on = v; if (v) start(); else { job++; if (ac) drop(.3) } },
  get state() { return { name: cur && cur.name, k: cur && cur.k, loop: cur && cur.src && [cur.src.loopStart, cur.src.loopEnd, cur.src.buffer.duration], level, gain: duck && duck.gain.value, ctx: ac && ac.state } }
};
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { ac.suspend(); if (cur && cur.el) cur.el.pause() } else { ac.resume(); if (cur && cur.el) cur.el.play().catch(() => {}) } });
}
