/* 玩家檔案：每個名字各有一份收藏，自動存在這台裝置的瀏覽器，也能換成通關密碼。
   密碼裡同時記著「名字」和「收集到哪些卡」：輸入密碼就會用那個名字繼續玩。
   內容 = 收藏（同伴 24＋異獸 18＋保留給隱藏卡 36）＋名字＋10 位元檢查碼（防打錯字）。
   卡片越少、名字越短，密碼就越短。
   LIST 的順序和數量、MODES 的順序固定後不可更動，否則舊密碼會失效；新卡請用保留的 h0～h35。 */
{
const KEY = 'clocktower-players', OLD = 'clocktower-dex', AB = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', B = 57n; // 不用容易看錯的 0 O 1 I l
const LIST = [...[0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 22, 24, 25, 26, 27].map(i => 'b' + i), ...[...Array(18).keys()].map(i => 'f' + i)], HID = [...Array(36).keys()].map(i => 'h' + i), NL = BigInt(LIST.length), CK = 1024n, MIN = 6, WIDE = 12;
const ALL = new Set([...LIST, ...HID]);
/* 名字：去掉會影響網頁的符號；寬度最多 12（英數算 1，中日韓文算 2，也就是中文 6 個字）。比對時不分大小寫、全形半形 */
const clean = s => { let w = 0, o = ''; for (const c of String(s || '').normalize('NFKC').replace(/[<>&"'`\\\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim()) { w += c.codePointAt(0) > 0x2e7f ? 2 : 1; if (w > WIDE) break; o += c } return o.trim() };
const id = s => clean(s).toLowerCase();
let db = {}; try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === 'object') for (const k in d) if (d[k] && Array.isArray(d[k].c)) db[k] = { n: clean(d[k].n), c: d[k].c.filter(x => ALL.has(x)), w: (Array.isArray(d[k].w) ? d[k].w : []).filter(i => HID.includes('h' + i)) } } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch {} };
try { const o = JSON.parse(localStorage.getItem(OLD)); if (Array.isArray(o)) { db[''] = db[''] || { n: '', c: [] }; o.map(i => i < 28 ? 'b' + i : i < 46 ? 'f' + (i - 28) : '').forEach(x => { if (ALL.has(x) && !db[''].c.includes(x)) db[''].c.push(x) }); localStorage.removeItem(OLD); save() } } catch {}
const of = name => (db[id(name)] || { c: [] }).c;
const merge = (name, list) => { const k = id(name), p = db[k] = db[k] || { n: clean(name), c: [] }; let n = 0; list.forEach(x => { if (ALL.has(x) && !p.c.includes(x)) { p.c.push(x); n++ } }); if (n) save(); return n };
/* ---------- 編碼 ---------- */
const hash = s => { let h = 2166136261; for (const c of new TextEncoder().encode(s)) { h ^= c; h = Math.imul(h, 16777619) } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ h >>> 16) >>> 0 };
const C = (n, k) => { if (k < 0 || k > n) return 0n; let r = 1n; for (let i = 0; i < k; i++) r = r * BigInt(n - i) / BigInt(i + 1); return r };
/* 集合 ↔ 編號：張數少的排前面，數字小，密碼就短 */
const rank = (all, have) => { const a = all.map((x, i) => have.includes(x) ? i : -1).filter(i => i >= 0); let r = 0n; for (let j = 0; j < a.length; j++) r += C(all.length, j) + C(a[j], j + 1); return r };
const unrank = (all, r) => { let k = 0; while (r >= C(all.length, k)) r -= C(all.length, k++); const o = []; for (let i = all.length - 1; k > 0; i--) { const c = C(i, k); if (r >= c) { r -= c; o.push(all[i]); k-- } } return o };
/* 名字的幾種寫法，自動挑最短的 */
const AZ = 'abcdefghijklmnopqrstuvwxyz', span = (a, b) => ({ n: b - a + 1, to: c => { const x = c.codePointAt(0) - a; return x >= 0 && x <= b - a ? x : -1 }, from: x => String.fromCodePoint(a + x) }), set = t => ({ n: t.length, to: c => t.indexOf(c), from: x => t[x] });
const MODES = [ // [字表, 編碼前轉換, 解碼後還原]
  [set(AZ), s => s, s => s], [set(AZ), s => s[0].toLowerCase() + s.slice(1), s => s[0].toUpperCase() + s.slice(1)], [set(AZ), s => s.toLowerCase(), s => s.toUpperCase()],
  [set(AZ + AZ.toUpperCase() + '0123456789 .-_'), s => s, s => s], [span(0x3041, 0x30ff), s => s, s => s], [span(0x4e00, 0x9fff), s => s, s => s], [span(0xac00, 0xd7a3), s => s, s => s], [span(0x20, 0xffff), s => s, s => s], [span(0, 0x10ffff), s => s, s => s]], MN = BigInt(MODES.length), LN = BigInt(WIDE);
const putName = (v, name) => { let best = null; MODES.forEach(([t, pre, post], m) => { const w = pre(name); if (post(w) !== name) return; const d = [...w].map(t.to); if (d.includes(-1)) return; let x = v; for (const k of d.reverse()) x = x * BigInt(t.n) + BigInt(k); x = (x * LN + BigInt(d.length - 1)) * MN + BigInt(m); if (best === null || x < best) best = x }); return best };
const getName = v => { const [t, , post] = MODES[Number(v % MN)]; v /= MN; let n = Number(v % LN) + 1, s = ''; v /= LN; while (n--) { s += t.from(Number(v % BigInt(t.n))); v /= BigInt(t.n) } return [post(s), v] };
/* 打散：讓相近的內容看起來完全不同 */
const stream = (key, L) => { let s = hash(key + '|' + L); return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % 57 } };
const mix = (d, sg) => { const low = d.slice(0, 2).join(), b = stream('m' + low, d.length); return d.map((x, i) => i < 2 ? x : (x + sg * b() + 57) % 57) };
const check = n => BigInt(hash('c' + n)) % CK;
const code = name => {
  const w = clean(name); if (!w) return ''; const n = putName(rank(HID, of(w)) * (1n << NL) + rank(LIST, of(w)), w); let v = n * CK + check(n); const d = [];
  while (v > 0n || d.length < MIN) { d.push(Number(v % B)); v /= B } return mix(d, 1).map(x => AB[x]).join('').replace(/(.{4})(?=.)/g, '$1 ');
};
/* 讀密碼：回傳 { name, cards }；打錯字回傳 null */
const read = text => {
  try {
    const d = [...String(text).normalize('NFKC').replace(/[\s\-]/g, '')].map(c => AB.indexOf(c)); if (d.length < MIN || d.length > 50 || d.includes(-1)) return null;
    const p = mix(d, -1); if (p.length > MIN && !p[p.length - 1]) return null; let v = 0n; for (let i = p.length - 1; i >= 0; i--) v = v * B + BigInt(p[i]);
    const n = v / CK; if (v % CK !== check(n)) return null; const [name, c] = getName(n), m = 1n << NL; if (!name || clean(name) !== name || c >> (NL + BigInt(HID.length))) return null;
    return { name, cards: [...unrank(LIST, c % m), ...unrank(HID, c / m)] };
  } catch { return null }
};
window.Dex = {
  clean, id, code, read, merge, has: (name, x) => of(name).includes(x), add: (name, x) => merge(name, [x]) > 0, count: (name, t) => of(name).filter(x => x[0] === t).length,
  /* 已達成、等下一局登場的隱藏卡編號（只存在這台裝置，不進通關密碼） */
  wait: name => (db[id(name)] || {}).w || [],
  setWait(name, w) { const k = id(name); if (!db[k] && !w.length) return; (db[k] = db[k] || { n: clean(name), c: [] }).w = w; save() },
  /* 取名字：新名字會接收還沒取名時的收藏 */
  adopt(name) { const g = db['']; if (!id(name) || db[id(name)]) return; db[id(name)] = { n: clean(name), c: g ? g.c : [], w: g && g.w || [] }; delete db['']; save() },
  names: () => Object.values(db).filter(p => p.c.length).map(p => p.n), size: LIST.length
};
}
