/* 수리 연습문제: 누를 때마다 숫자가 바뀐다. 답은 식으로 계산한다. */
(function (root) {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const won = n => Number(n).toLocaleString('ko-KR');
  // 숫자를 읽었을 때 받침이 있으면 앞의 조사
  const jo = (n, a, b) => n + ('013678'.includes(String(n).slice(-1)) ? a : b);

  function opts(ans, near, unit, o) {
    o = o || {};
    const step = o.step || 1, ok = n => Number.isInteger(n) && (o.neg || n > 0);
    // 흔한 실수로 나오는 값을 먼저 쓰고, 정답 번호가 한쪽에 몰리지 않게 작은 값과 큰 값의 수를 바꾼다
    const uniq = [...new Set(near)].filter(n => ok(n) && n !== ans), lo = uniq.filter(n => n < ans), hi = uniq.filter(n => n > ans);
    for (let k = 1; k < 12; k++) { const d = ans - k * step, u = ans + k * step; if (lo.length < 4 && ok(d) && !lo.includes(d)) lo.push(d); if (hi.length < 4 && ok(u) && !hi.includes(u)) hi.push(u); }
    const p = R(0, Math.min(4, lo.length)), s = new Set([ans, ...lo.slice(0, p), ...hi.slice(0, 4 - p)]);
    const l = [...s].sort((x, y) => x - y);
    return { c: l.map(n => won(n).replace('-', '−') + (unit || '')), a: l.indexOf(ans), v: ans };
  }
  const Q = (kind, q, box, o, why, fig) => Object.assign({ area: 'math', kind, q, box: box || '', why }, o, fig ? { fig } : {});

  const M1 = [
    () => {
      let d, c, p, f;
      do {
        d = pick([12, 14, 15, 16, 18, 21, 24, 28]); c = pick([15, 20, 25, 30, 45, 50, 60]); p = d * c; f = [];
        for (let a = 12; a <= 60; a++) if (p % a === 0 && p / a >= 12 && p / a <= 60 && a !== d && a !== c) f.push([a, p / a]);
      } while (!f.length);
      const [a, b] = pick(f);
      return Q('계산식의 빈칸', '□에 들어갈 알맞은 수를 고르시오.', `${a} × ${b} ÷ □ = ${c}`, opts(d, [d + 1, d - 2, d + 3, d * 2]),
        `${a} × ${b} = ${won(p)}입니다. ${won(p)} ÷ □ = ${c}이므로 □ = ${won(p)} ÷ ${c} = ${d}입니다.`);
    },
    () => {
      const b = R(3, 9), x = R(4, 12), a = R(11, 40), c = a + b * x;
      return Q('계산식의 빈칸', '□에 들어갈 알맞은 수를 고르시오.', `${a} + ${b} × □ = ${c}`, opts(x, [x + 1, x - 1, c - a, x + 3]),
        `곱셈을 먼저 하므로 ${b} × □ = ${c} − ${a} = ${b * x}입니다. □ = ${b * x} ÷ ${b} = ${x}입니다.`);
    },
    () => {
      const x = R(5, 16), d = R(6, 20), a = x + d, b = R(3, 9), c = d * b;
      return Q('계산식의 빈칸', '□에 들어갈 알맞은 수를 고르시오.', `(${a} − □) × ${b} = ${c}`, opts(x, [d, x + 2, x - 1, x + 5]),
        `${c} ÷ ${b} = ${d}이므로 괄호 안은 ${d}입니다. ${a} − □ = ${d}에서 □ = ${a} − ${d} = ${x}입니다.`);
    },
    () => {
      const x = R(3, 9), k = R(4, 15), a = x * k, b = R(6, 30), c = k + b;
      return Q('계산식의 빈칸', '□에 들어갈 알맞은 수를 고르시오.', `${a} ÷ □ + ${b} = ${c}`, opts(x, [k, x + 1, x - 1, x + 2]),
        `${c} − ${b} = ${k}이므로 ${a} ÷ □ = ${k}입니다. □ = ${a} ÷ ${k} = ${x}입니다.`);
    }
  ];

  const CNT = ['', '한', '두', '세', '네', '다섯', '여섯'];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  /* 10%부터 구해서 p%를 만드는 풀이 */
  const tenth = (n, p, u) => { const b = n / 10, k = Math.floor(p / 10), v = won(n * p / 100) + u; return p === 10 ? `10%는 ${v}입니다.` : p === 5 ? `10%는 ${won(b)}${u}이고, 5%는 그 절반인 ${v}입니다.` : p % 10 ? `10%는 ${won(b)}${u}, 5%는 ${won(b / 2)}${u}입니다. ${p}%는 ${won(b)}${k > 1 ? ` × ${k}` : ''} + ${won(b / 2)} = ${v}입니다.` : `10%는 ${won(b)}${u}이고, ${p}%는 ${won(b)} × ${k} = ${v}입니다.`; };
  const M2 = [
    () => {
      const n = pick([200, 300, 400, 500, 600, 800, 1200, 1500]), p = pick([5, 15, 20, 25, 30, 35, 40, 60]), v = n * p / 100;
      if (!Number.isInteger(v)) return M2[0]();
      return Q('퍼센트', `${won(n)}의 ${p}%는 얼마인가?`, '', opts(v, [v * 2, v / 2, n - v, v + 10], '', { step: 5 }),
        `${tenth(n, p, '')} 한 번에 하면 ${won(n)} × ${p / 100} = ${won(v)}입니다.`);
    },
    () => {
      const n = pick([20000, 24000, 30000, 36000, 40000, 48000, 60000]), d = pick([10, 15, 20, 25, 30, 40]), v = n * (100 - d) / 100;
      return Q('할인 가격', `${won(n)}원짜리 물건을 ${d}% 할인해서 판다. 내야 하는 돈은 얼마인가?`, '', opts(v, [n - v, n - d * 100, n * (110 - d) / 100, n * (90 - d) / 100], '원', { step: 1000 }),
        `깎아 주는 돈부터 구합니다. ${tenth(n, d, '원')} 내야 하는 돈은 ${won(n)} − ${won(n - v)} = ${won(v)}원입니다.`);
    },
    () => {
      const t = pick([20, 25, 40, 50, 80, 200]), p = pick([15, 20, 30, 35, 40, 45, 60, 65, 75, 80]), x = t * p / 100;
      if (!Number.isInteger(x)) return M2[2]();
      return Q('비율', `${t}명 가운데 ${jo(x, '명이', '명이')} 버스로 출근한다. 버스로 출근하는 사람은 전체의 몇 %인가?`, '', opts(p, [100 - p, x, p + 5, p - 5], '%', { step: 5 }),
        `부분을 전체로 나누고 100을 곱합니다. ${x} ÷ ${t} × 100 = ${p}%입니다.${t % 10 || p % 10 ? '' : ` 전체의 10%가 ${t / 10}명이고 ${x}명은 그 ${p / 10}배라고 보아도 됩니다.`}`);
    },
    () => {
      const t = pick([40, 60, 80, 120, 150, 200, 300]), p = pick([10, 15, 20, 25, 30, 40]), x = t * p / 100;
      if (!Number.isInteger(x)) return M2[3]();
      return Q('비율', `신청자 가운데 ${p}%인 ${x}명이 결석했다. 신청자는 모두 몇 명인가?`, '', opts(t, [x + p, t - x, t + 20, x * 10], '명', { step: 10 }),
        p === 25 ? `25%는 4분의 1입니다. 전체는 ${x} × 4 = ${t}명입니다.` : p === 10 ? `10%가 ${x}명이므로 전체는 그 열 배인 ${t}명입니다.` : p === 15 ? `15%가 ${x}명이면 5%는 ${x} ÷ 3 = ${x / 3}명입니다. 100%는 5%의 20배이므로 전체는 ${t}명입니다.` : `${p}%가 ${x}명이면 10%는 ${x} ÷ ${p / 10} = ${x * 10 / p}명입니다. 전체는 그 열 배인 ${t}명입니다.`);
    },
    () => {
      const [a, b] = pick([[2, 5], [3, 5], [3, 4], [1, 3], [2, 3], [3, 8], [5, 6]]), k = R(12, 40), n = b * k, v = n - a * k;
      return Q('분수', `${n}쪽짜리 책의 ${a}/${b}${'013678'.includes(String(a).slice(-1)) ? '을' : '를'} 읽었다. 남은 쪽수는 얼마인가?`, '', opts(v, [a * k, k, v + k, v + 10], '쪽', { step: 5 }),
        `읽은 쪽수는 ${n} ÷ ${b} × ${a} = ${a * k}쪽입니다. 남은 쪽수는 ${n} − ${a * k} = ${v}쪽입니다.`);
    }
  ];

  const seq = (l, ans, near, why) => Q('규칙 수열', '일정한 규칙에 따라 수를 늘어놓았다. □에 들어갈 수를 고르시오.', l.map(n => String(n).replace('-', '−')).join('   ') + '   □', opts(ans, near, '', { neg: true }), why);
  const M3 = [
    () => { const d = pick([4, 6, 7, 8, 9, -3, -4, -6, -7]), s = d > 0 ? R(2, 20) : R(30, 60), l = [0, 1, 2, 3, 4].map(i => s + d * i), v = s + 5 * d;
      return seq(l, v, [v + 1, v - d, v + d, v - 2], `이웃한 두 수의 차가 모두 ${Math.abs(d)}입니다. ${Math.abs(d)}씩 ${d > 0 ? '커지' : '작아지'}므로 ${l[4]} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${v}입니다.`); },
    () => { const s = R(1, 9), k = R(1, 3), l = [s]; for (let i = 0; i < 4; i++) l.push(l[i] + k + i); const v = l[4] + k + 4;
      return seq(l, v, [v - 1, v + 1, v + 2, l[4] + k + 3 - 2], `차를 적어 보면 +${k}, +${k + 1}, +${k + 2}, +${k + 3}처럼 1씩 커집니다. 다음은 +${k + 4}이므로 ${l[4]} + ${k + 4} = ${v}입니다.`); },
    () => { const s = R(2, 6), r = pick([2, 2, 3]), l = [0, 1, 2, 3, 4].map(i => s * r ** i), v = s * r ** 5;
      return seq(l, v, [l[4] + (l[4] - l[3]), v + r, v - s, l[4] * (r + 1)], `앞의 수에 ${r}을 곱하면 다음 수가 됩니다. ${l[4]} × ${r} = ${v}입니다.`.replace('2을', '2를')); },
    () => { const a = R(1, 6), d = R(1, 4), b = R(20, 40), e = R(2, 6), l = [a, b, a + d, b - e, a + 2 * d, b - 2 * e], v = a + 3 * d;
      return seq(l, v, [b - 3 * e, v + 1, v - 1, v + d], `한 칸씩 건너 보면 홀수 번째는 ${a}, ${a + d}, ${a + 2 * d}처럼 ${d}씩 커지고 짝수 번째는 ${e}씩 작아집니다. 일곱 번째는 ${a + 2 * d} + ${d} = ${v}입니다.`); },
    () => { const l = [R(1, 4), R(2, 6)]; while (l.length < 6) l.push(l[l.length - 1] + l[l.length - 2]); const v = l[5] + l[4];
      return seq(l, v, [v + 1, l[5] * 2, v - 2, l[5] + l[3]], `앞의 두 수를 더하면 다음 수가 됩니다. ${l[4]} + ${l[5]} = ${v}입니다.`); }
  ];

  const M4 = [0, 1, 2, 3].map(i => () => {
    const k = R(2, 5), s = pick(['◎', '★', '◆', '♣']);
    const rules = [
      [(a, b) => a * b + k, '두 수를 곱한 뒤 ' + jo(k, '을', '를') + ' 더하는', (a, b) => `${a} × ${b} + ${k}`],
      [(a, b) => a * b - k, '두 수를 곱한 뒤 ' + jo(k, '을', '를') + ' 빼는', (a, b) => `${a} × ${b} − ${k}`],
      [(a, b) => a * b + a, '두 수를 곱한 뒤 앞의 수를 한 번 더 더하는', (a, b) => `${a} × ${b} + ${a}`],
      [(a, b) => 2 * a + b, '앞의 수를 두 배 한 뒤 뒤의 수를 더하는', (a, b) => `${a} × 2 + ${b}`],
      [(a, b) => (a + 1) * b, '앞의 수에 1을 더한 뒤 뒤의 수를 곱하는', (a, b) => `(${a} + 1) × ${b}`]
    ];
    const [f, say, ex] = pick(rules);
    const used = new Set(), pairs = [];
    while (pairs.length < 3) { const a = R(2, 7), b = R(2, 7), key = a + ',' + b; if (a !== b && !used.has(key)) { used.add(key); pairs.push([a, b]); } }
    const box = pairs.map(([a, b]) => `${a} ${s} ${b} = ${f(a, b)}`).join('\n');
    if (i % 2) {
      const a = R(2, 4), b = R(2, 3), c = R(2, 4), m = f(b, c), v = f(a, m);
      return Q('기호 규칙', `${a} ${s} (${b} ${s} ${c})의 값을 고르시오.`, box, opts(v, [f(f(a, b), c), a * m, v + a, v - 2], '', { step: 2 }),
        `${say} 규칙입니다. 괄호 안이 ${ex(b, c)} = ${m}이므로 ${ex(a, m)} = ${v}입니다.`);
    }
    let a, b; do { a = R(3, 9); b = R(3, 9); } while (used.has(a + ',' + b) || a === b);
    const v = f(a, b);
    return Q('기호 규칙', `${a} ${s} ${b}의 값을 고르시오.`, box, opts(v, [a * b, a + b, v + a, v - b]), `${say} 규칙입니다. ${ex(a, b)} = ${v}입니다.`);
  });

  const M5 = [
    () => { const v = pick([40, 60, 80, 100]), t = pick([1.5, 2.5, 3.5]), d = v * t, h = Math.floor(t);
      return Q('속력', `자동차가 시속 ${v}km로 ${h}시간 30분 동안 달렸다. 달린 거리는 몇 km인가?`, '', opts(d, [v * h, v * (h + 1), v * h + 30, d + 20], 'km', { step: 10 }),
        `시속 ${v}km는 한 시간에 ${v}km를 간다는 뜻입니다. ${h}시간에 ${v * h}km, 30분에는 한 시간의 절반인 ${v / 2}km를 가므로 모두 ${d}km입니다.`); },
    () => { const [v, d] = pick([[80, 20], [80, 40], [80, 60], [90, 30], [90, 45], [90, 60], [40, 30], [40, 10]]), m = d / v * 60;
      return Q('속력', `${d}km 떨어진 곳까지 시속 ${v}km로 가면 몇 분이 걸리는가?`, '', opts(m, [d, m + 5, m - 5, m * 2], '분', { step: 5 }),
        (k => `60분에 ${v}km를 갑니다. ${k}km를 가는 데는 60 ÷ ${v / k} = ${60 * k / v}분이 걸립니다.${d > k ? ` ${d}km는 그 ${d / k}배이므로 ${m}분입니다.` : ''} 한 번에 하면 ${d} × 60 ÷ ${v} = ${m}분입니다.`)(gcd(v, d))); },
    () => { const [s, w] = pick([[10, 90], [20, 180], [15, 85], [30, 170], [20, 80], [25, 225], [16, 184], [40, 160], [24, 176], [36, 264]]), p = s * 100 / (s + w);
      return Q('농도', `물 ${w}g에 소금 ${s}g을 녹였다. 이 소금물의 농도는 몇 %인가?`, '', opts(p, [s, p + 2, p + 5, p - 1], '%'),
        `소금물은 ${w} + ${s} = ${w + s}g입니다. 농도는 소금 ÷ 소금물 × 100이므로 ${s} ÷ ${w + s} × 100 = ${p}%입니다.`); },
    () => { const [c, m, w] = pick([[10, 300, 200], [20, 200, 200], [15, 200, 100], [12, 250, 50], [8, 300, 100], [20, 300, 100], [10, 400, 100], [25, 200, 300]]), s = c * m / 100, p = s * 100 / (m + w);
      return Q('농도', `농도가 ${c}%인 소금물 ${m}g에 물 ${w}g을 더 넣었다. 농도는 몇 %가 되는가?`, '', opts(p, [c, c / 2, p + 2, p - 1], '%'),
        `물을 더 넣어도 소금은 그대로입니다. 소금은 ${m}g의 ${c}%인 ${s}g이고, 소금물은 ${m} + ${w} = ${m + w}g이 됩니다. ${s} ÷ ${m + w} × 100 = ${p}%입니다.`); },
    () => { const [a, b] = pick([[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30], [5, 20], [8, 24], [9, 18], [6, 30]]), v = a * b / (a + b);
      return Q('함께 하는 일', `어떤 일을 갑이 혼자 하면 ${a}일, 을이 혼자 하면 ${b}일 걸린다. 둘이 함께 하면 며칠 걸리는가?`, '', opts(v, [(a + b) / 2, a, b - a, a + b], '일'),
        ((n, x, y) => `${n}일 동안 갑은 이 일을 ${CNT[x]} 번, 을은 ${CNT[y]} 번 끝낼 수 있습니다. 둘이 함께 하면 ${n}일에 ${CNT[x + y]} 번이므로 한 번은 ${n} ÷ ${x + y} = ${v}일 걸립니다.`)(a * b / gcd(a, b), b / gcd(a, b), a / gcd(a, b))); }
  ];

  const PAIRS = [['빨강', '#E0323C', '청록', '#0C8C8C'], ['주황', '#F0811A', '파랑', '#1C6FC4'], ['노랑', '#F7D21E', '남색', '#2B3A8F'], ['연두', '#93C83D', '보라', '#7A3E98'], ['초록', '#1E9A4C', '자주', '#B2246E']];
  const NEAR = [['빨강', '#E0323C', '주황', '#F0811A'], ['노랑', '#F7D21E', '연두', '#93C83D'], ['파랑', '#1C6FC4', '남색', '#2B3A8F'], ['초록', '#1E9A4C', '청록', '#0C8C8C']];
  const M6 = [
    () => { const m = R(12, 30), d = [R(-6, -1), R(-5, 4), R(1, 6), R(-3, 3)]; d.push(-d.reduce((a, b) => a + b, 0)); const l = d.map(x => m + x); if (l.some(x => x <= 0)) return M6[0]();
      const sum = m * 5; return Q('평균', `다섯 날 동안 걸은 시간이 ${l.join('분, ')}분이다. 하루 평균은 몇 분인가?`, '', opts(m, [m + 2, m - 1, m + 3, m - 3], '분'),
        `모두 더하면 ${sum}분이고, 날수 5로 나누면 ${sum} ÷ 5 = ${m}분입니다.`); },
    () => { const g = pick([75, 80, 82, 85]), a = g + R(-8, 6), b = g + R(-6, 8), c = g + R(-4, 5), v = g * 4 - a - b - c; if (v > 100 || v < 55) return M6[1]();
      return Q('평균', `시험을 네 번 보아 평균 ${g}점을 받으려고 한다. 앞의 세 번이 ${a}점, ${b}점, ${c}점이면 네 번째에 몇 점을 받아야 하는가?`, '', opts(v, [g, v + 4, v - 3, v + 7], '점'),
        `네 번의 합이 ${g} × 4 = ${g * 4}점이어야 합니다. ${g * 4} − (${a} + ${b} + ${c}) = ${v}점입니다.`); },
    () => { const h = [[R(2, 3), R(1, 2), R(0, 1)], [0, 0, 0]]; h[0][1] = Math.min(h[0][1], h[0][0]); h[1][0] = R(1, h[0][0]); h[1][1] = R(0, Math.min(h[1][0], h[0][1])); h[1][2] = R(0, Math.min(h[1][1], h[0][2]));
      const v = h.flat().reduce((a, b) => a + b, 0), top = h.flat().filter(Boolean).length;
      return Q('블록 세기', '같은 크기의 블록을 쌓았다. 보이지 않는 아래쪽도 모두 채워져 있을 때 블록은 모두 몇 개인가?', '', opts(v, [top, v + 1, v - 1, v + 2], '개'),
        `자리마다 몇 층인지 세어 더합니다. 뒤쪽 줄은 ${h[0].filter(Boolean).join(' + ')}, 앞쪽 줄은 ${h[1].filter(Boolean).join(' + ')}이므로 모두 ${v}개입니다.`, { type: 'blocks', h }); },
    () => { const comp = [...PAIRS].sort(() => Math.random() - .5).slice(0, 4), odd = pick(NEAR), a = R(0, 4), l = [...comp]; l.splice(a, 0, odd);
      return Q('색 조합', '두 색의 조합 가운데 성격이 다른 하나를 고르시오.', '', { c: l.map(p => `${p[0]}과 ${p[2]}`.replace('연두과', '연두와')), a, sw: l.map(p => [p[1], p[3]]) },
        `${odd[0]}과 ${odd[2]}은 색상환에서 이웃한 비슷한 색입니다. 나머지 네 짝은 마주 보는 보색입니다.`.replace('연두은', '연두는')); }
  ];

  const G = { M1, M2, M3, M4, M5, M6 };
  // 한 묶음 네 문제: 유형이 겹치지 않게 고른다
  const set = id => { const t = G[id].map((f, i) => i).sort(() => Math.random() - .5).slice(0, 4); while (t.length < 4) t.push(R(0, G[id].length - 1)); return t.map(i => G[id][i]()); };
  const api = { set, G, opts };
  if (typeof module !== 'undefined') module.exports = api; else root.GEN = api;
})(this);
