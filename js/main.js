/* 遊戲流程與介面 */
{
const $ = id => document.getElementById(id), R = Rules;
const BASE = ['尖帽學徒', '護目鏡技師', '蘑菇信差', '狐帽旅人'], NAMES = [...BASE], KEY = 'clocktower-v6';
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }, set(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY) } catch {} } };
let sv = false, S = {}, seats = ['human', 'ai', 'ai', 'none'], ps = [], turn = 0, round = 0, total = 12, easy = true, seen = [], mapId = 'sky', built = '', ms = [], run = 0, stage = 'order', sound = true, ac;

/* ---------- 音效：程式合成，不需音檔 ---------- */
const note = (f, t = .12, v = .08, type = 'triangle', at = 0) => {
  if (!sound || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + t); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + t);
};
const sfx = {
  hop: i => note(420 + i * 35, .1), dice: () => [0, .12, .25, .42, .62].forEach((t, i) => note(190 + i * 25, .06, .07, 'square', t)),
  up: () => [392, 494, 587, 784].forEach((f, i) => note(f, .3, .07, 'sine', i * .13)), card: () => [660, 880].forEach((f, i) => note(f, .18, .06, 'sine', i * .09)),
  bump: () => note(150, .25, .12, 'square'), bell: () => [0, .75, 1.5].forEach(t => [523, 1046, 1410, 2093].forEach((f, i) => note(f, 1.8, .09 / (i + 1), 'sine', t)))
};
const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); Music.init(ac) } catch {} }; addEventListener('pointerdown', wake);

/* ---------- 介面 ---------- */
const say = t => $('msg').textContent = t;
/* 顯示按鈕並等玩家選；回傳選到的索引 */
const ask = (btns, id) => new Promise(ok => {
  $('acts').replaceChildren(...btns.map((b, i) => {
    const e = document.createElement('button'); e.type = 'button'; e.textContent = b.t; if (b.main) e.className = 'main';
    if (b.s) { const s = document.createElement('small'); s.textContent = b.s; e.append(s) }
    e.onclick = () => { $('acts').replaceChildren(); if (id === run) ok(i) }; return e;
  }));
  $('acts').firstChild.focus({ preventScroll: true });
});
const chips = () => { $('players').innerHTML = ps.map((p, i) => `<li style="--c:var(--c${p.k})" class="${i === turn ? 'on' : ''}"><b>${NAMES[p.k]}</b>${p.items.length ? `<em aria-label="道具：${p.items.map(x => R.itemOf(x).title).join('、')}">${p.items.map(x => `<u>${R.itemOf(x).mark}</u>`).join('')}</em>` : ''}<span>${p.roll ? `擲出 ${p.roll}` : `<span class="st">★${p.stars}</span>　卡 ${p.cards.length}`}</span><div class="pips" role="img" aria-label="能量 ${p.energy} / ${R.CAP}">${[...Array(R.CAP)].map((_, e) => `<i class="${e < p.energy ? 'f' : ''}"></i>`).join('')}</div></li>`).join(''); $('round').textContent = ps.some(p => p.roll) ? '決定順序' : `第 ${Math.min(round + 1, total)} / ${total} 輪` };
/* 玩家自己取的名字（記在這台裝置）；沒取就用角色名 */
let names = ['', '', '', '']; try { const n = JSON.parse(localStorage.getItem('clocktower-names')); if (Array.isArray(n)) names = names.map((_, i) => Dex.clean(n[i])) } catch {}
const saveNames = () => { try { localStorage.setItem('clocktower-names', JSON.stringify(names)) } catch {} };
const drawSeats = () => {
  $('seats').innerHTML = BASE.map((n, i) => `<div class="seat ${seats[i]}" style="--c:var(--c${i})"><img src="img/pawn-${i}.webp" width="360" height="420" alt="${n}的棋子">${seats[i] === 'human' ? `<input class="nm" data-n="${i}" value="${names[i]}" placeholder="取名字" aria-label="${n}的名字" autocomplete="off" spellcheck="false" enterkeyhint="done">` : `<h2>${n}</h2>`}<div class="seg" role="group" aria-label="${n}">${[['human', '玩家'], ['ai', '電腦'], ['none', '不參加']].map(([v, t]) => `<button type="button" data-i="${i}" data-v="${v}" aria-pressed="${seats[i] === v}">${t}</button>`).join('')}</div></div>`).join('');
  const map = R.MAPS[mapId]; if (!map.rounds.includes(total)) total = map.rounds[1];
  $('maps').innerHTML = Object.entries(R.MAPS).map(([id, m]) => `<button type="button" data-m="${id}" aria-pressed="${id === mapId}"><img src="img/map-${id}.webp" width="720" height="300" alt=""><b>${m.name}</b><span>${m.last + 1} 格・${m.zones.map(z => z[1]).join('、')}</span></button>`).join('');
  $('len').innerHTML = map.rounds.map(n => `<button type="button" data-v="${n}">${n} 輪</button>`).join('');
  for (const [id, v] of [['len', total], ['diff', +easy]]) $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v));
  const n = seats.filter(s => s !== 'none').length; $('warn').textContent = n < 2 ? '至少需要 2 位參加。' : ''; $('bStart').disabled = n < 2;
};
$('seats').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; seats[i] = b.dataset.v; if (names[i] && seats[i] === 'human' && names.some((x, j) => j !== i && seats[j] === 'human' && Dex.id(x) === Dex.id(names[i]))) names[i] = ''; drawSeats(); $('seats').querySelector(`[data-i="${b.dataset.i}"][data-v="${b.dataset.v}"]`).focus() };

$('seats').onchange = e => {
  const i = e.target.dataset.n; if (i === undefined) return; const n = Dex.clean(e.target.value);
  if (n && names.some((x, j) => j != i && seats[j] === 'human' && Dex.id(x) === Dex.id(n))) { e.target.value = names[i]; $('warn').textContent = `「${n}」已經有人用了，請換一個名字。`; return }
  const old = names[i], keep = old && Dex.id(old) !== Dex.id(n) && Dex.count(old, 'b') + Dex.count(old, 'f');
  names[i] = e.target.value = n; if (n) Dex.adopt(n); saveNames(); $('warn').textContent = keep ? `${old} 的收藏還留著，改回「${old}」就能繼續。` : '';
};
$('seats').onkeydown = e => { if (e.key === 'Enter' && e.target.dataset.n !== undefined) e.target.blur() };
$('maps').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.m === mapId) return; const long = total === R.MAPS[mapId].rounds[1]; mapId = b.dataset.m; total = R.MAPS[mapId].rounds[+long]; drawSeats(); $('maps').querySelector(`[data-m=${mapId}]`).focus() };
$('len').onclick = e => { if (e.target.dataset.v) { total = +e.target.dataset.v; drawSeats() } }; $('diff').onclick = e => { if (e.target.dataset.v) { easy = e.target.dataset.v === '1'; drawSeats() } };

/* ---------- 位置與動畫 ---------- */
const crowd = (i, c) => { const l = ps.map((p, j) => j).filter(j => ps[j].pos === c || j === i); return [l.length, l.indexOf(i)] };
const layout = () => { const l = []; ps.forEach((p, i) => { const [n, k] = crowd(i, p.pos); l[p.k] = { cell: p.pos, n, k } }); S.setPawns(l) };
/* 時間推進：指針走一格、天色漸晚；最暗也保持格子清楚 */
const sky = () => { S.dusk(.14 + .4 * round / total); S.clock(round * 12 / total) };
async function walk(i, to, ms) {
  const p = ps[i], d = Math.sign(to - p.pos); let n = 0;
  while (p.pos !== to) { p.pos += d; const [c, k] = p.pos === to ? crowd(i, to) : [1, 0]; sfx.hop(n++); await S.hop(p.k, p.pos, c, k, ms) }
  chips();
}
const landText = (i, o) => { const t = cellText(i, o), c = o.to, end = R.kind(c) === 'up' ? R.UPS[c] : c; return R.MAP.star && R.zoneOf(end) > (ps[i].zone || 0) && !t.startsWith('首次') ? `${t}，新區域 +1 星` : t };
const cellText = (i, o) => {
  const k = R.kind(o.to), hit = R.bumped(ps, i, o.to), c = o.to;
  if (k === 'goal') return `敲鐘，得 ${R.bellStars(ps, ps[i])} 星`;
  if (k === 'monster') { const m = R.monsterAt(ms, c); if (!seen.includes(c)) return '神秘腳印，不知道誰在裡面'; if (!m) return '霧中記憶，最多 1 星'; const b = R.BEASTS[m.t]; return `${R.FOES[m.f].name} 血 ${m.hp}（${b.stars} 星）` }
  if (k === 'up') return `${R.cap(c)}，再進 ${R.UPS[c] - c} 格`;
  if (k === 'down') return `${R.cap(c)}，會退 ${c - R.DOWNS[c]} 格`;
  if (R.MAP.star && R.zoneOf(c) > (ps[i].zone || 0) && k === 'path') return `首次抵達${R.MAP.zones[R.zoneOf(c)][1]}，得 1 星`;
  if (hit.length) return `撞退${NAMES[ps[hit[0]].k]}`;
  return k === 'event' ? '命運格，抽一張卡' : k === 'energy' ? `能量 +${R.CELL_ENERGY}` : '普通格';
};

/* ---------- 演出速度：只影響白煙、反白畫面和卡片停留，不影響擲骰與走格 ---------- */
const PACE = { slow: ['慢慢欣賞', 2.2], std: ['標準', 1], fast: ['快', .5] }; let pace = 'std';
const setPace = v => { pace = PACE[v] ? v : 'std'; document.documentElement.style.setProperty('--pace', PACE[pace][1]); $('bPace').textContent = `演出：${PACE[pace][0]}`; $('pace').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === pace)); try { localStorage.setItem('clocktower-pace', pace) } catch {} };
const show = ms => S.wait(ms * PACE[pace][1]), veilMs = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 420 : 260;
$('pace').onclick = e => e.target.dataset.v && setPace(e.target.dataset.v); $('bPace').onclick = () => { const k = Object.keys(PACE); setPace(k[(k.indexOf(pace) + 1) % 3]) };
/* 棋子在哪一區，掌機就用哪個淡彩背景 */
const placeOf = c => R.MAP.zones[R.zoneOf(c)][2];
/* ---------- 異獸對戰 ---------- */
const GAME_TEXT = { dance: '記舞步：看牠跳一段舞，照著順序跳。', block: '格擋反擊：看牠從上、中、下哪一路砍來，擋下來再反擊。', bounce: '彈跳護送：用布接住雛鳥，彈三次送進右邊的鳥巢。', bridge: '補橋：用木板補上缺口，讓小螃蟹平安過橋。', catch: '接東西：看弧線判斷落點，左右移動，接住星星、避開炸彈。', drum: '打鼓：跟著節奏敲左鼓和右鼓。', fixed: '找出躲藏處：牠佔兩格不會動，用飛鏢和距離提示找出來。', moving: '隱密躲藏：牠隱形了。靠腳步聲和腳印猜位置，用飛鏢打牠，或讓同伴埋伏。', climb: '滾輪山道：左右走、爬樓梯，到最上面敲鐘，滾輪來了就跳過去。', sneak: '夜半搬星：趁牠睡著，把右邊的星星搬回左邊。牠睜眼時不要動。' };
async function fight(me, ok, id) {
  const p = ps[me], cell = p.pos, m = R.monsterAt(ms, cell), t = m.t, b = R.BEASTS[t], foe = R.FOES[m.f], who = NAMES[p.k], ai = p.type === 'ai';
  /* 怪物血量（紅）和自己的能量（橘）分開標示；cut、use 是這次會扣掉的血和會用掉的能量，會閃動 */
  const cells = (n, v, k) => [...Array(n)].map((_, i) => `<i class="${i < v ? i >= v - k ? 'f e' : 'f' : ''}"></i>`).join('');
  const hp = (v, cut = 0) => { $('fHpT').textContent = `${foe.name}的血量　${v} / ${b.hp}`; $('fHp').innerHTML = cells(b.hp, v, cut) };
  const mine = (use = 0) => { $('fMeT').textContent = `${who}的能量　${p.energy} / ${R.CAP}`; $('fMe').innerHTML = cells(R.CAP, p.energy, use) }; $('fOwn').hidden = false; mine();
  $('fArt').className = ''; $('fArt').innerHTML = foeSVG(foe); $('fName').textContent = foe.name; $('fSeal').innerHTML = `${marked(p, t)}<span>牠奪走了<br>${b.name}的星火<br>${'★'.repeat(b.stars)}</span>`; $('fSeal').hidden = false; hp(m.hp); $('fInfo').textContent = ai ? `血量 ${m.hp}` : LCD.scene(m.f) || GAME_TEXT[foe.game]; 
  /* 白煙 → 白幕 → 中央大卡片 → 戰鬥。白幕落下後就停畫 3D */
  say(`${who}踩到了異獸的腳印…`); [220, 262, 330].forEach((f, i) => note(f, .4, .05, 'sine', i * .22)); await ok(S.smoke(cell, m.f, (ai ? 1000 : 1400) * PACE[pace][1]));
  $('veil').className = 'on'; await ok(show(veilMs())); S.smokeOff(); S.pause(true); $('fight').className = 'reveal'; $('fight').hidden = false; document.body.classList.add('playing'); $('veil').className = ''; sfx.card();
  /* 先讓玩家欣賞卡片，按下「開始戰鬥」才進入戰鬥；電腦回合自動停留一下 */
  say(`${who}遇到${foe.name}！`);
  if (ai) await ok(show(1700)); else await ok(ask([{ t: '開始戰鬥', main: 1 }], id));
  $('fight').className = '';
  let skill, byLcd = false;
  if (ai) { await ok(show(1300)); skill = R.aiChallenge() }
  else {
    const c = await ok(ask([{ t: '開始挑戰', s: '最多 6 傷害', main: 1 }, { t: '改擲骰子', s: '1～6 傷害' }], id));
    if (c) skill = R.die();
    else {
      const pals = [...new Set(p.cards)].sort((x, y) => R.BEASTS[y].stars - R.BEASTS[x].stars).map(t => ({ t, name: R.BEASTS[t].name, power: R.BEASTS[t].stars + 1 }));
      say('掌機挑戰中'); hush(foe.game); skill = await ok(LCD.play({ game: foe.game, place: placeOf(p.pos), hero: p.k, beast: 100 + m.f, easy, trap: null, pals, note })); byLcd = true; Music.duck(1);
    }
  }
  const d = R.die(); sfx.dice(); let sum = skill + d; const need = m.hp - sum;
  $('fInfo').textContent = `挑戰 ${skill}＋骰子 ${d}＝${sum} 傷害`; hp(Math.max(0, m.hp - sum));
  if (need > 0 && p.energy > 0) {
    let e = 0;
    if (ai) { say(`${who}還差 ${need} 點`); await ok(show(1300)); e = R.aiSpend(p, need); if (!e) { say(`${who}的能量只有 ${p.energy} 點，不夠打倒`); await ok(show(1100)) } }
    else { const n = Math.min(need, p.energy); say(`還差 ${need} 點，你有 ${p.energy} 點能量，要用嗎？`); hp(need, n); mine(n); e = await ok(ask([{ t: `用 ${n} 點能量`, s: n === need ? '可以打倒！' : `牠還會剩 ${need - n} 血`, main: n === need }, { t: '不用', s: `保留你的 ${p.energy} 點` }], id)) ? 0 : n; hp(need); mine() }
    if (e) { R.addEnergy(p, -e); sum += e; $('fInfo').textContent += `，再用 ${e} 點能量`; chips(); mine(); hp(Math.max(0, m.hp - sum)); note(700, .2, .08, 'sine'); say(`${who}用了 ${e} 點能量，${m.hp - sum > 0 ? `還剩 ${m.hp - sum} 血` : '剛好打倒！'}`); await ok(show(ai ? 1600 : 900)) }
  } else { if (need > 0 && !ai) { say(`還差 ${need} 點，你沒有能量可以用`); await ok(show(900)) } await ok(show(ai ? 900 : 700)) }
  const win = R.hit(ps, me, ms, cell, sum);
  if (win) {
    (p.foes = p.foes || [])[p.cards.length - 1] = m.f; if (byLcd) p.lcd = (p.lcd || 0) + 1;
    const fresh = !ai && Dex.merge(p.name || '', ['b' + t, 'f' + m.f]); // 只有真人玩家算收藏
    hp(0); sfx.up(); void $('fArt').offsetWidth; $('fArt').className = 'won'; $('fArt').innerHTML = cardSVG(t); $('fSeal').hidden = $('fOwn').hidden = true; $('fName').textContent = `${b.name}醒了！`;
    $('fInfo').textContent = `星火回來了，得到 ${b.stars} 星。${win.helpers.length ? win.helpers.map(j => NAMES[ps[j].k]).join('、') + '先前出過力，各得 2 點能量。' : ''}${fresh ? '已收進圖鑑。' : ''}`; chips(); say(`${who}打倒${foe.name}，喚醒${b.name}`);
  } else { p.lost = (p.lost || 0) + 1; hp(m.hp); sfx.bump(); $('fInfo').textContent += `。沒打倒，剩 ${m.hp} 血，留給下一位。`; say(`${who}被擊退 ${R.RETREAT} 格`) }
  if (ai) await ok(show(1500)); else await ok(ask([{ t: '繼續', main: 1 }], id));
  $('veil').className = 'on'; await ok(show(veilMs())); $('fight').hidden = true; document.body.classList.remove('playing'); S.pause(false); $('veil').className = '';
  if (!win) await ok(walk(me, R.clamp(p.pos - R.RETREAT), 300));
}

/* 霧中記憶：沒有異獸的腳印格。回到一位還在沉睡的同伴變成石像以前，陪牠玩一次掌機（全都醒了就隨機） */
async function trial(me, ok, id, first) {
  const p = ps[me], who = NAMES[p.k], ai = p.type === 'ai', asleep = R.MAP.beasts.filter(b => !ps.some(q => q.cards.includes(b))), pool = asleep.length ? asleep : R.MAP.beasts, t = pool[Math.floor(Math.random() * pool.length)], pal = R.BEASTS[t].name, kinds = Object.keys(GAME_TEXT), rare = kinds.filter(k => !R.MAP.foes.some(f => R.FOES[f].game === k)), from = rare.length && Math.random() < .6 ? rare : kinds, game = from[Math.floor(Math.random() * from.length)]; let skill; // 這張地圖的異獸不會用到的玩法，在記憶裡較常出現
  say(first ? '這裡沒有異獸，只有一團霧…' : `霧裡是${pal}沉睡以前的記憶`); note(330, .4, .05, 'sine'); await ok(S.smoke(p.pos, -1, 700)); S.smokeOff(); if (first) { await ok(show(700)); say(`霧裡是${pal}沉睡以前的記憶`) }
  if (ai) { await ok(S.wait(400)); skill = R.aiChallenge() }
  else if (await ok(ask([{ t: '走進記憶', s: '3 分以上得 1 星', main: 1 }, { t: '改擲骰子', s: '擲出 3 以上得 1 星' }], id))) { skill = R.die(); sfx.dice(); await ok(S.roll([skill])); await ok(S.wait(600)); S.hideDice() }
  else { S.pause(true); hush(game); skill = await ok(LCD.play({ game, place: placeOf(p.pos), hero: p.k, beast: t, easy, trap: null, note, memo: `${pal}的記憶：${R.MEMORY[t]}` })); Music.duck(1); S.pause(false) }
  const win = R.trial(p, skill); chips(); win ? sfx.up() : sfx.bump(); say(win ? `${pal}想起來了！${who}得 1 星${skill >= 6 ? '和 1 點能量' : ''}` : `記憶散開了，${who}得 1 點能量`); await ok(S.wait(1000));
}

/* ---------- 使用道具：播放效果，回傳這回合多走幾步 ---------- */
async function useItem(me, id, target, ok) {
  const p = ps[me], who = NAMES[p.k], c = R.itemOf(id); p.used = (p.used || 0) + 1; const moves = R.useItem(ps, me, id, target), t = target === undefined ? null : ps[target], from = t && t.pos; chips(); sfx.card();
  say(id === 'frog' ? `${who}把${NAMES[t.k]}變成青蛙！` : id === 'swap' ? `${who}和${NAMES[t.k]}交換位置！` : `${who}使用${c.title}！`); await ok(S.wait(700));
  if (id === 'frog') { S.focus(t.k); await ok(S.wait(350)); for (const [j, to] of moves) await ok(walk(j, to, 300)); say(from === t.pos ? `${NAMES[t.k]}已經在起點，沒有後退` : `${NAMES[t.k]}退了 ${from - t.pos} 格`); await ok(S.wait(700)); S.focus(p.k) }
  if (id === 'swap') { moves.forEach(([j, to]) => ps[j].pos = to); sfx.up(); await ok(Promise.all(moves.map(([j, to]) => S.lift(ps[j].k, to, ...crowd(j, to))))) }
  return id === 'wind' ? R.WIND : 0;
}

/* ---------- 敲鐘儀式：停在鐘前，鐘響完逐項亮出獎勵，玩家按下確認才回到起點 ---------- */
async function bellRite(me, ok, id) {
  const p = ps[me], who = NAMES[p.k], ai = p.type === 'ai', home = p.cards.slice(p.home || 0), first = !ps.some(q => q.rang), last = round + 1 >= total;
  const rows = [['敲響大鐘', R.BELL], ...(home.length ? [[`${home.length} 位同伴回家`, home.length * R.HOME]] : []), ...(first ? [['全場第一個敲鐘', R.FIRST]] : [])], star = n => '★'.repeat(n);
  $('acts').replaceChildren(); say(`${who}來到鐘前…`); await ok(show(700));
  say('鐘聲響起！'); Music.duck(.25, .3); sfx.bell(); S.party(); await ok(S.ring());
  p.bells = (p.bells || 0) + 1; p.pals = Math.max(p.pals || 0, home.length); const n = R.ringBell(ps, p); $('bell').style.setProperty('--c', `var(--c${p.k})`); $('bWho').textContent = who; $('bPals').innerHTML = home.map(cardSVG).join(''); $('bPals').hidden = !home.length;
  $('bRows').innerHTML = rows.map(([t, s]) => `<li><span>${t}</span><b aria-label="${s} 星">${s > 5 ? `★×${s}` : star(s)}</b></li>`).join(''); $('bSum').textContent = `獲得 ${n} 顆星`; $('bSum').className = ''; $('bNext').textContent = last ? '最後一輪走完就比星星' : `回到起點，再跑一趟！第 ${total} 輪結束時比星星`;
  $('bell').hidden = false; await ok(show(350));
  for (const [i, li] of [...$('bRows').children].entries()) { li.className = 'on'; note(523 * [1, 1.25, 1.5][i], .5, .07, 'sine'); await ok(show(550)) }
  $('bSum').className = 'on'; chips(); sfx.up(); say(`${who}敲鐘，獲得 ${n} 顆星！`);
  if (ai) await ok(show(2400)); else await ok(ask([{ t: '收下星星，回到起點', main: 1 }], id));
  $('bell').hidden = true; Music.duck(1, 1.5); p.pos = 0; say(last ? `${who}回到起點。最後一輪走完就比星星` : `${who}回到起點，再跑一趟！第 ${total} 輪結束時比星星`);
  await ok(S.lift(p.k, 0, ...crowd(me, 0))); await ok(S.wait(700));
}

/* 已收集的卡片右上角加打勾 */
const marked = (p, t) => `<span class="${p.type === 'human' && Dex.has(p.name || '', 'b' + t) ? 'own' : ''}">${cardSVG(t)}</span>`;

/* ---------- 結局挑卡：每位真人從全桌喚醒的石像挑一位，同伴和看守牠的異獸一起收進圖鑑；不影響星星和名次 ---------- */
async function takeHome(p, woke, ok, id) {
  const who = NAMES[p.k], has = x => Dex.has(p.name || '', x), dot = q => `<i style="--c:var(--c${q.k})"></i>`;
  /* 同一隻異獸可能被好幾個人打倒，合併成一張卡，圓點代表誰 */
  const rows = [['b', '同伴', 0, R.BEASTS, cardSVG], ['f', '異獸', 1, R.FOES, n => foeSVG(R.FOES[n])]].map(([k, title, at, info, art]) => { const m = new Map(); woke.forEach(w => { if (w[at] < 0) return; const o = m.get(w[at]) || { n: w[at], qs: [] }; if (!o.qs.includes(w[2])) o.qs.push(w[2]); m.set(w[at], o) }); const list = [...m.values()].map(o => ({ ...o, own: has(k + o.n) })).sort((a, b) => a.own - b.own); return { k, title, info, art, list, left: list.filter(o => !o.own), pick: null } });
  const open = rows.filter(r => r.left.length), done = $('eCards');
  done.className = 'pick'; $('eWoke').textContent = open.length ? `${who}，${open.length > 1 ? '同伴和異獸各挑一張' : `挑一張${open[0].title}`}帶回家` : `這一晚的卡片，${who}都收集過了`;
  done.innerHTML = `<p class="who">${[...new Set(woke.map(w => w[2]))].map(q => `<span>${dot(q)}${q === p ? '你' : NAMES[q.k]}</span>`).join('')}</p>` + rows.filter(r => r.list.length).map(r => `<h3>${r.title}<small>${r.left.length ? '挑 1 張' : '都收集過了'}</small></h3><div class="deal">${r.list.map(o => `<button type="button" data-k="${r.k}" data-n="${o.n}" aria-pressed="false" ${o.own ? 'disabled' : ''} aria-label="${r.info[o.n].name}，${o.qs.map(q => q === p ? '你' : NAMES[q.k]).join('、')}${r.k === 'b' ? '喚醒' : '打倒'}，${o.own ? '已收集' : '還沒收集'}"><span class="${o.own ? 'own' : ''}">${r.art(o.n)}</span><em>${o.qs.map(dot).join('')}</em></button>`).join('')}</div>`).join('');
  $('acts').replaceChildren(); $('eWoke').scrollIntoView({ block: 'start' });
  if (!open.length) { say('有打勾的都收進圖鑑了'); await ok(ask([{ t: '繼續', main: 1 }], id)); return }
  say('點卡片來挑，打勾的是已經收集到的');
  await ok(new Promise(res => { done.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled || id !== run) return; const r = rows.find(r => r.k === b.dataset.k); r.pick = +b.dataset.n; note(660, .12);
    done.querySelectorAll(`button[data-k="${r.k}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); const miss = open.find(r => r.pick === null);
    if (miss) return say(`再挑一張${miss.title}`); say('選好了，也可以再換');
    ask([{ t: open.length > 1 ? '帶這 2 張回家' : '帶這張回家', s: open.map(r => r.info[r.pick].name).join('、'), main: 1 }], id).then(res);
  } }));
  done.onclick = null; Dex.merge(p.name || '', open.map(r => r.k + r.pick)); sfx.up();
  const t = rows[0].pick, from = t !== null && rows[0].list.find(o => o.n === t).qs[0], got = open.map(r => r.info[r.pick].name).join('和');
  say(from && from !== p ? `${who}帶走了${NAMES[from.k]}喚醒的${R.BEASTS[t].name}，謝謝${NAMES[from.k]}！` : `${who}把${got}收進圖鑑`);
  done.querySelectorAll('[aria-pressed=true] span').forEach(x => x.className = 'own');
  await ok(show(1900)); return t === null ? undefined : t;
}

/* ---------- 結局：頒獎台由後往前升起，再列出每人的稱號與星星來源 ---------- */
async function finale(w, ok, id) {
  const P = w.map(i => ps[i]), T = R.titles(P), [a, b] = P, medal = ['第一名', '第二名', '第三名', '第四名'], woke = P.flatMap(p => p.cards.map((t, i) => [t, (p.foes || [])[i] ?? -1, p])), rest = () => { $('eCards').className = ''; $('eCards').innerHTML = woke.map(x => cardSVG(x[0])).join('') };
  $('eWhy').textContent = b && a.stars === b.stars ? (a.energy !== b.energy ? `星星相同，${NAMES[a.k]}剩下的能量較多` : a.pos !== b.pos ? `星星和能量都相同，${NAMES[a.k]}走得較遠` : `全部平手，${NAMES[a.k]}先出發`) : '';
  $('ePod').innerHTML = P.map((p, i) => `<div class="r${i}" style="--c:var(--c${p.k})"><img src="img/pawn-${p.k}.webp" width="360" height="420" alt=""><b>${NAMES[p.k]}</b><span>★${p.stars}</span><i>${i + 1}</i></div>`).join(''); $('ePod').dataset.n = P.length;
  $('eList').innerHTML = P.map((p, i) => `<li style="--c:var(--c${p.k})"><b>${NAMES[p.k]}<em>${T[i][0]}</em></b><span>${T[i][1]}</span><span class="src">${R.starFrom(p).map(([t, n]) => `<u>${t} ★${n}</u>`).join('') || '<u>這局沒有星星，下次再來</u>'}</span></li>`).join('');
  $('eWoke').textContent = woke.length ? `這一晚，大家一起喚醒了 ${woke.length} 位石像。` : '石像還在沉睡，等你們再來一次。'; rest();
  $('final').className = ''; $('final').hidden = false; $('final').scrollTop = 0; await ok(show(500));
  for (let i = P.length - 1; i >= 0; i--) { say(`${medal[i]}：${NAMES[P[i].k]}`); $('ePod').children[i].classList.add('on'); if (i) note([0, 494, 392, 330][i], .5, .08, 'sine'); else { sfx.up(); S.party() } await ok(show(i ? 750 : 900)) }
  $('final').className = 'all'; await ok(show(700));
  if (woke.length) { for (const p of P) if (p.type === 'human' && !p.took) { const t = await takeHome(p, woke, ok, id); p.took = true; if (t !== undefined) p.gift = t; saveEnd() } rest();
    const n = t => P.filter(p => p.gift === t).length, top = Math.max(...woke.map(x => n(x[0]))), hot = woke.filter(x => n(x[0]) === top).map(x => R.BEASTS[x[0]].name);
    $('eWoke').textContent = `這一晚，大家一起喚醒了 ${woke.length} 位石像。${top > 1 ? `\n今晚最受歡迎的石像：${hot.join('、')}` : ''}`; $('final').scrollTop = 0 }
}

/* ---------- 隱藏卡登場：真人玩家達成條件時，在回合結束或終局亮相 ---------- */
async function reveal(p, ok, id, end = {}) {
  if (p.type !== 'human') return;
  const got = Hidden.claim(p, { map: mapId, easy, long: total === R.MAP.rounds[1], ...end }); if (end.end) saveEnd(); // 記下這局已登場幾張
  for (const [k, i] of got.entries()) {
    const h = Hidden.list[i], left = got.length - k - 1; $('acts').replaceChildren(); say(h.final ? '鐘裡傳來腳步聲…' : `有什麼醒來了…`);
    $('unlock').className = h.final ? 'final' : ''; $('uHead').textContent = h.final ? '最後的鐘聲' : h.foe ? '隱藏異獸現身！' : '隱藏同伴現身！'; $('uCard').innerHTML = hidSVG(i); $('uText').textContent = h.story || `達成：${h.hint}`; $('unlock').hidden = false;
    if (h.final) { Music.duck(.2, .3); sfx.bell(); S.party(); await ok(show(1600)) } else { sfx.card(); await ok(show(400)); sfx.up() }
    say(`${NAMES[p.k]}得到隱藏卡「${h.n}」`); await ok(ask([{ t: left ? `收進圖鑑，還有 ${left} 張` : '收進圖鑑', main: 1 }], id)); $('unlock').hidden = true; if (h.final) Music.duck(1, 1.5);
  }
  if (end.end && Dex.wait(p.name || '').length) { say(`鐘樓裡還有動靜，${NAMES[p.k]}下一局再來看看！`); await ok(ask([{ t: '好', main: 1 }], id)) }
}

/* ---------- 一個回合 ---------- */
class Stop extends Error {}
async function play(id) {
  const ok = async x => { const v = await x; if (id !== run) throw new Stop(); return v };
  const p = ps[turn], me = turn, who = NAMES[p.k], ai = p.type === 'ai';
  S.focus(p.k); S.overview(false); view(); chips(); S.hideDice(); S.targets([]);
  {
    /* 擲骰前可以用一個道具；幸運星則留到擲完才用，每回合合計限用一個 */
    let bonus = 0, used = false;
    say(ai ? `${who}（電腦）準備擲骰` : `輪到${who}`);
    if (ai) {
      $('acts').replaceChildren(); await ok(S.wait(500)); const it = R.aiItem(ps, me);
      if (it) { used = true; bonus = await useItem(me, it.id, it.target, ok) }
    } else for (;;) {
      const bag = used ? [] : p.items.filter(x => x !== 'star');
      if (!await ok(ask([{ t: '擲骰子', s: bonus ? `順風：多走 ${bonus} 格` : '', main: 1 }, ...(bag.length ? [{ t: '使用道具', s: bag.map(x => R.itemOf(x).title).join('、') }] : [])], id))) break;
      say('要用哪個道具？'); const x = bag[await ok(ask([...bag.map(b => ({ t: R.itemOf(b).title, s: R.itemOf(b).text })), { t: '返回' }], id))]; let target;
      if (x === 'frog' || x === 'swap') {
        const foes = ps.map((q, j) => j).filter(j => j !== me); say(`${R.itemOf(x).title}：要對誰用？`);
        target = foes[await ok(ask([...foes.map(j => ({ t: NAMES[ps[j].k], s: x === 'frog' ? `★${ps[j].stars}・退 ${ps[j].pos - R.clamp(ps[j].pos - R.FROG)} 格` : ps[j].pos === p.pos ? '位置相同' : `在你${ps[j].pos > p.pos ? '前' : '後'}方 ${Math.abs(ps[j].pos - p.pos)} 格` })), { t: '返回' }], id))];
        if (target === undefined) { say(`輪到${who}`); continue }
      }
      if (!x) { say(`輪到${who}`); continue }
      used = true; bonus = await useItem(me, x, target, ok); S.focus(p.k); say(`輪到${who}，擲骰吧`);
    }
    let d, opts, o;
    for (;;) {
      S.useDie(-1); d = [R.die(), R.die()]; sfx.dice(); say(`${who}擲骰中…`); await ok(S.roll(d));
      opts = R.options(p, d, bonus); S.targets(opts.map(o => o.to)); S.wide(Math.max(...opts.map(o => o.to)));
      const star = !used && p.items.includes('star'); let again = false;
      if (ai) { say(`${who}擲出 ${d[0]} 和 ${d[1]}`); await ok(S.wait(700)); again = star && R.aiReroll(ps, me, opts, ms, seen); o = R.ai(ps, me, opts, ms, seen) }
      else {
        say(`擲出 ${d[0]} 和 ${d[1]}${bonus ? `，順風 +${bonus}` : ''}，要怎麼用？`);
        const n = await ok(ask([...opts.map(x => ({ t: x.save ? `走 ${x.walk}，存 ${x.save}` : `走 ${x.walk} 格`, s: landText(me, x) })), ...(star ? [{ t: '重擲', s: '用掉幸運星' }] : [])], id)); again = n === opts.length; o = opts[n];
      }
      if (!again) break;
      used = true; S.targets([]); await useItem(me, 'star', undefined, ok);
    }
    S.targets([]); S.wide(0); S.useDie(o.die < 0 ? -1 : 1 - o.die); R.addEnergy(p, o.save); chips();
    say(o.save ? `${who}走 ${o.walk} 格，存下 ${o.save} 點能量` : `${who}走 ${o.walk} 格`); await ok(S.wait(ai ? 400 : 250));
    await ok(walk(me, o.to)); S.hideDice();
    for (const j of R.bumped(ps, me, p.pos)) { p.kick = (p.kick || 0) + 1; sfx.bump(); say(`${who}把${NAMES[ps[j].k]}撞退 ${R.BUMP} 格！`); await ok(walk(j, R.clamp(ps[j].pos - R.BUMP), 320)) }
    let k = R.kind(p.pos);
    if (k === 'up') { const n = R.UPS[p.pos]; p.ups = (p.ups || 0) + 1; sfx.up(); say(`${R.cap(p.pos)}！${who}前進 ${n - p.pos} 格`); p.pos = n; await ok(S.lift(p.k, n, ...crowd(me, n))); k = '' }
    else if (k === 'down') {
      const n = R.DOWNS[p.pos], fall = p.pos - n; let grab = false;
      say(`${who}踩到${R.cap(p.pos)}！`);
      if (ai) await ok(S.wait(800)); else if (p.energy >= R.GRAB) grab = !(await ok(ask([{ t: '抓住邊緣', s: `付 ${R.GRAB} 點能量` }, { t: '掉下去', s: `退 ${fall} 格，得 ${R.FALL_GIFT} 點能量` }], id)));
      else await ok(ask([{ t: '掉下去', s: `退 ${fall} 格，得 ${R.FALL_GIFT} 點能量`, main: 1 }], id));
      if (grab) { R.addEnergy(p, -R.GRAB); say(`${who}抓住了邊緣！`); chips(); k = ''; await ok(S.wait(500)) }
      else { p.fell = (p.fell || 0) + 1; p.pos = n; R.addEnergy(p, R.FALL_GIFT); [600, 480, 370, 270].forEach((f, i) => note(f, .15, .07, 'sine', i * .1)); await ok(S.lift(p.k, n, ...crowd(me, n), true)); chips(); k = R.kind(n) }
    }
    const zone = R.arrive(p); if (zone) { chips(); sfx.up(); say(`${who}第一次抵達${zone}，得 1 星！`); await ok(S.wait(1100)) }
    if (k === 'goal') await bellRite(me, ok, id);
    else if (k === 'energy') { R.addEnergy(p, R.CELL_ENERGY); note(660, .2); say(`${who}得到 ${R.CELL_ENERGY} 點能量`); chips(); await ok(S.wait(500)) }
    else if (k === 'monster') { const first = !seen.includes(p.pos); if (first) seen.push(p.pos); await (R.monsterAt(ms, p.pos) ? fight : trial)(me, ok, id, first) }
    else if (k === 'event') {
      const c = R.CARDS[Math.floor(Math.random() * R.CARDS.length)];
      sfx.card(); $('cM').textContent = c.mark; $('cT').textContent = c.title; $('cP').textContent = c.text; $('cS').textContent = c.item ? `道具：放進背包，最多 ${R.BAG} 個` : '立即生效'; $('card').hidden = false; say(`${who}抽到「${c.title}」`);
      if (ai) await ok(S.wait(1800)); else await ok(ask([{ t: '好', main: 1 }], id));
      $('card').hidden = true;
      const r = R.applyCard(ps, me, c); chips();
      if (c.item) { say(r.kept ? `${c.title}放進背包，下次輪到你時可以使用` : '背包滿了，換成 1 點能量'); if (ai) say(r.kept ? `${who}收起${c.title}` : `${who}的背包滿了，換成 1 點能量`); await ok(S.wait(ai ? 700 : 1300)) }
      for (const [j, to] of r.moves) await ok(walk(j, to, 280));
    }
    await reveal(p, ok, id);
  }
  await ok(S.wait(300));
}
/* 掌機遊戲時音樂退到後面；打鼓和躲藏要靠聲音，完全讓開 */
const hush = g => Music.duck(g === 'drum' || g === 'sneak' ? 0 : .35);
const closeAll = () => { LCD.stop(); Music.duck(1); S.pause(false); S.smokeOff(); $('veil').className = ''; ['card', 'bell', 'fight', 'album', 'code', 'unlock', 'final'].forEach(x => $(x).hidden = true); document.body.classList.remove('playing'); S.hideDice(); S.targets([]); S.wide(0) };
/* 開局：每人擲一顆骰子，點數高的先走；同點的人再擲一次 */
async function order(id) {
  const ok = async x => { const v = await x; if (id !== run) throw new Stop(); return v };
  const keys = new Map(ps.map(p => [p, []])), same = (a, b) => keys.get(a).join() === keys.get(b).join();
  S.overview(false); view();
  for (let group = [...ps], first = true; group.length; first = false) {
    if (!first) { say(`${group.map(p => NAMES[p.k]).join('、')}同點，再擲一次！`); group.forEach(p => p.roll = 0); chips(); await ok(S.wait(1300)) }
    for (const p of group) {
      const who = NAMES[p.k]; turn = ps.indexOf(p); S.focus(p.k); S.hideDice(); chips(); say(`擲骰決定順序：${who}`);
      if (p.type === 'ai') { $('acts').replaceChildren(); await ok(S.wait(350)) } else await ok(ask([{ t: '擲骰子', s: '點數高的先走', main: 1 }], id));
      const d = R.die(); sfx.dice(); await ok(S.roll([d])); keys.get(p).push(d); p.roll = d; chips(); say(`${who}擲出 ${d}`); await ok(S.wait(650));
    }
    group = ps.filter(p => ps.some(q => q !== p && same(p, q)));
  }
  ps.sort((a, b) => { const x = keys.get(a), y = keys.get(b); for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) return (y[i] || 0) - (x[i] || 0); return 0 });
  ps.forEach(p => delete p.roll); turn = 0; S.hideDice(); layout(); S.focus(ps[0].k); chips(); say(`順序：${ps.map(p => NAMES[p.k]).join(' → ')}`);
  if (ps.every(p => p.type === 'ai')) await ok(S.wait(1800)); else await ok(ask([{ t: '出發', main: 1 }], id));
}
/* 依地圖載入 3D 場景：同一時間只留一張，換地圖才重建 */
async function build() {
  R.setMap(mapId); if (built === mapId) return;
  $('acts').replaceChildren(); say(`正在搭建${R.MAP.name}…`); $('loading').hidden = false; $('loading').textContent = `正在搭建${R.MAP.name}…`; await new Promise(f => setTimeout(f, 60));
  if (S.destroy) { S.destroy(); const c = $('cv'), n = c.cloneNode(false); c.replaceWith(n) }
  S = ({ land: createLand, sea: createSea, space: createSpace }[mapId] || createScene)($('cv')); window.__S = S; built = mapId; if (sv) S.saver(true); $('loading').hidden = true;
}
/* 走完最後一輪後的存檔：挑卡前關掉網頁，按「繼續」會回到結局 */
const saveEnd = () => store.set({ mapId, ps, ms, turn: 0, round: total, total, easy, seen });
async function game(resume) {
  const id = ++run; stage = 'order'; document.body.classList.remove('menu'); closeAll();
  const s = resume && store.get(); if (s) mapId = R.MAPS[s.mapId] ? s.mapId : 'sky';
  try { await build() } catch (e) { console.error(e); $('loading').hidden = true; $('fail').hidden = false; return }
  if (id !== run) return; $('menu').hidden = true; S.pause(false); Music.play(mapId);
  if (s) { ({ ps, ms, turn, round, total, easy } = s); seen = s.seen || R.MONSTERS.filter(c => { const m = R.monsterAt(ms, c); return m && m.by.length }); ps.forEach(p => p.type === 'human' && Dex.merge(p.name || '', p.cards.map(t => 'b' + t))) } else { ps = seats.map((t, k) => ({ ...R.newPlayer(k, t), name: t === 'human' ? names[k] : '' })).filter(p => p.type !== 'none'); ms = R.newMonsters(); seen = []; turn = round = 0; store.set(null) }
  BASE.forEach((n, k) => { const p = ps.find(p => p.k === k); NAMES[k] = p && Dex.clean(p.name) || n });
  layout(); sky(); chips();
  try {
    if (!s) await order(id);
    for (; round < total; round++, turn = 0) {
      sky();
      for (; turn < ps.length; turn++) {
        if (turn === 0 && round && !(s && round === s.round)) { const l = R.lastPlace(ps); if (l >= 0) R.addEnergy(ps[l], 1) }
        store.set({ mapId, ps, ms, turn, round, total, easy, seen }); stage = 'play'; await play(id);
      }
    }
    saveEnd(); stage = 'play'; sky(); const w = R.ranking(ps), a0 = ps[w[0]]; turn = w[0]; S.focus(a0.k); S.overview(true); view(); chips(); S.hideDice(); Music.play('end'); sfx.bell(); await S.ring(); if (id !== run) return; S.overview(false); view(); sfx.up();
    const won = `十二點鐘響！${NAMES[a0.k]}以 ${a0.stars} 星獲勝`; $('album').hidden = true;
    { const ok = async x => { const v = await x; if (id !== run) throw new Stop(); return v }; await finale(w, ok, id); for (const p of ps) await reveal(p, ok, id, { end: true, won: p === a0 }); store.set(null); stage = 'done'; say(won) }
    for (;;) { const a = await ask([{ t: '再玩一局', main: 1 }, { t: '圖鑑與密碼' }, { t: '回選單' }], id); if (a === 1) { openDex((ps.find(p => p.type === 'human') || {}).name); continue } return a ? menu() : game() }
  } catch (e) { if (!(e instanceof Stop)) throw e }
}
function menu() {
  run++; document.body.classList.add('menu'); $('menu').hidden = false; closeAll(); S.pause(true); Music.play('menu'); // 開場用固定背景，不畫 3D
 
  $('bResume').hidden = !store.get(); drawSeats();
}
const view = () => { const v = S.isOver(); $('bView').textContent = v ? '跟著棋子' : '看全圖'; $('bView').setAttribute('aria-pressed', v) };
/* ---------- 對話框：選單＝暫停；離開會保留進度，放棄或蓋掉上一局都要再確認 ---------- */
let stopEsc = null;
const dialog = (head, text, list, esc) => {
  $('sHead').textContent = head; $('sText').textContent = text; stopEsc = esc;
  $('sActs').replaceChildren(...list.map(([t, f, c = '', s]) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; if (s) b.append(Object.assign(document.createElement('small'), { textContent: s })); b.onclick = f; return b }));
  document.querySelector('main').inert = $('dock').inert = true; $('stop').hidden = false; $('sActs').firstChild.focus();
};
const shut = () => { stopEsc = null; $('stop').hidden = true; document.querySelector('main').inert = $('dock').inert = false };
const where = s => s.round >= s.total ? '已經走到結局' : `第 ${s.round + 1} 輪，共 ${s.total} 輪`;
function pauseGame() {
  if (!$('loading').hidden) return; if (stage === 'done') return menu(); // 結局看完了，沒有進度要保留
  const lv = Music.state.level, go = () => { shut(); S.hold(false); Music.duck(lv); $('bMenu').focus() }, out = f => { shut(); S.hold(false); f && f(); menu() }, s = stage === 'play' && store.get();
  S.hold(true); Music.duck(lv * .35, .3);
  const main = () => dialog('遊戲暫停', s ? where(s) : '還在決定順序，現在離開不會保留這一局。', s ? [['繼續玩', go, 'main'], ['先離開，保留進度', () => out(), '', s.round >= s.total ? '下次從結局繼續' : `下次從${NAMES[s.ps[s.turn].k]}這一回合的開頭繼續`], ['放棄這一局', sure]] : [['繼續玩', go, 'main'], ['離開', () => out()]], go);
  const sure = () => dialog('確定放棄這一局？', '星星和目前的進度會消失，不能復原。已經收進圖鑑的卡片會留著。', [['返回', main, 'main'], ['確定放棄', () => out(() => store.set(null))]], main);
  main();
}
$('bStart').onclick = () => {
  const s = store.get(); if (!s) return game(); const no = () => { shut(); $('bStart').focus() };
  dialog('上一局還沒玩完', `${(R.MAPS[s.mapId] || R.MAPS.sky).name}，${where(s)}。開新的一局，上一局的進度就會消失。`, [['繼續上一局', () => { shut(); game(true) }, 'main'], ['放棄上一局，開新局', () => { shut(); game() }], ['取消', no]], no);
};
addEventListener('keydown', e => { if (e.key === 'Escape' && stopEsc) { e.preventDefault(); stopEsc() } });
$('bResume').onclick = () => game(true); $('bMenu').onclick = pauseGame;
$('bView').onclick = () => { S.overview(!S.isOver()); view() };
/* 聲音三段：全開、只有音效、靜音 */
const SND = { all: '聲音全開', fx: '只有音效', off: '靜音' };
const setSnd = v => { sound = v !== 'off'; Music.enable(v === 'all'); $('bSound').textContent = SND[v]; $('bSound').dataset.v = v; $('snd').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)) };
const tapSnd = v => { wake(); setSnd(v); if (v !== 'off') sfx.card() }; // 選了就響一聲，知道聲音已經開了
$('bSound').onclick = () => { const k = Object.keys(SND); tapSnd(k[(k.indexOf($('bSound').dataset.v) + 1) % 3]) };
$('snd').onclick = e => { const v = e.target.dataset.v; if (v) tapSnd(v) };
setSnd('off'); // 瀏覽器不准網頁自動出聲，所以每次打開都從靜音開始，畫面才和實際一致
/* 圖鑑：每個名字一份，依地圖分組；沒收集到的顯示灰色 */
let dexWho = '';
const drawDex = () => {
  const has = x => Dex.has(dexWho, x), cnt = M => M.beasts.filter(t => has('b' + t)).length + M.foes.filter(f => has('f' + f)).length;
  const fig = (on, k, i, svg, cap) => `<figure class="${on ? '' : 'no'}"><button type="button" data-${k}="${i}">${svg}</button><figcaption>${cap}</figcaption></figure>`;
  const list = [...new Map([...ps.filter(p => p.type === 'human').map(p => p.name || ''), ...names.filter((n, i) => seats[i] === 'human'), ...Dex.names(), dexWho].map(n => [Dex.id(n), n])).values()];
  $('aWho').hidden = list.length < 2; $('aWho').replaceChildren(...list.map(n => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n || '未取名'; b.setAttribute('aria-pressed', Dex.id(n) === Dex.id(dexWho)); b.onclick = () => { dexWho = n; drawDex() }; return b }));
  $('aSum').textContent = `${dexWho || '未取名'}：同伴 ${Dex.count(dexWho, 'b')} / 24，異獸 ${Dex.count(dexWho, 'f')} / 18，隱藏 ${Dex.count(dexWho, 'h')} / 36`;
  const hid = m => Hidden.list.map((h, i) => (h.m || '') === m && !h.final ? fig(has('h' + i), 'h', i, hidSVG(i, has('h' + i)), has('h' + i) ? '已解鎖' : Dex.wait(dexWho).includes(i) ? '已達成，下一局結束時登場' : h.hint) : '').join(''), last = Hidden.list.length - 1;
  $('aMaps').innerHTML = Object.entries(R.MAPS).map(([mid, M]) => `<h3>${M.name}<span>${cnt(M)} / ${M.beasts.length + M.foes.length}</span></h3><div class="dex">${M.beasts.map(t => fig(has('b' + t), 'b', t, cardSVG(t), has('b' + t) ? '已喚醒' : '尚未喚醒')).join('')}${M.foes.map(f => fig(has('f' + f), 'f', f, foeSVG(R.FOES[f]), has('f' + f) ? `<button type="button" class="go" data-go="${f}" aria-label="單獨玩${R.FOES[f].name}的掌機">玩牠的掌機</button><small>${topText(f)}</small>` : '尚未打倒')).join('')}${hid(mid)}</div>`).join('') + `<h3>鐘樓的秘密</h3><div class="dex">${hid('')}</div><h3>終章</h3><div class="dex last">${fig(has('h' + last), 'h', last, hidSVG(last, has('h' + last)), has('h' + last) ? Hidden.list[last].story : Hidden.list[last].hint)}</div>`;
  $('aBox').hidden = !dexWho; $('aTip').textContent = dexWho ? `輸入這組密碼，就會用「${dexWho}」的名字和收藏繼續玩。收集到新卡片，密碼會跟著變。` : '在選單幫棋子取名字，就會有專屬的通關密碼。';
  $('aCode').textContent = dexWho ? Dex.code(dexWho) : ''; $('aMsg').textContent = '';
};
const openDex = who => { dexWho = who || ''; drawDex(); $('aBig').hidden = true; $('album').hidden = false; $('album').scrollTop = 0; $('aClose').focus({ preventScroll: true }) };
const firstName = () => names[seats.indexOf('human')] || '';
$('bCards').onclick = () => { const p = ps[turn] && ps[turn].type === 'human' ? ps[turn] : ps.find(p => p.type === 'human'); openDex(p && p.name) };
$('bDex').onclick = () => openDex(firstName());
$('aMaps').onclick = e => { const b = e.target.closest('button'); if (!b || b.closest('.no')) return; if (b.dataset.go) return arcade(+b.dataset.go); $('aBig').innerHTML = b.dataset.h ? hidSVG(+b.dataset.h) : b.dataset.b ? cardSVG(+b.dataset.b) : foeSVG(R.FOES[b.dataset.f]); $('aBig').hidden = false; $('aBig').focus() };
$('aBig').onclick = () => $('aBig').hidden = true;
/* 單獨玩：收集到的異獸才有。只記最高分和名字，不影響收藏、星星和棋盤上的戰鬥 */
const TOP = 'clocktower-scores'; let tops = {}; try { tops = JSON.parse(localStorage.getItem(TOP)) || {} } catch {}
const topText = f => { const t = tops[f]; return t && t.s ? `最高 ${t.s} 分${t.n ? `・${Dex.clean(t.n)}` : ''}` : '還沒有紀錄' };
async function arcade(f) {
  const foe = R.FOES[f], map = Object.values(R.MAPS).find(M => M.foes.includes(f)), z = map.zones[map.foes.indexOf(f) % map.zones.length][2], k = Math.max(0, names.findIndex(n => Dex.id(n) === Dex.id(dexWho) && n)), lv = Music.state.level;
  $('album').hidden = true; Music.duck(.35);
  await LCD.play({ game: foe.game, place: z, hero: k, beast: 100 + f, easy: true, trap: null, note, best: `${foe.name}　${topText(f)}`, arcade: s => { const old = tops[f] ? tops[f].s : 0; if (s <= old) return `得到 ${s} 分，${topText(f)}`; tops[f] = { s, n: dexWho }; try { localStorage.setItem(TOP, JSON.stringify(tops)) } catch {} sfx.up(); return `新紀錄！得到 ${s} 分` } });
  Music.duck(lv); $('album').hidden = false; drawDex(); const b = $('aMaps').querySelector(`[data-go="${f}"]`); if (b) { b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }) }
}
$('aCopy').onclick = async () => { try { await navigator.clipboard.writeText($('aCode').textContent); $('aMsg').textContent = '通關密碼已複製' } catch { const r = document.createRange(); r.selectNodeContents($('aCode')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('aMsg').textContent = '已選取，請手動複製' } };
$('aClose').onclick = () => $('album').hidden = true;
/* 輸入通關密碼：密碼裡有名字，輸入後就用那個名字繼續玩；只會增加收藏，不會蓋掉 */
let found = null;
const peek = () => { found = Dex.read($('cCode').value); const n = t => found.cards.filter(x => x[0] === t).length; $('cGo').disabled = !found; $('cGo').textContent = found ? `用「${found.name}」繼續玩` : '繼續玩'; $('cMsg').className = ''; $('cMsg').textContent = found ? `這是 ${found.name} 的通關密碼：同伴 ${n('b')} 位，異獸 ${n('f')} 隻${n('h') ? `，隱藏卡 ${n('h')} 張` : ''}` : '' };
$('bCode').onclick = () => { $('cCode').value = ''; peek(); $('code').hidden = false; $('cCode').focus() };
$('cCode').oninput = peek;
$('cCode').onchange = () => { if ($('cCode').value.trim() && !found) { $('cMsg').className = 'bad'; $('cMsg').textContent = '密碼不對，請檢查有沒有漏字，以及英文字母的大小寫。' } };
$('cClose').onclick = () => $('code').hidden = true;
$('cForm').onsubmit = e => {
  e.preventDefault(); peek(); if (!found) return $('cCode').onchange(); const { name: n, cards } = found;
  Dex.merge(n, cards); const at = names.findIndex((x, i) => seats[i] === 'human' && Dex.id(x) === Dex.id(n));
  if (at < 0) { let i = seats.findIndex((s, i) => s === 'human' && !names[i]); if (i < 0) i = seats.indexOf('human'); if (i < 0) seats[i = 0] = 'human'; names[i] = n } else names[at] = n;
  saveNames(); drawSeats(); $('code').hidden = true; openDex(n); $('aSum').textContent = `歡迎回來，${$('aSum').textContent}`;
};
$('bSave').onclick = e => { sv = !sv; S.saver(sv); e.target.textContent = sv ? '省電開' : '省電關'; e.target.setAttribute('aria-pressed', sv) };
let savedPace; try { savedPace = localStorage.getItem('clocktower-pace') } catch {} setPace(savedPace);
/* 還沒選地圖前不載入 3D，用空的替身讓介面先運作 */
S = { pause() {}, smokeOff() {}, hideDice() {}, targets() {}, wide() {}, saver() {} }; menu();
}
