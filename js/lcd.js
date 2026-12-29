/* 「學徒掌上機」：黑白液晶小遊戲。角色與棋盤上的學徒一致，全部原創；一套繪圖共用六種玩法，六位同伴各有一種。
   LCD.play({game, place, hero, beast, easy, trap, note}) → Promise<0～6 的傷害> */
window.LCD = (() => {
const W = 360, H = 230, INK = '#1c241d', PAPER = '#b7c2a6', PI2 = Math.PI * 2, $ = id => document.getElementById(id);
let g, cur = null, uiReady = false, ghost = false;
const rnd = n => Math.floor(Math.random() * n);

/* ---------- 液晶畫筆：亮的圖案全黑，沒亮的留下淡淡殘影 ---------- */
const seg = (on, f) => { ghost = !on; g.save(); g.globalAlpha = on ? 1 : .055; if (on) { g.shadowColor = 'rgba(28,36,29,.28)'; g.shadowOffsetX = g.shadowOffsetY = 3 * g._s } f(); g.restore() };
const fill = (c = INK) => { g.fillStyle = c; if (c !== INK) g.shadowColor = 'transparent'; g.fill() };
const circ = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, PI2); fill(c) }, poly = (a, c) => { g.beginPath(); a.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); fill(c) }, rect = (x, y, w, h, c) => { g.beginPath(); g.rect(x, y, w, h); fill(c) };
const line = (a, w = 4) => { g.beginPath(); a.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke() };
/* 配件（星星、炸彈、鼓、鐘、齒輪…）的圖案在 ink.js */
const prop = (n, x, y, s = 1, rot = 0) => { if (ghost) g.globalAlpha = .09; Ink.prop(g, n, x, y, s, rot) };
const star = (x, y, r, c) => !c ? prop('star', x, y, r / 11) : poly([...Array(10)].map((_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q] }), c);
const at = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(); g.restore() };
/* 七段數字 */
const D = [0x3f, 6, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 7, 0x7f, 0x6f];
const digit = (x, y, n, s = 1) => [[2, 0, 8, 3], [10, 2, 3, 8], [10, 13, 3, 8], [2, 20, 8, 3], [-1, 13, 3, 8], [-1, 2, 3, 8], [2, 10, 8, 3]].forEach(([a, b, w, h], i) => seg(n !== null && D[n] >> i & 1, () => rect(x + a * s, y + b * s, w * s, h * s)));
const num = (x, y, n, s = 1) => { digit(x, y, n > 9 ? Math.floor(n / 10) % 10 : null, s); digit(x + 17 * s, y, n % 10, s) };

/* ---------- 角色：學徒的動作圖案在 ink.js。每個位置都有自己的動作，像真的液晶掌機 ---------- */
const hero = (k, x, y, pose, s, flip) => { if (ghost) g.globalAlpha = .1; Ink.hero(g, k, x, y, pose, s, flip) };
/* ---------- 每隻異獸自己的場景。玩法共用，換上不同道具和用詞，規則、難度完全一樣 ----------
   scene 戰鬥前的說明、good 要拿的東西、bad 要躲的東西、mine 玩家丟的、his 牠丟的、sign 牠留下的痕跡、words 換掉說明裡的用詞、fx 特別效果 */
const SKIN = [
  { scene: '隱密躲藏：牠藏在風裡，留意飄動的葉子，猜出牠在哪裡。', his: 'leaf', sign: 'leaf', words: [['腳印', '落葉'], ['牠的飛鏢', '牠的風刃'], ['牠丟飛鏢', '牠吹出風刃']] },
  { scene: '打鼓：跟著雷聲敲雷鼓，打準就會閃電。', bead: 'bolt', words: [['圓點', '閃電'], ['鼓點', '閃電']], fx: 'thunder' },
  { scene: '彈跳護送：牠讓鳥巢著火了，用布接住雛鳥，送到右邊的鳥巢。' },
  { scene: '打鼓：三張嘴輪流唱歌，跟著音符敲鼓。', bead: 'note', words: [['圓點', '音符'], ['鼓點', '音符']] },
  { scene: '接東西：牠從懸崖上丟蛋下來，接住蛋，小心石頭。', good: 'egg', bad: 'rock', words: [['星星', '蛋'], ['顆星', '顆蛋'], ['炸彈', '石頭']] },
  { scene: '隱密躲藏：只看得到飄動的狐火，猜出牠在哪裡。', his: 'flame', sign: 'flame', words: [['腳印', '狐火'], ['牠的飛鏢', '牠的狐火'], ['牠丟飛鏢', '牠丟出狐火']] },
  { scene: '接東西：五條尾巴甩出果子，接住果子，小心蜂窩。', good: 'fruit', bad: 'hive', words: [['星星', '果子'], ['顆星', '顆果子'], ['炸彈', '蜂窩']] },
  { scene: '滾輪山道：牠用角撞下大石頭，跳過去，爬到最上面敲鐘。', roll: 'rock', words: [['滾輪山道', '落石山道'], ['滾輪', '石頭']] },
  { scene: '夜半搬星：牠看門時打瞌睡，偷偷搬走 3 根肉骨頭。', good: 'bone', words: [['夜半搬星', '夜半搬骨頭'], ['顆星星', '根骨頭'], ['顆星', '根骨頭'], ['星星', '骨頭']] },
  { scene: '打鼓：牠捶著胸口打拍子，跟著敲鼓。', bead: 'fist', words: [['圓點', '拳頭'], ['鼓點', '拳頭']] },
  { scene: '找出躲藏處：牠躲在乾裂的沙地下，倒水把牠找出來。', mine: 'bucket', words: [['丟飛鏢', '倒水'], ['飛鏢', '水桶']], fx: 'dry' },
  { scene: '接東西：十個身體丟出珍珠，接住珍珠，小心海膽。', good: 'pearl', bad: 'urchin', words: [['星星', '珍珠'], ['顆星', '顆珍珠'], ['炸彈', '海膽']] },
  { scene: '補橋：牠用洪水沖斷了橋，補上缺口，讓小螃蟹過橋。' },
  { scene: '夜半搬星：趁牠打瞌睡，偷偷搬走 3 顆珍珠。', good: 'pearl', words: [['夜半搬星', '夜半搬珍珠'], ['顆星星', '顆珍珠'], ['顆星', '顆珍珠'], ['星星', '珍珠']] },
  { scene: '夜半搬星：牠閉眼是黑夜，睜眼就變白天。天黑時才能搬星星。', fx: 'daynight' },
  { scene: '滾輪山道：兩個頭噴出隕石，跳過去，爬到最上面敲鐘。', roll: 'meteor', words: [['滾輪山道', '隕石山道'], ['滾輪', '隕石']] },
  { scene: '格擋反擊：看牠的斧頭從哪一路砍來，擋下來再反擊。' },
  { scene: '記舞步：牠跳一段舞，照著順序跳一次。' }
];
let skin = {}; const said = t => (skin.words || []).reduce((s, [a, b]) => s.split(a).join(b), t);
const good = (x, y, r = 9) => prop(skin.good || 'star', x, y, r / 11), risky = (x, y) => prop(skin.bad || 'bomb', x, y, .88);
/* 同伴依 BEASTS 編號（0 起）；異獸是 100 + FOES 編號 */
const beast = (t, x, y, s = 1, opt) => { if (t < 100) return pal(t, x, y, s); if (ghost) g.globalAlpha = .1; Ink.foe(g, t - 100, x, y, s * .84, opt) };
const pal = (t, x, y, s = 1) => at(x, y, s, () => {
  const eyes = (y, d = 6, r = 3.4) => { [-d, d].forEach(x => { circ(x, y, r * 1.3, PAPER); circ(x, y, r * .8); circ(x + r * .3, y - r * .35, r * .3, PAPER) }); g.beginPath(); g.arc(0, y + r * .9, r * .8, .3, 2.84); g.lineWidth = 1.5; g.strokeStyle = PAPER; g.shadowColor = 'transparent'; g.stroke() };
  if (t === 0) { g.beginPath(); g.arc(0, -22, 19, Math.PI, 0); g.lineTo(19, -14); g.lineTo(-19, -14); fill(); [-13, -4.5, 4.5, 13].forEach((x, i) => line([[x, -14], [x + (i % 2 ? 3 : -3), -5], [x, 4]], 3.6)); star(0, -32, 5, PAPER); eyes(-20) }
  if (t === 1) { poly([[-9, -14], [9, -14], [14, 4], [-14, 4]]); circ(0, -22, 13); poly([[-12, -30], [-15, -54], [-7, -54], [-3, -32]]); poly([[12, -30], [15, -54], [7, -54], [3, -32]]); rect(-13, -36, 26, 4); rect(-8, -46, 16, 11); eyes(-22, 5) }
  if (t === 2) { circ(-5, -14, 17); [12, 7].forEach(r => { g.beginPath(); g.arc(-5, -14, r, 0, 5); g.strokeStyle = PAPER; g.lineWidth = 2.4; g.shadowColor = 'transparent'; g.stroke() }); poly([[-22, 4], [22, 4], [24, -18], [15, -18], [12, -3], [-18, -1]]); line([[17, -18], [14, -28]], 2.5); line([[22, -18], [25, -28]], 2.5); circ(14, -29, 4.4); circ(25, -29, 4.4); circ(14.6, -29.6, 1.6, PAPER); circ(25.6, -29.6, 1.6, PAPER) }
  if (t === 3) { g.beginPath(); g.ellipse(0, -18, 16, 21, 0, 0, PI2); fill(); poly([[-15, -30], [-14, -44], [-3, -37]]); poly([[15, -30], [14, -44], [3, -37]]); poly([[-14, -24], [-26, -4], [-12, -4]]); poly([[14, -24], [26, -4], [12, -4]]); eyes(-26, 6.5, 5.6); poly([[-3, -20], [3, -20], [0, -14]], PAPER) }
  if (t === 4) { rect(-14, -34, 28, 38); [-14, -4, 6].forEach(x => rect(x, -41, 8, 8)); poly([[-14, -28], [-28, -36], [-24, -14], [-14, -16]]); poly([[14, -28], [28, -36], [24, -14], [14, -16]]); poly([[-10, -25], [-2, -21], [-9, -18]], PAPER); poly([[10, -25], [2, -21], [9, -18]], PAPER); poly([[-9, -11], [9, -11], [5, -4], [0, -9], [-5, -4]], PAPER) }
  /* 倒掛蝠僧：倒吊、收翅 */
  if (t === 6) { line([[-17, -46], [17, -46]], 3.4); line([[-5, -46], [-5, -38]], 3); line([[5, -46], [5, -38]], 3); poly([[-7, -40], [7, -40], [19, -20], [15, -7], [9, -12], [0, -8], [-9, -12], [-15, -7], [-19, -20]]); circ(0, -9, 11.5); poly([[-10, -5], [-14, 9], [-3, 1]]); poly([[10, -5], [14, 9], [3, 1]]); line([[0, -38], [0, -22]], 1.2); g.strokeStyle = PAPER; g.shadowColor = 'transparent'; g.lineWidth = 1.8; [-1, 1].forEach(d => { g.beginPath(); g.moveTo(d * 2, -39); g.lineTo(d * 9, -14); g.stroke() }); eyes(-10, 4.8, 3) }
  /* 天秤獵鷹：展翅，胸前天秤 */
  if (t === 7) { [-1, 1].forEach(d => poly([[d * 9, -22], [d * 22, -46], [d * 27, -40], [d * 31, -34], [d * 31, -26], [d * 29, -18], [d * 24, -12], [d * 12, -8]])); g.beginPath(); g.ellipse(0, -14, 12, 17, 0, 0, PI2); fill(); circ(0, -32, 11.5); eyes(-34, 4.8, 3.2); poly([[-3.2, -30], [3.2, -30], [0, -23]], PAPER); rect(-1.1, -19, 2.2, 14, PAPER); rect(-9, -18, 18, 2, PAPER); [-8, 8].forEach(x => poly([[x - 4, -11], [x + 4, -11], [x, -7]], PAPER)); circ(-5, 3, 3.2); circ(5, 3, 3.2) }
  /* 蛻羽渡鴉：側身，一翼張開，羽毛飄落 */
  if (t === 8) { poly([[-8, -24], [10, -20], [12, -4], [0, 2], [-8, 0], [-22, 8], [-17, -8]]); poly([[4, -20], [20, -40], [33, -42], [30, -34], [33, -30], [27, -25], [28, -20], [20, -16], [10, -10]]); circ(-3, -29, 11.5); poly([[-12, -33], [-27, -27], [-12, -24]]); circ(-5, -31, 3.8, PAPER); circ(-5.4, -31, 2.2); circ(-4.8, -31.8, .8, PAPER); line([[0, 0], [0, 5]], 2.4); line([[6, -2], [6, 5]], 2.4); [[26, -8, .5], [19, 1, -.4]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 6, 2.2, 0, 0, PI2); fill(); g.restore() }) }
  /* 疾風天馬：正面，大翅膀、鬃毛與長臉 */
  if (t === 9) { [-1, 1].forEach(d => poly([[d * 9, -18], [d * 17, -44], [d * 23, -52], [d * 25, -43], [d * 31, -42], [d * 29, -33], [d * 33, -29], [d * 27, -22], [d * 27, -14], [d * 13, -8]])); poly([[-12, -18], [12, -18], [11, 4], [5, 4], [4, -5], [-4, -5], [-5, 4], [-11, 4]]); poly([[-9, -42], [9, -42], [10, -30], [6, -15], [-6, -15], [-10, -30]]); poly([[-9, -40], [-9, -52], [-2, -43]]); poly([[9, -40], [9, -52], [2, -43]]); poly([[-3, -48], [5, -50], [3, -36], [-1, -39]]); eyes(-33, 5, 3.1); g.beginPath(); g.ellipse(0, -19, 5, 3.6, 0, 0, PI2); fill(PAPER); circ(-1.9, -19.4, .9); circ(1.9, -19.4, .9) }
  /* 風箏狐：大耳朵、圍巾、蓬尾巴，牽著風箏 */
  if (t === 10) { poly([[8, 4], [14, -14], [25, -25], [31, -12], [26, 3]]); poly([[25, -25], [31, -13], [22, -16]], PAPER); poly([[-13, -36], [-13, -55], [-1, -42]]); poly([[13, -36], [13, -55], [1, -42]]); poly([[-15, -42], [15, -42], [12, -28], [0, -17], [-12, -28]]); poly([[-9, -20], [9, -20], [13, 4], [-13, 4]]); rect(-10, -17, 20, 3.4, PAPER); poly([[-9, -14], [-21, -9], [-19, -16]]); eyes(-35, 5.6, 3); circ(0, -21, 1.8, PAPER); poly([[27, -58], [33, -50], [27, -41], [21, -50]]); line([[27, -41], [25, -32], [14, -19]], 1.2) }
  /* 麥穗母熊：花冠，懷裡抱著小熊 */
  if (t === 11) { circ(-11, -46, 5); circ(11, -46, 5); circ(0, -35, 13.5); g.beginPath(); g.ellipse(0, -10, 20, 15, 0, 0, PI2); fill(); [-10, -5, 0, 5, 10].forEach((x, i) => { g.beginPath(); g.ellipse(x, -50 + Math.abs(x) * .22, 2.2, 5, (i - 2) * .35, 0, PI2); fill() }); eyes(-38, 5.8, 3); g.beginPath(); g.ellipse(0, -29, 5.5, 3.6, 0, 0, PI2); fill(PAPER); circ(0, -30.4, 1.6); circ(0, -8, 9.5, PAPER); circ(-5, -13, 2.6); circ(5, -13, 2.6); circ(0, -7.4, 7); circ(-2.6, -8, 1, PAPER); circ(2.6, -8, 1, PAPER) }
  /* 聖鑰巨象：大耳朵，鼻子捲著鑰匙 */
  if (t === 12) { [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * 21, -31, 12, 15, d * .25, 0, PI2); fill() }); circ(0, -33, 14); poly([[-16, -22], [16, -22], [17, 4], [6, 4], [5, -4], [-5, -4], [-6, 4], [-17, 4]]); [-1, 1].forEach(d => poly([[d * 6, -23], [d * 10, -24], [d * 9, -13]], PAPER)); eyes(-36, 6.4, 2.8); g.save(); g.shadowColor = 'transparent'; g.lineCap = 'round'; [[9, PAPER], [5.6, INK]].forEach(([w, c]) => { g.beginPath(); g.moveTo(0, -27); g.quadraticCurveTo(0, -6, 10, -11); g.lineWidth = w; g.strokeStyle = c; g.stroke() }); g.restore(); circ(12, -17, 4, PAPER); circ(12, -17, 1.7); rect(11, -14, 2.2, 12, PAPER); rect(12, -6, 4, 2, PAPER) }
  /* 風車巨人：塔身有臉，四片風車葉，兩隻腳 */
  if (t === 13) { [.62, 2.52, 3.76, 5.66].forEach(a => { g.save(); g.translate(0, -38); g.rotate(a); rect(4, -1.2, 30, 2.4); rect(11, 0, 23, 8); [17, 23, 29].forEach(x => rect(x, 1.6, 1.4, 5, PAPER)); g.restore() }); poly([[-10, -42], [10, -42], [15, -3], [-15, -3]]); poly([[-13, -41], [13, -41], [0, -55]]); circ(0, -38, 4.4, PAPER); circ(0, -38, 2); rect(-12, -4, 8, 8); rect(4, -4, 8, 8); rect(-15, 1, 11, 3.6); rect(4, 1, 11, 3.6); eyes(-23, 5.4, 3.1) }
  /* 珊瑚海馬：S 形身體、捲尾巴、珊瑚冠 */
  if (t === 14) { g.beginPath(); g.moveTo(2, -36); g.bezierCurveTo(20, -30, 16, -14, 4, -9); g.bezierCurveTo(-8, -4, -10, 5, 0, 4); g.bezierCurveTo(6, 3, 5, -3, 0, -2); g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); poly([[12, -28], [27, -33], [25, -23], [28, -15], [14, -17]]); circ(0, -42, 10.5); poly([[-7, -44], [-24, -37], [-23, -32], [-5, -35]]); [[-3, -52, -6, -61], [3, -52, 4, -62], [8, -49, 14, -57]].forEach(([a, b, c, e]) => line([[a, b], [c, e]], 2.8)); circ(-3, -43, 3.6, PAPER); circ(-3.6, -43, 2); circ(-2.8, -43.8, .7, PAPER); circ(-6, -37.5, 1.2, PAPER) }
  /* 號角巨鯨：圓身、翹尾、噴水，帶著海螺 */
  if (t === 15) { g.beginPath(); g.ellipse(-3, -15, 25, 18, 0, 0, PI2); fill(); poly([[14, -20], [27, -34], [22, -46], [31, -40], [39, -46], [36, -34], [26, -8]]); g.beginPath(); g.ellipse(-8, -6, 17, 8.5, .1, 0, PI2); fill(PAPER); [-16, -10, -4, 2].forEach(x => line([[x, -11], [x - 1, 0]], 1.2)); circ(-15, -20, 3.4, PAPER); circ(-15.4, -20, 1.9); circ(-3, -20, 3.4, PAPER); circ(-3.4, -20, 1.9); line([[-9, -33], [-9, -42]], 2.2); line([[-9, -42], [-16, -47]], 2.2); line([[-9, -42], [-2, -47]], 2.2); poly([[8, 4], [22, 4], [24, -3], [15, -9], [9, -4]]); line([[13, 1], [20, -2]], 1.2) }
  /* 星潮魟魚：大翼上揚、頭鰭、長尾 */
  if (t === 16) { poly([[0, -46], [12, -42], [24, -44], [32, -54], [37, -46], [33, -32], [20, -20], [8, -10], [0, -4], [-8, -10], [-20, -20], [-33, -32], [-37, -46], [-32, -54], [-24, -44], [-12, -42]]); [-1, 1].forEach(d => { line([[d * 6, -44], [d * 9, -52], [d * 5, -56]], 3.6); [-20, -16].forEach(y => line([[d * 4, y], [d * 9, y - 3]], 1.4)) }); g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(12, 0, 4, 5); g.lineWidth = 2.6; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); eyes(-35, 7, 3.2); g.save(); g.shadowColor = 'transparent'; g.strokeStyle = PAPER; g.lineWidth = 1.6; [-1, 1].forEach(d => [-22, -18].forEach(y => { g.beginPath(); g.moveTo(d * 3, y); g.lineTo(d * 9, y - 3); g.stroke() })); g.beginPath(); g.arc(0, -30, 4, .3, 2.84); g.stroke(); g.restore(); [[27, -42], [-27, -42], [22, -32], [-22, -32]].forEach(([x, y]) => circ(x, y, 1.3, PAPER)) }
  /* 沉船章魚：圓頭、八隻腳、抱著寶箱 */
  if (t === 17) { g.lineCap = 'round'; g.strokeStyle = INK; [-1, 1].forEach(d => [[24, -26, 33, -38, 4.6], [28, -14, 35, -20, 4.6], [27, -2, 34, -4, 4.8], [17, 2, 21, 4, 5]].forEach(([a, b, x, y, w]) => { g.beginPath(); g.moveTo(d * 7, -16); g.quadraticCurveTo(d * a, b, d * x, y); g.lineWidth = w; g.stroke() })); circ(0, -37, 17); poly([[-12, -26], [12, -26], [14, -8], [-14, -8]]); eyes(-32, 6.4, 3.4); rect(-10, -14, 20, 16, PAPER); rect(-8.5, -12.5, 17, 5); rect(-8.5, -6, 17, 6.5); circ(0, -6, 1.8, PAPER) }
  /* 沉海燈塔：塔身有臉，燈室發光，抱著船錨 */
  if (t === 18) { poly([[-10, -40], [10, -40], [15, 4], [-15, 4]]); rect(-13, -42, 26, 4); rect(-8, -52, 16, 10); rect(-5.6, -50, 11.2, 6.6, PAPER); poly([[-10, -52], [10, -52], [0, -60]]); [[-12, -47, -26, -53], [-12, -46, -28, -46], [12, -47, 26, -53], [12, -46, 28, -46]].forEach(([a, b, x, y]) => line([[a, b], [x, y]], 2)); eyes(-30, 5.2, 3.1); circ(0, -18, 2.6, PAPER); circ(0, -18, 1.1); rect(-.9, -16, 1.8, 15, PAPER); rect(-5, -13, 10, 1.6, PAPER); g.save(); g.shadowColor = 'transparent'; g.strokeStyle = PAPER; g.lineWidth = 1.8; g.beginPath(); g.arc(0, -7, 7, .2, 2.94); g.stroke(); g.restore(); [-1, 1].forEach(d => { circ(d * 17, 0, 4.6); circ(d * 24, 2, 3) }) }
  const pen = (c, w, f) => { g.save(); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = c; if (c === PAPER) g.shadowColor = 'transparent'; g.beginPath(); f(); g.stroke(); g.restore() };
  /* 水熊旅人：圓滾滾、八隻短腳、抱著月亮 */
  if (t === 19) { [-1, 1].forEach(d => [[-30, 17], [-20, 20], [-10, 20], [0, 15]].forEach(([y, x]) => { line([[d * 8, y - 3], [d * x, y]], 7); [-2, 0, 2].forEach(k => circ(d * (x + 3), y + k, 1.1)) })); g.beginPath(); g.ellipse(0, -22, 16, 25, 0, 0, PI2); fill(); circ(0, -42, 13); eyes(-46, 6.4, 3.1); circ(0, -38, 4.4, PAPER); circ(0, -38, 2); circ(0, -18, 8.6, PAPER); circ(-3, -20, 1.8); circ(3, -15, 1.3); pen(PAPER, 1.4, () => { g.moveTo(-11, -4); g.quadraticCurveTo(0, 1, 11, -4) }) }
  /* 星冠六角龍：寬臉、左右各三根羽鰓 */
  if (t === 20) { [-1, 1].forEach(d => [[24, -58], [31, -44], [28, -29]].forEach(([x, y]) => { line([[d * 10, -40], [d * x, y]], 3.6); [.45, .65, .85].forEach(k => { const a = d * (10 + (x - 10) * k), b = -40 + (y + 40) * k; line([[a - d * 1.5, b - 4], [a, b], [a + d * 1.5, b + 4]], 1.7) }) })); poly([[-9, -26], [9, -26], [12, -4], [-12, -4]]); [-1, 1].forEach(d => { line([[d * 8, -16], [d * 15, -6], [d * 14, 3]], 5); line([[d * 5, -8], [d * 5, 3]], 5) }); g.beginPath(); g.ellipse(0, -40, 17, 12.5, 0, 0, PI2); fill(); eyes(-43, 10, 3.2); pen(PAPER, 1.8, () => { g.arc(0, -41, 7, .5, 2.64) }) }
  /* 透頂管眼魚：透明頭罩裡兩根管狀眼 */
  if (t === 21) { poly([[-7, -8], [7, -8], [17, 5], [4, 2], [0, 5], [-4, 2], [-17, 5]]); poly([[-12, -36], [12, -36], [9, -14], [4, -5], [-4, -5], [-9, -14]]); [-1, 1].forEach(d => poly([[d * 9, -32], [d * 27, -40], [d * 31, -30], [d * 26, -22], [d * 10, -23]])); circ(0, -43, 16); circ(0, -44, 13, PAPER); [-1, 1].forEach(d => { rect(d * 6 - 3, -48, 6, 13); g.beginPath(); g.ellipse(d * 6, -48, 3.6, 1.8, 0, 0, PI2); fill(PAPER); g.beginPath(); g.ellipse(d * 6, -48, 2, .9, 0, 0, PI2); fill() }); rect(-12, -36, 24, 5); pen(PAPER, 1.6, () => { g.arc(0, -25, 3.4, 3.5, 5.9) }); pen(INK, 2.4, () => { g.ellipse(0, -15, 24, 5, -.12, 0, PI2) }) }
  /* 五眼星獸：五顆柄眼、一根長鼻夾著星星、兩側葉片 */
  if (t === 22) { [-1, 1].forEach(d => [-30, -22, -14, -6].forEach((y, i) => poly([[d * 7, y - 4], [d * (23 - i * 2), y - 1], [d * (21 - i * 2), y + 5], [d * 7, y + 4]]))); poly([[-9, -38], [9, -38], [8, -12], [4, 0], [-4, 0], [-8, -12]]); poly([[-3, -3], [3, -3], [13, 5], [0, 3], [-13, 5]]); circ(0, -40, 11.5); [-16, -8.5, 0, 8.5, 16].forEach((x, i) => { const y = [-51, -57, -60, -57, -51][i]; line([[x * .5, -44], [x, y]], 2.6); circ(x, y, 4.3); circ(x, y, 2.7, PAPER); circ(x, y, 1.2) }); pen(INK, 4, () => { g.moveTo(0, -37); g.bezierCurveTo(2, -24, 26, -26, 29, -40) }); line([[29, -39], [26, -45]], 2); line([[29, -39], [33, -45]], 2); const s = []; for (let i = 0; i < 10; i++) { const a = i / 10 * PI2, r = i % 2 ? 1.6 : 4; s.push([29.5 + Math.sin(a) * r, -50 - Math.cos(a) * r]) } poly(s); [-24, -17, -10].forEach(y => pen(PAPER, 1.3, () => { g.moveTo(-5, y); g.lineTo(5, y) })) }
  /* 星雲海龍：長吻、S 形身體、葉片鰭 */
  if (t === 23) { pen(INK, 9, () => { g.moveTo(4, -44); g.bezierCurveTo(-14, -34, 18, -26, 2, -16); g.bezierCurveTo(-8, -10, -2, 2, 9, -1) }); [[-6, -34, -26, -40], [10, -30, 30, -36], [11, -24, 28, -18], [-3, -14, -24, -16], [-5, -8, -20, 2], [5, -46, 19, -58], [3, -48, 3, -63]].forEach(([a, b, x, y]) => { const L = Math.hypot(x - a, y - b), u = (x - a) / L, v = (y - b) / L, m = [a + (x - a) * .6, b + (y - b) * .6]; line([[a, b], [x, y]], 2.4); poly([[a + (x - a) * .3, b + (y - b) * .3], [m[0] - v * 5, m[1] + u * 5], [x, y], [m[0] + v * 5, m[1] - u * 5]]) }); circ(2, -46, 9.5); line([[-4, -45], [-27, -49]], 4.6); circ(-27.5, -49, 3); circ(1, -48, 3.4, PAPER); circ(.4, -48, 1.7) }
  /* 渾天儀守衛：有臉的星球、三個環、兩隻手、鼓座 */
  if (t === 24) { rect(-14, -8, 28, 12); [-1, 1].forEach(d => { line([[d * 9, -8], [d * 17, -17], [d * 21, -26]], 5.4); [[24, -31], [20, -32], [16, -29]].forEach(([x, y]) => line([[d * 20, -24], [d * x, y]], 2.4)) }); circ(0, -38, 14.5); [[25, 7, .04], [25, 8, .95], [25, 8, -.95]].forEach(([a, b, r]) => pen(INK, 2.8, () => g.ellipse(0, -38, a, b, r, 0, PI2))); circ(0, -38, 13); eyes(-40, 5.2, 3.2); pen(PAPER, 1.6, () => g.arc(0, -35, 3.4, .4, 2.74)); pen(PAPER, 1.5, () => { g.moveTo(-12, -6); g.lineTo(-6, 2); g.lineTo(0, -6); g.lineTo(6, 2); g.lineTo(12, -6) }); [[24, -42], [-20, -54], [17, -57]].forEach(([x, y]) => circ(x, y, 2.6)) }
  /* 星傘菇人：菇傘頭、細長脖子、三隻腳 */
  if (t === 25) { [[-15, 3], [0, 4], [15, 3]].forEach(([x, y]) => { line([[x * .2, -20], [x * .62, -9], [x * .86, y - 1]], 4); [-2.6, 0, 2.6].forEach(k => circ(x * .9 + k, y - .4, 1.8)) }); poly([[-6, -36], [6, -36], [4, -26], [7, -17], [-7, -17], [-4, -26]]); [-1, 1].forEach(d => line([[d * 6, -34], [d * 12, -24], [d * 2.4, -30]], 2.6)); circ(0, -30, 2.8); circ(0, -30, 1.4, PAPER); rect(-2, -46, 4, 12); g.beginPath(); g.moveTo(-28, -50); g.quadraticCurveTo(-20, -68, 0, -70); g.quadraticCurveTo(20, -68, 28, -50); g.quadraticCurveTo(14, -45, 0, -46); g.quadraticCurveTo(-14, -45, -28, -50); fill(); g.beginPath(); g.ellipse(0, -48, 9.4, 9, 0, 0, PI2); fill(); [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * 4.4, -47, 3.3, 2.5, d * -.35, 0, PI2); fill(PAPER); circ(d * 4.2, -47, 1.4) }); [[-12, -60, 2.4], [2, -63, 3], [14, -58, 2.2]].forEach(([x, y, q]) => circ(x, y, q, PAPER)); [[-24, -42], [24, -43], [-20, -36]].forEach(([x, y]) => circ(x, y, 1.2)) }
  /* 晶洞行者：圓石身體、水晶裡一顆大眼、三隻長腳、冰環 */
  if (t === 26) { [[-19, 3], [0, 4], [19, 3]].forEach(([x, y]) => { line([[x * .5, -26], [x * .95, -14], [x * .86, y - 2]], 4.4); circ(x * .95, -14, 3); poly([[x * .86 - 5, y + 1], [x * .86, y - 5], [x * .86 + 5, y + 1]]) }); pen(INK, 2.6, () => g.ellipse(0, -42, 33, 7, -.22, 0, PI2)); circ(0, -42, 20); poly([[0, -59], [6, -50], [15, -44], [7, -36], [0, -26], [-7, -36], [-15, -44], [-6, -50]], PAPER); [[-9, -46], [-4.6, -51], [0, -54.6], [4.6, -51], [9, -46]].forEach(([x, y]) => poly([[x - 1.6, y + 5], [x, y], [x + 1.6, y + 5]])); circ(0, -42, 6); circ(0, -42, 4.4, PAPER); circ(0, -42, 2.3); [[-33, -35], [33, -49], [29, -40]].forEach(([x, y]) => circ(x, y, 1.8)) }
  /* 熔心巨人：分開的隕石塊、小圓頭、胸口一顆星 */
  if (t === 27) { [-1, 1].forEach(d => { rect(d * 9 - 6, -7, 12, 11); rect(d * 9 - 5.4, -16, 10.8, 7.4) }); poly([[-17, -46], [-6, -50], [6, -50], [17, -46], [14, -26], [6, -18], [-6, -18], [-14, -26]]); circ(0, -58.5, 7); [-2.6, 2.6].forEach(x => { circ(x, -59, 1.9, PAPER); circ(x, -59, .8) }); circ(-24, -43, 7.6); poly([[-31, -34], [-19, -34], [-20, -21], [-32, -21]]); circ(-26, -11.5, 8); [-29.4, -26, -22.6].forEach(x => rect(x - .6, -10, 1.2, 6, PAPER)); circ(23, -45, 6.8); poly([[26, -50], [35, -53], [37, -64], [28, -63]]); circ(32.6, -70, 5); [-4, -1.3, 1.3, 4].forEach((k, i) => line([[32.6 + k, -72], [32.6 + k * 1.5, -79 + (i % 3 ? 0 : 1.6)]], 2)); circ(0, -36, 7.4, PAPER); star(0, -36, 5.6); pen(PAPER, 1.4, () => { g.moveTo(-9, -24); g.lineTo(-3, -22); g.moveTo(9, -45); g.lineTo(12, -40) }) }
  if (t === 5) { poly([...Array(24)].map((_, i) => { const a = i / 24 * PI2, r = i % 2 ? 18 : 24; return [Math.cos(a) * r, -20 + Math.sin(a) * r] })); circ(0, -20, 15, PAPER); face(-21, 5.5, 2.8); poly([[-2.6, -19], [2.6, -19], [0, -15.6]]) }
});
const bomb = (x, y) => prop('bomb', x, y, .92);
const heart = (x, y, on) => seg(on, () => prop('heart', x, y + 1, .95));
/* 計分模式（圖鑑裡單獨玩）：上方顯示分數，失誤 3 次才結束，分數越高速度越快 */
let arc = false, pts = 0;
const add = n => { if (arc) pts = Math.min(99999, pts + n) }, rush = (low = .5) => arc ? Math.max(low, 1 - pts / 1600) : 1;
const bar = v => { if (arc) { const s = String(pts); for (let i = 0; i < 5; i++) { const c = s[s.length - 5 + i]; digit(136 + i * 17, 5, c === undefined ? null : +c, .82) } return } for (let i = 0; i < 12; i++) seg(i < Math.round(v * 12), () => rect(108 + i * 12, 9, 9, 6)) };

/* ---------- 外殼與按鍵 ---------- */
const msg = t => $('lcdMsg').textContent = said(t);
/* 按鈕文字寫成「名稱|鍵盤按鍵」，按鍵只在有滑鼠鍵盤的裝置顯示（見 css 的 kbd） */
const label = (a, b) => [['lcdL', a], ['lcdR', b]].forEach(([id, t]) => { const [n, k] = said(t).split('|'), e = $(id); e.hidden = !t; e.disabled = false; e.textContent = n; if (k) e.append(Object.assign(document.createElement('kbd'), { textContent: k })) });
const setup = () => {
  if (uiReady) return; uiReady = true; const cv = $('lcdCv'); g = cv.getContext('2d');
  [['lcdL', 0], ['lcdR', 1]].forEach(([id, i]) => { $(id).addEventListener('pointerdown', e => { e.preventDefault(); cur && cur.btn(i) }); $(id).addEventListener('click', e => { if (!e.detail && cur) cur.btn(i) }) });
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); cur && cur.tap && cur.tap((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H) });
  $('dpad').querySelectorAll('button').forEach(b => { const d = b.dataset.d.split(',').map(Number), f = () => cur && cur.key && cur.key(...d); b.addEventListener('pointerdown', e => { e.preventDefault(); f() }); b.addEventListener('click', e => { if (!e.detail) f() }) });
  /* 用 e.code 判斷按鍵，開著注音輸入法或大寫鎖定也能玩 */
  const KEYS = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  addEventListener('keydown', e => {
    if (!cur || e.ctrlKey || e.metaKey || e.altKey || $('dev').classList.contains('idle')) return; const k = KEYS[e.code], hit = e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter';
    if (!k && !hit || hit && e.target.closest && e.target.closest('#lcd button')) return; e.preventDefault(); if (e.repeat && cur.noRepeat) return;
    if (k) cur.key ? cur.key(...k) : k[0] && cur.btn(k[0] > 0 ? 1 : 0); else if (cur.dpad) cur.btn(e.code === 'Space' || $('lcdL').hidden ? 1 : 0); else if (cur.key) cur.key(0, 0) });
};
const fit = () => { const cv = $('lcdCv'), s = Math.min(2.5, Math.max(1.5, (devicePixelRatio || 1) * cv.clientWidth / W)); cv.width = W * s; cv.height = H * s; g.setTransform(s, 0, 0, s, 0, 0); g._s = s };
/* ---------- 淡彩底圖：像早期掌機印在螢幕上的背景，依棋子所在的場景更換 ----------
   顏色都壓得很淡，黑色圖案才看得清楚。新增場景時，在 PLACES 加一個函式即可。 */
let back = null, tint = null;
const wash = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill() }, P = a => a.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)), O = (x, y, r, q = r) => { g.moveTo(x + r, y); g.ellipse(x, y, r, q, 0, 0, PI2) };
const cloudy = (c, l) => wash(c, () => l.forEach(([x, y, s]) => { O(x, y, 20 * s, 9 * s); O(x - 14 * s, y + 4 * s, 13 * s, 7 * s); O(x + 15 * s, y + 4 * s, 14 * s, 7 * s) }));
const bushes = (c, l) => wash(c, () => l.forEach(([x, y, q]) => { O(x, y, q); O(x - q * .8, y + q * .35, q * .75); O(x + q * .85, y + q * .3, q * .8) }));
const treeAt = (x, y, s, c) => { wash('#c4a88a', () => { P([[x - 5 * s, y], [x + 5 * s, y], [x + 3 * s, y - 42 * s], [x - 3 * s, y - 42 * s]]) }); bushes(c, [[x, y - 58 * s, 21 * s]]) };
const starry = () => wash('#e3deda', () => [[24, 40, 2], [70, 22, 1.6], [112, 60, 2.2], [150, 24, 1.8], [206, 48, 1.6], [238, 20, 2.2], [276, 84, 1.8], [340, 96, 2], [20, 104, 1.6], [170, 96, 1.6], [338, 26, 1.8]].forEach(([x, y, q]) => O(x, y, q)));
const PLACES = {
  /* 風車平原 */ plain() { cloudy('#cfd8c6', [[70, 44, 1.1], [250, 34, .9]]); wash('#b3c793', () => { g.moveTo(0, 168); g.quadraticCurveTo(90, 118, 190, 162); g.quadraticCurveTo(280, 126, 360, 158); g.lineTo(360, 230); g.lineTo(0, 230) }); wash('#a2ba82', () => { g.moveTo(0, 200); g.quadraticCurveTo(180, 176, 360, 202); g.lineTo(360, 230); g.lineTo(0, 230) });
    wash('#d9cfae', () => P([[262, 160], [298, 160], [291, 92], [269, 92]])); wash('#d0a18a', () => P([[264, 92], [296, 92], [280, 70]])); wash('#c9ae90', () => [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2 + .5, c = Math.cos(a), n = Math.sin(a); P([[280, 94], [280 + c * 46 - n * 8, 94 + n * 46 + c * 8], [280 + c * 46 + n * 3, 94 + n * 46 - c * 3]]); g.closePath() })); treeAt(48, 196, 1, '#a3bd86'); treeAt(338, 200, .8, '#d3b887') },
  /* 陸地：草地 */ meadow() { cloudy('#cfd9c9', [[80, 42, 1], [286, 50, .9]]); wash('#b4cb95', () => { g.moveTo(0, 150); g.quadraticCurveTo(110, 104, 220, 148); g.quadraticCurveTo(300, 120, 360, 142); g.lineTo(360, 230); g.lineTo(0, 230) }); wash('#a7c9cc', () => { g.moveTo(206, 146); g.quadraticCurveTo(140, 166, 210, 184); g.quadraticCurveTo(262, 200, 190, 230); g.lineTo(236, 230); g.quadraticCurveTo(306, 198, 244, 180); g.quadraticCurveTo(186, 164, 224, 148) }); wash('#dccb8c', () => { for (let i = 0; i < 9; i++) { g.rect(20 + i * 13, 164 + i % 2 * 5, 3, 26); O(21.5 + i * 13, 162 + i % 2 * 5, 3.4, 8) } }); treeAt(320, 190, 1, '#a0bd82'); treeAt(284, 178, .7, '#d3b887') },
  /* 陸地：冰原 */ ice() { wash('#bfd0d3', () => g.rect(0, 0, 360, 230)); wash('#d3dedd', () => { P([[0, 140], [54, 66], [104, 140]]); P([[76, 140], [146, 48], [222, 140]]); P([[208, 140], [286, 74], [360, 140]]) }); wash('#e2e8e3', () => { g.rect(0, 138, 360, 92) }); wash('#b3d2da', () => O(196, 192, 92, 20)); [[34, 176, 1], [66, 160, .7], [322, 172, 1.05], [290, 154, .7]].forEach(([x, y, q]) => { wash('#93b7a7', () => [0, 1, 2].forEach(k => P([[x - (22 - k * 5) * q, y - k * 19 * q], [x + (22 - k * 5) * q, y - k * 19 * q], [x, y - (32 + k * 19) * q]]))) }) },
  /* 陸地：城鎮 */ town() { wash('#cfcbaa', () => g.rect(0, 0, 360, 230)); cloudy('#dcd6bd', [[70, 34, 1], [292, 40, 1]]); [[8, 112, 66, '#cf9f8a'], [80, 92, 58, '#a3bbbf'], [228, 98, 62, '#d6bd80'], [294, 116, 60, '#bba4bb'], [146, 116, 74, '#cf9f8a']].forEach(([x, y, w, c]) => { wash('#ded2b0', () => g.rect(x, y, w, 90)); wash(c, () => P([[x - 6, y], [x + w + 6, y], [x + w / 2, y - 36]])); wash('#e6d08e', () => { g.rect(x + 10, y + 16, 13, 16); g.rect(x + w - 23, y + 16, 13, 16) }) }); wash('#c9b896', () => g.rect(0, 196, 360, 34)) },
  /* 陸地：高塔內部 */ inside() { wash('#cfc0a4', () => g.rect(0, 0, 360, 230)); [52, 148, 244].forEach(x => wash('#e6d391', () => { g.rect(x, 62, 34, 52); g.moveTo(x + 34, 62); g.arc(x + 17, 62, 17, 0, Math.PI, true) })); wash('#b79f84', () => { g.rect(0, 140, 360, 8); for (let i = 0; i < 7; i++) g.rect(290 + i * 11, 132 - i * 13, 14, 6) }); [[14, '#c99b8b'], [104, '#9db5b4'], [200, '#a9ba8e']].forEach(([x, c]) => { wash('#bda588', () => g.rect(x, 158, 72, 44)); wash(c, () => { for (let i = 0; i < 6; i++) g.rect(x + 6 + i * 11, 166, 7, 30) }) }); wash('#b99a8a', () => g.rect(0, 202, 360, 28)) },
  /* 浮空集市 */ market() { cloudy('#d3d9c6', [[190, 36, 1]]); wash('#c9bd98', () => g.rect(0, 178, 360, 52)); [[22, '#d6a592'], [138, '#a5bfc0'], [254, '#d9c288']].forEach(([x, c]) => { wash('#cbb491', () => { g.rect(x + 4, 104, 5, 78); g.rect(x + 75, 104, 5, 78); g.rect(x, 150, 84, 28) }); for (let i = 0; i < 6; i++) wash(i % 2 ? '#e0d9bd' : c, () => { g.rect(x + i * 14, 88, 14, 18); g.moveTo(x + i * 14 + 14, 106); g.arc(x + i * 14 + 7, 106, 7, 0, Math.PI) }) }); wash('#dcc98b', () => { for (let i = 0; i < 9; i++) O(20 + i * 40, 62 + Math.sin(i * .8) * 7, 5) }) },
  /* 齒輪堡壘 */ castle() { cloudy('#cfd6c8', [[60, 40, .9], [312, 52, .8]]); wash('#cdbfa4', () => { g.rect(78, 92, 204, 110); [50, 262].forEach(x => g.rect(x, 74, 48, 128)); for (let i = 0; i < 8; i++) g.rect(100 + i * 21, 82, 11, 11) }); wash('#d2a18b', () => { P([[44, 74], [104, 74], [74, 38]]); P([[256, 74], [316, 74], [286, 38]]) }); wash('#b59f84', () => { g.rect(156, 152, 48, 50); g.moveTo(204, 152); g.arc(180, 152, 24, 0, Math.PI, true) }); wash('#d8c086', () => [[122, 128, 17], [238, 126, 20]].forEach(([x, y, q]) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; O(x + Math.cos(a) * q, y + Math.sin(a) * q, 5) } O(x, y, q) })); wash('#aebd8f', () => g.rect(0, 200, 360, 30)) },
  /* 雲上花園 */ garden() { cloudy('#cbd8cd', [[56, 48, 1], [308, 40, 1]]); wash('#b0c493', () => { g.moveTo(0, 188); g.quadraticCurveTo(180, 160, 360, 188); g.lineTo(360, 230); g.lineTo(0, 230) }); wash('#abc8c4', () => { g.moveTo(258, 172); g.arc(180, 172, 78, 0, Math.PI, true) }); g.save(); g.strokeStyle = '#d6c79a'; g.lineWidth = 4; [78, 46, 14].forEach(q => { g.beginPath(); g.ellipse(180, 172, q, 78, 0, Math.PI, 0); g.stroke() }); g.restore(); [['#d8a99c', 34], ['#dcc48a', 74], ['#bba9c4', 288], ['#d8a99c', 326]].forEach(([c, x], i) => { wash('#9db57e', () => g.rect(x - 1.5, 176, 3, 28)); wash(c, () => { for (let k = 0; k < 5; k++) { const a = k * 1.257; O(x + Math.cos(a) * 7, 172 + Math.sin(a) * 7, 6) } }) }) },
  /* 海洋：珊瑚礁 */ reef() { wash('#b5d0cd', () => g.rect(0, 0, 360, 230)); wash('#c6dcd4', () => { P([[60, 0], [104, 0], [66, 190], [-10, 190]]); P([[170, 0], [196, 0], [190, 190], [132, 190]]); P([[262, 0], [312, 0], [350, 190], [276, 190]]) }); wash('#a3bfc0', () => [[38, 92, 58], [312, 78, 66]].forEach(([x, y, w]) => { g.rect(x - 13, y, 26, 120); O(x, y, w, 9); O(x + 14, y + 38, w * .62, 7) })); wash('#ded2ac', () => { g.moveTo(0, 186); g.quadraticCurveTo(180, 164, 360, 188); g.lineTo(360, 230); g.lineTo(0, 230) }); [[92, 184, '#d9a79c'], [262, 186, '#c9aac6'], [150, 180, '#dcc48a']].forEach(([x, y, c]) => { g.save(); g.strokeStyle = c; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); [-20, -7, 7, 20].forEach(d => { g.moveTo(x, y + 6); g.quadraticCurveTo(x + d * .4, y - 14, x + d, y - 30 + Math.abs(d) * .4) }); g.stroke(); g.restore() }) },
  /* 海洋：海帶森林與沉船 */ kelp() { wash('#adc8b6', () => g.rect(0, 0, 360, 230)); wash('#bdd4c0', () => { P([[90, 0], [128, 0], [110, 200], [46, 200]]); P([[236, 0], [274, 0], [306, 200], [240, 200]]) }); wash('#b8a58a', () => { P([[112, 150], [252, 140], [230, 194], [136, 196]]); g.rect(172, 66, 6, 84); P([[112, 150], [112, 128], [146, 130], [150, 150]]) }); wash('#dcd4b8', () => P([[180, 72], [222, 82], [214, 106], [204, 98], [194, 122], [180, 114]])); wash('#9fb98c', () => { g.moveTo(0, 192); g.quadraticCurveTo(180, 178, 360, 194); g.lineTo(360, 230); g.lineTo(0, 230) }); [[24, 60], [56, 96], [84, 134], [286, 112], [314, 70], [342, 92]].forEach(([x, y], k) => { g.save(); g.strokeStyle = '#8fae82'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 200); g.bezierCurveTo(x + 9, 160, x - 9, 120, x + 3, y); g.stroke(); g.restore(); wash(k % 2 ? '#a9bd84' : '#96b389', () => { for (let i = 0; i < (200 - y) / 20; i++) { const yy = 194 - i * 20, d = i % 2 ? 1 : -1; g.moveTo(x + d * 18, yy - 7); g.ellipse(x + d * 9, yy - 5, 10, 4, -d * .5, 0, PI2) } }) }) },
  /* 海洋：海底城鎮 */ seatown() { wash('#b3c8d2', () => g.rect(0, 0, 360, 230)); wash('#c3d5da', () => { P([[70, 0], [116, 0], [84, 200], [10, 200]]); P([[240, 0], [284, 0], [330, 200], [262, 200]]) }); [[44, 122, 30, '#d3a090', 0], [110, 104, 24, '#a99fc0', 1], [180, 118, 34, '#dcc48a', 2], [250, 102, 24, '#93b4be', 1], [316, 122, 30, '#d3a090', 2]].forEach(([x, y, w, c, k]) => { wash('#dfd9c4', () => g.rect(x - w * .86, y, w * 1.72, 84)); wash(c, () => { if (k === 1) P([[x - w * 1.1, y], [x + w * 1.1, y], [x, y - 46]]); else { g.moveTo(x + w, y); g.arc(x, y, w, 0, Math.PI, true) } }); if (k === 2) { g.save(); g.strokeStyle = '#e6dfca'; g.lineWidth = 2; g.beginPath(); [-1, -.5, 0, .5, 1].forEach(a => { g.moveTo(x, y); g.lineTo(x + Math.sin(a) * w * .9, y - Math.cos(a) * w * .9) }); g.stroke(); g.restore() } wash('#e6d08e', () => O(x, y + 24, 8)) }); wash('#d3c8aa', () => { g.moveTo(0, 196); g.quadraticCurveTo(180, 184, 360, 198); g.lineTo(360, 230); g.lineTo(0, 230) }); wash('#d2e2e4', () => [[78, 60, 5], [84, 42, 3], [214, 52, 6], [222, 32, 3.5], [340, 58, 4]].forEach(([x, y, q]) => O(x, y, q))) },
  /* 海洋：發光海溝 */ trench() { wash('#a9acc8', () => g.rect(0, 0, 360, 230)); wash('#989bbd', () => { P([[0, 60], [44, 96], [30, 230], [0, 230]]); P([[360, 40], [312, 92], [330, 230], [360, 230]]) }); wash('#c9c4d2', () => { g.rect(128, 82, 12, 110); g.rect(220, 82, 12, 110); g.rect(116, 72, 128, 11); P([[112, 72], [248, 72], [180, 44]]) }); wash('#d8c38c', () => { P([[172, 88], [188, 88], [203, 128], [157, 128]]); O(180, 131, 5) }); wash('#8f91b5', () => { g.moveTo(0, 190); g.quadraticCurveTo(180, 176, 360, 192); g.lineTo(360, 230); g.lineTo(0, 230) }); [[58, 188, '#a9d8d6'], [92, 192, '#d3b3d0'], [276, 190, '#a9d8d6'], [306, 186, '#cdd6a4']].forEach(([x, y, c]) => wash(c, () => { P([[x - 6, y], [x + 6, y], [x + 5, y - 34], [x, y - 44], [x - 5, y - 34]]); P([[x + 6, y], [x + 14, y], [x + 17, y - 20], [x + 13, y - 26]]) })); wash('#c6e0dc', () => [[36, 130, 3], [70, 104, 2.4], [110, 140, 2.6], [256, 122, 2.6], [292, 92, 3], [334, 140, 2.4]].forEach(([x, y, q]) => O(x, y, q))) },
  /* 太空：蘑菇星 */ shroom() { wash('#bcbdd4', () => g.rect(0, 0, 360, 230)); starry(); wash('#cdbfd8', () => O(300, 48, 26)); wash('#a5c4b4', () => { g.moveTo(0, 190); g.quadraticCurveTo(180, 146, 360, 190); g.lineTo(360, 230); g.lineTo(0, 230) }); [[52, 182, 96, 34, '#c7a9c6'], [128, 172, 58, 24, '#d3ab9c'], [246, 172, 70, 27, '#d8c493'], [322, 184, 106, 32, '#a3c2c4']].forEach(([x, y, h, w, c]) => { wash('#dfd9cc', () => P([[x - w * .24, y], [x + w * .24, y], [x + w * .16, y - h], [x - w * .16, y - h]])); wash(c, () => { g.moveTo(x + w, y - h); g.ellipse(x, y - h, w, w * .78, 0, 0, Math.PI, true) }); wash('#e6dfd2', () => { O(x - w * .4, y - h - w * .3, w * .13); O(x + w * .2, y - h - w * .48, w * .15); O(x + w * .58, y - h - w * .2, w * .1) }) }) },
  /* 太空：冰晶環星 */ icering() { wash('#b3bfd6', () => g.rect(0, 0, 360, 230)); starry(); g.save(); g.strokeStyle = '#d5dbe6'; g.lineWidth = 9; g.beginPath(); g.ellipse(180, 118, 214, 46, -.16, 0, PI2); g.stroke(); g.strokeStyle = '#c3cde0'; g.lineWidth = 4; g.beginPath(); g.ellipse(180, 118, 236, 56, -.16, 0, PI2); g.stroke(); g.restore(); wash('#c9d9e2', () => { g.moveTo(0, 186); g.quadraticCurveTo(180, 142, 360, 186); g.lineTo(360, 230); g.lineTo(0, 230) }); [[40, 186, 92, 13], [64, 184, 62, 11], [18, 190, 56, 10], [306, 184, 104, 14], [332, 188, 70, 12], [282, 182, 52, 10]].forEach(([x, y, h, w], k) => { wash(k % 2 ? '#a9c6da' : '#bcd3e2', () => P([[x - w, y], [x + w, y], [x + w, y - h + w], [x, y - h - w * .6], [x - w, y - h + w]])) }); wash('#dde4e8', () => { g.moveTo(214, 172); g.arc(180, 172, 34, 0, Math.PI, true) }); wash('#c2ced9', () => { g.moveTo(191, 172); g.arc(180, 172, 11, 0, Math.PI, true) }) },
  /* 太空：熔岩星 */ magma() { wash('#c6afc2', () => g.rect(0, 0, 360, 230)); starry(); wash('#b394a0', () => { P([[14, 196], [70, 92], [98, 92], [152, 196]]); P([[220, 196], [268, 116], [290, 116], [346, 196]]) }); wash('#e0b48c', () => { P([[70, 92], [98, 92], [94, 108], [86, 100], [82, 134], [76, 104]]); P([[268, 116], [290, 116], [285, 128], [280, 122], [277, 150], [272, 126]]) }); wash('#dfc2a6', () => [[84, 74, 5], [70, 58, 4], [98, 52, 3.4], [280, 100, 4], [292, 84, 3]].forEach(([x, y, q]) => O(x, y, q))); wash('#a98a96', () => { g.moveTo(0, 192); g.quadraticCurveTo(180, 160, 360, 192); g.lineTo(360, 230); g.lineTo(0, 230) }); wash('#e0bb90', () => { O(120, 200, 26, 6); O(246, 204, 32, 7) }) },
  /* 太空：齒輪機械星 */ gearstar() { wash('#c2b9cd', () => g.rect(0, 0, 360, 230)); starry(); const cog = (x, y, r, c) => { wash(c, () => { O(x, y, r); for (let i = 0; i < 10; i++) { const a = i / 10 * PI2, n = .16; P([[x + Math.cos(a - n) * r * .92, y + Math.sin(a - n) * r * .92], [x + Math.cos(a - n * .7) * r * 1.2, y + Math.sin(a - n * .7) * r * 1.2], [x + Math.cos(a + n * .7) * r * 1.2, y + Math.sin(a + n * .7) * r * 1.2], [x + Math.cos(a + n) * r * .92, y + Math.sin(a + n) * r * .92]]) } }); wash('#c2b9cd', () => O(x, y, r * .42)) }; cog(58, 138, 42, '#d6bf92'); cog(316, 146, 36, '#c9a591'); cog(262, 176, 22, '#a5bcbc'); wash('#cfb39b', () => { g.rect(146, 84, 9, 100); g.rect(205, 84, 9, 100); g.rect(134, 74, 92, 11) }); wash('#a5bcbc', () => P([[132, 74], [228, 74], [180, 36]])); wash('#dcc48a', () => { P([[172, 88], [188, 88], [203, 128], [157, 128]]); O(180, 131, 5) }); wash('#c4a68c', () => { g.moveTo(0, 192); g.quadraticCurveTo(180, 160, 360, 192); g.lineTo(360, 230); g.lineTo(0, 230) }) },
  /* 鐘塔 */ tower() { wash('#c0b9c4', () => g.rect(0, 0, 360, 230)); wash('#dfd6b4', () => O(296, 52, 24)); cloudy('#cfc7cb', [[70, 74, 1.1], [300, 128, 1.1], [44, 176, 1.2]]); wash('#cdbca4', () => g.rect(140, 62, 80, 168)); wash('#b9a690', () => { g.rect(132, 56, 96, 9); g.rect(132, 132, 96, 8) }); wash('#cf9f8d', () => P([[134, 56], [226, 56], [180, 12]])); wash('#dcc48a', () => O(180, 98, 29)); wash('#e6dfc6', () => O(180, 98, 23)) }
};
const setPlace = name => { const cv = document.createElement('canvas'), s = g._s, old = g; cv.width = W * s; cv.height = H * s; g = cv.getContext('2d'); g.scale(s, s); g.fillStyle = PAPER; g.fillRect(0, 0, W, H); (PLACES[name] || PLACES.plain)(); g = old; back = cv; tint = { reef: ['#a3bfc0', '#d9a79c', '#c4ccb8'], kelp: ['#96b389', '#b8a58a', '#b5c8a8'], seatown: ['#a9b8a8', '#d3a090', '#c6cbbd'], trench: ['#989bbd', '#c9aac6', '#b4b4c8'], shroom: ['#a5c4b4', '#c7a9c6', '#c2c6d0'], icering: ['#a9c0d6', '#c3b6d2', '#c9d5de'], magma: ['#b394a0', '#dcae8c', '#cdb8bd'], gearstar: ['#a9bcb8', '#cfa58e', '#cbbfb8'], meadow: ['#a3bd82', '#cbb491', '#c3cfae'], ice: ['#93b7a7', '#a9ccd6', '#d3dedd'], town: ['#a9b887', '#cf9f8a', '#d6c7a0'], inside: ['#a9ba8e', '#bda588', '#d6c59c'], plain: ['#a9c08a', '#d0a18a', '#b9cfae'], market: ['#b4bf88', '#a5bfc0', '#d9cda6'], castle: ['#abbb8a', '#cf9f8a', '#cfc4aa'], garden: ['#a8c295', '#a5c4c0', '#c2d2b4'], tower: ['#a9b49c', '#c79a90', '#c9c0c6'] }[name] || ['#a9c08a', '#d0a18a', '#b9cfae'] };
const clear = () => { g.drawImage(back, 0, 0, W, H) };

/* ---------- 玩法一：接東西 ---------- */
function catchGame(o, end) {
  /* 牠站在左上角的石台，丟得越遠，弧線越高。r 是飛到第幾格（1～5），第 6 拍落到手上 */
  const X = i => 108 + i * 56, rows = 6, at6 = (c, r) => { const u = r / rows; return [84 + (X(c) - 84) * u, 64 + 90 * u * u - (6 + c * 8) * 4 * u * (1 - u)] };
  const beat = o.easy ? 330 : 250, total = arc ? 1e9 : o.easy ? 34 : 44, CATCH = ['lunge', 'run', 'ready', 'run', 'lunge']; let pos = 2, t = 0, items = [], got = 0, bad = 0, drops = 0, aim = 2, pose = 0, last = 0, acc = 0, hurtT = 0, toss = 0;
  label('← 左|A 或 ←', '右 →|D 或 →'); msg('看弧線判斷落點，接住星星，避開炸彈');
  return { noRepeat: false, btn: i => { pos = Math.max(0, Math.min(4, pos + (i ? 1 : -1))); o.note(500, .04, .04, 'square') },
    state: () => ({ pos, items }),
    frame(now) { if (!last) last = now; acc += Math.min(200, now - last); last = now;
      while (acc > beat * rush()) { acc -= beat * rush(); t++; pose = 0; if (toss) toss--;
        items.forEach(e => e.r++); items = items.filter(e => { if (e.r < rows) return true; if (e.c === pos) { if (e.bomb) { bad++; hurtT = t + 2; o.note(110, .3, .12, 'sawtooth') } else { got++; add(10); pose = 1; o.note(880, .1, .07, 'square') } } else if (arc && !e.bomb) { bad++; msg('漏接了！'); o.note(140, .25, .1, 'sawtooth') } return false });
        if (t % 3 === 1 && t < total - rows) { aim = Math.max(0, Math.min(4, aim + rnd(5) - 2)); const b = drops++ % 4 === 3; items.push({ c: aim, r: 0, bomb: b }); toss = 2 }
        o.note(t % 2 ? 210 : 260, .03, .03, 'square'); }
      clear(); bar(1 - t / total); if (!arc) num(258, 7, got, .75); for (let i = 0; i < 3; i++) heart(304 + i * 20, 12, i >= bad);
      g.save(); g.fillStyle = tint[1]; g.strokeStyle = INK; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 104); g.lineTo(82, 104); g.quadraticCurveTo(90, 108, 82, 114); g.lineTo(58, 116); g.quadraticCurveTo(40, 132, 0, 138); g.closePath(); g.fill(); g.stroke(); g.restore();
      seg(!toss, () => beast(o.beast, 42, 97, .84, { flip: 1 })); seg(!!toss, () => beast(o.beast, 47, 95, .84, { flip: 1, rot: .2 }));
      for (let c = 0; c < 5; c++) { for (let r = 1; r < rows; r++) { const e = items.find(e => e.c === c && e.r === r), [x, y] = at6(c, r); seg(!!e, () => e && e.bomb ? risky(x, y) : good(x, y)) } seg(c === pos, () => hero(o.hero, X(c), 211, hurtT > t && c === pos ? 'hurt' : pose && c === pos ? 'carry' : CATCH[c], .74, c < 2)) }
      line([[84, 221], [352, 221]], 2);
      const all = drops - Math.floor(drops / 4); if (t >= total || bad >= 3) end(Math.max(0, Math.min(6, Math.round(got / Math.max(1, all) * 6 - bad))), `接到 ${got} 顆星`) } };
}
/* ---------- 玩法二：打鼓。原創旋律，鼓點一格一格落下 ---------- */
const TUNE = [392, 0, 440, 494, 587, 0, 494, 440, 392, 0, 330, 392, 440, 0, 0, 0, 494, 0, 587, 659, 587, 0, 494, 440, 392, 440, 494, 440, 392, 0, 0, 0];
const BEATS = [[0, 0], [4, 1], [8, 0], [10, 0], [12, 1], [16, 0], [18, 1], [20, 0], [22, 1], [24, 0], [26, 0], [28, 1]];
function drumGame(o, end) {
  const st = o.easy ? 330 : 270, win = o.easy ? 230 : 170, lead = 7, X = [92, 268]; let clk = 0, seen = 0, played = -1, ok = 0, bad = 0, loop = 1, pose = [0, 0], poseT = 0, flash = '';
  const notes = [...BEATS, ...(o.easy ? [] : [[14, 0], [15, 1], [30, 0], [31, 1]])].sort((a, b) => a[0] - b[0]).map(([b, l]) => ({ t: (b + lead) * st, l, s: 0 }));
  label('左鼓|A 或 ←', '右鼓|D 或 →'); msg('鼓點碰到橫線時，敲同一邊的鼓');
  return { noRepeat: true, btn(i) { const now = clk, n = notes.find(n => !n.s && n.l === i && Math.abs(n.t - now) < win); pose = i ? [0, 1] : [1, 0]; poseT = now; o.note(i ? 150 : 105, .16, .16, 'triangle'); if (n) { n.s = 1; ok++; add(10); flash = '準！' } else { flash = '太早或太晚'; if (arc) pts = Math.max(0, pts - 5) } msg(flash) },
    state: () => ({ now: clk, notes }),
    frame(now) { /* 切到別的 App 再回來，從原處繼續 */ if (seen && now - seen < 400) clk += (now - seen) / rush(.6); seen = now; const t = clk, step = Math.floor(t / st);
      while (played < step) { played++; const f = TUNE[(played - lead + 64) % 32]; if (played < lead ? played % 2 === 0 : f) o.note(played < lead ? 220 : f, .22, .05, 'square') }
      if (arc) { if (t > (lead + loop * 32 - 9) * st) { [...BEATS, ...(loop > 1 ? [[14, 0], [15, 1]] : []), ...(loop > 2 ? [[30, 0], [31, 1]] : [])].sort((a, b) => a[0] - b[0]).forEach(([b, l]) => notes.push({ t: (b + lead + loop * 32) * st, l, s: 0 })); loop++; while (notes[0].t < t - 3000) notes.shift() } }
      notes.forEach(n => { if (!n.s && t - n.t > win) { n.s = 2; if (arc) { bad++; msg('漏掉了！'); o.note(140, .25, .1, 'sawtooth') } } }); if (t - poseT > 160) pose = [0, 0];
      clear(); bar(1 - t / ((lead + 33) * st)); num(14, 8, ok % 100); if (arc) for (let i = 0; i < 3; i++) heart(304 + i * 20, 12, i >= bad);
      X.forEach((x, l) => { for (let r = 0; r < 7; r++) { const y = 38 + r * 19, on = notes.some(n => n.l === l && n.s !== 1 && Math.round((n.t - t) / st) === 6 - r); seg(on, () => prop(skin.bead || 'bead', x, y, .95)) }
        line([[x - 34, 166], [x - 14, 166]], 3); line([[x + 14, 166], [x + 34, 166]], 3); seg(true, () => prop('drum', x, 203 + (pose[l] ? 2 : 0), .88)); seg(pose[l], () => { [-1, 1].forEach(d => { line([[x + d * 32, 178], [x + d * 40, 170]], 3); line([[x + d * 35, 187], [x + d * 45, 184]], 3) }) }) });
      if (skin.fx === 'thunder' && flash === '準！' && t - poseT < 160) { g.save(); g.globalAlpha = .16; g.fillStyle = '#fff6c8'; g.fillRect(0, 26, W, H); g.restore(); seg(true, () => { prop('bolt', 128, 62, 1.7, .2); prop('bolt', 234, 62, 1.7, -.2) }) }
      { seg(step % 2 === 0, () => beast(o.beast, 180, 98, .95, { rot: -.07 })); seg(step % 2 === 1, () => beast(o.beast, 180, 92, .95, { rot: .09 })) } [[0, 0], [1, 0], [0, 1]].forEach(p => seg(p + '' === pose + '', () => hero(o.hero, 180, 206, p[0] || p[1] ? 'hit' : 'drum', 1.1, p[0])));
      if (arc ? bad >= 3 : t > (lead + 33) * st) end(Math.min(6, Math.round(ok / notes.length * 6)), `打準 ${ok} / ${notes.length} 下`) } };
}
/* ---------- 玩法三：固定躲藏。5×3 棋盤，牠佔兩格不動，落空會顯示距離 ---------- */
const pick = a => a[rnd(a.length)];
function fixedGame(o, end) {
  const C = 5, Rr = 3, X = c => 60 + c * 60, Y = r => 74 + r * 62, key = p => p.c + ',' + p.r, dist = (a, b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r), cells = [...Array(15)].map((_, i) => ({ c: i % C, r: Math.floor(i / C) }));
  let a, body, found, marks, round = 0, hp = 3; const hide = () => { a = pick(cells); body = [a, pick(cells.filter(q => dist(a, q) === 1))]; found = []; marks = {}; round++ }; hide(); let left = o.easy ? 7 : 6, dmg = 0, curs = { c: 2, r: 1 }, over = false, busy = false, shot = null, show = false;
  const later = (ms, f) => setTimeout(() => { if (cur === self) f() }, ms);
  const fire = p => { if (busy || over) return; curs = p; if (marks[key(p)] !== undefined) return msg('那一格已經找過了');
    left--; busy = true; shot = p; o.note(700, .07, .06, 'square');
    later(330, () => { shot = null; busy = false; let s;
      if (body.some(b => key(b) === key(p))) { found.push(p); marks[key(p)] = 'x'; dmg += 3; add(20); o.note(990, .2, .09, 'square'); s = '找到了！' }
      else { const d = Math.min(...body.filter(b => !found.some(f => key(f) === key(b))).map(b => dist(b, p))); marks[key(p)] = d; s = `落空，離牠 ${d} 格。` }
      if (arc && (found.length > 1 || left <= 0)) { const win = found.length > 1; if (win) add(left * 10); else hp--; busy = true; msg(win ? '全部找到！牠換地方躲了' : '次數用完，牠換地方躲了'); show = !win; return later(900, () => { if (hp <= 0) { over = true; return end(0, '') } show = false; hide(); dmg = 0; left = Math.max(4, 7 - Math.floor(round / 3)); busy = false; msg(`第 ${round} 次躲藏，剩 ${left} 次`) }) }
      if (found.length > 1 || left <= 0) { over = true; msg(s); return later(700, () => end(dmg, found.length > 1 ? '全部找到' : `找到 ${found.length} 處`)) } msg(`${s}　剩 ${left} 次`) }) };
  label('', '丟飛鏢|空白鍵'); msg('牠佔兩格不會動，選一格丟飛鏢');
  const self = { noRepeat: true, dpad: true, btn: () => fire(curs), key(dx, dy) { if (!dx && !dy) return fire(curs); curs = { c: Math.max(0, Math.min(C - 1, curs.c + dx)), r: Math.max(0, Math.min(Rr - 1, curs.r + dy)) } },
    tap(x, y) { const c = Math.round((x - 60) / 60), q = Math.round((y - 62) / 62); if (c >= 0 && c < C && q >= 0 && q < Rr) fire({ c, r: q }) }, state: () => ({ body, found, busy, over, spot: p => [60 + p.c * 60, 62 + p.r * 62] }),
    frame() { clear(); if (skin.fx === 'dry') { g.save(); g.globalAlpha = .8; g.fillStyle = '#e3c897'; g.fillRect(0, 26, W, H); g.globalAlpha = 1; g.strokeStyle = '#b9935c'; g.lineWidth = 2; g.lineCap = 'round'; [[[20, 60], [44, 80], [38, 112]], [[44, 80], [82, 92], [96, 130]], [[82, 92], [118, 66]], [[330, 50], [306, 84], [322, 120], [300, 160]], [[306, 84], [262, 96], [236, 70]], [[96, 130], [70, 170], [88, 212]], [[96, 130], [150, 150], [170, 196]], [[150, 150], [204, 130], [262, 96]], [[204, 130], [232, 176], [220, 214]], [[232, 176], [300, 160], [340, 190]]].forEach(c => { g.beginPath(); c.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke() }); g.restore() } num(14, 6, left, .8); bar(1 - dmg / 6); if (arc) for (let i = 0; i < 3; i++) heart(304 + i * 20, 12, i < hp); cells.forEach(p => { const x = X(p.c), y = Y(p.r), k = key(p), on = key(curs) === k; g.strokeStyle = INK; g.lineWidth = on ? 3 : 1; g.globalAlpha = on ? .9 : .35; g.strokeRect(x - 27, y - 41, 54, 56); g.globalAlpha = 1;
      seg(found.some(b => key(b) === k) || (over || show) && body.some(b => key(b) === k), () => beast(o.beast, x, y + 5, .72)); seg(shot && key(shot) === k, () => { prop(skin.mine || 'dart', x, y - 14, 1.25) }); if (typeof marks[k] === 'number') digit(x - 6, y - 24, marks[k], 1) }) } };
  return self;
}
const bubble = (x, y, t) => { circ(x, y, 9); g.fillStyle = PAPER; g.shadowColor = 'transparent'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + 1) };

/* ---------- 玩法四：隱形對決。鐘樓、屋頂、大樹、草叢組成的高低場景，用梯子和樹幹上下 ---------- */
const SPOTS = [ // [x, y, 名稱, 掩護]
  [58, 84, '鐘樓頂'], [142, 84, '屋脊'], [232, 84, '屋脊'], [318, 88, '樹頂', 1],
  [58, 146, '鐘樓窗台'], [146, 146, '長廊'], [234, 146, '長廊'], [314, 150, '樹枝'],
  [42, 210, '草叢', 1], [128, 210, '水井'], [212, 210, '石燈籠', 1], [300, 210, '木箱']];
const PATHS = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [8, 9], [9, 10], [10, 11], [0, 4], [2, 6], [3, 7], [4, 8], [5, 9], [7, 11]];
const NEXT = SPOTS.map((_, i) => PATHS.filter(p => p.includes(i)).map(p => p[0] === i ? p[1] : p[0]));
const STEPS = SPOTS.map((_, s) => { const d = Array(12).fill(99); d[s] = 0; const q = [s]; while (q.length) { const a = q.shift(); NEXT[a].forEach(b => { if (d[b] === 99) { d[b] = d[a] + 1; q.push(b) } }) } return d });
const thin = (a, w = 1.6) => { g.beginPath(); a.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke() };
const ladder = (x, a, b) => { thin([[x - 6, a], [x - 6, b]]); thin([[x + 6, a], [x + 6, b]]); for (let y = a + 6; y < b; y += 9) thin([[x - 6, y], [x + 6, y]], 1.2) };
const bumps = (l, w = 1.8) => { g.beginPath(); l.forEach(([x, y, q, a = Math.PI, b = PI2]) => { g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); g.arc(x, y, q, a, b) }); g.lineWidth = w; g.strokeStyle = INK; g.stroke() };
const scenery = shake => { const [leaf, roof, sky] = tint; g.save(); g.fillStyle = '#c3ccb0'; g.fillRect(0, 26, W, H); wash(sky, () => g.rect(0, 26, W, 128)); wash('#d6ccae', () => { g.rect(26, 91, 66, 126); g.rect(110, 104, 158, 113) }); wash(roof, () => { g.moveTo(100, 104); g.quadraticCurveTo(116, 104, 122, 91); g.lineTo(256, 91); g.quadraticCurveTo(262, 104, 278, 104) }); wash('#c6ab8c', () => P([[322, 92], [334, 92], [338, 217], [320, 217]])); wash(leaf, () => { O(300, 76, 15); O(318, 60, 18); O(338, 74, 14); O(318, 78, 18); g.rect(0, 216, W, 14) }); wash('#dfd6b4', () => O(188, 42, 12)); g.restore(); g.save(); g.globalAlpha = .62;
  thin([[8, 217], [352, 217]], 2.4); g.beginPath(); g.arc(188, 42, 13, .6, 4.6); g.lineWidth = 2; g.stroke(); bumps([[110, 42, 7], [121, 40, 9], [133, 42, 7]], 1.3); bumps([[262, 36, 6], [272, 34, 8], [283, 36, 6]], 1.3);
  /* 鐘樓 */ thin([[26, 91], [92, 91], [92, 217]], 2.2); thin([[26, 91], [26, 217]], 2.2); thin([[22, 153], [98, 153]], 2.4); for (let x = 24; x < 92; x += 14) thin([[x, 91], [x, 85], [x + 7, 85], [x + 7, 91]]); ladder(82, 91, 153); ladder(74, 153, 217); g.beginPath(); g.arc(40, 178, 9, 0, PI2); g.moveTo(40, 178); g.lineTo(40, 172); g.moveTo(40, 178); g.lineTo(44, 180); g.lineWidth = 1.6; g.stroke();
  /* 屋子：翹起的屋簷與瓦片 */ g.beginPath(); g.moveTo(100, 104); g.quadraticCurveTo(116, 104, 122, 91); g.lineTo(256, 91); g.quadraticCurveTo(262, 104, 278, 104); g.closePath(); g.lineWidth = 2.4; g.stroke(); for (let x = 128; x < 256; x += 13) bumps([[x, 97, 5, 0, Math.PI]], 1.2);
  thin([[110, 104], [110, 217]], 2); thin([[268, 104], [268, 217]], 2); thin([[104, 153], [274, 153]], 2.4); [[172, 116], [172, 170]].forEach(([x, y]) => { thin([[x, y], [x + 32, y], [x + 32, y + 26], [x, y + 26], [x, y]]); thin([[x + 16, y], [x + 16, y + 26]], 1); thin([[x, y + 13], [x + 32, y + 13]], 1) }); ladder(256, 91, 153); ladder(152, 153, 217);
  /* 大樹 */ const w = shake === 3 ? 2 : 0; bumps([[300 + w, 76, 15, 1.7, 5], [318 + w, 58, 17, 3.3, 6.1], [338 + w, 74, 14, 4.4, 7.9]], 2.2); thin([[322, 92], [320, 217]], 2.4); thin([[334, 92], [338, 217]], 2.4); thin([[272, 157], [321, 157]], 2.4); bumps([[288, 157, 5, 0, Math.PI], [302, 157, 6, 0, Math.PI]], 1.4);
  /* 水井、木箱 */ thin([[100, 217], [102, 201], [118, 201], [120, 217]]); thin([[104, 201], [104, 188], [116, 188], [116, 201]], 1.3); thin([[342, 217], [342, 200], [354, 200], [354, 217], [342, 200]], 1.4); g.restore() };
/* 前景掩護：畫在角色前面，看起來像躲在後面 */
const covers = shake => { g.save(); const q = i => shake === i ? 2 : 0;
  [[26 + q(8), 214, 9], [40 + q(8), 211, 12], [56 + q(8), 214, 9]].forEach(([x, y, z]) => { g.beginPath(); g.arc(x, y, z, Math.PI, 0); g.fillStyle = tint[0]; g.fill(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke() });
  const x = 196 + q(10); g.fillStyle = PAPER; g.fillRect(x - 6, 192, 12, 25); thin([[x - 4, 217], [x - 4, 204], [x - 9, 204], [x - 9, 193], [x + 9, 193], [x + 9, 204], [x + 4, 204], [x + 4, 217]], 2); thin([[x - 13, 193], [x, 184], [x + 13, 193], [x - 13, 193]], 2);
  [[306 + q(3), 90, 8], [330 + q(3), 91, 9]].forEach(([x, y, z]) => { g.beginPath(); g.arc(x, y, z, 0, PI2); g.fillStyle = tint[0]; g.fill(); g.lineWidth = 2; g.stroke() }); g.restore() };
function duelGame(o, end) {
  let me = 9, foe = pick([0, 2, 3, 7]), trap = null, act = 1, left = o.easy ? 9 : 8, hp = 3, dmg = 0, show = 0, shot = null, busy = false, curs = 5, over = false, phase = o.trap ? 'trap' : 'go', prints = -1, shake = -1, slash = 0, pose = '', left0 = 0, dice = null; const HIDE = ['peek', 'tip', 'run2', 'crouch', 'peek', 'tip2', 'ready', 'climb', 'crouch', 'stand', 'peek', 'tip'], WEST = [1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1];
  const later = (ms, f) => setTimeout(() => { if (cur === self) f() }, ms), acts = () => { label('走過去|Enter', '丟飛鏢|空白鍵'); $('lcdL').disabled = !NEXT[me].includes(curs) }, floor = i => Math.floor(i / 4);
  /* 輕鬆：報出準確步數；標準：只聽得出遠近 */
  const far = d => o.easy ? `${d} 步外` : d <= 2 ? '很近' : d <= 4 ? '不遠' : '很遠';
  const hint = s => msg(`${s}　腳步聲：${far(STEPS[me][foe])}　剩 ${left} 次`);
  const finish = s => { over = true; show = 1e9; later(700, () => end(Math.min(6, dmg), s)) };
  const flee = () => { foe = pick(SPOTS.map((_, i) => i).filter(i => STEPS[me][i] >= 2 && i !== foe && i !== trap)); prints = -1 };
  const after = s => { busy = false; pose = ''; if (arc && hp > 0 && (dmg >= 6 || left <= 0)) { if (dmg >= 6) { add(60); s = '打敗牠了！又來一隻。' } else { hp--; s = '次數用完，失去 1 顆心。' } dmg = 0; left = Math.max(6, 9 - Math.floor(pts / 250)); flee() }
    if (hp <= 0) return finish('心用完了'); if (dmg >= 6) return finish('漂亮獲勝'); if (left <= 0) return finish('次數用完'); acts(); hint(s) };
  /* 遇到怪物：玩家按鍵擲骰，點數大的打中對方；平手再擲。dice：[階段, 你的點數, 牠的點數, 開始時間] */
  const clash = () => { show = Infinity; pose = 'ready'; left0 = 0; o.note(180, .25, .1, 'sawtooth'); dice = ['ask', 6, 6, 0]; label('', '擲骰子|空白鍵'); msg('遇到牠了！擲骰子，點數大的打中對方') };
  const rollClash = () => { if (dice[0] !== 'ask') return; const a = Rules.die(), b = Rules.die(); dice = ['roll', a, b, performance.now()]; label('', ''); msg('擲骰中…'); [0, 1, 2, 3].forEach(k => o.note(300 + k * 40, .05, .05, 'square', k * .16));
    later(850, () => { dice[0] = 'show'; if (a === b) { msg(`${a} 比 ${b}，平手！再擲一次`); return later(1100, () => { dice[0] = 'ask'; label('', '擲骰子|空白鍵') }) }
      slash = performance.now() + 900; if (a > b) { dmg += 2; add(20); o.note(990, .2, .09, 'square'); msg(`你 ${a}、牠 ${b}：你贏了，造成 2 傷害！`) } else { hp--; o.note(110, .3, .12, 'sawtooth'); msg(`你 ${a}、牠 ${b}：牠贏了，你失去 1 顆心`) }
      later(1900, () => { dice = null; show = 0; acts(); flee(); after('牠又躲起來了。') }) }) };
  const enemy = s => { const d = STEPS[me][foe], q = Math.random(), was = foe;
    /* 同一層且隔著距離：牠可能現身丟飛鏢，掩護點能擋下 */
    if (d > 1 && floor(me) === floor(foe) && q < .3) { show = performance.now() + 1100; shot = { a: foe, b: me, t: performance.now() }; o.note(420, .1, .08, 'square'); const safe = SPOTS[me][3];
      return later(600, () => { shot = null; if (!safe) { hp--; pose = 'hurt'; left0 = 0; o.note(110, .25, .12, 'sawtooth') } later(500, () => { if (Math.random() < .6) foe = pick(NEXT[foe].filter(n => n !== me)); after(safe ? `牠丟飛鏢，被${SPOTS[me][2]}擋下！` : '牠現身丟中你，失去 1 顆心。') }) }) }
    if (q < .6) foe = [...NEXT[foe]].sort((a, b) => STEPS[a][me] - STEPS[b][me])[0]; else if (q < .88) foe = pick(NEXT[foe].filter(n => n !== me).concat(foe));
    prints = foe !== was && Math.random() < (o.easy ? .5 : .25) ? was : -1; shake = SPOTS[foe][3] ? foe : -1; if (shake >= 0) later(500, () => shake = -1);
    if (trap === foe) { const at = foe; dmg += o.trap.power; show = performance.now() + 1200; [523, 659, 784].forEach((f, i) => o.note(f, .15, .08, 'square', i * .1)); msg(`${o.trap.name}在${SPOTS[at][2]}突襲成功！`); return later(1300, () => { trap = null; flee(); after(`造成 ${o.trap.power} 傷害。`) }) }
    if (foe === me) return clash(); after(prints >= 0 ? `${s}${SPOTS[prints][2]}留下腳印。` : s) };
  const go = i => { if (busy || over) return; curs = i;
    if (phase === 'trap') { if (i === me) return msg('不能放在自己的位置'); trap = i; phase = 'go'; if (foe === i) foe = pick([0, 2, 3, 7].filter(n => n !== i)); acts(); o.note(660, .1, .07, 'square'); return hint(`${o.trap.name}埋伏在${SPOTS[i][2]}。`) }
    if (act === 0) { if (!NEXT[me].includes(i)) return msg('那裡太遠，只能走到閃爍箭頭的地方'); left--; busy = true; me = i; o.note(300, .06, .06, 'square'); return me === foe ? clash() : later(350, () => enemy('')) }
    if (i === me) return msg('那是你自己的位置，先選別的地方'); left--; busy = true; pose = 'throw'; left0 = SPOTS[i][0] < SPOTS[me][0]; shot = { a: me, b: i, t: performance.now() }; o.note(700, .07, .06, 'square');
    later(450, () => { shot = null; if (i === foe) { dmg += 3; add(30); show = performance.now() + 1000; o.note(990, .2, .09, 'square'); msg('命中！造成 3 傷害。'); return later(1050, () => { flee(); after('牠又躲起來了。') }) } enemy('沒打中。') }) };
  if (phase === 'trap') { label('', '埋伏在這裡|空白鍵'); msg(`選一個地方，讓${o.trap.name}埋伏`) } else { acts(); hint('牠隱形了！') }
  const pickSpot = i => { if (busy || over) return; curs = i; if (phase === 'go') acts() };
  const self = { noRepeat: true, dpad: true, btn(i) { if (dice) return i && rollClash(); if (over || phase === 'trap' && !i) return; act = i; go(curs) },
    tap(x, y) { let b = 0, m = 1e9; SPOTS.forEach(([a, c], i) => { const d = Math.hypot(a - x, (c - 20 - y) * 1.1); if (d < m) { m = d; b = i } }); if (m < 46 && !dice) pickSpot(b) },
    key(dx, dy) { if (dice) return; const c = curs % 4 + dx, f = floor(curs) + dy; if (c >= 0 && c < 4 && f >= 0 && f < 3) pickSpot(f * 4 + c) },
    state: () => ({ me, foe, dice, dmg, hp, body: [], found: [], phase, busy, over, spot: i => [SPOTS[i][0], SPOTS[i][1] - 20] }),
    frame(now) { clear(); num(14, 6, left, .8); bar(1 - dmg / 6); for (let i = 0; i < 3; i++) heart(304 + i * 20, 12, i < hp); const blink = Math.floor(now / 350) % 2; scenery(blink ? shake : -1);
      SPOTS.forEach(([x, y], i) => { const isMe = i === me, isFoe = i === foe && now < show; if (!isMe) seg(false, () => hero(o.hero, x, y - 2, HIDE[i], .66, WEST[i]));
        const can = phase === 'go' && NEXT[me].includes(i) && !busy; if (i === curs && !over) { g.save(); g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { const X = x + a * 23, Y = y - 23 + b * 27; g.moveTo(X - a * 9, Y); g.lineTo(X, Y); g.lineTo(X, Y - b * 9) }); g.lineWidth = 8; g.strokeStyle = '#fff6dc'; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#a02c1e'; g.stroke(); g.restore() } else if (can) { g.save(); g.globalAlpha = blink ? .75 : .2; poly([[x - 6, y - 52], [x + 6, y - 52], [x, y - 45]]); g.restore() }
        if (i === trap) seg(true, () => beast(o.trap.t, x + 15, y + 4, .42)); if (i === prints) seg(blink, () => skin.sign ? prop(skin.sign, x, y - 8, .8) : [[-7, 0], [1, -4], [9, 0]].forEach(([a, b]) => { g.beginPath(); g.ellipse(x + a, y + b, 3, 1.9, 0, 0, PI2); fill() }));
        if (isMe) seg(true, () => hero(o.hero, isFoe ? x - 13 : x, y - 2 - (blink && !busy ? 1.5 : 0), pose || HIDE[i], .68, pose ? left0 : WEST[i])); if (isFoe) seg(true, () => beast(o.beast, isMe ? x + 15 : x, y, .74)) });
      covers(blink ? shake : -1);
      if (now < slash && blink) seg(true, () => { const [x, y] = SPOTS[me]; line([[x - 8, y - 48], [x + 12, y - 8]], 3); line([[x + 12, y - 48], [x - 8, y - 8]], 3) });
      /* 骰子畫面：左邊是你，右邊是牠 */
      if (dice) { g.save(); g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.rect(62, 44, 236, 132); g.fill(); g.stroke(); g.restore(); const spin = dice[0] === 'roll', win = dice[0] === 'show' ? Math.sign(dice[1] - dice[2]) : 0;
        [[128, dice[1], 1], [232, dice[2], -1]].forEach(([x, v, side]) => { const n = spin ? 1 + Math.floor(now / 70 + (side > 0 ? 0 : 3)) % 6 : v, dy = spin ? -Math.abs(Math.sin(now / 90 + side)) * 8 : 0, lose = win === -side; if (lose) g.globalAlpha = .35;
          seg(true, () => { side > 0 ? hero(o.hero, x, 100, win === 1 ? 'carry' : win === -1 ? 'hurt' : 'ready', .62) : beast(o.beast, x, 100, .74) }); g.save(); g.strokeStyle = INK; g.lineWidth = 3; g.fillStyle = '#e9edd9'; g.beginPath(); g.rect(x - 24, 114 + dy, 48, 48); g.fill(); g.stroke(); g.restore();
          if (dice[0] === 'ask') { g.save(); g.fillStyle = INK; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x, 139); g.restore() } else [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]][n - 1].forEach(([a, b]) => seg(true, () => circ(x + a * 13, 138 + dy + b * 13, 4))); g.globalAlpha = 1 });
        g.save(); g.fillStyle = INK; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(win > 0 ? '＞' : win < 0 ? '＜' : dice[0] === 'show' ? '＝' : '：', 180, 138); g.restore() }
      if (shot) { const t = Math.min(1, (now - shot.t) / 420), A = SPOTS[shot.a], B = SPOTS[shot.b], x = A[0] + (B[0] - A[0]) * t, y = A[1] - 18 + (B[1] - A[1]) * t - Math.sin(t * Math.PI) * 16; seg(true, () => { prop(shot.a === me ? 'dart' : skin.his || 'dart', x, y, .95, now / 60) }) } } };
  return self;
}
/* ---------- 玩法五：滾輪山道。沿三層坡道往上走，滾輪來了就跳過 ---------- */
function climbGame(o, end) {
  const F = 6, L = F * 3 - 1, spot = i => { const f = Math.floor(i / F), c = i % F; return [f % 2 ? 290 - c * 50 : 40 + c * 50, 212 - f * 62] }, beat = o.easy ? 400 : 300;
  let at0 = 0, hp = 3, acc = 0, last = 0, t = 0, air = 0, over = false, ouch = 0, best = 0, wheels = [], next = 2; const WALK = ['run', 'run2', 'run', 'tip', 'run2', 'climb'];
  label('', '跳|空白鍵');
  /* 第一、三層往右走，第二層往左走；走到底按「上」爬樓梯 */
  const dirOf = f => f % 2 ? -1 : 1, atStair = () => at0 % F === F - 1 && at0 < L, guide = () => { const f = Math.floor(at0 / F); return atStair() ? '按「上」爬樓梯' : `第 ${f + 1} 層，往${dirOf(f) > 0 ? '右' : '左'}走${f === 2 ? '去敲鐘' : ''}` };
  msg(`${guide()}，滾輪來了就跳`);
  const done = (d, s) => { over = true; setTimeout(() => { if (cur === self) end(d, s) }, 900) };
  const crash = () => { if (over || air || ouch) return; const w = wheels.findIndex(w => w === at0); if (w < 0) return; wheels.splice(w, 1); hp--; ouch = 5; at0 = Math.max(0, at0 - 2); o.note(110, .3, .12, 'sawtooth'); if (hp <= 0) { msg('心用完了'); done(Math.min(3, Math.floor(best / L * 4)), `走到第 ${Math.floor(best / F) + 1} 層`) } else msg('被滾輪撞到，退後兩步') };
  const self = { noRepeat: true,
    dpad: true, btn(i) { if (over || air || i !== 1) return; air = 4; o.note(620, .1, .06, 'square') },
    key(dx, dy) { if (over || air || ouch > 3) return; const f = Math.floor(at0 / F), c = at0 % F, d = dirOf(f); let n = at0;
      if (dy < 0) { if (!atStair()) return msg(`這裡沒有樓梯。${guide()}`); n++ } else if (dy > 0) { if (c || !f) return; n-- }
      else if (dx === d) { if (atStair()) return msg(guide()); n++ } else { if (!c) return msg(guide()); n-- }
      if (n > L) return; at0 = n; if (n > best) add(2); best = Math.max(best, at0); o.note(420 + at0 * 18, .05, .05, 'square'); msg(guide()); crash();
      if (at0 >= L && arc) { add(50); o.note(1046, .3, .08, 'square'); at0 = best = 0; wheels = []; next = 3; ouch = 0; return msg('敲到鐘了！再爬一次') }
      if (at0 >= L && !over) { [784, 988, 1175].forEach((f, k) => o.note(f, .3, .08, 'square', k * .12)); msg('敲到鐘了！'); done(3 + hp, `剩 ${hp} 顆心登頂`) } }, state: () => ({ at: at0, wheels, air, over, hp }),
    frame(now) { if (!last) last = now; acc += Math.min(200, now - last); last = now;
      while (acc > beat * rush() / 2) { acc -= beat * rush() / 2; t++; if (over) continue; if (ouch) ouch--; if (air) air--; if (t % 2) { crash(); continue }
        wheels = wheels.map(w => w - 1).filter(w => w >= 0); if (--next <= 0) { wheels.push(L - 1); next = (o.easy ? 5 : 4) + rnd(3); o.note(200, .06, .05, 'square') } crash() }
      clear(); bar(at0 / L); for (let i = 0; i < 3; i++) heart(304 + i * 20, 12, i < hp); const blink = Math.floor(now / 140) % 2;
      /* 坡道與梯子 */
      g.save(); g.lineCap = 'round'; [0, 1, 2].forEach(f => { const y = 222 - f * 62; g.fillStyle = tint[1]; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.rect(14, y, 304, 7); g.fill(); g.stroke() }); [[312, 160], [18, 98]].forEach(([x, y]) => { line([[x - 7, y], [x - 7, y + 62]], 1.8); line([[x + 7, y], [x + 7, y + 62]], 1.8); for (let k = 1; k < 6; k++) line([[x - 7, y + k * 10], [x + 7, y + k * 10]], 1.4) }); g.restore();
      for (let i = 0; i <= L; i++) { const [x, y] = spot(i); seg(wheels.includes(i), () => { prop(skin.roll || 'gear', x, y - 1, .95, skin.roll === 'meteor' ? Math.floor(i / F) % 2 ? Math.PI / 2 - .4 : -.4 : -i * .5) }); seg(i === at0 && !(ouch && blink), () => hero(o.hero, x, y + 3 - (air && i === at0 ? 18 : 0), i === at0 && (ouch || air) ? ouch ? 'hurt' : 'jump' : i === L ? 'carry' : WALK[i % F], .62, Math.floor(i / F) % 2)) }
      /* 箭頭指出下一步的方向，走到樓梯口就指向上 */
      if (!over && Math.floor(now / 350) % 2) { const [x, y] = spot(at0), d = dirOf(Math.floor(at0 / F)); seg(true, () => atStair() ? poly([[x + d * 22 - 8, y - 22], [x + d * 22 + 8, y - 22], [x + d * 22, y - 35]]) : poly([[x + d * 20, y - 24], [x + d * 20, y - 8], [x + d * 32, y - 16]])) }
      seg(true, () => beast(o.beast, 333, 78, .56)); seg(true, () => prop('bell', 290, 41, .74, at0 >= L ? Math.sin(now / 90) * .35 : 0)) } };
  return self;
}
/* ---------- 玩法六：夜半搬星。牠睡著時走、醒來時不動，把右邊的星星搬回左邊 ---------- */
/* 閉眼時眼皮的位置：[高度, 左右眼 x] */
const EYES = { 14: [43, [-3]], 16: [35, [-7, 7]], 17: [32, [-6.4, 6.4]], 18: [30, [-5.2, 5.2]], 19: [46, [-6.4, 6.4]], 20: [43, [-10, 10]], 21: [48, [-6, 6]], 22: [58, [-8.5, 0, 8.5]], 23: [48, [1]], 24: [40, [-5.2, 5.2]], 25: [47, [-4.4, 4.4]], 26: [42, [0]], 27: [59, [-2.6, 2.6]], 15: [20, [-15, -3]], 6: [10, [-5.8, 5.8]], 7: [34, [-5.8, 5.8]], 8: [31, [-6]], 10: [35, [-5.6, 5.6]], 11: [38, [-5.8, 5.8]], 12: [36, [-6.4, 6.4]], 13: [23, [-5.4, 5.4]] };
function sneakGame(o, end) {
  const N = 7, X = i => 38 + i * 42, beat = o.easy ? 520 : 420, NIGHT = o.easy ? 10 : 9; let me = 0, has = false, got = 0, hp = 3, acc = 0, last = 0, t = 0, mode = 0, left = 6, naps = 0, ouch = 0, over = false, moved = 0; const SNEAK = ['stand', 'tip', 'run2', 'tip2', 'tip', 'run2', 'lunge'];
  msg('牠睡著才能走。拿右邊的星星搬回左邊，共 3 顆星'); label('← 左|A 或 ←', '右 →|D 或 →');
  const done = s => { over = true; setTimeout(() => { if (cur === self) end(got * 2, s) }, 900) };
  const self = { noRepeat: true,
    btn(i) { if (over || ouch > 2) return; if (mode === 2) { hp--; ouch = 6; has = false; me = Math.max(0, me - 2); o.note(110, .3, .12, 'sawtooth'); if (hp <= 0) { msg('心用完了'); return done(`搬回 ${got} 顆星`) } return msg('被發現了！牠睜眼時不要動') }
      me = Math.max(0, Math.min(N - 1, me + (i ? 1 : -1))); moved = 1 - moved; o.note(320, .04, .04, 'square');
      if (me === N - 1 && !has) { has = true; msg('拿到星星，快搬回左邊'); o.note(880, .1, .07, 'square') } if (me === 0 && has) { has = false; got++; add(30); if (arc && got >= 3) got = 0; [660, 880].forEach((f, k) => o.note(f, .12, .07, 'square', k * .1)); if (got >= 3) { msg('全部搬回來了！'); return done('搬回 3 顆星') } msg(arc ? '搬回 1 顆星，再去拿' : `搬回 ${got} 顆星，還差 ${3 - got} 顆星`) } },
    key(dx) { if (dx) self.btn(dx > 0 ? 1 : 0) }, state: () => ({ me, has, mode, got, over, hp, n: N }),
    frame(now) { if (!last) last = now; acc += Math.min(200, now - last); last = now;
      while (acc > beat * rush(.55) / 2) { acc -= beat * rush(.55) / 2; t++; if (over) continue; if (ouch) ouch--; if (--left > 0) continue;
        /* 0 睡著 → 1 快醒了 → 2 睜眼；偶爾只是翻身 */
        if (mode === 0) { mode = 1; left = o.easy ? 3 : 2; o.note(520, .08, .06, 'square') } else if (mode === 1) { if (Math.random() < .25) { mode = 0; left = 3 + rnd(4) } else { mode = 2; left = 3 + rnd(3); o.note(900, .15, .08, 'square') } } else { mode = 0; left = 6 + rnd(5); if (++naps >= NIGHT && !arc) { msg('天亮了'); done(`天亮前搬回 ${got} 顆星`) } } }
      clear(); bar(1 - naps / NIGHT); for (let i = 0; i < 3; i++) { heart(304 + i * 20, 12, i < hp); seg(i < got, () => good(22 + i * 20, 15, 8)) } const blink = Math.floor(now / 150) % 2, shake = mode === 1 && blink ? 3 : 0;
      if (skin.fx === 'daynight') { /* 燭龍：閉眼黑夜、睜眼白天 */ g.save(); if (mode === 2) { g.globalAlpha = .75; g.fillStyle = '#fdf0c2'; g.fillRect(0, 26, W, H); g.globalAlpha = 1; g.fillStyle = '#eec76a'; for (let i = 0; i < 10; i++) { const a = i * PI2 / 10; g.beginPath(); g.moveTo(54 + Math.cos(a - .14) * 21, 66 + Math.sin(a - .14) * 21); g.lineTo(54 + Math.cos(a) * 30, 66 + Math.sin(a) * 30); g.lineTo(54 + Math.cos(a + .14) * 21, 66 + Math.sin(a + .14) * 21); g.fill() } g.beginPath(); g.arc(54, 66, 17, 0, PI2); g.fill() } else { g.globalAlpha = mode ? .22 : .42; g.fillStyle = '#4a4f86'; g.fillRect(0, 26, W, H); g.globalAlpha = 1; g.fillStyle = '#f4ecc8'; g.beginPath(); g.arc(54, 66, 16, .9, 5.2); g.quadraticCurveTo(44, 66, 64, 78); g.fill(); [[96, 50], [124, 82], [288, 52], [318, 86], [30, 104]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.8, 0, PI2); g.fill() }) } g.restore() }
      /* 牠趴在上方的石台 */
      g.save(); g.fillStyle = tint[1]; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.rect(120, 122, 130, 12); g.fill(); g.stroke(); g.restore();
      seg(true, () => beast(o.beast, 184 + shake, 115, 1.1, { sleep: mode < 2 })); if (mode < 2 && o.beast < 100) seg(true, () => { const [h, xs] = EYES[o.beast] || [33, [-6, 6]], y = 117 - h * 1.2; xs.forEach(x => { rect(184 + shake + x - 5.5, y - 6, 11, 12); g.beginPath(); g.arc(184 + shake + x, y - 1, 3.6, .2, 2.94); g.lineWidth = 2; g.strokeStyle = PAPER; g.shadowColor = 'transparent'; g.stroke() }) });
      const zz = Math.floor(now / 500) % 3; [0, 1, 2].forEach(i => seg(mode === 0 && i <= zz, () => { const x = 232 + i * 17, y = 82 - i * 13, q = 5 + i * 1.6; line([[x - q, y - q], [x + q, y - q], [x - q, y + q], [x + q, y + q]], 2.6) })); if (mode === 1) seg(true, () => bubble(238, 74, '?')); if (mode === 2) { seg(true, () => bubble(238, 74, '!')); g.save(); g.globalAlpha = .16; poly([[172, 84], [196, 84], [340, 214], [20, 214]]); g.restore() }
      for (let i = 0; i < N; i++) { seg(i === me && !(ouch && blink), () => { hero(o.hero, X(i), 211, i === me && ouch ? 'hurt' : i === me && has ? moved ? 'carry' : 'carry2' : i === me && mode === 2 ? 'tip2' : SNEAK[i], .84, has && i === me) }); if (i === me && has) seg(true, () => good(X(i), 141, 10)) }
      seg(!has && got < 3, () => { good(334, 206, 11); good(338, 188, 8) }); seg(true, () => prop('chest', 15, 210, .95)); line([[4, 222], [356, 222]], 2) } };
  return self;
}
/* ---------- 玩法七：記舞步。牠跳一段，用十字鍵照著跳，一次多一步 ---------- */
function danceGame(o, end) {
  const DIRS = [[-1, 0, 392], [1, 0, 494], [0, -1, 587], [0, 1, 330]], NAME = ['左', '右', '上', '下'], POSE = ['lunge', 'lunge', 'jump', 'crouch'], beat = o.easy ? 620 : 480;
  let len = o.easy || arc ? 2 : 3, seq = [], hp = 3, wins = 0, phase = 'show', at = -1, t0 = 0, step = 0, me = -1, meT = 0, over = false, wrong = 0;
  const later = (ms, f) => setTimeout(() => { if (cur === self) f() }, ms), show = () => { phase = 'show'; at = -1; step = 0; t0 = 0; msg(`看牠跳 ${len} 步`) };
  const fresh = () => { seq = []; for (let i = 0; i < len; i++) { let d; do d = rnd(4); while (i > 1 && d === seq[i - 1] && d === seq[i - 2]); seq.push(d) } show() };
  label('', ''); fresh();
  const self = { noRepeat: true, dpad: true, btn() {}, state: () => ({ phase, seq, step, hp, wins, over }),
    key(dx, dy) { if (phase !== 'play' || over) return; const d = dx < 0 ? 0 : dx > 0 ? 1 : dy < 0 ? 2 : dy > 0 ? 3 : -1; if (d < 0) return; me = d; meT = performance.now() + 420;
      if (d === seq[step]) { o.note(DIRS[d][2], .22, .08, 'square'); if (++step < len) return msg(`第 ${step + 1} 步，共 ${len} 步`); phase = 'wait'; wins++; add(len * 10); [784, 988, 1175].forEach((f, k) => o.note(f, .16, .07, 'square', .12 + k * .1)); msg('全對！'); if (!arc && wins >= 3) { over = true; return later(900, () => end(6, '三段都跳對')) } len++; return later(1000, fresh) }
      hp--; wrong = performance.now() + 900; phase = 'wait'; o.note(110, .3, .12, 'sawtooth'); msg(`跳錯了，應該是「${NAME[seq[step]]}」`); if (hp <= 0) { over = true; return later(900, () => end(wins * 2, `跳對 ${wins} 段`)) } later(1300, show) },
    frame(now) { if (phase === 'show') { if (!t0) t0 = now + 500; const q = beat * rush(.6), i = Math.floor((now - t0) / q); if (now >= t0 && i !== at) { at = i; if (i < len) o.note(DIRS[seq[i]][2], .2, .07, 'triangle'); else { phase = 'play'; step = 0; msg('換你跳！用十字鍵照順序按') } } }
      clear(); bar(1 - wins / 3); num(14, 8, len, .8); for (let i = 0; i < 3; i++) heart(304 + i * 20, 12, i < hp); const q = beat * rush(.6), on = phase === 'show' && now >= t0 && (now - t0) % q < q * .72 ? seq[at] : -1, mine = now < wrong ? -1 : now < meT ? me : -1;
      g.save(); g.fillStyle = tint[1]; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(180, 121, 104, 9, 0, 0, PI2); g.fill(); g.stroke(); g.restore();
      /* 上面是牠、下面是你：各有左、右、上、下和站著五個位置 */
      DIRS.forEach(([dx, dy], i) => { const x = 180 + dx * 62, y = 112 + dy * 10; seg(on === i, () => beast(o.beast, x, y + (dy > 0 ? 4 : 0), .84, { rot: dx * .2, flip: dx > 0 })); seg(on === i, () => prop('arrow', 180 + dx * 120, 74 + dy * (dy < 0 ? 33 : 34), 1.1, [Math.PI, 0, -Math.PI / 2, Math.PI / 2][i]));
        seg(mine === i, () => hero(o.hero, 180 + dx * 62, 211, POSE[i], .84, dx < 0)); seg(mine === i, () => prop('arrow', 180 + dx * 120, 180 + dy * 30, 1, [Math.PI, 0, -Math.PI / 2, Math.PI / 2][i])) });
      seg(on < 0, () => beast(o.beast, 180, 112, .84)); seg(mine < 0, () => hero(o.hero, 180, 211, now < wrong ? 'hurt' : 'ready', .84)); line([[60, 221], [300, 221]], 2) } };
  return self;
}
/* ---------- 玩法八：格擋反擊。看牠從上、中、下哪一路砍來，把盾牌移過去 ---------- */
function blockGame(o, end) {
  const LANE = [[-1, '上'], [0, '中'], [1, '下']], AY = [74, 126, 186], TOTAL = o.easy ? 8 : 9; let hp = 3, hits = 0, n = 0, phase = 'rest', next = 0, atk = -1, guard = -1, fake = 0, over = false, flash = 0, ok = 0;
  const later = (ms, f) => setTimeout(() => { if (cur === self) f() }, ms), wind = () => (o.easy ? 1000 : 720) * rush(.45); label('', ''); msg('牠舉起武器時，按同一路的方向格擋');
  const set = l => { if (over || phase !== 'wind') return; guard = l; o.note(420 + l * 60, .05, .05, 'square') };
  const self = { noRepeat: true, dpad: true, btn() {}, key(dx, dy) { set(dy < 0 ? 0 : dy > 0 ? 2 : 1) }, tap(x, y) { set(y < 100 ? 0 : y > 156 ? 2 : 1) }, state: () => ({ phase, atk, guard, hp, hits, over }),
    frame(now) { if (!next) next = now + 1100;
      if (!over && now >= next) {
        if (phase === 'rest') { phase = 'wind'; atk = rnd(3); guard = -1; fake = !o.easy && Math.random() < .3 || arc && pts > 150 && Math.random() < .35 ? now + wind() * .45 : 0; next = now + wind(); o.note(220, .12, .07, 'square'); msg(`牠從${LANE[atk][1]}面砍來！`) }
        else if (phase === 'wind') { n++; phase = 'hit'; flash = now + 620; ok = guard === atk; if (ok) { hits++; add(10); o.note(990, .14, .1, 'square'); o.note(1320, .2, .08, 'square', .1); msg('擋住了，反擊成功！') } else { hp--; o.note(110, .3, .12, 'sawtooth'); msg(guard < 0 ? '沒擋到，失去 1 顆心' : '擋錯方向，失去 1 顆心') } next = now + 850;
          if (hp <= 0 || !arc && n >= TOTAL) { over = true; later(900, () => end(Math.min(6, hits), `擋住 ${hits} 次`)) } }
        else { phase = 'rest'; atk = guard = -1; next = now + (350 + rnd(600)) * rush(.5); msg('注意牠的武器') } }
      if (fake && now > fake && phase === 'wind') { fake = 0; atk = (atk + 1 + rnd(2)) % 3; next = Math.max(next, now + wind() * .75); o.note(300, .1, .07, 'square'); msg(`變招，改從${LANE[atk][1]}面！`) }
      clear(); bar(1 - n / TOTAL); num(14, 8, hits % 100, .8); for (let i = 0; i < 3; i++) heart(304 + i * 20, 12, i < hp); const struck = phase === 'hit' && now < flash, blink = Math.floor(now / 90) % 2;
      seg(!(struck && ok && blink), () => beast(o.beast, struck && !ok ? 276 : struck ? 306 : 290, 214, 1.55, { rot: struck ? ok ? .16 : -.12 : 0 }));
      AY.forEach((y, i) => { seg(atk === i && phase === 'wind', () => prop('bigaxe', 204, y, 1.05, [.5, 0, -.5][i])); seg(atk === i && phase === 'hit', () => prop('bigaxe', 176, y, 1.05, [-.3, 0, .3][i])); seg(guard === i, () => prop('shield', 126, y, 1.15)) });
      if (struck && ok && blink) seg(true, () => star(150, AY[atk], 11)); seg(true, () => hero(o.hero, 74, 211, struck && !ok ? 'hurt' : struck ? 'jump' : guard === 0 ? 'carry' : guard === 1 ? 'throw' : guard === 2 ? 'crouch' : 'ready', 1.15)); line([[14, 223], [346, 223]], 2) } };
  return self;
}
/* ---------- 玩法九：彈跳護送。雛鳥從左上角跳下，用布接住彈三次，送到右邊的鳥巢 ---------- */
function bounceGame(o, end) {
  const X = [112, 192, 272], HOP = 6, LAST = HOP * 4, beat = o.easy ? 250 : 205, GAP = o.easy ? 9 : 10, TOTAL = 6, CX = [58, ...X, 332], CY = [92, 156, 156, 156, 172], TOP = [10, 74, 74, 62];
  const at = k => { const s = Math.min(3, Math.floor(k / HOP)), u = (k - s * HOP) / HOP, x = CX[s] + (CX[s + 1] - CX[s]) * u, a = CY[s], b = CY[s + 1]; return [x, a + (b - a) * u - 4 * TOP[s] * u * (1 - u)] };
  let pos = 1, list = [], t = 0, acc = 0, last = 0, out = 0, saved = 0, lost = 0, wait = 2, pop = 0, drop = [], over = false; label('← 左|A 或 ←', '右 →|D 或 →'); msg('把布移到雛鳥下面，彈三次送進鳥巢');
  const self = { noRepeat: true, btn(i) { if (over) return; pos = Math.max(0, Math.min(2, pos + (i ? 1 : -1))); o.note(500, .04, .04, 'square') }, tap(x) { if (!over) pos = x < 152 ? 0 : x > 232 ? 2 : 1 }, state: () => ({ pos, list, saved, lost, over, hop: HOP }),
    frame(now) { if (!last) last = now; acc += Math.min(200, now - last); last = now;
      while (acc > beat * rush(.55)) { acc -= beat * rush(.55); t++; if (over) continue; if (pop) pop--; drop = drop.filter(d => --d.n > 0); list.forEach(c => c.k++);
        list = list.filter(c => { if (c.k >= LAST) { saved++; add(20); [784, 1046].forEach((f, k) => o.note(f, .12, .07, 'square', k * .08)); msg('送進鳥巢了！'); return false } const s = c.k / HOP; if (c.k && Number.isInteger(s)) { if (pos === s - 1) { add(5); pop = 2; o.note(520 + s * 90, .08, .06, 'square'); return true } lost++; drop.push({ x: X[s - 1], n: 4 }); o.note(130, .3, .11, 'sawtooth'); msg('沒接到！'); return false } return true });
        /* 錯開時間，兩隻不會同時落下 */
        if ((arc || out < TOTAL) && --wait <= 0) { list.push({ k: 0 }); out++; wait = arc && pts > 200 ? pick([8, 9, 10]) : GAP; o.note(660, .08, .06, 'square') }
        if (lost >= 3 || !arc && out >= TOTAL && !list.length) { over = true; setTimeout(() => { if (cur === self) end(saved, `護送 ${saved} 隻雛鳥`) }, 700) } }
      clear(); bar(1 - (out - list.length) / TOTAL); num(14, 8, saved % 100, .8); for (let i = 0; i < 3; i++) heart(304 + i * 20, 12, i >= lost); const f = Math.floor(now / 220) % 2;
      g.save(); g.fillStyle = tint[1]; g.strokeStyle = INK; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 106); g.lineTo(70, 106); g.quadraticCurveTo(78, 110, 70, 116); g.lineTo(44, 118); g.quadraticCurveTo(30, 134, 0, 140); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.rect(327, 188, 10, 34); g.fill(); g.stroke(); g.restore();
      seg(true, () => beast(o.beast, 32, 99, .74, { flip: 1, rot: f ? .05 : 0 })); [[8, 98], [60, 97]].forEach(([x, y], i) => { seg(f === i, () => prop('flame', x, y, .8)); seg(f !== i, () => prop('flame', x + 2, y - 3, .62)) });
      const here = list.map(c => c.k); for (let k = 1; k < LAST; k++) { const [x, y] = at(k); seg(here.includes(k), () => prop('chick', x, y - 6, .86, here.includes(k) ? (k % 2 ? .25 : -.25) : 0)) } X.forEach((x, i) => { seg(pos === i, () => { hero(o.hero, x, 214, pop && pos === i ? 'jump' : 'carry', .78); prop('cloth', x, 166 + (pop && pos === i ? 3 : 0), 1.02) }); seg(drop.some(d => d.x === x), () => prop('chick', x + 26, 212, .86, 2.6)) });
      seg(true, () => prop('nest', 332, 184, 1.05)); if (saved) seg(true, () => prop('chick', 332, 174, .8)); line([[80, 222], [356, 222]], 2) } };
  return self;
}
/* ---------- 玩法十：補橋。兩座橋各有兩個缺口，把木板移過去，讓小螃蟹平安通過 ---------- */
function bridgeGame(o, end) {
  const Y = [84, 158], GX = [4, 8], K = 12, px = k => 12 + k * 28, beat = o.easy ? 400 : 330, TOTAL = o.easy ? 8 : 10; let c = 0, r = 0, list = [], t = 0, acc = 0, last = 0, out = 0, safe = 0, lost = 0, wait = 1, busy = {}, wet = [], over = false;
  label('', ''); msg('把木板移到螃蟹前面的缺口');
  /* 螃蟹到缺口的時間要錯開，一塊木板才顧得過來 */
  const book = row => { const w = row ? GX.map(x => K - x) : GX, a = w.map(d => t + d); if (a.some(x => busy[x] || busy[x - 1] || busy[x + 1])) return false; a.forEach(x => busy[x] = 1); list.push({ row, k: row ? K : 0 }); return true };
  const self = { noRepeat: true, dpad: true, btn() {}, key(dx, dy) { if (over) return; if (dx) c = dx > 0 ? 1 : 0; if (dy) r = dy > 0 ? 1 : 0; o.note(500, .04, .04, 'square') }, tap(x, y) { if (over) return; c = x > 180 ? 1 : 0; r = y > 126 ? 1 : 0; o.note(500, .04, .04, 'square') }, state: () => ({ c, r, list, safe, lost, over, gaps: GX }),
    frame(now) { if (!last) last = now; acc += Math.min(200, now - last); last = now;
      while (acc > beat * rush(.55)) { acc -= beat * rush(.55); t++; if (over) continue; delete busy[t - 3]; wet = wet.filter(w => --w.n > 0); list.forEach(a => a.k += a.row ? -1 : 1);
        list = list.filter(a => { if (a.k < 0 || a.k > K) { safe++; add(10); o.note(880, .1, .06, 'square'); return false } const i = GX.indexOf(a.k); if (i < 0) return true; if (a.row === r && i === c) { o.note(620, .06, .05, 'square'); return true } lost++; wet.push({ row: a.row, i, n: 4 }); o.note(130, .3, .11, 'sawtooth'); msg('掉下去了！'); return false });
        if ((arc || out < TOTAL) && --wait <= 0) { const first = rnd(2); if (book(first) || book(1 - first)) { out++; wait = arc && pts > 150 ? 2 : 3 } }
        if (lost >= 3 || !arc && out >= TOTAL && !list.length) { over = true; setTimeout(() => { if (cur === self) end(lost >= 3 ? Math.min(3, Math.round(safe / TOTAL * 6)) : Math.round(safe / TOTAL * 6), `${safe} 隻螃蟹平安過橋`) }, 700) } }
      clear(); bar(1 - (out - list.length) / TOTAL); num(14, 8, safe % 100, .8); for (let i = 0; i < 3; i++) heart(304 + i * 20, 12, i >= lost);
      g.save(); g.fillStyle = '#7fb3c4'; g.globalAlpha = .8; g.beginPath(); g.moveTo(0, 206); for (let x = 0; x <= 360; x += 30) g.quadraticCurveTo(x + 7, 200 + Math.sin(now / 400 + x) * 2, x + 15, 206), g.quadraticCurveTo(x + 22, 212, x + 30, 206); g.lineTo(360, 230); g.lineTo(0, 230); g.fill(); g.restore();
      Y.forEach((y, row) => { let x0 = 0; [...GX.map(px), 999].forEach(x => { const a = x0, b = Math.min(360, x - 17); g.save(); g.fillStyle = tint[1]; g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.rect(a, y, b - a, 8); g.fill(); g.stroke(); g.restore(); for (let q = a + 14; q < b - 4; q += 16) line([[q, y + 1], [q, y + 7]], 1.2); x0 = x + 17 });
        GX.forEach((k, i) => { const on = r === row && c === i, x = px(k); seg(on, () => { hero(o.hero, x, y + 44, 'carry', .56, i); prop('plank', x, y + 4, .92) }); seg(wet.some(w => w.row === row && w.i === i), () => prop('splash', x + (row ? 0 : 16), 206, 1.1)) });
        for (let k = 0; k <= K; k++) seg(list.some(a => a.row === row && a.k === k), () => prop('crab', px(k), y - 9 - (k % 2 ? 2 : 0), .84, k % 2 ? .1 : -.1)) });
      seg(true, () => beast(o.beast, 180, 226 + Math.sin(now / 420) * 2, .62)) } };
  return self;
}
const GAMES = { dance: danceGame, block: blockGame, bounce: bounceGame, bridge: bridgeGame, catch: catchGame, drum: drumGame, fixed: fixedGame, moving: duelGame, climb: climbGame, sneak: sneakGame };
/* ---------- 玩法說明：開始前顯示，遊戲中留在畫面右邊或下方 ---------- */
const HELP = {
  dance: ['記舞步', '看牠跳一段舞，照著順序跳。每跳對一段造成 2 傷害。', ['先看牠跳，箭頭會指出方向。', '換你時，用十字鍵照順序按上、下、左、右。', '每一段會多一步。沒有倒數，慢慢想。', '跳錯會失去 1 顆心，牠會再跳一次給你看。']],
  block: ['格擋反擊', '擋住牠的攻擊，每擋一次就反擊，造成 1 傷害。', ['牠的武器會從上、中、下其中一路砍來。', '按十字鍵：「上」擋上面，「左」或「右」擋中間，「下」擋下面。', '也可以直接點畫面的上、中、下。', '牠有時會變招，看清楚再擋。沒擋到會失去 1 顆心。']],
  bounce: ['彈跳護送', '用布接住雛鳥，彈三次送進右邊的鳥巢。每送到 1 隻造成 1 傷害。', ['雛鳥會在三個位置落下，由左到右。', '按「左」「右」把布移到牠下面。', '沒接到會失去 1 顆心。']],
  bridge: ['補橋', '用木板補上缺口，讓小螃蟹平安過橋。通過越多，傷害越高。', ['兩座橋各有兩個缺口，木板只有一塊。', '用十字鍵把木板移到螃蟹前面的缺口，也可以直接點缺口。', '上面的橋往右走，下面的橋往左走。', '螃蟹掉下去會失去 1 顆心。']],
  catch: ['接東西', '接住牠丟過來的星星，接到越多，傷害越高。', ['牠站在左上角往右邊丟，丟得越遠，弧線越高。', '看弧線判斷會掉在哪裡，按「左」「右」去接。', '炸彈不要接，接到會失去 1 顆心。', '上方的橫條是剩餘時間。']],
  drum: ['打鼓', '跟著節奏敲鼓，打準越多，傷害越高。', ['圓點從上面落下，有左右兩排。', '圓點碰到橫線時，按同一邊的鼓。', '沒打準不會扣心。']],
  fixed: ['找出躲藏處', '找出牠佔住的兩格，每找到一格造成 3 傷害。', ['直接點一格就會丟飛鏢；也可以用十字鍵選格子，再按「丟飛鏢」。牠不會移動。', '沒打中時，格子上的數字是離牠幾格。', '左上角是剩餘飛鏢。']],
  moving: ['隱密躲藏', '怪物隱形了，猜出位置，用飛鏢打牠。', ['先用十字鍵（或直接點畫面）選一個地方，外框就是你選的位置。', '再按「走過去」或「丟飛鏢」，然後換牠行動。只能走到有閃爍箭頭的地方，飛鏢可以丟到任何地方。沒有倒數，慢慢想。', '下方的「腳步聲」提示你離牠多遠；閃爍的腳印是牠剛離開的地方。', '飛鏢命中造成 3 傷害。被牠的飛鏢打中，失去 1 顆心。', '走到同一處會遇到牠，雙方擲骰：你大，牠受 2 傷害；牠大，你失去 1 顆心；平手再擲。', '躲在草叢、樹頂、石燈籠，可以擋住飛鏢。', '左上角是剩餘次數，上方橫條是牠的血。']],
  climb: ['滾輪山道', '一路走到最上面敲鐘。', ['用十字鍵的「左」「右」走路，箭頭會指出方向：第一、三層往右，第二層往左。', '走到樓梯口，按「上」爬到上一層。', '滾輪滾到面前時按「跳」，讓它從腳下過去。', '被撞到會失去 1 顆心，並退後兩步。']],
  sneak: ['夜半搬星', '把右邊的 3 顆星星搬回左邊，每個造成 2 傷害。', ['一次搬一個，按「左」「右」走路。', '出現 Z：牠睡著了，可以走。出現「?」：牠快醒了，準備停下。', '出現「!」：牠睜開眼睛，這時移動會失去 1 顆心。', '上方的橫條是離天亮的時間。']]
};
const guide = o => { skin = o.beast >= 100 && SKIN[o.beast - 100] || {}; const [n, goal, how] = HELP[o.game].map(t => Array.isArray(t) ? t.map(said) : said(t)), list = [...how], pals = o.game === 'moving' && o.pals || [];
  /* 選一位同伴埋伏；預設最強的一位，也可以不派 */
  $('helpP').hidden = !pals.length; if (pals.length) { list.splice(5, 0, '開始後先選一個地方讓同伴埋伏，牠走到那裡就會受傷。'); o.trap = pals[0];
    const draw = () => { $('helpC').replaceChildren(...[...pals, null].map(p => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', o.trap === p); b.innerHTML = p ? `${cardSVG(p.t)}<span>${p.name}<br>${p.power} 傷害</span>` : '<span>不派同伴</span>'; b.onclick = () => { o.trap = p; draw(); }; return b })) }; draw() } $('helpT').textContent = n; $('helpG').textContent = goal; $('helpL').replaceChildren(...list.map(t => { const li = document.createElement('li'); li.textContent = t; return li })) };
const play = o => new Promise(ok => {
  setup(); $('lcd').hidden = false; document.body.classList.add('lcd'); guide(o); fit(); setPlace(o.place);
  const close = d => { cur = null; $('lcd').hidden = true; document.body.classList.remove('lcd'); ok(d) };
  /* 說明畫面：後面放一張靜止的遊戲畫面，按鈕按下才開始 */
  const intro = text => { cur = null; arc = false; $('dev').classList.add('idle'); GAMES[o.game]({ ...o, note() {} }, () => {}).frame(performance.now()); msg(text || '看完玩法，按「開始」'); $('devName').textContent = '學徒掌上機'; $('bGo').hidden = $('bTry').hidden = false; $('helpP').hidden = !(o.game === 'moving' && o.pals && o.pals.length); $('bGo').textContent = '開始'; $('lcd').scrollTop = 0; $('bGo').focus({ preventScroll: true }) };
  /* o.arcade：圖鑑裡單獨玩。結束後呼叫 o.arcade(分數) 記錄，回傳要顯示的文字；可以一直再玩，按「離開」才關閉 */
  const start = practice => {
    $('dev').classList.remove('idle'); $('devName').textContent = o.arcade ? '計分挑戰' : practice ? '練習中（不計分）' : '學徒掌上機'; $('bTry').hidden = !o.arcade; $('helpP').hidden = true; $('bGo').hidden = !practice; $('bGo').textContent = '結束練習，正式開始'; $('lcd').scrollTop = 0; let done = false; arc = !!o.arcade; pts = 0;
    const end = (d, s) => { if (done) return; done = true; const me = cur, got = pts; o.note(d > 3 || arc ? 784 : 392, .3, .08, 'square');
      if (o.arcade) { const say = o.arcade(got); msg(say); return void setTimeout(() => { if (cur === me) intro(say) }, 1300) }
      msg(`${s}，造成 ${d} 傷害`); setTimeout(() => { if (cur !== me) return; practice ? intro(`練習結束：造成 ${d} 傷害（不計分）`) : close(d) }, 1300) };
    const me = cur = GAMES[o.game](o, end); $('dev').classList.toggle('dp', !!me.dpad); if (document.activeElement) document.activeElement.blur(); fit(); const loop = () => { if (cur !== me) return; if (!done || me.key) me.frame(performance.now()); requestAnimationFrame(loop) }; requestAnimationFrame(loop) };
  $('bGo').onclick = () => start(false); $('bTry').onclick = () => { if (!o.arcade) return start(true); if (arc && pts) o.arcade(pts); close(0) }; /* 中途離開，分數也算 */ $('bTry').textContent = o.arcade ? '離開' : '先練習'; arc = false; if (o.arcade) { $('helpG').textContent = '計分挑戰：失誤 3 次就結束，分數越高速度越快。'; o.pals = null; const li = [...$('helpL').children]; li.forEach(x => { if (/橫條|不會扣心|左上角/.test(x.textContent)) x.remove() }); $('helpL').append(Object.assign(document.createElement('li'), { textContent: ({ catch: '漏接也算失誤。', drum: '漏掉鼓點算失誤，亂敲會扣 5 分。', fixed: '次數用完還沒找齊，算 1 次失誤。', moving: '次數用完還沒打敗牠，算 1 次失誤。' }[o.game] || '') + '上方的數字是分數。' })) } intro(o.arcade && o.best);
});
return { play, scene: i => SKIN[i] && SKIN[i].scene, stop() { cur = null; arc = false; document.body.classList.remove('lcd'); if ($('lcd')) $('lcd').hidden = true }, state: () => cur && cur.state() };
})();
