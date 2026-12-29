/* 隱藏卡：不上棋盤，達成條件才收進圖鑑。編號就是通關密碼裡的 h0～h35，順序不可更動。
   n 名稱、o 原名（小字）、s 星等、foe 是否為異獸、m 所屬地圖（空白＝鐘樓的秘密）、hint 解鎖條件、ok(p, x) 判斷
   p：玩家這一局的紀錄（cards 同伴、bells 敲鐘、fell 失足、used 用過的卡、lcd 用掌機打贏）；x：{ map, end, won, easy, long, has, b, f } */
{
const R = Rules, all = (id, k, x) => R.MAPS[id][k].every(i => x.has((k === 'foes' ? 'f' : 'b') + i));
const A = (n, img, s, hint, ok) => ({ n, img, s, hint, ok });
const MAPN = { sky: '天空鐘塔', land: '大地高塔', sea: '深海沉鐘', space: '星海鐘塔' };
/* 每張地圖三位同伴：敲鐘 → 獲勝 → 收齊同伴；兩隻異獸：收齊異獸、標準難度獲勝 */
const C = (m, k, n, o, img, s) => ({ n, o, img, s, m, hint: [`在${MAPN[m]}敲一次鐘`, `在${MAPN[m]}獲勝`, `收齊${MAPN[m]}的 6 位同伴`][k], ok: (p, x) => k === 0 ? x.map === m && p.bells > 0 : k === 1 ? x.map === m && x.end && x.won : all(m, 'beasts', x) });
const F = (m, k, n, o, img) => ({ n, o, img, s: 3, foe: 1, m, hint: [`收齊${MAPN[m]}的異獸`, `用標準難度在${MAPN[m]}獲勝`][k], ok: (p, x) => k === 0 ? all(m, 'foes', x) : x.map === m && x.end && x.won && !x.easy });
const HIDDEN = [
  A('星冠六角龍', 'axolotl', 1, '喚醒第一位同伴', (p, x) => x.b >= 1),
  A('透頂管眼魚', 'barreleye', 2, '圖鑑收藏 8 位同伴', (p, x) => x.b >= 8),
  A('星雲海龍', 'seadragon', 3, '圖鑑收藏 16 位同伴', (p, x) => x.b >= 16),
  A('王座公羊', 'throneram', 3, '贏得一局', (p, x) => x.end && x.won),
  A('藤縛猛虎', 'vinetiger', 3, '喚醒一位 3 星同伴', p => p.cards.some(t => R.BEASTS[t].stars === 3)),
  A('馱塔巨龜', 'tortoise', 3, '走完一局長局', (p, x) => x.end && x.long),
  A('蘑菇刺蝟', 'hedgehog', 1, '同一局失足 2 次', p => p.fell >= 2),
  A('發條犰狳', 'armadillo', 1, '同一局用掉 2 個道具', p => p.used >= 2),
  A('卷軸山貓', 'lynx', 2, '圖鑑收藏 9 隻異獸', (p, x) => x.f >= 9),
  A('冰環白鹿', 'stag', 2, '敲響一次大鐘', p => p.bells >= 1),
  A('斷鎖黑豹', 'panther', 3, '用掌機打倒一隻異獸', p => p.lcd >= 1),
  A('銜尾巨蛇', 'ouro', 2, '同一局敲鐘 2 次', p => p.bells >= 2),
  A('雙環天鵝', 'swan', 1, '同一局喚醒 3 位同伴', p => p.cards.length >= 3),
  A('傾泉白鷺', 'heron', 1, '帶著 2 位同伴一起敲鐘', p => p.pals >= 2),
  C('sky', 0, '雲紋山豹', '台灣雲豹', 'cloudleopard', 2), C('sky', 1, '碎光白蝶', '馬德拉大菜粉蝶', 'butterfly', 2), C('sky', 2, '琥珀巨蜓', '巨脈蜻蜓', 'meganeura', 3),
  C('land', 0, '蕨羽夜鸚', '鴞鸚鵡', 'kakapo', 1), C('land', 1, '燈瓦穿山', '中華穿山甲', 'pangolin', 1), C('land', 2, '懷島渡鳥', '渡渡鳥', 'dodo', 2),
  C('sea', 0, '江心劍魚', '白鱘', 'paddlefish', 2), C('sea', 1, '輪齒古鯊', '旋齒鯊', 'helicoprion', 3), C('sea', 2, '鐵面海將', '鄧氏魚', 'dunkle', 3),
  C('space', 0, '星穹甲獸', '雕齒獸', 'glyptodon', 3), C('space', 1, '弦月守螈', '笠頭螈', 'diplocaulus', 3), C('space', 2, '極光翼蜥', '沙洛維翼蜥', 'sharov', 3),
  F('sky', 0, '流星天狗', '天狗', 'foe-tiangou'), F('sky', 1, '雙首炎鵲', '鸓', 'foe-lei'),
  F('land', 0, '蒼角巨兕', '兕', 'foe-si'), F('land', 1, '鋸牙白駿', '駮', 'foe-bo'),
  { n: '九首毒沼蛇', o: '相柳', img: 'foe-xiangliu', s: 3, foe: 1, m: 'sea', hint: '在深海沉鐘同一局打倒 2 隻異獸', ok: (p, x) => x.map === 'sea' && p.cards.length >= 2 },
  F('sea', 0, '斷江蛟鱷', '蛟', 'foe-jiao'), F('sea', 1, '六足夢魚', '冉遺魚', 'foe-ranyi'),
  F('space', 0, '水晶白猿', '白猿', 'foe-baiyuan'), F('space', 1, '獨目星狸', '讙', 'foe-huan'),
  { n: '初曦鐘靈', o: '第一個聽見鐘聲的生命', img: 'foe-spirit', s: 0, final: 1, hint: '收齊所有異獸，牠才會從鐘裡走出來', story: '所有異獸都放下星火之後，牠才從鐘裡走出來。牠不是對手，是第一個聽見鐘聲的生命。蹄下開花的地方，就是新的早晨。',
    ok: (p, x) => [...Array(18).keys()].every(i => x.has('f' + i)) && HIDDEN.every((h, i) => !h.foe || x.has('h' + i)) }
];
let uid = 0; const D = 'M14 246 V96 C14 40 56 14 100 14 C144 14 186 40 186 96 V246z';
const TH = { pal: ['#2e1d35', '#8fb7c9', '#eef5f4', '#2e1d35', '#4a6f80'], foe: ['#1d2622', '#c08a4e', '#2d3a34', '#f1e3bf', '#d3b184'], end: ['#4a2c10', '#ffd45c', '#fff3cf', '#5a3208', '#9a6414'] };
/* 隱藏卡：同伴銀藍框、異獸赤銅框、最終獎勵金框 */
window.hidSVG = (i, open = true) => {
  const h = HIDDEN[i], [ink, rim, paper, tx, sub] = TH[h.final ? 'end' : h.foe ? 'foe' : 'pal'], id = 'h' + (++uid);
  return `<svg class="tarot" viewBox="0 0 200 300" role="img" aria-label="${open ? h.n : '尚未解鎖的隱藏卡'}"><defs><clipPath id="${id}"><path d="${D}"/></clipPath></defs>
<rect width="200" height="300" rx="14" fill="${ink}"/><rect x="6" y="6" width="188" height="288" rx="10" fill="${rim}"/><rect x="9" y="9" width="182" height="282" rx="8" fill="${paper}"/>
<g clip-path="url(#${id})">${open ? `<image href="img/${h.img}.webp" x="14" y="14" width="172" height="232" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="14" y="14" width="172" height="232" fill="${ink}"/><g fill="none" stroke="${rim}" stroke-width="2" opacity=".55"><circle cx="100" cy="126" r="58"/><circle cx="100" cy="126" r="50"/>${[...Array(12)].map((_, k) => { const a = k / 12 * Math.PI * 2; return `<path d="M${100 + Math.cos(a) * 50} ${126 + Math.sin(a) * 50}L${100 + Math.cos(a) * 58} ${126 + Math.sin(a) * 58}"/>` }).join('')}</g><text x="100" y="148" font-size="62" text-anchor="middle" fill="${rim}">？</text>`}</g><path d="${D}" fill="none" stroke="${ink}" stroke-width="7"/><path d="${D}" fill="none" stroke="${rim}" stroke-width="1.6"/>
<text x="100" y="270" font-size="20" text-anchor="middle" fill="${tx}">${open ? h.n : '？？？'}</text><text x="100" y="286" font-size="11.5" text-anchor="middle" fill="${sub}">${open ? h.o || '★'.repeat(h.s) : '隱藏卡'}</text></svg>`;
};
window.Hidden = {
  list: HIDDEN,
  CAP: 2, // 每人每局最多登場幾張；「初曦鐘靈」不受限
  /* 檢查這位玩家新達成的隱藏卡，回傳這次登場的編號（已收進圖鑑），p.hid 記這一局登場幾張。
     超過上限的先排隊。局中只登場剛達成的；終局把剩下的名額給排隊的卡，跟這張地圖有關的優先 */
  claim(p, c) {
    const who = p.name || '', x = { ...c, has: k => Dex.has(who, k), b: Dex.count(who, 'b'), f: Dex.count(who, 'f') }, me = { bells: 0, fell: 0, used: 0, lcd: 0, pals: 0, ...p }, first = l => [...l.filter(i => HIDDEN[i].m === c.map), ...l.filter(i => HIDDEN[i].m !== c.map)];
    const old = Dex.wait(who).filter(i => !x.has('h' + i)), fresh = HIDDEN.map((h, i) => i).filter(i => !HIDDEN[i].final && !x.has('h' + i) && !old.includes(i) && HIDDEN[i].ok(me, x));
    const line = c.end ? first([...fresh, ...old]) : first(fresh), got = line.slice(0, Math.max(0, this.CAP - (p.hid || 0)));
    p.hid = (p.hid || 0) + got.length; got.forEach(i => Dex.add(who, 'h' + i));
    if (fresh.length || old.length) Dex.setWait(who, [...old, ...fresh].filter(i => !got.includes(i)));
    HIDDEN.forEach((h, i) => { if (h.final && !x.has('h' + i) && h.ok(me, x)) { Dex.add(who, 'h' + i); got.push(i) } });
    return got;
  }
};
}
