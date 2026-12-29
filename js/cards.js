/* 同伴卡：全部用程式畫的 SVG，彩繪玻璃＋剪紙風。原創角色，取塔羅主題為靈感。 */
(function () {
/* 卡片圖：放在 img 資料夾，直式 688×928。順序同 rules.js 的 BEASTS；改成 '' 就用內建的彩繪玻璃圖 */
const IMAGES = ['star', 'rabbit', 'snail', 'owl', 'tower', 'lion', 'bat', 'falcon', 'raven', 'pegasus', 'fox', 'bear', 'elephant', 'windmill', 'seahorse', 'whale', 'ray', 'octopus', 'lighthouse', 'tardigrade', 'axolotl', 'barreleye', 'opabinia', 'seadragon', 'armillary', 'fungus', 'geode', 'golem'].map(n => `img/${n}.webp`);
const L = '#2e1d35'; let uid = 0;
const pt = (cx, cy, r, a) => `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
const star = (cx, cy, r, f, n = 5, k = .45, sw = 4) => `<polygon points="${[...Array(n * 2)].map((_, i) => pt(cx, cy, i % 2 ? r * k : r, i * Math.PI / n - Math.PI / 2)).join(' ')}" fill="${f}" stroke-width="${sw}"/>`;
const rays = (cx, cy, n, cols) => [...Array(n)].map((_, i) => `<polygon points="${cx},${cy} ${pt(cx, cy, 260, i / n * 6.283)} ${pt(cx, cy, 260, (i + 1) / n * 6.283)}" fill="${cols[i % cols.length]}" stroke-width="3"/>`).join('');
const gear = (cx, cy, r, f, n = 12) => { let p = []; for (let i = 0; i < n; i++) [[0, .82], [.2, 1], [.55, 1], [.75, .82]].forEach(([t, k]) => p.push(pt(cx, cy, r * k, (i + t) / n * 6.283))); return `<polygon points="${p.join(' ')}" fill="${f}"/>` };
const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${L}" stroke="none"/><circle cx="${x + r * .3}" cy="${y - r * .35}" r="${r * .32}" fill="#fff" stroke="none"/>`;
const c = (x, y, r, f, s = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${s}/>`, p = (d, f, s = '') => `<path d="${d}" fill="${f}" ${s}/>`;
const ART = [
  /* 星燈水母 */ () => rays(100, 105, 14, ['#2b5d86', '#3a78a0', '#24507a', '#4c8fae']) + star(38, 60, 13, '#ffd873') + star(163, 82, 10, '#ffd873') + star(150, 205, 8, '#ffeab0') + star(45, 190, 9, '#ffeab0')
    + [[62, 0], [82, 1], [100, 0], [118, 1], [138, 0]].map(([x, k]) => p(`M${x - 7} 138 q-12 24 0 44 t${k ? 2 : -4} 44 q14 -20 8 -44 t6 -44z`, k ? '#f7a6a0' : '#ffd3b8')).join('')
    + p('M44 142 C40 78 72 54 100 54 C128 54 160 78 156 142 Q142 154 128 142 Q114 154 100 142 Q86 154 72 142 Q58 154 44 142z', '#f58f7f') + p('M62 128 C60 92 80 70 100 68 C120 70 140 92 138 128z', '#ffe0a3') + star(100, 92, 18, '#fff6d8') + eye(80, 113, 5) + eye(120, 113, 5) + p('M94 116 q6 6 12 0', 'none', 'stroke-width="3"'),
  /* 齒輪兔 */ () => rays(100, 120, 12, ['#a8412f', '#c9573d', '#8f3230', '#dc7448']) + gear(100, 128, 82, '#f0b13c', 16) + c(100, 128, 58, '#ffe3a0')
    + p('M66 96 C48 60 50 30 62 24 C78 32 84 66 84 92z', '#fff4e2') + p('M134 96 C152 60 150 30 138 24 C122 32 116 66 116 92z', '#fff4e2') + p('M68 84 C60 60 60 44 64 38 C72 48 76 66 77 84z', '#f7a6a0', 'stroke-width="3"') + p('M132 84 C140 60 140 44 136 38 C128 48 124 66 123 84z', '#f7a6a0', 'stroke-width="3"')
    + p('M58 228 C56 184 78 168 100 168 C122 168 144 184 142 228z', '#2f6f8c') + p('M88 170 L100 184 L112 170 L118 186 L100 194 L82 186z', '#e9a42f', 'stroke-width="3"') + c(100, 130, 42, '#fff4e2') + `<rect x="74" y="62" width="52" height="32" rx="3" fill="#3f8a86"/><rect x="62" y="90" width="76" height="10" rx="5" fill="#3f8a86"/><rect x="74" y="80" width="52" height="9" fill="#f0b13c" stroke-width="3"/>`
    + eye(85, 126, 6) + eye(115, 126, 6) + p('M95 140 h10 l-5 6z', '#e8735f', 'stroke-width="3"') + c(76, 142, 6, '#f7b3a2', 'stroke="none"') + c(124, 142, 6, '#f7b3a2', 'stroke="none"') + p('M140 196 L170 150', 'none', 'stroke-width="7"') + star(172, 146, 14, '#fff6d8'),
  /* 提燈蝸牛 */ () => rays(152, 92, 14, ['#3e5f4a', '#54795a', '#345246', '#6b8f63']) + c(152, 92, 40, '#ffe9a8') + c(152, 92, 26, '#fff8dc', 'stroke-width="3"') + p('M10 236 Q60 212 110 224 T200 216 V260 H0z', '#2f4a3f')
    + p('M26 222 C24 208 40 204 60 204 H120 C132 204 130 176 134 158 C138 146 156 146 160 160 C164 186 158 222 132 222z', '#f3d9a6') + c(80, 156, 54, '#d8803c') + c(80, 158, 40, '#f0a94c') + c(82, 160, 27, '#d8803c') + c(84, 162, 14, '#ffe0a3')
    + p('M140 154 L130 128', 'none', 'stroke-width="5"') + p('M152 152 L156 130', 'none', 'stroke-width="5"') + c(129, 126, 6, '#f3d9a6') + eye(144, 168, 5) + eye(156, 170, 4) + p('M146 180 q6 5 10 0', 'none', 'stroke-width="3"') + p('M156 130 Q170 112 152 104', 'none', 'stroke-width="4"')
    + `<rect x="140" y="78" width="24" height="28" rx="4" fill="#ffb84a"/>` + p('M136 80 L152 64 L168 80z', '#b5523b') + star(152, 93, 8, '#fff6d8', 4, .4, 2),
  /* 月影貓頭鷹 */ () => rays(100, 90, 16, ['#3c2f6b', '#4d3f86', '#312659', '#6553a0']) + c(100, 96, 68, '#ffe9b8') + p('M100 28 A68 68 0 0 1 100 164 A84 84 0 0 0 100 28z', '#f3c56a') + star(28, 58, 8, '#ffe9b8') + star(174, 176, 9, '#ffe9b8')
    + p('M52 132 C22 150 22 200 44 222 C58 206 64 180 66 160z', '#5b4694') + p('M148 132 C178 150 178 200 156 222 C142 206 136 180 134 160z', '#5b4694') + p('M56 100 L50 70 L76 86 Q100 78 124 86 L150 70 L144 100 C158 150 146 216 100 224 C54 216 42 150 56 100z', '#8466b8')
    + p('M72 156 Q100 140 128 156 C130 190 118 210 100 212 C82 210 70 190 72 156z', '#e7cfe8') + [[88, 170], [112, 170], [100, 186]].map(([x, y]) => p(`M${x - 9} ${y} q9 12 18 0`, 'none', 'stroke-width="3"')).join('')
    + c(79, 118, 21, '#fff1cf') + c(121, 118, 21, '#fff1cf') + c(79, 118, 12, '#f0b13c', 'stroke-width="3"') + c(121, 118, 12, '#f0b13c', 'stroke-width="3"') + eye(79, 118, 7) + eye(121, 118, 7) + p('M93 130 h14 l-7 14z', '#f08a3d') + p('M20 226 H180', 'none', 'stroke-width="9"') + p('M86 214 v12 M114 214 v12', 'none', 'stroke-width="6"'),
  /* 鐘塔石像 */ () => rays(100, 120, 12, ['#3b4a63', '#4d5f7a', '#2f3b52', '#66788f']) + p('M168 24 L140 74 H158 L136 116 L184 62 H164 L186 24z', '#ffd45c') + p('M50 122 C16 96 10 128 14 158 C28 148 34 158 52 160z', '#8b6f86') + p('M150 122 C184 96 190 128 186 158 C172 148 166 158 148 160z', '#8b6f86')
    + p('M44 230 L52 92 H148 L156 230z', '#b9a7b6') + p('M42 92 V62 H62 V76 H78 V62 H98 V76 H104 V62 H122 V76 H138 V62 H158 V92z', '#d5c3c9') + p('M52 92 H100 V230 H44z', '#cbb9c2', 'stroke-width="3"')
    + c(100, 128, 30, '#f0b13c') + c(100, 128, 22, '#fff4d8', 'stroke-width="3"') + p('M100 128 V112 M100 128 L111 134', 'none', 'stroke-width="5"') + p('M58 170 L84 178 L62 188z', '#ffb84a') + p('M142 170 L116 178 L138 188z', '#ffb84a')
    + p('M68 202 H132 L126 222 L116 210 L108 222 L100 210 L92 222 L84 210 L74 222z', '#5a3d52') + p('M52 160 h18 M130 160 h20 M48 206 h14 M140 200 h14', 'none', 'stroke-width="3"'),
  /* 太陽鼓獅 */ () => rays(100, 112, 16, ['#e8913a', '#f2ab4a', '#d87a34', '#f7c465']) + `<polygon points="${[...Array(32)].map((_, i) => pt(100, 112, i % 2 ? 66 : 88, i / 32 * 6.283)).join(' ')}" fill="#c9492f"/>` + c(100, 112, 60, '#f0782f') + [...Array(12)].map((_, i) => { const a = i / 12 * 6.283; return c(100 + Math.cos(a) * 52, 112 + Math.sin(a) * 52, 11, i % 2 ? '#ffd45c' : '#f7a13b', 'stroke-width="3"') }).join('')
    + c(66, 76, 14, '#f7c465') + c(134, 76, 14, '#f7c465') + c(100, 112, 42, '#ffe0a0') + eye(84, 106, 6) + eye(116, 106, 6) + p('M90 118 h20 l-10 10z', '#a5402f', 'stroke-width="3"') + p('M100 128 v5 q-10 10 -17 1 M100 133 q10 10 17 1', 'none', 'stroke-width="3.5"')
    + p('M54 184 V222 Q100 244 146 222 V184z', '#2f7f94') + p('M54 188 L77 230 L100 190 L123 230 L146 188', 'none', 'stroke-width="4"') + `<ellipse cx="100" cy="184" rx="46" ry="14" fill="#fff4d8"/>` + p('M30 214 L78 180 M170 214 L122 180', 'none', 'stroke-width="7"') + c(79, 180, 7, '#ffd45c') + c(121, 180, 7, '#ffd45c')
];
/* 對手卡：深色青銅框，新名字為主，山海經原名只用小字 */
window.foeSVG = f => {
  const id = 'w' + (++uid), A = 'M14 246 V96 C14 40 56 14 100 14 C144 14 186 40 186 96 V246z', D = '#1d2622', G = '#6f8f7c';
  return `<svg class="tarot" viewBox="0 0 200 300" role="img" aria-label="${f.name}，${f.origin}"><defs><clipPath id="${id}"><path d="${A}"/></clipPath></defs>
<rect width="200" height="300" rx="14" fill="${D}"/><rect x="6" y="6" width="188" height="288" rx="10" fill="${G}"/><rect x="9" y="9" width="182" height="282" rx="8" fill="#2d3a34"/>
<g clip-path="url(#${id})"><image href="${f.img}" x="14" y="14" width="172" height="232" preserveAspectRatio="xMidYMid slice"/></g><path d="${A}" fill="none" stroke="${D}" stroke-width="7"/><path d="${A}" fill="none" stroke="${G}" stroke-width="1.4"/>
<text x="100" y="270" font-size="20" text-anchor="middle" fill="#f1e3bf">${f.name}</text><text x="100" y="286" font-size="11.5" text-anchor="middle" fill="#a9c2b0">${f.origin}</text></svg>`;
};
/* 先載入圖片，戰鬥時卡片才不會閃一下 */
addEventListener('load', () => [...IMAGES, ...Rules.FOES.map(f => f.img)].forEach(u => { if (u) new Image().src = u }));
window.cardSVG = t => {
  const b = Rules.BEASTS[t], id = 'w' + (++uid);
  return `<svg class="tarot" viewBox="0 0 200 300" role="img" aria-label="${b.name}，${b.stars} 顆星"><defs><clipPath id="${id}"><path d="M14 246 V96 C14 40 56 14 100 14 C144 14 186 40 186 96 V246z"/></clipPath></defs>
<rect width="200" height="300" rx="14" fill="${L}"/><rect x="6" y="6" width="188" height="288" rx="10" fill="#e9b65a"/><rect x="9" y="9" width="182" height="282" rx="8" fill="#f7e3bb"/>
<g clip-path="url(#${id})" stroke="${L}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${IMAGES[t] ? `<image href="${IMAGES[t]}" x="14" y="14" width="172" height="232" preserveAspectRatio="xMidYMid slice"/>` : ART[t]()}</g><path d="M14 246 V96 C14 40 56 14 100 14 C144 14 186 40 186 96 V246z" fill="none" stroke="${L}" stroke-width="7"/>
<text x="18" y="286" font-size="12" fill="${L}">${b.num}</text>
<text x="100" y="270" font-size="20" text-anchor="middle" fill="${L}">${b.name}</text><g stroke="${L}" stroke-linejoin="round">${[...Array(b.stars)].map((_, i) => star(100 + (i - (b.stars - 1) / 2) * 18, 282, 7, '#e39a16', 5, .45, 1.5)).join('')}</g></svg>`;
};
})();
