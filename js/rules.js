/* 遊戲規則：純邏輯，不碰畫面。想調整平衡，改這個檔案就好。 */
(function (root) {
  /* 地圖：格子編號從 0 開始，last 是敲鐘格。zones 是每一區的起點；cap 是捷徑與掉落在畫面上的說法。
     scene 對應場景檔；places 是 [起點格, 掌機底圖名稱]。star：第一次走進新區域是否得 1 星 */
  const MAPS = {
    /* beasts、foes：這張地圖會出現的同伴與異獸（BEASTS、FOES 的編號）。目前先用已有圖片的，新圖到位後改這裡 */
    sky: { name: '天空鐘塔', beasts: [6, 7, 8, 3, 4, 9], foes: [0, 2, 3, 4], last: 74, rounds: [6, 12], star: false, zones: [[0, '風車平原', 'plain'], [13, '浮空集市', 'market'], [26, '齒輪堡壘', 'castle'], [44, '雲上花園', 'garden'], [54, '鐘塔', 'tower']],
      ups: { 7: 16, 22: 31, 38: 49, 54: 63 }, downs: { 19: 10, 35: 26, 47: 37, 61: 50, 70: 58 },
      monsters: [4, 10, 14, 20, 26, 29, 33, 37, 42, 46, 50, 58, 60, 66, 72], events: [2, 12, 17, 24, 32, 40, 45, 52, 56, 64, 68], energy: [5, 9, 15, 21, 27, 36, 41, 44, 48, 53, 57, 62, 65, 69, 73],
      cap: { up: '上升氣流', down: '雲洞' } },
    land: { name: '大地高塔', beasts: [10, 1, 11, 12, 5, 13], foes: [5, 6, 7, 8, 9, 10], last: 89, rounds: [8, 16], star: true, zones: [[0, '草地', 'meadow'], [24, '冰原', 'ice'], [46, '城鎮', 'town'], [70, '高塔', 'inside']],
      ups: { 7: 16, 27: 41, 50: 59, 74: 82 }, downs: { 20: 12, 36: 28, 44: 34, 63: 54, 79: 71 },
      monsters: [4, 10, 14, 18, 23, 29, 33, 38, 42, 48, 52, 56, 61, 66, 72, 76, 80, 84], events: [2, 8, 17, 25, 31, 39, 45, 51, 58, 65, 68, 75, 83, 87], energy: [5, 11, 13, 19, 22, 26, 30, 35, 40, 43, 47, 53, 57, 62, 67, 70, 78, 86],
      cap: { 7: '風車旋風', 27: '纜車', 50: '屋頂捷徑', 74: '齒輪升降梯', 20: '泥坡', 36: '冰滑梯', 44: '冰滑梯', 63: '下水道', 79: '鬆動地板' } },
    sea: { name: '深海沉鐘', beasts: [0, 14, 15, 16, 17, 18], foes: [1, 11, 12, 13], last: 89, rounds: [8, 16], star: true, zones: [[0, '珊瑚礁', 'reef'], [24, '海帶森林', 'kelp'], [46, '海底城鎮', 'seatown'], [70, '發光海溝', 'trench']],
      ups: { 7: 17, 26: 38, 51: 60, 73: 83 }, downs: { 19: 10, 36: 28, 44: 34, 65: 56, 81: 72 },
      monsters: [3, 9, 13, 18, 22, 29, 33, 37, 42, 47, 52, 57, 61, 66, 71, 76, 82, 85], events: [2, 8, 16, 24, 31, 39, 45, 50, 55, 63, 68, 75, 79, 87], energy: [5, 11, 14, 20, 23, 27, 30, 35, 40, 43, 48, 53, 59, 62, 67, 70, 77, 84],
      cap: { up: '洋流', down: '漩渦' } },
    /* 太空：黑洞只在同一顆星球內後退，傳送門有兩個會直接到下一顆星球 */
    space: { name: '星海鐘塔', beasts: [19, 25, 22, 26, 27, 24], foes: [14, 15, 16, 17], last: 59, rounds: [6, 12], star: true, zones: [[0, '蘑菇星', 'shroom'], [15, '冰晶環星', 'icering'], [30, '熔岩星', 'magma'], [45, '齒輪機械星', 'gearstar']],
      ups: { 5: 16, 20: 29, 34: 46, 48: 56 }, downs: { 12: 4, 27: 18, 41: 32, 53: 45 },
      monsters: [3, 8, 13, 17, 22, 25, 31, 36, 40, 44, 49, 55], events: [2, 10, 16, 24, 30, 38, 46, 52, 57], energy: [6, 9, 14, 19, 23, 29, 33, 39, 43, 47, 51, 56],
      cap: { up: '傳送門', down: '黑洞' } }
  };
  let MAP, LAST, UPS, DOWNS, MONSTERS, EVENTS, ENERGY;
  const CAP = 6, BUMP = 2, BELL = 2, FIRST = 1, HOME = 1, GRAB = 2, FALL_GIFT = 2, CELL_ENERGY = 2, RETREAT = 2;

  /* 六位石像同伴，被異獸封印；打倒異獸就會覺醒。每位一種掌機遊戲：catch 接東西、climb 滾輪山道、fixed 固定躲藏、moving 隱密躲藏、sneak 夜半搬星、drum 打鼓 */
  /* 提燈蝸牛保留資料但不放進任何地圖（有玩家怕蝸牛） */
  const BEASTS = [
    { name: '星燈水母', num: 'XVII', theme: '星星', stars: 1, hp: 8,  game: 'catch' },
    { name: '齒輪兔',   num: 'I',    theme: '魔術師', stars: 2, hp: 10, game: 'climb' },
    { name: '提燈蝸牛', num: 'IX',   theme: '隱者', stars: 1, hp: 8,  game: 'fixed' },
    { name: '月影貓頭鷹', num: 'XVIII', theme: '月亮', stars: 2, hp: 10,game: 'moving' },
    { name: '鐘塔石像', num: 'XVI',  theme: '高塔', stars: 3, hp: 13, game: 'sneak' },
    { name: '太陽鼓獅', num: 'XIX',  theme: '太陽', stars: 3, hp: 13, game: 'drum' },
    { name: '倒掛蝠僧', num: 'XII', theme: '倒吊人', stars: 1, hp: 8, game: 'drum' },
    { name: '天秤獵鷹', num: 'XI', theme: '正義', stars: 2, hp: 10, game: 'catch' },
    { name: '蛻羽渡鴉', num: 'XIII', theme: '死神', stars: 2, hp: 10, game: 'fixed' },
    { name: '疾風天馬', num: 'VII', theme: '戰車', stars: 3, hp: 13, game: 'climb' },
    { name: '風箏狐', num: '0', theme: '愚者', stars: 1, hp: 8, game: 'catch' },
    { name: '麥穗母熊', num: 'III', theme: '女皇', stars: 2, hp: 10, game: 'fixed' },
    { name: '聖鑰巨象', num: 'V', theme: '教皇', stars: 2, hp: 10, game: 'sneak' },
    { name: '風車巨人', num: 'X', theme: '命運之輪', stars: 3, hp: 13, game: 'moving' },
    /* 海洋同伴 */
    { name: '珊瑚海馬', num: 'VI', theme: '戀人', stars: 1, hp: 8, game: 'climb' },
    { name: '號角巨鯨', num: 'XX', theme: '審判', stars: 2, hp: 10, game: 'drum' },
    { name: '星潮魟魚', num: 'XIV', theme: '節制', stars: 2, hp: 10, game: 'moving' },
    { name: '沉船章魚', num: 'IV', theme: '皇帝', stars: 3, hp: 13, game: 'sneak' },
    { name: '沉海燈塔', num: 'XXI', theme: '世界', stars: 3, hp: 13, game: 'fixed' },
    /* 太空同伴（六角龍、管眼魚、海龍是備用，沒有放進地圖） */
    { name: '水熊旅人', num: 'IX', theme: '隱者', stars: 1, hp: 8, game: 'climb' },
    { name: '星冠六角龍', num: 'XXII', theme: '新生', stars: 1, hp: 8, game: 'catch' },
    { name: '透頂管眼魚', num: 'II', theme: '女祭司', stars: 2, hp: 10, game: 'fixed' },
    { name: '五眼星獸', num: 'XXIV', theme: '探索', stars: 2, hp: 10, game: 'moving' },
    { name: '星雲海龍', num: 'VIII', theme: '力量', stars: 3, hp: 13, game: 'sneak' },
    { name: '渾天儀守衛', num: 'XXIII', theme: '星圖', stars: 3, hp: 13, game: 'drum' },
    { name: '星傘菇人', num: 'XXII', theme: '新生', stars: 1, hp: 8, game: 'catch' },
    { name: '晶洞行者', num: 'II', theme: '女祭司', stars: 2, hp: 10, game: 'fixed' },
    { name: '熔心巨人', num: 'VIII', theme: '力量', stars: 3, hp: 13, game: 'sneak' }
  ];
  /* 同伴變成石像以前的記憶，在霧中記憶出現（編號同 BEASTS） */
  const MEMORY = {
    0: '每晚把星星掛在海面上，替船照路。', 1: '鐘塔裡的每一顆齒輪，都是牠轉緊的。', 3: '月亮一出來，牠就在屋頂上陪孩子聊天。', 4: '站在高處替大家看時間，從來沒有遲到。', 5: '天亮時敲第一聲鼓，叫醒整座城。', 6: '倒著看世界，牠說煩惱會自己掉下來。',
    7: '市集有人吵架時，牠總能秤出公道。', 8: '每年換一次羽毛，把舊的送給怕冷的小鳥。', 9: '最愛和風賽跑，輸了就請風吃蘋果。', 10: '放風箏放到太陽下山，常常忘記回家。', 11: '收成那天，請全村的孩子吃麵包。', 12: '替大家保管鑰匙，一把也沒弄丟。', 13: '風一來就轉圈，磨出一整年的麵粉。',
    14: '在珊瑚叢裡，替害羞的朋友送信。', 15: '牠一唱歌，整片海都安靜下來聽。', 16: '退潮時，把迷路的小魚送回海裡。', 17: '在沉船裡當船長，每隻手都忙著掌舵。', 18: '沉進海底以後，還是每晚亮著燈。',
    19: '背著小包袱，走過好多顆星星。', 22: '五隻眼睛看五個方向，從來不迷路。', 24: '記得每一顆星星的名字。', 25: '下流星雨時，替大家撐傘。', 26: '把捨不得忘記的事，藏進水晶裡。', 27: '用胸口的火，替冷掉的星星取暖。'
  };
  /* 青銅異獸：封印著同伴的對手。新增對手時加一行，並把圖放進 img、在 scene.js 的 SHAPES（白煙）與 lcd.js 的 beast（掌機）補上造型 */
  const FOES = [
    { game: 'moving', name: '赤風翼虎', origin: '窮奇', img: 'img/foe-tiger.webp', color: '#e2553c' },
    { game: 'drum', name: '獨足雷牛', origin: '夔',   img: 'img/foe-bull.webp',  color: '#3f8fd0' },
    { game: 'bounce', name: '獨足焰鶴', origin: '畢方', img: 'img/foe-crane.webp', color: '#4a5ae0' },
    { game: 'drum', name: '三首笑鴉', origin: '鵸鵌', img: 'img/foe-crow.webp', color: '#9a55d8' },
    { game: 'catch', name: '尖角夜雕', origin: '蠱雕', img: 'img/foe-eagle.webp', color: '#8fa6bb' },
    { game: 'moving', name: '九焰靈狐', origin: '九尾狐', img: 'img/foe-ninetail.webp', color: '#3fc4c4' },
    { game: 'catch', name: '五尾赤豹', origin: '猙', img: 'img/foe-leopard.webp', color: '#e8743a' },
    { game: 'climb', name: '四角魔羊', origin: '土螻', img: 'img/foe-ram.webp', color: '#d9a23a' },
    { game: 'sneak', name: '豹紋角犬', origin: '狡', img: 'img/foe-hound.webp', color: '#c2b03c' },
    { game: 'drum', name: '赤足戰猿', origin: '朱厭', img: 'img/foe-ape.webp', color: '#d8455a' },
    { game: 'fixed', name: '六足旱蜥', origin: '肥遺', img: 'img/foe-lizard.webp', color: '#d99a3c' },
    { game: 'catch', name: '十身幻魚', origin: '何羅魚', img: 'img/foe-tenfish.webp', color: '#35c79a' },
    { game: 'bridge', name: '飛翼洪魚', origin: '蠃魚', img: 'img/foe-wingfish.webp', color: '#35b8cf' },
    { game: 'sneak', name: '鳥首玄龜', origin: '旋龜', img: 'img/foe-turtle.webp', color: '#4a86ec' },
    { game: 'sneak', name: '晝夜燭蛇', origin: '燭龍', img: 'img/foe-candle.webp', color: '#f0a030' },
    { game: 'climb', name: '雙首黑豚', origin: '并封', img: 'img/foe-boar.webp', color: '#a06cf0' },
    { game: 'block', name: '無首戰神', origin: '刑天', img: 'img/foe-xingtian.webp', color: '#ff6a3c' },
    { game: 'dance', name: '無面舞獸', origin: '帝江', img: 'img/foe-pouch.webp', color: '#ff5040' }
  ];
  /* 橘色星星格抽的卡。item: true 會放進背包，輪到自己時再用；其餘立即生效 */
  const CARDS = [
    { id: 'frog',  item: true, mark: '蛙', title: '青蛙藥水', text: '指定一位對手，倒退 4 格。' },
    { id: 'wind',  item: true, mark: '風', title: '順風瓶',   text: '這回合多走 3 格。' },
    { id: 'swap',  item: true, mark: '換', title: '換位鏡',   text: '和一位對手交換位置。' },
    { id: 'star',  item: true, mark: '星', title: '幸運星',   text: '擲完骰子後，可以重擲一次。' },
    { id: 'gust',  mark: '逆', title: '逆風',     text: '帽子被吹走了，回頭撿，退 2 格。' },
    { id: 'spring',mark: '簧', title: '撿到發條', text: '獲得 3 點能量。' },
    { id: 'jam',   mark: '卡', title: '齒輪卡住', text: '失去 2 點能量。' },
    { id: 'share', mark: '茶', title: '雲上茶會', text: '你獲得 2 點能量，其他人各獲得 1 點。' }
  ];
  const BAG = 2, WIND = 3, FROG = 4; // 背包上限、順風瓶步數、青蛙退幾格
  const itemOf = id => CARDS.find(c => c.id === id);

  const clamp = n => Math.max(0, Math.min(LAST, n));
  const kind = c => c === LAST ? 'goal' : MONSTERS.includes(c) ? 'monster' : c in UPS ? 'up' : c in DOWNS ? 'down' : EVENTS.includes(c) ? 'event' : ENERGY.includes(c) ? 'energy' : 'path';
  const newPlayer = (k, type) => ({ k, type, pos: 0, energy: 0, stars: 0, cards: [], items: [], home: 0, zone: 0 });
  const addEnergy = (p, n) => { p.energy = Math.max(0, Math.min(CAP, p.energy + n)); };
  /* 每位同伴一局只出現一次，由一隻異獸看守；打倒後就不再出現，那一格變成霧中記憶（null）。
     對手圖湊滿 6 種時，每種異獸也自然只會出現一次。 */
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  function newMonsters() {
    const ms = MONSTERS.map(() => null), n = MAP.beasts.length, who = shuffle([...MAP.beasts]), F = MAP.foes, k0 = Math.floor(Math.random() * F.length);
    who.forEach((t, k) => { // 平均分散在整張地圖，每段隨機挑一格
      const a = Math.floor(k * MONSTERS.length / n), b = Math.floor((k + 1) * MONSTERS.length / n), c = a + Math.floor(Math.random() * (b - a));
      ms[c] = { t, f: F[(k + k0) % F.length], hp: BEASTS[t].hp, by: [] };
    });
    return ms;
  }
  /* 霧中記憶：表現 3 以上得 1 星，滿分再加 1 能量；沒過得 1 能量 */
  function trial(p, skill) { const win = skill >= 3; if (win) { p.stars++; p.sTrial = (p.sTrial || 0) + 1 } if (!win || skill >= 6) addEnergy(p, 1); return win }
  /* 敲鐘：基本 2 星；帶著上次敲鐘後喚醒的同伴，每位再加 1 星；全場第一個敲鐘的人再加 1 星 */
  const bellStars = (ps, p) => BELL + (p.cards.length - (p.home || 0)) * HOME + (ps.some(q => q.rang) ? 0 : FIRST);
  function ringBell(ps, p) { const n = bellStars(ps, p); p.stars += n; p.sBell = (p.sBell || 0) + n; p.home = p.cards.length; p.rang = true; return n }
  const zoneOf = c => MAP.zones.reduce((a, z, i) => c >= z[0] ? i : a, 0);
  /* 第一次走進新區域得 1 星（只在大地圖）；回傳區域名稱或空字串 */
  function arrive(p) { const z = zoneOf(p.pos); if (!MAP.star || z <= (p.zone || 0)) return ''; p.zone = z; p.stars++; p.sZone = (p.sZone || 0) + 1; return MAP.zones[z][1] }
  const cap = c => MAP.cap[c] || MAP.cap[c in UPS ? 'up' : 'down'];
  const monsterAt = (ms, c) => ms[MONSTERS.indexOf(c)];

  /* bonus：順風瓶多走的步數；die：拿哪一顆骰子來走（-1 兩顆都走） */
  function options(p, [a, b], bonus = 0) {
    const o = [{ walk: a + b, save: 0, die: -1 }, { walk: a, save: b, die: 0 }];
    if (a !== b) o.push({ walk: b, save: a, die: 1 });
    return o.map(x => ({ ...x, walk: x.walk + bonus, to: clamp(p.pos + x.walk + bonus) }));
  }
  const bumped = (ps, i, cell) => cell === 0 || cell === LAST ? [] : ps.map((p, j) => j).filter(j => j !== i && ps[j].pos === cell);
  /* 名次：星星 → 能量 → 位置 → 先出發 */
  const ranking = ps => ps.map((p, i) => i).sort((a, b) => ps[b].stars - ps[a].stars || ps[b].energy - ps[a].energy || ps[b].pos - ps[a].pos || a - b);
  /* 每輪補給：星星唯一最少的人 */
  function lastPlace(ps) {
    const m = Math.min(...ps.map(p => p.stars)), l = ps.filter(p => p.stars === m);
    return l.length === 1 ? ps.indexOf(l[0]) : -1;
  }
  function applyCard(ps, i, card) {
    const p = ps[i], moves = [];
    if (card.item) { const kept = p.items.length < BAG; kept ? p.items.push(card.id) : addEnergy(p, 1); return { moves, kept } }
    if (card.id === 'gust') moves.push([i, clamp(p.pos - 2)]);
    if (card.id === 'spring') addEnergy(p, 3);
    if (card.id === 'jam') addEnergy(p, -2);
    if (card.id === 'share') { addEnergy(p, 2); ps.forEach((q, j) => j !== i && addEnergy(q, 1)); }
    return { moves };
  }
  /* 使用道具：從背包拿掉，並回傳棋子要移動到哪裡（順風瓶、幸運星由流程處理） */
  function useItem(ps, i, id, target) {
    const p = ps[i]; p.items.splice(p.items.indexOf(id), 1);
    if (id === 'frog') return [[target, clamp(ps[target].pos - FROG)]];
    if (id === 'swap') return [[i, ps[target].pos], [target, p.pos]];
    return [];
  }
  /* 電腦用道具：擲骰前最多用一個 */
  function aiItem(ps, i) {
    const p = ps[i], has = id => p.items.includes(id), foes = ps.map((q, j) => j).filter(j => j !== i);
    const ahead = foes.sort((a, b) => ps[b].pos - ps[a].pos)[0];
    if (has('swap') && ps[ahead].pos - p.pos >= 10) return { id: 'swap', target: ahead };
    if (has('frog')) { const t = ranking(ps).find(j => j !== i && ps[j].pos >= FROG); if (t !== undefined) return { id: 'frog', target: t } }
    if (has('wind') && Math.random() < .6) return { id: 'wind' };
    return null;
  }
  /* 對怪物造成傷害；打倒時發卡與星星，之前出過力的人各得 2 能量 */
  function hit(ps, i, ms, cell, dmg) {
    const n = MONSTERS.indexOf(cell), m = ms[n], b = BEASTS[m.t];
    m.hp -= dmg;
    if (m.hp > 0) { if (!m.by.includes(i)) m.by.push(i); return null; }
    ps[i].stars += b.stars; ps[i].cards.push(m.t);
    const helpers = m.by.filter(j => j !== i); helpers.forEach(j => addEnergy(ps[j], 2));
    ms[n] = null;
    return { beast: b, t: m.t, helpers };
  }
  const die = () => 1 + Math.floor(Math.random() * 6);
  const aiChallenge = () => 1 + Math.floor(Math.random() * 5);       // 電腦的挑戰表現：1～5
  /* 電腦的能量使用：剛好能打倒才用 */
  const aiSpend = (p, need) => need > 0 && need <= p.energy ? need : 0;
  /* seen：已經有人踩過的腳印格。沒踩過的格子，電腦也只能猜，不偷看 */
  function aiScore(ps, i, o, ms, seen) {
    const p = ps[i];
    {
      const en = Math.min(CAP, p.energy + o.save), k = kind(o.to);
      let s = (o.to - p.pos) * .55 + (en - p.energy) * .8;
      if (k === 'goal') s += 3 + bellStars(ps, p) * 3;
      if (MAP.star && zoneOf(o.to) > (p.zone || 0)) s += 4;
      const foeVal = (hp, stars) => { const win = Math.max(.05, Math.min(1, (en + 6.5 - hp + 3) / 6)); return win * stars * 4.5 - (1 - win) };
      if (k === 'monster' && seen && !seen.includes(o.to)) { const B = MAP.beasts, met = seen.filter(c => monsterAt(ms, c)).length + ps.reduce((n, q) => n + q.cards.length, 0), q = Math.max(0, B.length - met) / Math.max(1, MONSTERS.length - seen.length); s += q * B.reduce((n, t) => n + foeVal(BEASTS[t].hp, BEASTS[t].stars), 0) / B.length + (1 - q) * 3; }
      else if (k === 'monster') { const m = monsterAt(ms, o.to); s += m ? foeVal(m.hp, BEASTS[m.t].stars) : 3; }
      if (k === 'up') s += (UPS[o.to] - o.to) * .55;
      if (k === 'down') s -= en >= GRAB ? 1.5 : 3;
      if (k === 'energy') s += 1.3;
      if (k === 'event') s += 2;
      return s + bumped(ps, i, o.to).length;
    }
  }
  const ai = (ps, i, opts, ms, seen) => opts.reduce((a, b) => aiScore(ps, i, b, ms, seen) > aiScore(ps, i, a, ms, seen) ? b : a);
  const aiReroll = (ps, i, opts, ms, seen) => ps[i].items.includes('star') && Math.max(...opts.map(o => aiScore(ps, i, o, ms, seen))) < 5; // 這次選項都不好才重擲
  /* 結局：星星來源與趣味稱號（每人一個，不影響名次） */
  const starFrom = p => [['同伴', p.cards.reduce((n, t) => n + BEASTS[t].stars, 0)], ['敲鐘', p.sBell || 0], ['新區域', p.sZone || 0], ['記憶', p.sTrial || 0]].filter(x => x[1]);
  const TITLES = [ // [稱號, 取哪個紀錄, 說明]
    ['石像之友', p => p.cards.length, n => `喚醒 ${n} 位同伴`], ['敲鐘人', p => p.bells || 0, n => `敲鐘 ${n} 次`], ['掌機高手', p => p.lcd || 0, n => `用掌機打倒 ${n} 隻異獸`], ['撞撞王', p => p.kick || 0, n => `撞退對手 ${n} 次`],
    ['失足專家', p => p.fell || 0, n => `掉下去 ${n} 次，還是爬回來了`], ['道具大師', p => p.used || 0, n => `用了 ${n} 個道具`], ['捷徑獵人', p => p.ups || 0, n => `搭上 ${n} 次捷徑`], ['越挫越勇', p => p.lost || 0, n => `被異獸擊退 ${n} 次`],
    ['霧中行者', p => p.sTrial || 0, n => `找回 ${n} 段記憶`], ['能量富翁', p => p.energy, n => `留下 ${n} 點能量`]];
  function titles(ps) {
    const out = ps.map(() => null), pass = min => TITLES.forEach(([t, f, d]) => { if (out.some(o => o && o[0] === t)) return; const v = ps.map(f), top = Math.max(...v); if (top < min) return; const i = v.findIndex((x, i) => x === top && !out[i]); if (i >= 0) out[i] = [t, d(top)] });
    pass(2); pass(1); return out.map(o => o || ['鐘樓旅伴', '一起走到十二點']);
  }
  const api = { starFrom, titles, CAP, BUMP, BELL, FIRST, HOME, GRAB, FALL_GIFT, CELL_ENERGY, RETREAT, BEASTS, MEMORY, FOES, CARDS, MAPS, clamp, kind, newPlayer, addEnergy, newMonsters, monsterAt, options, bumped, ranking, lastPlace, applyCard, hit, trial, die, aiChallenge, aiSpend, ai, aiItem, aiReroll, useItem, itemOf, BAG, WIND, FROG, bellStars, ringBell, zoneOf, arrive, cap };
  /* 換地圖：更新目前使用的格子表 */
  api.setMap = id => { MAP = MAPS[id] || MAPS.sky; LAST = MAP.last; UPS = MAP.ups; DOWNS = MAP.downs; MONSTERS = MAP.monsters; EVENTS = MAP.events; ENERGY = MAP.energy; Object.assign(api, { MAP, mapId: MAPS[id] ? id : 'sky', LAST, UPS, DOWNS, MONSTERS, EVENTS, ENERGY }) };
  api.setMap('sky'); root.Rules = api;
})(typeof window !== 'undefined' ? window : globalThis);
