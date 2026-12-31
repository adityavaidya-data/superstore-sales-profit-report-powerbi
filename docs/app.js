{
const $ = id => document.getElementById(id), fmt = n => Math.round(n).toLocaleString('en-US');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const DATA = LINES, N = DATA.n, BG = [6 / 255, 18 / 255, 21 / 255], LAND = [.35, .55, .56], COL = [[.27, .88, .70], [1, .42, .30], [.40, .55, .56], [.96, .97, .92]];
let X, Y, sales, profit, month, disc, sub, state, cat;
const unpack = b => { let p = 0; const t = (T, n) => { const o = new T(b.slice(p, p + n * T.BYTES_PER_ELEMENT)); p += n * T.BYTES_PER_ELEMENT; return o; };
  X = t(Int16Array, N); Y = t(Int16Array, N); sales = t(Uint32Array, N); profit = t(Int32Array, N); month = t(Uint8Array, N); disc = t(Uint8Array, N); sub = t(Uint8Array, N); state = t(Uint8Array, N); cat = t(Uint8Array, N); };
const pct = i => DATA.levels[disc[i]], isLoss = i => profit[i] < 0 ? 1 : 0, money = v => (v < 0 ? '-$' : '$') + fmt(Math.abs(v) / 1000) + 'K';
const ADVICE = [
  ['Stop discounts at 20%', 'Up to 20% off, few items lose money. Above that, nearly all of them do.', 97, 'Lose money, above 20% off', 6, 'Lose money, up to 20% off'],
  ['Start with ten states', 'Texas, Ohio, Pennsylvania, Illinois and six others give 95% of the big discounts, and all ten lose money.', 31, 'Lose money, in the ten states', 3, 'Lose money, everywhere else'],
  ['Price tables again', 'Tables sell $208K and still lose $18K. Up to 20% off they earn $13K.', 63, 'Tables sold at a loss', 19, 'All items sold at a loss'],
];

/* the discount limit, replayed on every line */
const STOPS = [0, 10, 20, 30, 40, 50, 80];
function replay() {
  const cap = STOPS[+$('cap').value], buy = [0, 0, 0], was = [0, 0, 0]; let lost = 0, hit = 0;
  for (let i = 0; i < N; i++) { const d = pct(i), p = profit[i] / 100, c = cat[i]; was[c] += p; if (d > cap) { hit++; buy[c] += p + sales[i] / 100 * ((1 - cap / 100) / (1 - d / 100) - 1); } else { buy[c] += p; lost += p; } }
  const now = was[0] + was[1] + was[2], best = buy[0] + buy[1] + buy[2];
  $('capv').textContent = cap === 80 ? 'no limit' : cap + '%'; $('cap').setAttribute('aria-valuetext', $('capv').textContent);
  $('pct').textContent = '$' + Math.round((cap === 80 ? now : lost) / 1000) + 'K';
  $('say').textContent = cap === 80 ? 'is the profit today, with discounts of up to 80%.' : `profit if the ${fmt(hit)} items above the limit are not sold at all. Today it is $${Math.round(now / 1000)}K. If customers still buy them at ${cap}% off, it is $${Math.round(best / 1000)}K.`;
  $('modes').innerHTML || ($('modes').innerHTML = '<p class="cap2">Profit if customers still buy at the limit</p>' + DATA.cats.map(m => `<div class="m"><span>${m}</span><div><i></i><u></u></div><b></b></div>`).join(''));
  const top = Math.max(300000, ...buy) * 1.02; [...$('modes').querySelectorAll('.m')].forEach((e, k) => { e.querySelector('i').style.width = Math.max(0, buy[k] / top * 100) + '%'; e.querySelector('u').style.left = was[k] / top * 100 + '%'; e.querySelector('b').textContent = '$' + Math.round(buy[k] / 1000) + 'K'; });
}
const QUERIES = [
 {
  "tab": "Discount",
  "sql": "SELECT\n    ROUND(discount * 100, 0) AS discount_pct,\n    COUNT(*) AS order_lines,\n    ROUND(SUM(sales), 0) AS sales,\n    ROUND(SUM(profit), 0) AS profit,\n    ROUND(AVG(is_loss) * 100, 1) AS lines_at_a_loss_pct\nFROM v_lines\nGROUP BY discount_pct\nORDER BY discount_pct;",
  "head": [
   "Discount",
   "Items sold",
   "Profit",
   "At a loss"
  ],
  "rows": [
   [
    "0%",
    "4,924",
    "326,683",
    "0.0%"
   ],
   [
    "10%",
    "96",
    "9,100",
    "4.2%"
   ],
   [
    "15%",
    "52",
    "1,419",
    "32.7%"
   ],
   [
    "20%",
    "3,706",
    "91,080",
    "13.8%"
   ],
   [
    "30%",
    "229",
    "-10,501",
    "91.7%"
   ],
   [
    "32%",
    "27",
    "-2,391",
    "100.0%"
   ],
   [
    "40%",
    "207",
    "-23,086",
    "87.4%"
   ],
   [
    "45%",
    "11",
    "-2,493",
    "100.0%"
   ],
   [
    "50%",
    "66",
    "-20,506",
    "100.0%"
   ],
   [
    "60%",
    "149",
    "-6,164",
    "100.0%"
   ],
   [
    "70%",
    "424",
    "-40,301",
    "100.0%"
   ],
   [
    "80%",
    "301",
    "-30,565",
    "100.0%"
   ]
  ]
 },
 {
  "tab": "20% limit",
  "sql": "SELECT\n    ROUND(SUM(profit), 0) AS profit_now,\n    ROUND(SUM(IF(is_big_discount, 0, profit)), 0) AS profit_if_sales_are_lost,\n    ROUND(SUM(IF(is_big_discount,\n        profit + sales * (0.80 / (1 - discount) - 1),\n        profit)), 0) AS profit_if_they_still_buy\nFROM v_lines;",
  "head": [
   "Profit now",
   "If sales are lost",
   "If they still buy"
  ],
  "rows": [
   [
    "292,273",
    "428,282",
    "512,448"
   ]
  ]
 },
 {
  "tab": "States",
  "sql": "SELECT\n    state,\n    ROUND(SUM(sales), 0) AS sales,\n    ROUND(SUM(profit), 0) AS profit,\n    SUM(is_big_discount) AS big_discount_lines,\n    ROUND(AVG(is_big_discount) * 100, 1) AS big_discount_pct\nFROM v_lines\nGROUP BY state\nORDER BY SUM(profit)\nLIMIT 10;",
  "head": [
   "State",
   "Sales",
   "Profit",
   "Above 20% off"
  ],
  "rows": [
   [
    "Texas",
    "170,188",
    "-25,729",
    "415"
   ],
   [
    "Ohio",
    "77,977",
    "-16,959",
    "178"
   ],
   [
    "Pennsylvania",
    "116,512",
    "-15,560",
    "233"
   ],
   [
    "Illinois",
    "80,166",
    "-12,608",
    "228"
   ],
   [
    "North Carolina",
    "55,603",
    "-7,491",
    "48"
   ],
   [
    "Colorado",
    "32,108",
    "-6,528",
    "44"
   ],
   [
    "Tennessee",
    "30,662",
    "-5,342",
    "39"
   ],
   [
    "Arizona",
    "35,282",
    "-3,428",
    "50"
   ],
   [
    "Florida",
    "89,474",
    "-3,399",
    "84"
   ],
   [
    "Oregon",
    "17,431",
    "-1,190",
    "24"
   ]
  ]
 },
 {
  "tab": "Products",
  "sql": "SELECT\n    sub_category,\n    ROUND(SUM(sales), 0) AS sales,\n    ROUND(SUM(profit), 0) AS profit,\n    ROUND(SUM(IF(is_big_discount, 0, profit)), 0) AS profit_up_to_20,\n    ROUND(SUM(IF(is_big_discount, profit, 0)), 0) AS profit_above_20\nFROM v_lines\nGROUP BY sub_category\nORDER BY SUM(profit);",
  "head": [
   "Product group",
   "Profit",
   "Up to 20% off",
   "Above 20% off"
  ],
  "rows": [
   [
    "Tables",
    "-17,753",
    "13,037",
    "-30,790"
   ],
   [
    "Bookcases",
    "-3,632",
    "7,663",
    "-11,295"
   ],
   [
    "Supplies",
    "-1,171",
    "-1,171",
    "0"
   ],
   [
    "Fasteners",
    "2,429",
    "2,429",
    "0"
   ],
   [
    "Machines",
    "3,462",
    "33,017",
    "-29,555"
   ],
   [
    "Labels",
    "5,573",
    "5,604",
    "-31"
   ],
   [
    "Art",
    "6,653",
    "6,677",
    "-24"
   ],
   [
    "Envelopes",
    "6,988",
    "6,988",
    "0"
   ],
   [
    "Furnishings",
    "13,856",
    "19,990",
    "-6,134"
   ],
   [
    "Appliances",
    "18,329",
    "26,959",
    "-8,630"
   ],
   [
    "Storage",
    "21,285",
    "21,338",
    "-53"
   ],
   [
    "Chairs",
    "27,236",
    "33,961",
    "-6,725"
   ],
   [
    "Binders",
    "31,426",
    "69,988",
    "-38,562"
   ],
   [
    "Paper",
    "34,512",
    "34,518",
    "-6"
   ],
   [
    "Accessories",
    "41,937",
    "41,937",
    "0"
   ],
   [
    "Phones",
    "45,051",
    "51,437",
    "-6,386"
   ],
   [
    "Copiers",
    "56,094",
    "53,911",
    "2,183"
   ]
  ]
 }
];

/* ---------- queries and advice ---------- */
$('adv').innerHTML = ADVICE.map(a => `<div><div class="two"><div class="b"><i style="--v:${a[2] * .75}%"></i>${a[2]}%<small>${a[3]}</small></div><div><i style="--v:${a[4] * .75}%"></i>${a[4]}%<small>${a[5]}</small></div></div><h3>${a[0]}</h3><p>${a[1]}</p></div>`).join('');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paint = s => esc(s).replace(/('[^']*')|\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|OVER|WITH|AS|CASE|WHEN|THEN|ELSE|END|DESC|IN|IF|AVG|SUM|MAX|COUNT|DISTINCT|GREATEST|JOIN|LIMIT|ROUND|LAG|ROW_NUMBER|YEAR)\b/g, (m, a) => `<span class="${a ? 'st' : 'kw'}">${m}</span>`);
let cur = 0;
const showQ = i => { cur = i; $('q').innerHTML = paint(QUERIES[i].sql); $('copy').textContent = 'Copy query';
  $('res').innerHTML = `<thead><tr>${QUERIES[i].head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${QUERIES[i].rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
$('tabs').innerHTML = QUERIES.map((q, i) => `<button type="button" data-i="${i}">${q.tab}</button>`).join('');
$('tabs').onclick = e => e.target.dataset.i && showQ(+e.target.dataset.i); showQ(0);
$('copy').onclick = () => navigator.clipboard.writeText(QUERIES[cur].sql).then(() => $('copy').textContent = 'Copied', () => $('copy').textContent = 'Select the text to copy');

/* ---------- layout helpers ---------- */
const stage = $('stage'), lab = $('lab'), gl = $('gl').getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let W, H, box, big, rnd, rn2;
const size = () => { W = stage.clientWidth; H = stage.clientHeight; big = W > 820; box = big ? { x: W * .43, y: H * .1, w: W * .52, h: H * .78 } : { x: 18, y: 34, w: W - 36, h: H * .42 }; };
const L = (x, y, html, c = '', t = 'translate(-50%,0)') => `<span class="${c}" style="left:${x}px;top:${y}px;transform:${t}">${html}</span>`;
const line = (x1, y1, x2, y2) => `<i style="left:${x1}px;top:${y1}px;width:${Math.hypot(x2 - x1, y2 - y1)}px;transform:rotate(${Math.atan2(y2 - y1, x2 - x1)}rad)"></i>`;
const dot = (w, h, n) => Math.max(1.6, Math.min(8, Math.sqrt(w * h / Math.max(1, n)) * .74));
const pick = f => { const o = []; for (let i = 0; i < N; i++) if (f(i)) o.push(i); return o; };
const groups = (n, f) => { const g = Array.from({ length: n }, () => []); for (let i = 0; i < N; i++) { const k = f(i); if (k >= 0) g[k].push(i); } return g; };
/* a still scene keeps the place, colour, size and strength of every point */
const still = build => ({ build() { this.X = new Float32Array(N); this.Y = new Float32Array(N); this.C = new Uint8Array(N); this.S = new Float32Array(N); this.A = new Float32Array(N); return build.call(this); },
  at(i, o) { o.x = this.X[i]; o.y = this.Y[i]; o.c = COL[this.C[i]]; o.a = this.A[i]; o.s = this.S[i]; } });
/* spread the given points evenly over a block, from the bottom up */
const block = (s, ids, x, y, w, h, c, a = .95) => { const n = ids.length; if (!n || w <= 0 || h <= 0) return; const cols = Math.max(1, Math.round(Math.sqrt(n * w / h))), rows = Math.ceil(n / cols), z = dot(w, h, n);
  for (let k = 0; k < n; k++) { const i = ids[k]; s.X[i] = x + (k % cols + .5 + (rnd[i] - .5) * .55) * w / cols; s.Y[i] = y + h - ((k / cols | 0) + .5 + (rn2[i] - .5) * .55) * h / rows; s.C[i] = c; s.A[i] = a; s.S[i] = z; } };

/* ---------- scenes ---------- */
const cam = { r: 0 }, tilt = 1.02;
const flat = () => { const bx = big ? { x: W * .43, y: H * .12, w: W * .54, h: H * .74 } : { x: 10, y: 34, w: W - 20, h: H * .42 }, k = Math.min(bx.w / 860, bx.h / 520); return { k, x: bx.x + bx.w / 2 - 70 * k, y: bx.y + bx.h / 2 + 40 * k }; };
const TEN = ['Texas', 'Ohio', 'Pennsylvania', 'Illinois', 'North Carolina', 'Colorado', 'Tennessee', 'Arizona', 'Florida', 'Oregon'];
const scenes = [
  { landA: .55, build() { this.k = big ? Math.min(W * .56 / 860, H * .95 / 560) : (W - 6) / 900; this.cx = big ? W * .69 : W / 2; this.cy = big ? H * .60 : H * .29; return big ? L(this.cx, H * .1, 'Up: sold at a profit', 'so') + L(this.cx, H - 58, 'Down: sold at a loss', 'hot') : ''; },
    tick(time) { cam.r = calm ? .1 : Math.sin(time * .16) * .34; this.s = Math.sin(cam.r); this.c = Math.cos(cam.r); },
    map(x, y, o, h = 0) { x -= 70; y += 46; const u = x * this.c - y * this.s, v = x * this.s + y * this.c, z = 1 + v * .00062; o.x = this.cx + u * this.k * z; o.y = this.cy + (v * Math.cos(tilt) - h) * this.k * z; },
    at(i, o, time) { const u = (time * (.10 + .08 * rn2[i]) + rnd[i] * 9) % 1, p = profit[i] / 100, h = Math.sign(p) * Math.log1p(Math.abs(p) / 6) * 46, e = 1 - (1 - u) * (1 - u); this.map(X[i] + (rnd[i] - .5) * 9, Y[i] + (rn2[i] - .5) * 9, o, h * e); o.c = COL[isLoss(i)]; o.a = Math.min(1, Math.sin(u * Math.PI) * 2.4) * .92; o.s = (big ? 2.5 : 1.8) + (Math.abs(p) > 200 ? 1.4 : 0); } },
  still(function () { const g = groups(48, i => month[i]), t = g.map(v => v.reduce((q, i) => q + sales[i], 0) / 100), mx = Math.max(...t), gap = big ? 16 : 7, w = (box.w - gap * 3) / 48, b0 = box.y + box.h - 34, h = box.h - 84; let s = '';
    g.forEach((ids, k) => { const x = box.x + w * k + gap * (k / 12 | 0), hh = h * t[k] / mx, l = ids.filter(isLoss), p = ids.filter(i => !isLoss(i)), f = p.length / ids.length; block(this, p, x, b0 - hh * f, w * .84, hh * f, 0); block(this, l, x, b0 - hh, w * .84, hh * (1 - f), 1); });
    for (let y = 0; y < 4; y++) { const x = box.x + y * (w * 12 + gap) + w * 6, v = t.slice(y * 12, y * 12 + 12).reduce((p, q) => p + q, 0); s += L(x, b0 + 8, `<b>$${Math.round(v / 1000)}K</b>${2023 + y}`); } return s; }),
  still(function () { const lv = DATA.levels, g = groups(lv.length, i => disc[i]), w = box.w / lv.length, b0 = box.y + box.h - 52, h = box.h - 96; let s = '';
    g.forEach((ids, k) => { const x = box.x + w * k, cw = w * .84, p = ids.filter(i => !isLoss(i)), l = ids.filter(isLoss), f = p.length / ids.length; block(this, p, x, b0 - h * f, cw, h * f, 0); block(this, l, x, b0 - h, cw, h * (1 - f) - (f ? 3 : 0), 1); if (ids.length < 40) for (const i of ids) this.S[i] = Math.min(this.S[i], 6);
      s += L(x + cw / 2, b0 - h - 26, `<strong>${Math.round((1 - f) * 100)}${big ? '%' : ''}</strong>`, k > 3 ? 'hot' : '') + L(x + cw / 2, b0 + 6, lv[k] + (big ? '%' : ''), 'ax'); });
    const x = box.x + w * 4 - w * .08; return s + line(x, b0 - h - 34, x, b0 + 26) + L(box.x + box.w / 2, b0 + 30, big ? 'Discount given. Numbers on top: share sold at a loss' : 'Discount in %. On top: % sold at a loss', 'ax'); }),
  still(function () { const lo = pick(i => pct(i) <= 20), hi = pick(i => pct(i) > 20), v = f => f.reduce((q, i) => q + profit[i], 0) / 100, A1 = v(lo), B1 = -v(hi), b0 = box.y + box.h - 48, h = box.h - 96, w = box.w * .40, x2 = box.x + box.w * .56, hb = h * B1 / A1;
    block(this, lo, box.x, b0 - h, w, h, 0); block(this, hi, x2, b0 - h, w, hb, 1); const y = b0 - h + hb;
    return L(box.x + w / 2, b0 - h - 34, `<b>$${Math.round(A1 / 1000)}K earned</b>`, 'so') + L(box.x + w / 2, b0 + 8, 'Up to 20% off') + L(x2 + w / 2, b0 - h - 34, `<b>$${Math.round(B1 / 1000)}K lost</b>`, 'hot') + L(x2 + w / 2, y + 8, 'More than 20% off') + line(box.x - 8, y, x2 + w, y) + L(x2 + w / 2, y + (b0 - y) / 2, `<b>$${Math.round((A1 - B1) / 1000)}K</b>What is left`, ''); }),
  { ...still(function () { const m = this.m = flat(); let s = ''; const st = DATA.states, big20 = i => pct(i) > 20;
      for (let i = 0; i < N; i++) { const h = big20(i); const r = Math.sqrt(rnd[i]) * (h ? 13 : 6), an = rn2[i] * 6.2832; this.X[i] = m.x + (X[i] + Math.cos(an) * r) * m.k; this.Y[i] = m.y + (Y[i] + Math.sin(an) * r) * m.k; this.C[i] = h ? 1 : 2; this.A[i] = h ? .95 : .42; this.S[i] = h ? (big ? 3.4 : 2.2) : (big ? 2 : 1.4); }
      TEN.forEach(n => { const k = st.indexOf(n), v = pick(i => state[i] === k), t = v.reduce((q, i) => q + profit[i], 0) / 100, av = A => v.reduce((q, i) => q + A[i], 0) / v.length; const o = { Texas: [-6, 50], Illinois: [-62, -30], Ohio: [-14, -74], Pennsylvania: [2, -48], 'North Carolina': [74, 10], Tennessee: [-40, 18], Florida: [54, -6], Colorado: [0, -40], Arizona: [-8, 22], Oregon: [0, -40] }[n]; if (big || 'Texas Illinois Florida Colorado'.includes(n)) s += L(m.x + (av(X) + o[0]) * m.k, m.y + (av(Y) + o[1]) * m.k, `${n} <strong>${money(t)}</strong>`, 'tag'); }); return s; }), landA: .8, map(x, y, o) { const m = this.m; o.x = m.x + x * m.k; o.y = m.y + y * m.k; } },
  still(function () { const T = DATA.subs.indexOf('Tables'), lo = pick(i => sub[i] === T && pct(i) <= 20), hi = pick(i => sub[i] === T && pct(i) > 20), v = f => f.reduce((q, i) => q + profit[i], 0) / 100, A1 = v(lo), B1 = -v(hi), mid = box.y + box.h * .36, k = (box.h * .36 - 44) / A1, w = box.w * .36, x2 = box.x + box.w * .56;
    for (let i = 0; i < N; i++) { this.X[i] = W * (big ? .40 + .6 * rnd[i] : rnd[i]); this.Y[i] = H * rn2[i]; this.A[i] = .10; this.S[i] = 1.6; this.C[i] = 2; }
    const hb = Math.min(B1 * k, box.y + box.h - mid - 46); block(this, lo, box.x + box.w * .05, mid - A1 * k, w, A1 * k - 3, 0); block(this, hi, x2, mid + 3, w, hb, 1);
    return line(box.x, mid, box.x + box.w, mid) + L(box.x + box.w * .05 + w / 2, mid - A1 * k - 34, `<b>$${Math.round(A1 / 1000)}K earned</b>`, 'so') + L(box.x + box.w * .05 + w / 2, mid + 10, `${lo.length} sales, up to 20% off`) + L(x2 + w / 2, mid + hb + 10, `<b>$${Math.round(B1 / 1000)}K lost</b>`, 'hot') + L(x2 + w / 2, mid - 30, `${hi.length} sales, more than 20% off`); }),
];

/* ---------- drawing ---------- */
let prog, U = {}, buf, D, now = -1, prev = 0, t0 = 0, sceneT = 0, NL, land;
function start() {
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;attribute vec4 c;attribute float s;uniform vec2 res;uniform float dpr;varying vec4 v;varying float z;void main(){gl_Position=vec4(p/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=s*dpr;z=s*dpr;v=c;}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 v;varying float z;void main(){float d=length(gl_PointCoord-.5);float a=v.a*(z>2.5?smoothstep(.5,.36,d):1.);gl_FragColor=vec4(v.rgb*a,a);}'));
  gl.linkProgram(prog); gl.useProgram(prog); U.res = gl.getUniformLocation(prog, 'res'); U.dpr = gl.getUniformLocation(prog, 'dpr');
  NL = land.length / 2; D = new Float32Array((N * 2 + NL) * 7); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);
  [['p', 2, 0], ['c', 4, 8], ['s', 1, 24]].forEach(a => { const l = gl.getAttribLocation(prog, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 28, a[2]); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(BG[0], BG[1], BG[2], 1);
}
function go(s, jump) {
  if (s === now && !jump) return; prev = jump || now < 0 ? s : now; now = s; t0 = performance.now() - (jump ? 5000 : 0); const html = scenes[s].build();
  sceneT = performance.now() + (jump ? 0 : 900); lab.style.opacity = 0; $('clock').style.opacity = scenes[s].clock ? 1 : 0; clearTimeout(go.k); go.k = setTimeout(() => { lab.innerHTML = html; lab.style.opacity = 1; }, jump || calm ? 0 : 900);
}
function resize() { size(); const d = Math.min(devicePixelRatio || 1, 2), c = $('gl'); c.width = W * d; c.height = H * d; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.res, W, H); gl.uniform1f(U.dpr, d); scenes[0].build(); if (now >= 0) go(now, true); }
const a = { x: 0, y: 0, c: COL[0], a: 1, s: 2 }, b = { ...a };
function frame(ms) {
  requestAnimationFrame(frame); if (stage.getBoundingClientRect().bottom < 0) return;
  const steps = $('steps').children, mid = innerHeight * (big ? .62 : .8); let s = 0; for (let i = 0; i < steps.length; i++) if (steps[i].getBoundingClientRect().top < mid) s = i; go(s);
  const time = calm ? 3 : ms / 1000, t = calm ? 1 : Math.min(1, (ms - t0) / 1700), run = calm ? 1e4 : Math.max(0, (ms - sceneT) / 1000);
  const S = scenes[now], R = scenes[prev], same = t >= 1 || prev === now; let q = 0;
  const put = (x, y, c, al, z) => { D[q++] = x; D[q++] = y; D[q++] = c[0]; D[q++] = c[1]; D[q++] = c[2]; D[q++] = al; D[q++] = z; };
  if (S.tick) S.tick(time, run); if (!same && R.tick) R.tick(time, 1e4);
  const mapOf = (o, k) => { if (!o.map || k <= 0) return; for (let i = 0; i < NL; i++) { o.map(land[i * 2], land[i * 2 + 1], a); put(a.x, a.y, LAND, k * (o.landA || .5), big ? 1.8 : 1.3); } };
  if (same) mapOf(S, 1); else if (S.map) mapOf(S, t); else mapOf(R, 1 - t);
  for (let i = 0; i < N; i++) { S.at(i, b, time, run); if (!same) { R.at(i, a, time, 1e4); let k = Math.min(1, Math.max(0, t * 1.5 - rnd[i] * .5)); k = k * k * (3 - 2 * k); const w = Math.sin(k * 3.1416) * 40 * (rn2[i] - .5); put(a.x + (b.x - a.x) * k + w, a.y + (b.y - a.y) * k + w, k > .5 ? b.c : a.c, a.a + (b.a - a.a) * k, a.s + (b.s - a.s) * k); } else if (b.a > .01) put(b.x, b.y, b.c, b.a, b.s); }
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, D.subarray(0, q)); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, q / 7);
}
(async () => {
  const un = async s => (await new Response(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let r = 7; const f = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd = new Float32Array(N).map(f); rn2 = new Float32Array(N).map(f);
  unpack(await un(DATA.data)); land = new Int16Array(await un(DATA.land)); replay(); $('cap').oninput = replay;
  start(); resize(); addEventListener('resize', resize); $('load').remove(); requestAnimationFrame(frame);
})().catch(e => { console.error(e); $('load').textContent = 'The moving charts need a newer browser. Everything below still works.'; });
}
