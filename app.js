(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const main = $('#main'), BANK = window.BANK, LES = window.LESSONS, STEPS = window.STEPS, ESSAY = window.ESSAY, GEN = window.GEN, MAKE = window.MAKE;
  if (!(BANK && LES && GEN && MAKE)) { main.innerHTML = '<div class="wrap page"><h1>문제를 다 불러오지 못했습니다</h1><p class="lead">인터넷 연결을 확인하고 다시 불러오세요.</p><div class="btns"><button class="btn" onclick="location.reload()">다시 불러오기</button></div></div>'; return; }
  const T = MAKE.T;
  const byId = Object.fromEntries(BANK.map(q => [q.id, q])), lesson = Object.fromEntries(LES.map(l => [l.id, l]));
  const AREA = { lang: '언어', math: '수리', ethic: '사이버윤리', comp: '컴퓨터학습능력', school: '교육이념 및 목표' }, AO = ['school', 'lang', 'math', 'ethic', 'comp'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SITE = 'https://go.hycu.ac.kr';

  /* 기록은 이 기기에만 남는다. 새로 만든 시험지와 거기서 틀린 문제는 커서 따로 저장한다 */
  const KEY = 'hycu-prep-v1', KEY2 = 'hycu-prep-more-v1';
  const load = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const S = Object.assign({ ok: {}, miss: {}, chk: {}, essay: {}, mat: {}, exam: {}, run: null, k: {}, seen: {}, slot: {}, xr: 0, xd: '', day: null, sm: 0 }, load(KEY)), X = Object.assign({ gen: {}, mq: {} }, load(KEY2));
  let dirty = false, serial = 0;
  const gens = () => Object.keys(X.gen).map(Number).sort((a, b) => a - b), drop = left => { const g = gens().filter(n => S.exam[n]); if (g.length <= left) return false; delete X.gen[g[0]]; return true; };
  const save = () => { put(KEY, S); if (dirty) { while (drop(30)); while (!put(KEY2, X) && drop(3)); dirty = false; } };
  Object.values(X.gen).forEach(g => g.q.forEach(q => byId[q.id] = q)); Object.keys(X.mq).forEach(i => byId[i] = X.mq[i]);

  const itemsOf = l => l.area === 'math' ? [0, 1, 2, 3].map(i => l.id + '#' + i) : BANK.filter(q => q.lesson === l.id).map(q => q.id);
  const examIds = n => BANK.filter(q => q.exam === n).sort((a, b) => AO.indexOf(a.area) - AO.indexOf(b.area)).map(q => q.id);
  const EO = [3, 1, 2], exName = n => n === 3 ? '예상 문제' : `모의시험 ${n < 3 ? n : n - 1}회`, idsOf = n => n > 3 ? (X.gen[n] ? X.gen[n].q.map(q => q.id) : []) : examIds(n);
  const ALL = [...LES.flatMap(itemsOf), ...EO.flatMap(examIds)];
  const done = l => itemsOf(l).every(i => S.ok[i]);
  const CORE = new Set(ALL), missed = () => [...ALL.filter(i => S.miss[i] && byId[i]), ...Object.keys(X.mq)];
  const nextExam = () => EO.find(n => !S.exam[n]) || gens().find(n => !S.exam[n]) || Math.max(3, ...gens(), ...Object.keys(S.exam).map(Number)) + 1;
  const got = n => S.exam[n].k ?? idsOf(n).filter(i => S.exam[n].ans[i] === byId[i].a).length;
  if (S.run && !idsOf(S.run.n).length) S.run = null;

  /* 유형별 기록: 최근 열 번의 결과로 자주 틀리는 유형을 찾는다 */
  const TY = {};
  'REL=낱말 관계;WORD=비슷한 말,반대말;SPELL=맞춤법;SPACE=띄어쓰기;PROV=속담;HANJA=한자성어;GWAN=관용 표현;CONN=이어 주는 말;FILL=문맥에 맞는 낱말;READ=중심 내용,내용 일치;ORDER=문장 순서;LOGIC=결론 고르기;CALC=빈칸 계산,계산식의 빈칸;ADD=덧셈과 뺄셈;PCT=할인 가격,퍼센트;RATIO=분수와 비율,비율,분수;SEQ=규칙 수열;SYM=기호 연산,기호 규칙;SPEED=속력;MIX=소금물 농도,농도;WORK=함께 하는 일;AGE=나이;AVG=평균;TABLE=표 읽기;BLOCK=블록 세기;COLOR=색 조합;SAME=같은 그림 찾기;TRAIT=익명성,개방성,자율성,비대면성,사이버 공간의 특성;ACTC1=비밀번호,2단계 인증,스미싱,피싱,개인정보,공용 컴퓨터,앱 권한,계정 보안;ACTC2=저작권 발생,이용 허락,자유 이용 표시,과제 표절,지식재산권,소프트웨어;ACTC3=악성 댓글,허위 정보,온라인 예절,정보 확산,사이버 윤리;KEY=단축키;EXT=파일 확장자;ACTK1=파일 관리;DEV=입력 장치,출력 장치,입출력 장치;UNIT=저장 용량;ACTK2=압축,보조기억장치,주기억장치;ACTK3=웹 브라우저,전자우편,클라우드,와이파이,즐겨찾기,온라인 수업'.split(';').forEach(x => { const [t, l] = x.split('='); l.split(',').forEach(k => TY[k] = t); });
  const typeOf = q => q.ty || TY[q.kind] || (q.area === 'school' ? 'SCHOOL' : ''), rate = t => { const r = S.k[t] || ''; return r ? r.replace(/0/g, '').length / r.length : 1; };
  const weak = () => Object.keys(T).filter(t => (S.k[t] || '').length > 3 && rate(t) < .7).sort((a, b) => rate(a) - rate(b));
  function mark(id, right, q, solved = true) {
    const t = typeOf(q); if (solved) tally('q'); if (t && solved) S.k[t] = ((S.k[t] || '') + (right ? 1 : 0)).slice(-10);
    if (right) { if (CORE.has(id)) S.ok[id] = 1; else S.xr++; delete S.miss[id]; if (X.mq[id]) { delete X.mq[id]; dirty = true; } return; }
    if (CORE.has(id) && byId[id]) { S.miss[id] = 1; delete S.ok[id]; return; }
    const k = CORE.has(id) ? newId() : id, l = Object.keys(X.mq); X.mq[k] = byId[k] = q; dirty = true; if (l.length > 200) delete X.mq[l[0]];
  }
  const newId = () => 'P' + Date.now().toString(36) + serial++;

  /* 새 문제 내기: 유형마다 최근에 낸 재료는 건너뛴다 */
  const rand = n => Math.floor(Math.random() * n), sig = q => q.q + '|' + q.box + '|' + (q.fig ? JSON.stringify(q.fig) : q.box ? '' : [...q.c].sort().join());
  function fresh(t) {
    const n = T[t].n, l = S.seen[t] || (S.seen[t] = []); let i, k = 0;
    do i = rand(n); while (l.includes(i) && ++k < 500);
    l.push(i); while (l.length > n * .75) l.shift();
    return Object.assign(T[t].f(i), { ty: t });
  }
  const BASE = {}; MAKE.PLAN.forEach(s => s.forEach(t => BASE[t] = (BASE[t] || 0) + 1 / s.length));
  function draw(types, ctx) { // 자주 틀리는 유형일수록 자주 고른다
    const l = types.length > 1 ? types.filter(t => t !== ctx.last) : types, w = l.map(t => (BASE[t] || .3) * ((S.k[t] || '').length > 2 ? 1 + 3 * (1 - rate(t)) : 1.5));
    let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0, q, k = 0; while (i < l.length - 1 && (r -= w[i]) > 0) i++;
    ctx.last = l[i]; do q = fresh(l[i]); while (ctx.sig.includes(sig(q)) && ++k < 15);
    ctx.sig.push(sig(q)); if (ctx.sig.length > 80) ctx.sig.shift();
    return q;
  }
  function newExam(n) {
    const used = new Set();
    return MAKE.PLAN.map((slot, i) => {
      const l = slot.length > 1 ? slot.filter(t => t !== S.slot[i]) : slot, t = S.slot[i] = l[rand(l.length)]; let q, k = 0;
      const same = () => used.has(sig(q)) || /^ACT/.test(t) && used.has(t + q.kind); // 같은 주제를 한 시험에 두 번 내지 않는다
      do q = fresh(t); while (same() && ++k < 40);
      used.add(sig(q)).add(t + q.kind); q.id = `G${n}-${i}`; return byId[q.id] = q;
    });
  }

  /* 날짜 */
  const DL = new Date('2027-01-14T21:00:00+09:00'), OUT = new Date('2027-01-20T10:00:00+09:00');
  const kday = d => Math.floor((d.getTime() + 9 * 36e5) / 864e5);
  const mdd = k => { const d = new Date(k * 864e5); return `${d.getUTCMonth() + 1}월\u00a0${d.getUTCDate()}일`; };
  const today = () => kday(new Date()), WD = k => '일월화수목금토'[new Date(k * 864e5).getUTCDay()], iso = k => new Date(k * 864e5).toISOString().slice(0, 10);
  const xday = () => { const d = Math.floor(Date.parse(S.xd) / 864e5), sun = kday(new Date('2027-01-10T12:00:00+09:00')), last = kday(DL); return Math.min(last, d || (today() <= sun ? sun : last)); };
  function headline() {
    const now = new Date(), x = xday() - today();
    if (now >= OUT) return ['합격자 발표가 시작됐습니다', '입학 홈페이지에서 결과를 확인하세요.'];
    if (now >= DL) return ['지원 접수가 끝났습니다', '합격자 발표는 2027년 1월 20일(수) 오전 10시입니다.'];
    if (S.chk.s5) return ['시험을 마쳤습니다', '서류까지 모두 냈는지 확인하세요. 합격자 발표는 2027년 1월 20일(수) 오전 10시입니다.'];
    if (x < 0) return ['시험 볼 날이 지났습니다', '아직 보지 않았다면 날짜를 다시 고릅니다. 접수는 1월 14일(목) 밤 9시에 끝납니다.'];
    if (x === 0) return ['오늘 시험을 봅니다', today() === kday(DL) ? '접수가 밤 9시에 끝납니다. 그 전에 시험과 서류를 모두 마칩니다.' : '조용한 곳에서 안정된 인터넷에 연결하고 봅니다.'];
    return [`시험까지 ${x}일 남았습니다`, '지원서를 낸 뒤 1월 14일(목) 밤 9시 전까지, 원하는 때에 한 번 봅니다.'];
  }
  const COUNT = ['', '한', '두', '세', '네', '다섯'];
  const perDay = (n, left) => Math.min(n, 5, Math.max(2, Math.ceil(n / Math.max(1, left - 4)))); // 시험 나흘 전까지 단원을 마친다
  function pace() {
    const l = day().l, n = LES.filter(l => !done(l)).length, rest = n - l.filter(i => !done(lesson[i])).length, end = today() + Math.ceil(rest / Math.max(1, l.length)), left = xday() - today();
    if (left === 1) return '내일 시험을 봅니다. 아래 공부를 마치고 일찍 쉽니다.';
    if (!n) return '단원을 모두 마쳤습니다. 이제 날마다 모의시험을 한 번 보고 틀린 문제를 다시 풉니다.';
    return `남은 단원은 ${n}개입니다. ` + (!rest ? '오늘 마치면 내일부터는 날마다 모의시험을 봅니다.' : rest <= l.length && end < xday() - 1 ? '내일이면 모두 마치고, 그 뒤로는 날마다 모의시험을 봅니다.' : end < xday() - 1 ? `하루에 ${COUNT[l.length]} 단원씩 하면 ${mdd(end)}에 끝나고, 그 뒤로는 날마다 모의시험을 봅니다.` : '모의시험에서 많이 틀린 영역부터 봅니다.');
  }
  /* 오늘 할 공부: 그날 처음 열 때 정하고 하루 동안 바꾸지 않는다 */
  function day() {
    const k = today(), x = xday(), old = S.day && S.day.k === k ? S.day : null; if (old && old.x === x && old.v === 2) return old; // v: 계획을 짜는 방식의 판. 바뀌면 오늘 것도 다시 짠다
    S.xd = iso(x); const left = x - k, c = old ? old.c : {}, fin = old ? old.l.filter(i => done(lesson[i])) : [], todo = LES.filter(l => !done(l)), cnt = LES.length - todo.length, last = Math.max(0, ...Object.values(S.exam).map(e => e.at ? kday(new Date(e.at)) : 0));
    const e = left > 0 && (!todo.length || (cnt > 7 || left < 6) && k - last > 2) || c.e ? 1 : 0;
    S.day = { v: 2, k, x, c, e, l: left > 0 ? [...fin, ...todo.map(l => l.id)].slice(0, Math.max(fin.length, perDay(todo.length + fin.length, left))) : fin, s: c.s || left === 1 || !S.sm && (cnt > 5 || left < 6) && (!e || !todo.length) ? 1 : 0, r: Math.min(20, missed().length) + (c.w || 0), n: left < 1 ? 0 : e ? (todo.length ? 0 : 10) : cnt < 6 ? 10 : 20 };
    save(); return S.day;
  }
  const learned = () => { const l = LES.filter(done); return (l.length ? l : day().l.map(i => lesson[i])).flatMap(l => MAKE.of[l.id] || []); };
  const DRILL = { learned: '배운 유형 풀기', weak: '자주 틀리는 유형 풀기', '': '섞어서 풀기' };
  const tally = k => { const c = day().c; c[k] = (c[k] || 0) + 1; };
  function tasks() { // [이름, 주소, 오른쪽 글, 마쳤는지, 분, 누르면 마친 것으로 볼 이름]
    const d = day(), c = d.c, left = d.x - d.k, L = [], of = (k, n) => `${Math.min(c[k] || 0, n)} / ${n}문제`, now = nextLesson() ? 'learned' : weak().length ? 'weak' : '', way = (c.m || 0) >= d.n && d.w in DRILL ? d.w : now;
    if (S.run) L.push(['풀던 시험 이어서 보기', `#exam/${S.run.n}`, '', false, 0]);
    d.l.forEach(i => { const it = itemsOf(lesson[i]), k = it.filter(x => S.ok[x]).length; L.push([lesson[i].t, '#study/' + i, k ? `${k} / ${it.length}문제` : lesson[i].min + '분', done(lesson[i]), lesson[i].min]); });
    if (d.s && left >= 0) L.push(['학교 맛보기 시험 풀기', SITE + '/user/comm/html/go_AG09.do', '10분', c.s > 0, 10, 's']);
    if (d.e) L.push(['모의시험 한 번 보기', c.e ? '#exam' : `#exam/${nextExam()}`, '35분', c.e > 0, 35]);
    if (d.r) L.push(['틀린 문제 다시 풀기', '#retest', of('w', d.r), (c.w || 0) >= d.r || !missed().length, d.r]);
    if (d.n) L.push([DRILL[way], '#more' + (way && '/' + way), of('m', d.n), (c.m || 0) >= d.n, d.n]);
    if (left === 0 || left === 1) L.push(['학교의 교육이념과 목표 한 번 더 읽기', '#study/H1', '5분', c.h > 0, 5, 'h']);
    if (left === 0) L.push(['시험 보는 날 지킬 것 읽기', '#apply', '2분', c.a > 0, 2, 'a']);
    return L;
  }

  /* 웨이퍼 지도: 맞힌 문항만큼 칩이 켜진다 */
  const PIX = [
    '...##...##......######...##.', '#######.##..........##...##.', '........##..........##.####.', '.#####..####........##...##.', '##...##.##.........##..####.', '.#####..##.......###.....##.', '........##......##.......##.', '............................', '.##.....##.......#########..'.replace('#########..', '##########.'), '.##.....##...............##.', '.#########...............##.', '.##.....##...............##.', '.#########...............##.'
  ];
  function wafer(scan) {
    const W = 34, H = 21, cw = 11, ch = 17, cx = W * cw / 2, cy = H * ch / 2, rad = 188, ox = 3, oy = 4, pix = [], dies = [];
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    PIX.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') pix.push((x + ox) + ',' + (y + oy)); }));
    const order = pix.map(p => [rnd(), p]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    const ok = ALL.filter(i => S.ok[i]).length, no = ALL.filter(i => S.miss[i]).length, f = pix.length / ALL.length;
    const nOk = ok === ALL.length ? pix.length : Math.min(pix.length - 1, ok ? Math.max(1, Math.round(ok * f)) : 0), nNo = no ? Math.max(1, Math.min(pix.length - nOk, Math.round(no * f))) : 0;
    const on = new Set(order.slice(0, nOk)), bad = new Set(order.slice(nOk, nOk + nNo));
    const cells = [], letter = new Set(pix);
    for (let y = 0; y < H; y++) for (let k = 0; k < W; k++) {
      const x = y % 2 ? W - 1 - k : k, px = x * cw, py = y * ch;
      const far = Math.max(...[[0, 0], [cw, 0], [0, ch], [cw, ch]].map(([a, b]) => Math.hypot(px + a - cx, py + b - cy))), near = Math.hypot(Math.max(0, Math.abs(px + cw / 2 - cx) - cw / 2), Math.max(0, Math.abs(py + ch / 2 - cy) - ch / 2));
      if (near <= rad) cells.push([x + ',' + y, px, py, far <= rad - 3, y * W + k]);
    }
    const blue = new Set(cells.filter(c => c[3] && !letter.has(c[0])).map(c => [rnd(), c[0]]).sort((a, b) => a[0] - b[0]).slice(0, S.xr).map(a => a[1]));
    cells.forEach(([key, px, py, full, t]) => dies.push(`<rect class="${full ? 'd' + (on.has(key) ? ' on' : bad.has(key) ? ' no' : blue.has(key) ? ' xr' : '') : 'e'}" x="${px + .7}" y="${py + .7}" width="${cw - 1.4}" height="${ch - 1.4}"${scan && full ? ` style="animation-delay:${Math.round(t * 1.7)}ms"` : ''}/>`));
    return `<svg class="${scan ? 'scan' : ''}" viewBox="${cx - 193} ${cy - 193} 386 386" role="img" aria-label="전체 ${ALL.length}문항 가운데 ${ok}문항을 맞힌 진도 지도${S.xr ? `. 새 문제는 ${S.xr}문항 맞힘` : ''}"><defs><clipPath id="wf"><path d="M${cx} ${cy - rad}a${rad} ${rad} 0 1 1 -.01 0Z"/></clipPath></defs><circle class="disc" cx="${cx}" cy="${cy}" r="${rad + 4}"/><g clip-path="url(#wf)">${dies.join('')}</g><circle cx="${cx}" cy="${cy + rad + 6}" r="7" fill="#FFD02E"/></svg>`;
  }

  /* 그림 */
  function blocks(h) {
    const dx = 24, dy = 13, z = 27, R = h.length, C = h[0].length, top = Math.max(...h.flat()) * z, P = [];
    const pt = (x, y) => `${x},${y}`;
    for (let s = 0; s < R + C - 1; s++) for (let r = 0; r < R; r++) {
      const c = s - r; if (c < 0 || c >= C) continue;
      for (let k = 0; k < h[r][c]; k++) {
        const x = (c - r) * dx + R * dx, y = (c + r) * dy + top - k * z;
        P.push(`<polygon points="${pt(x, y - z)} ${pt(x + dx, y - z + dy)} ${pt(x, y - z + 2 * dy)} ${pt(x - dx, y - z + dy)}" fill="#FFF1BF"/><polygon points="${pt(x - dx, y - z + dy)} ${pt(x, y - z + 2 * dy)} ${pt(x, y + 2 * dy)} ${pt(x - dx, y + dy)}" fill="#FFD02E"/><polygon points="${pt(x + dx, y - z + dy)} ${pt(x, y - z + 2 * dy)} ${pt(x, y + 2 * dy)} ${pt(x + dx, y + dy)}" fill="#D9A400"/>`);
      }
    }
    return `<svg viewBox="-3 -3 ${(R + C) * dx + 6} ${(R + C) * dy + top + 6}" role="img" aria-label="쌓은 블록. ${h.map((r, i) => `뒤에서 ${i + 1}째 줄 ${r.join(', ')}층`).join('. ')}"><g stroke="#1B2350" stroke-width="1.8" stroke-linejoin="round">${P.join('')}</g></svg>`;
  }
  const pat = p => { const r = p.split('/'), n = r.length; return `<svg class="pat" viewBox="0 0 ${n * 10} ${n * 10}" aria-hidden="true"><rect width="100%" height="100%" fill="#fff"/>${r.map((x, y) => [...x].map((c, i) => `<rect x="${i * 10 + .5}" y="${y * 10 + .5}" width="9" height="9" fill="${c === '1' ? '#1B2350' : '#D3DBEE'}"/>`).join('')).join('')}</svg>`; };
  const fig = f => !f ? '' : `<div class="fig">${f.type === 'blocks' ? blocks(f.h) : f.type === 'pat' ? pat(f.g) : `<table><tr>${f.head.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${f.rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${esc(x)}</td>` : `<th>${esc(x)}</th>`).join('')}</tr>`).join('')}</table>`}</div>`;
  const ask = q => `<p class="qt">${esc(q.q)}</p>${q.box ? `<div class="qbox">${esc(q.box)}</div>` : ''}${fig(q.fig)}`;
  const label = (q, i) => (q.sw ? `<span class="sw"><i style="background:${q.sw[i][0]}"></i><i style="background:${q.sw[i][1]}"></i></span>` : '') + (q.pat ? pat(q.pat[i]) + `<span class="vh">${esc(q.c[i])}</span>` : esc(q.c[i]));
  const shown = (q, p) => `<div class="chs">${q.c.map((_, i) => `<button class="ch${i === q.a ? ' right' : i === p ? ' wrong' : ''}" disabled><span class="n">${i + 1}</span><span class="x">${label(q, i)}</span>${i === q.a ? '<em>정답</em>' : i === p ? '<em>고른 답</em>' : ''}</button>`).join('')}</div>`;

  const because = (q, p, head) => `<div class="why">${head ? `<b>${head}</b>` : ''}<p>${esc(q.why)}</p>${p !== q.a && q.wc && q.wc[p] ? `<p><strong>고른 ${p + 1}번</strong> ${esc(q.wc[p])}</p>` : ''}</div>`;

  /* 문제 하나를 보여 주고, 답을 고르면 바로 풀이를 붙인다 */
  let keys = null;
  function one(box, q, id, count, after) {
    box.innerHTML = `<div class="qhead"><span>${esc(q.kind || '')}</span><span>${count}</span></div>${ask(q)}<div class="chs">${q.c.map((_, k) => `<button class="ch" data-k="${k}"><span class="n">${k + 1}</span><span class="x">${label(q, k)}</span></button>`).join('')}</div><button class="peek">모르겠으면 풀이 먼저 보기</button><div aria-live="polite" class="res"></div>`;
    const answer = p => {
      const good = p === q.a; keys = null; mark(id, good, q); const [t, go] = after(good); save();
      $('.chs', box).outerHTML = shown(q, p); $('.peek', box).remove();
      $('.res', box).innerHTML = `${because(q, p, good ? '맞았습니다' : `정답은 ${q.a + 1}번입니다`)}<div class="btns"><button class="btn go">${t}</button></div>`;
      const g = $('.go', box); g.focus({ preventScroll: true }); g.onclick = () => { go(); box.scrollIntoView({ block: 'start' }); };
    };
    $$('.ch', box).forEach(b => b.onclick = () => answer(+b.dataset.k)); $('.peek', box).onclick = () => answer(-1);
    keys = k => { const b = $$('.ch', box)[k]; if (b && !b.disabled) answer(k); };
  }
  function quiz(box, qs, ids, end, key) {
    let i = 0, right = 0;
    const show = () => one(box, qs[i], ids[i], `${i + 1} / ${qs.length}`, good => { if (good) right++; if (key) tally(key); i++; return i < qs.length ? ['다음 문제', show] : ['결과 보기', () => end(right, qs.length)]; });
    show();
  }
  document.addEventListener('keydown', e => { if (keys && e.key >= '1' && e.key <= '5' && !/TEXTAREA|INPUT/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) keys(+e.key - 1); });

  /* 화면 */
  const nextLesson = () => LES.find(l => !done(l));
  const stepLi = s => `<li><label><input type="checkbox" data-s="${s.id}"${S.chk[s.id] ? ' checked' : ''}><span>${esc(s.t)}</span></label><p>${esc(s.d)}</p></li>`;
  const bindSteps = () => $$('[data-s]').forEach(c => c.onchange = () => { S.chk[c.dataset.s] = c.checked ? 1 : 0; save(); if (c.dataset.s === 's5' && $('.hero')) home(); });

  const say = s => s < 60 ? `${s}초` : `${Math.floor(s / 60)}분${s % 60 ? ` ${s % 60}초` : ''}`;
  function home() {
    const [h, sub] = headline(), open = new Date() < DL && !S.chk.s5, left = xday() - today(), L = open && left >= 0 ? tasks() : [], next = L.find(t => !t[3]), min = L.reduce((n, t) => n + (t[3] ? 0 : t[4]), 0), wk = weak().slice(0, 4);
    const ok = ALL.filter(i => S.ok[i]).length, ms = missed().length, todo = STEPS.filter(s => !S.chk[s.id]).slice(0, 3), q = (S.day && S.day.k === today() && S.day.c.q) || 0;
    const ext = t => t[5] === 's' ? ' target="_blank" rel="noopener"' : '', kk = t => t[5] ? ` data-c="${t[5]}"` : '';
    const cta = !open ? '<a class="btn" href="#apply">서류와 날짜 보기</a>' : left < 0 ? '<button class="btn did">시험을 봤습니다</button>' : next ? `<a class="btn" href="${next[1]}"${ext(next)}${kk(next)}>${/^#study\/(?!H1$)/.test(next[1]) ? `‘${esc(next[0])}’ 공부하기` : esc(next[0])}</a>` : '<a class="btn" href="#more">섞어서 계속 풀기</a>';
    main.innerHTML = `<section class="hero"><div class="wrap"><div><h1 tabindex="-1">${h}</h1>${open ? `<p class="when"><label for="xd">시험 볼 날</label><input type="date" id="xd" min="${iso(today())}" max="${iso(kday(DL))}" value="${iso(xday())}"><span>${WD(xday())}요일</span></p>` : ''}<p class="pace">${sub}${open && left > 0 ? ' ' + pace() : ''}</p>
      ${L.length ? `<section class="today"><h2>오늘 할 공부</h2><ul>${L.map(t => `<li><a href="${t[1]}"${t[3] ? ' class="fin"' : ''}${ext(t)}${kk(t)}><i></i><span>${esc(t[0])}</span><small>${t[3] ? '마침' : t[2]}</small></a></li>`).join('')}</ul><p>${next ? `모두 하면 ${min}분쯤 걸립니다.` : '오늘 할 공부를 마쳤습니다.'}${q ? ` 오늘 ${q}문제를 풀었습니다.` : ''}</p></section>` : ''}<div class="btns">${cta}${!open || left < 0 ? '' : left === 0 ? `<a class="btn ghost" href="${SITE}/user/nwAdms/go/samsung/index.do" target="_blank" rel="noopener">학교 지원 화면 열기</a><button class="btn ghost did">시험을 봤습니다</button>` : next && LES.some(done) ? `<a class="btn ghost" href="#more${nextLesson() ? '/learned">배운 유형' : '">섞어서'} 계속 풀기</a>` : ''}</div></div><div class="waferbox">${wafer(true)}</div></div></section>
      <div class="wrap wcap">${ALL.length}문항 가운데 ${ok}문항을 맞혔습니다.${S.xr ? ` 새로 나온 문제는 ${S.xr.toLocaleString()}문항 맞혔습니다.` : ''}${ms ? ` <a href="#retest">틀린 ${ms}문항 다시 풀기</a>` : ''}</div>
      <div class="wrap two"><section class="sec"><h2>영역별 진도</h2><ul class="areas">${AO.slice(1).concat('school').map(a => `<li><b>${AREA[a]}</b><span class="strip" role="img" aria-label="${ALL.filter(i => areaOf(i) === a).length}문항 가운데 ${ALL.filter(i => areaOf(i) === a && S.ok[i]).length}문항 맞힘">${ALL.filter(i => areaOf(i) === a).map(i => `<i class="${S.ok[i] ? 'on' : S.miss[i] ? 'no' : ''}"></i>`).join('')}</span></li>`).join('')}</ul>${wk.length ? `<h2 style="margin-top:36px">자주 틀리는 유형</h2><div class="chips">${wk.map(chip).join('')}</div>` : ''}</section>
      <section class="sec">${todo.length ? `<h2>지원 준비</h2><ul class="steps">${todo.map(stepLi).join('')}</ul><p><a href="#apply">지원 순서와 날짜 모두 보기</a></p>` : '<h2>지원 준비를 모두 마쳤습니다</h2><p><a href="#apply">지원 순서와 날짜 보기</a></p>'}</section></div>`;
    bindSteps(); const xd = $('#xd'), did = $('.did');
    if (xd) xd.onchange = () => { if (!xd.value || xd.value < xd.min || xd.value > xd.max) { xd.value = iso(xday()); return; } S.xd = xd.value; day(); save(); home(); $('#xd').focus({ preventScroll: true }); };
    if (did) did.onclick = () => { S.chk.s5 = 1; save(); home(); scrollTo(0, 0); };
    $$('[data-c]').forEach(x => x.onclick = () => { if (x.dataset.c === 's') S.sm = 1; tally(x.dataset.c); save(); if (x.target) setTimeout(() => $('.today') && home(), 400); });
  }
  const chip = t => `<a href="#more/${t}"${(S.k[t] || '').length > 3 && rate(t) < .7 ? ' class="weak"' : ''}>${esc(T[t].t)}</a>`;
  const areaOf = i => byId[i] ? byId[i].area : 'math';

  function study() {
    const ms = missed().length, tys = a => Object.keys(T).filter(t => T[t].area === a);
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">공부</h1><p class="lead">한 단원은 10분 안팎입니다. 정리한 내용을 읽고 바로 네 문제를 풉니다.</p><p class="lead">문제를 더 풀고 싶으면 ‘계속 풀기’를 누릅니다. 멈출 때까지 문제가 나오고, 자주 틀리는 유형이 더 자주 나옵니다.${weak().length ? ' 노란 단추가 자주 틀리는 유형입니다.' : ''}</p><div class="btns" style="margin:20px 0 38px"><a class="btn" href="#more">섞어서 계속 풀기</a>${ms ? `<a class="btn ghost" href="#retest">틀린 ${ms}문항 다시 풀기</a>` : ''}</div>
      ${['lang', 'math', 'ethic', 'comp', 'school'].map(a => `<h2 class="group">${AREA[a]}</h2><ul class="lessons">${LES.filter(l => l.area === a).map(l => { const it = itemsOf(l), k = it.filter(i => S.ok[i]).length; return `<li><a href="#study/${l.id}"${done(l) ? ' class="fin"' : ''}><span>${esc(l.t)}</span><small>${done(l) ? '마침' : k ? `${k} / ${it.length}` : `${l.min}분`}</small></a></li>`; }).join('')}</ul><div class="drill"><a class="btn ghost" href="#more/${a}">${AREA[a]} 계속 풀기</a>${tys(a).length > 1 ? `<div class="chips">${tys(a).map(chip).join('')}</div>` : ''}</div>`).join('')}</div></div>`;
  }

  /* 계속 풀기: 멈출 때까지 새 문제를 낸다 */
  function more(key) {
    const all = Object.keys(T), own = key === 'weak' ? weak() : key === 'learned' ? learned() : null, types = !key || own && !own.length ? all : own || (T[key] ? [key] : MAKE.of[key] || all.filter(t => T[t].area === key));
    const name = !key || own && !own.length ? '섞어서' : own ? DRILL[key].replace(' 풀기', '') : T[key] ? T[key].t : lesson[key] ? lesson[key].t : AREA[key];
    if (!types.length) return study();
    const ctx = { last: '', sig: [] }, tal = {}; let n = 0, right = 0, sec = 0;
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">${esc(name)} 계속 풀기</h1><p class="lead">멈출 때까지 문제가 나옵니다.${types.length > 1 ? ' 자주 틀리는 유형은 더 자주 나옵니다.' : ''}</p><div class="ebar"><span class="tl">아직 푼 문제가 없습니다</span><button class="btn stop">그만하기</button></div><section class="quiz bare" aria-label="연습 문제"></section></div></div>`;
    const box = $('.quiz');
    const step = () => { const q = draw(types, ctx), t0 = Date.now(); one(box, q, newId(), `${n + 1}번째 문제`, good => { const t = tal[q.ty] = tal[q.ty] || [0, 0, 0], s = Math.min(180, (Date.now() - t0) / 1000); t[1]++; t[2] += s; sec += s; tally('m'); S.day.w = own && own.length ? key : ''; n++; if (good) { t[0]++; right++; } $('.tl').textContent = `${n}문제 중 ${right}문제 맞힘`; return ['다음 문제', step]; }); };
    $('.stop').onclick = () => {
      if (!n) { location.hash = 'study'; return; }
      keys = null; $('.lead').remove(); $('.ebar').remove(); const l = Object.keys(tal).sort((a, b) => tal[a][0] / tal[a][1] - tal[b][0] / tal[b][1]);
      box.innerHTML = `<p class="score">${n}문제 가운데 ${right}문제를 맞혔습니다</p><p>한 문제에 평균 ${say(Math.round(sec / n))}가 걸렸습니다. 시험에서는 한 문항에 1분쯤 쓸 수 있습니다.</p>${l.length > 1 ? `<table class="tbl" style="margin-top:20px"><thead><tr><th scope="col">유형</th><th scope="col">맞힌 문제</th><th scope="col">평균 시간</th></tr></thead><tbody>${l.map(t => `<tr><td><a href="#more/${t}">${esc(T[t].t)}</a></td><td>${tal[t][1]}문제 중 ${tal[t][0]}</td><td>${say(Math.round(tal[t][2] / tal[t][1]))}</td></tr>`).join('')}</tbody></table>` : ''}<div class="btns"><button class="btn on">계속 풀기</button>${missed().length ? '<a class="btn ghost" href="#retest">틀린 문제 다시 풀기</a>' : ''}<a class="btn ghost" href="#study">공부 목록</a></div>`;
      $('.on', box).onclick = () => render(); scrollTo(0, 0); $('h1').focus({ preventScroll: true });
    };
    step();
  }

  const block = b => b[0] === 'p' ? `<p>${esc(b[1])}</p>` : b[0] === 'ex' ? `<div><div class="ex"><b>${esc(b[1])}</b><ol>${b[2].map(x => `<li>${esc(x)}</li>`).join('')}</ol></div></div>` : `<table class="tbl${b[1].length > 2 ? ' c3' : ''}"><thead><tr>${b[1].map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${b[2].map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  function learn(id) {
    const l = lesson[id]; if (!l) return study();
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">${esc(l.t)}</h1><div class="note">${l.body.map(block).join('')}</div><section class="quiz" aria-label="확인 문제"></section></div></div>`;
    const box = $('.quiz'), start = () => {
      const ids = itemsOf(l), qs = l.area === 'math' ? GEN.set(id) : ids.map(i => byId[i]);
      quiz(box, qs, ids, (r, n) => {
        const nx = nextLesson();
        box.innerHTML = `<p class="score">${n}문제 가운데 ${r}문제를 맞혔습니다</p>${r < n ? `<p>위의 정리를 한 번 더 읽고 다시 풀어 보세요.</p>` : ''}<div class="btns">${nx && nx.id !== id ? `<a class="btn" href="#study/${nx.id}">‘${esc(nx.t)}’ 공부하기</a>` : !nx ? '<a class="btn" href="#exam">모의시험 보기</a>' : ''}<a class="btn ghost" href="#more/${id}">이 단원 문제 계속 풀기</a><button class="btn ghost again">${l.area === 'math' ? '숫자를 바꿔 다시 풀기' : '다시 풀기'}</button></div>`;
        $('.again', box).onclick = start;
      });
    };
    start();
  }

  function retest() {
    const all = missed(), ids = all.slice(0, 20);
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">틀린 문제 다시 풀기</h1>${all.length > 20 ? `<p class="lead">틀린 문제가 ${all.length}개 있습니다. 먼저 틀린 것부터 스무 개를 풉니다.</p>` : ''}${ids.length ? '<section class="quiz" style="margin-top:20px"></section>' : '<p>지금은 다시 풀 문제가 없습니다.</p><div class="btns"><a class="btn" href="#study">공부하기</a></div>'}</div></div>`;
    if (ids.length) quiz($('.quiz'), ids.map(i => byId[i]), ids, (r, n) => { $('.quiz').innerHTML = `<p class="score">${n}문제 가운데 ${r}문제를 맞혔습니다</p><div class="btns">${missed().length ? '<button class="btn again">남은 문제 다시 풀기</button>' : ''}<a class="btn ghost" href="#">홈으로</a></div>`; const a = $('.again'); if (a) a.onclick = retest; }, 'w');
  }

  /* 모의시험 */
  let tick = null;
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function examHome() {
    const go = S.run ? S.run.n : nextExam(), old = Object.keys(S.exam).map(Number).filter(n => !(S.run && S.run.n === n)).sort((a, b) => (S.exam[b].at || 0) - (S.exam[a].at || 0) || EO.indexOf(b) - EO.indexOf(a)), rest = EO.filter(n => !S.exam[n] && n !== go);
    const row = n => `<li>${idsOf(n).length ? `<a class="fin" href="#exam/${n}/result">` : '<a class="fin">'}<span>${exName(n)}</span><small>34문항 중 ${got(n)}</small></a></li>`;
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">모의시험</h1><p class="lead">실제 검사와 같이 34문항을 35분 동안 풉니다. 시험을 볼 때마다 문제가 새로 나오고, 원하는 만큼 계속 볼 수 있습니다.</p><div class="btns"><a class="btn" href="#exam/${go}">${S.run ? '풀던 시험 이어서 보기' : `${exName(go)} 풀기`}</a></div>
      ${old.length ? `<h2>본 시험</h2><ul class="lessons">${old.slice(0, 10).map(row).join('')}</ul>${old.length > 10 ? '<div class="btns" style="margin:-14px 0 34px"><button class="btn ghost all">지난 시험 모두 보기</button></div>' : ''}` : ''}
      ${rest.length ? `<h2>다음에 볼 시험</h2><ul class="lessons">${rest.map(n => `<li><a href="#exam/${n}"><span>${exName(n)}</span><small>35분</small></a></li>`).join('')}</ul>` : ''}
      <h2>35분 쓰는 법</h2><ul class="facts" style="margin-bottom:34px"><li>언어, 사이버윤리, 컴퓨터 문항은 40초 안에 답하고, 아낀 시간을 계산 문제에 씁니다.</li><li>1분이 지나도 방법이 떠오르지 않으면 하나를 골라 두고 다음 문항으로 갑니다. 학교 맛보기 시험에도 앞 문항으로 돌아가는 단추가 있습니다.</li><li>5분이 남으면 안 푼 문항부터 모두 답을 고릅니다. 학교 안내에 틀린 답을 감점한다는 말은 없습니다.</li><li>총점이 같으면 검사 점수가 높은 사람이 먼저 합격합니다.</li></ul>
      <h2>학교가 공개한 기출문제</h2><p>학교가 기출문제로 만든 맛보기 시험입니다. 실제 시험과 같은 화면에서 14문항을 10분 동안 풉니다.</p><div class="btns"><a class="btn ghost" href="${SITE}/user/comm/html/go_AG09.do" target="_blank" rel="noopener">학교 맛보기 시험 열기</a></div>
      <h2>출제 범위</h2><p>학교 기출문제에 나온 유형을 모두 넣고, 다른 사이버대가 공개한 견본의 유형을 더해 새로 만든 문제입니다. 실제 시험에서 영역마다 몇 문항이 나오는지는 공개되어 있지 않습니다.</p></div></div>`;
    const all = $('.all'); if (all) all.onclick = () => { $('.lessons').innerHTML = old.map(row).join(''); all.parentNode.remove(); };
  }
  function exam(n) {
    const isNew = n > 3 && !X.gen[n]; if (isNew ? n !== nextExam() : !idsOf(n).length) return examHome();
    if (!S.run || S.run.n !== n) {
      main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">${exName(n)}</h1><p class="lead">34문항을 35분 동안 풉니다. 시작하면 시간이 흐르고, 창을 닫아도 시간은 계속 갑니다.</p>${S.run ? `<p>${exName(S.run.n)}를 푸는 중입니다. 새로 시작하면 풀던 답은 지워집니다.</p>` : ''}<div class="btns"><button class="btn st">시작하기</button><a class="btn ghost" href="#exam">돌아가기</a></div></div></div>`;
      $('.st').onclick = () => { if (!idsOf(n).length) { X.gen[n] = { q: newExam(n) }; dirty = true; } S.run = { n, end: Date.now() + 35 * 6e4, ans: {}, p: 0 }; save(); exam(n); scrollTo(0, 0); };
      return;
    }
    const ids = idsOf(n);
    const run = S.run, pages = Math.ceil(ids.length / 2);
    let at = 0; // 답을 고르거나 쪽을 넘길 때까지 걸린 시간을 그 문항에 더한다
    const lap = i => { const t = Date.now(); if (at && i) { run.t = run.t || {}; run.t[i] = (run.t[i] || 0) + Math.min(300, Math.round((t - at) / 100) / 10); } at = t; };
    const leave = () => { const v = [0, 1].map(k => ids[run.p * 2 + k]).filter(Boolean); lap(v.find(i => !(i in run.ans)) || v[v.length - 1]); };
    const finish = () => { clearInterval(tick); leave(); tally('e'); const right = i => run.ans[i] === byId[i].a, xr = S.xr, again = n > 3 && X.gen[n].f; S.exam[n] = { ans: run.ans, used: Math.min(2100, Math.round((run.end - Date.now()) / -1000 + 2100)), k: ids.filter(right).length, at: Date.now(), t: Object.fromEntries(Object.entries(run.t || {}).map(([i, s]) => [i, Math.round(s)])) }; ids.forEach(i => mark(i, right(i), byId[i], i in run.ans)); if (again) S.xr = xr; if (n > 3) { X.gen[n].f = 1; dirty = true; } S.run = null; const d = day(); d.r = Math.min(20, missed().length) + (d.c.w || 0); save(); location.hash = `exam/${n}/result`; };
    if (Date.now() >= run.end) return finish();
    main.innerHTML = `<div class="wrap"><h1 class="skip" tabindex="-1">${exName(n)}</h1><div class="ebar"><span>${exName(n)}</span><span class="tm" role="timer"></span></div><div class="examgrid"><div class="side"><div class="sheet" aria-label="답안표">${ids.map((_, i) => `<button data-i="${i}">${i + 1}</button>`).join('')}</div></div><div class="body"></div></div></div><dialog><p></p><div class="btns"><button class="btn no">계속 풀기</button><button class="btn ghost yes">제출하기</button></div></dialog>`;
    const body = $('.body'), dlg = $('dialog');
    const sheet = () => $$('.sheet button').forEach((b, i) => { b.className = (ids[i] in run.ans ? 'on' : '') + (Math.floor(i / 2) === run.p ? ' now' : ''); b.setAttribute('aria-label', `${i + 1}번 ${ids[i] in run.ans ? run.ans[ids[i]] + 1 + '번을 고름' : '안 풂'}`); });
    const page = () => {
      body.innerHTML = [0, 1].map(k => run.p * 2 + k).filter(i => i < ids.length).map(i => { const q = byId[ids[i]]; return `<div class="eq"><div class="qhead"><span>${i + 1}번</span><span>${AREA[q.area]}</span></div>${ask(q)}<fieldset class="chs" aria-label="${i + 1}번 보기">${q.c.map((_, c) => `<label class="ch"><input type="radio" name="q${i}" value="${c}"${run.ans[ids[i]] === c ? ' checked' : ''}><span class="n">${c + 1}</span><span class="x">${label(q, c)}</span></label>`).join('')}</fieldset></div>`; }).join('') + `<div class="btns">${run.p ? '<button class="btn ghost pv">이전 쪽</button>' : ''}${run.p < pages - 1 ? '<button class="btn nx">다음 쪽</button>' : ''}<button class="btn ${run.p < pages - 1 ? 'ghost' : ''} sb">답안 제출</button></div>`;
      $$('input', body).forEach(r => r.onchange = () => { const i = ids[+r.name.slice(1)]; run.ans[i] = +r.value; lap(i); save(); sheet(); });
      const go = d => () => { leave(); run.p += d; save(); page(); scrollTo(0, 0); };
      if ($('.pv')) $('.pv').onclick = go(-1); if ($('.nx')) $('.nx').onclick = go(1);
      $('.sb').onclick = () => { const e = ids.filter(i => !(i in run.ans)).length; $('p', dlg).textContent = e ? `안 푼 문항이 ${e}개 있습니다. 제출할까요?` : '모든 문항을 풀었습니다. 제출할까요?'; dlg.showModal(); };
      sheet();
    };
    $$('.sheet button').forEach(b => b.onclick = () => { leave(); run.p = Math.floor(b.dataset.i / 2); save(); page(); scrollTo(0, 0); });
    $('.no', dlg).onclick = () => dlg.close(); $('.yes', dlg).onclick = () => { dlg.close(); finish(); };
    const clock = () => { const s = Math.max(0, Math.round((run.end - Date.now()) / 1000)); $('.tm').textContent = `남은 시간 ${mmss(s)}`; $('.ebar').classList.toggle('late', s <= 300); if (!s) finish(); };
    clearInterval(tick); tick = setInterval(clock, 500); clock(); page(); at = Date.now();
  }
  function result(n) {
    const e = S.exam[n]; if (!e) return exam(n);
    const ids = idsOf(n); if (!ids.length) return examHome();
    const good = i => e.ans[i] === byId[i].a, k = ids.filter(good).length, bad = ids.filter(i => !good(i)), nx = nextExam(), tm = e.t || {}, timed = ids.some(i => tm[i] > 0), slow = ids.filter(i => tm[i] > 75).sort((a, b) => tm[b] - tm[a]).slice(0, 5), avg = l => { const v = l.filter(i => tm[i] > 0); return v.length ? say(Math.round(v.reduce((s, i) => s + tm[i], 0) / v.length)) : ''; };
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">${exName(n)} 결과</h1><p class="score">${ids.length}문항 가운데 ${k}문항을 맞혔습니다</p><p class="lead">걸린 시간은 ${Math.floor(e.used / 60)}분 ${e.used % 60}초입니다.</p>
      <div class="btns" style="margin:20px 0 34px"><a class="btn" href="#exam/${nx}">${exName(nx)} 풀기</a>${missed().length ? '<a class="btn ghost" href="#retest">틀린 문제 다시 풀기</a>' : ''}</div>
      <table class="tbl"><thead><tr><th scope="col">영역</th><th scope="col">맞힌 문항</th>${timed ? '<th scope="col">평균 시간</th>' : ''}<th scope="col">더 풀기</th></tr></thead><tbody>${AO.map(a => { const l = ids.filter(i => byId[i].area === a); return `<tr><td>${AREA[a]}</td><td>${l.length}문항 중 ${l.filter(good).length}</td>${timed ? `<td>${avg(l)}</td>` : ''}<td><a href="#more/${a}">계속 풀기</a></td></tr>`; }).join('')}</tbody></table>
      ${slow.length ? `<h2>오래 걸린 문항</h2><p>1분 15초 넘게 걸린 문항입니다. 누르면 같은 유형을 더 풀 수 있습니다.</p><div class="chips" style="margin-bottom:36px">${slow.map(i => `<a href="#more/${typeOf(byId[i])}">${ids.indexOf(i) + 1}번 ${esc(byId[i].kind)}, ${say(tm[i])}</a>`).join('')}</div>` : ''}
      ${bad.length ? `<h2>틀린 문항</h2>${bad.map(i => { const q = byId[i]; return `<details class="rv"><summary>${ids.indexOf(i) + 1}번 ${esc(q.kind)}${i in e.ans ? '' : ' (안 풂)'}</summary><div class="in">${ask(q)}${shown(q, e.ans[i])}${because(q, i in e.ans ? e.ans[i] : q.a)}</div></details>`; }).join('')}` : ''}
      <div class="btns"><button class="btn ghost re">같은 시험 다시 보기</button><a class="btn ghost" href="#exam">모의시험 목록</a></div></div></div>`;
    $('.re').onclick = () => { location.hash = 'exam/' + n; };
  }

  /* 지원서 글: 노란 빈칸에 재료를 적으면 문장이 되고, 내 글로 옮겨 고쳐 쓴다 */
  let doc = 'intro';
  const BLANK = /\{(\w+):([^|}]+)\|([^}]+)\}(?:<([^\/>]+)\/([^>]+)>)?/g, PROOF = window.PROOF;
  const josa = (w, a, b) => { const f = MAKE.fin(w); return a === '이라는' && /다$/.test(w) ? '는' : f && !(b === '로' && f === 8) ? a : b; }, neat = s => s.replace(/\s+/g, ' ').trim();
  function essay() {
    const D = ESSAY.find(d => d.id === doc), v = i => S.essay[doc + i] || '', mat = S.mat, len = s => [...s].length, keysOf = t => [...t.matchAll(BLANK)].map(m => m[1]);
    const line = t => `<p>${t.replace(BLANK, (m, k, l, x, a, b) => `<span class="bl" contenteditable="true" role="textbox" enterkeyhint="next" spellcheck="false" aria-label="${esc(l)}" data-k="${k}" data-l="${esc(l)}" data-x="예: ${esc(x)}">${esc(mat[k] || '')}</span>${a ? `<span class="jo" data-k="${k}" data-a="${a}" data-b="${b}"></span>` : ''}`)}</p>`;
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">지원서 글</h1><p class="lead">노란 빈칸을 채우면 초안이 됩니다. 옮긴 글은 평소 쓰는 말로 고치고 내 이야기를 더 적습니다. 자기소개서와 학업계획서는 각각 띄어쓰기를 포함해 1,000자까지 쓸 수 있으니, 한 물음에 300자쯤이면 알맞습니다. 여기에 쓴 글은 이 기기에만 저장됩니다.</p>
      <p class="warn">설비 이름, 공정 조건, 수율 같은 회사 내부 정보는 적지 않습니다.</p>
      <div class="tabs">${ESSAY.map(d => `<button data-d="${d.id}" aria-pressed="${d.id === doc}">${d.t}</button>`).join('')}</div></div>
      ${D.qs.map((q, i) => `<section class="eitem"><div class="eh"><h2>${esc(q[0])}</h2><p class="hint">${esc(q[1])}</p></div><div class="ef"><div class="fill">${q[2].map(line).join('')}</div><div class="mv"><button class="btn" data-m="${i}">내 글로 옮기기</button><span class="left" role="status"></span></div></div><div class="et"><div class="tl"><label for="t${i}">내 글</label><span class="len"></span></div><textarea id="t${i}" data-i="${i}"></textarea><p class="more"></p></div></section>`).join('')}
      <section class="proof" hidden><h2>내기 전 점검</h2><ul></ul></section>
      <div class="cnt"><span aria-live="off"></span><button class="btn cp">전체 복사</button></div>
      <p style="margin-top:22px">쓰기 전에 <a href="${SITE}/user/comm/html/go_AG20.do" target="_blank" rel="noopener">학교가 올려 둔 작성 예시</a>를 읽어 보면 분량과 말투를 짐작할 수 있습니다. 지원서 화면에는 임시저장이 있어서, 제출을 마치기 전까지는 글을 고칠 수 있습니다.</p></div><dialog><p>지금 있는 글을 지우고 초안으로 바꿀까요?</p><div class="btns"><button class="btn no">그대로 두기</button><button class="btn ghost yes">초안으로 바꾸기</button></div></dialog>`;
    const items = $$('.eitem'), dlg = $('dialog'), blanks = $$('.bl');
    const texts = () => D.qs.map((_, i) => v(i).trim()).filter(Boolean), count = () => { const n = len(texts().join('\n')); $('.cnt span').textContent = `${D.t} ${n.toLocaleString()} / 1,000자`; $('.cnt').classList.toggle('over', n > 1000); };
    const left = i => D.qs[i][2].flatMap(keysOf).filter(k => !mat[k]).length, tell = i => { const n = left(i); $('.left', items[i]).textContent = n ? `남은 빈칸 ${n}곳` : '빈칸을 모두 채웠습니다'; };
    const note = i => { const s = v(i).trim(), n = len(s), bad = PROOF ? PROOF.secret(s) : '', p = $('.more', items[i]); $('.len', items[i]).textContent = `${n.toLocaleString()}자`; p.className = bad ? 'more bad' : 'more'; p.textContent = bad ? `‘${bad}’${MAKE.fin(bad) ? '이' : '가'} 들어 있습니다. 회사 내부 정보라면 지웁니다.` : n && n < 250 ? `300자쯤으로 늘리려면 이런 내용을 더 적습니다. ${D.qs[i][3]}.` : ''; };
    let wait; const proof = () => { // 고칠 곳만 보여 준다
      const r = PROOF && PROOF.look(D.qs.map((q, i) => ({ t: q[0], s: v(i), same: !!mat['#' + doc + i] && v(i).trim() === mat['#' + doc + i] }))), box = $('.proof'); if (!box) return;
      box.hidden = !r; $('ul', box).innerHTML = r ? (r.length ? r : ['고칠 곳이 보이지 않습니다. 내기 전에 소리 내어 한 번 읽어 봅니다.']).map(x => `<li>${esc(x)}</li>`).join('') : '';
    };
    const area = i => $('textarea', items[i]), fit = t => { t.style.height = 'auto'; t.style.height = Math.max(200, t.scrollHeight + 4) + 'px'; };
    const keep = (i, s) => { S.essay[doc + i] = s; save(); count(); note(i); fit(area(i)); clearTimeout(wait); wait = setTimeout(proof, 350); };
    const draft = i => D.qs[i][2].filter(t => keysOf(t).every(k => mat[k])).map(t => {
      const s = t.replace(BLANK, (m, k, l, x, a, b, at) => { const w = at + m.length < t.length ? mat[k].replace(/[\s.,!?]+$/, '') : mat[k]; return a ? w + josa(w, a, b) : w; });
      return /[.!?]$/.test(s) ? s : s + '.';
    });
    const jo = k => $$('.jo').filter(e => e.dataset.k === k).forEach(e => { const { a, b } = e.dataset, w = mat[k]; e.textContent = w ? josa(w, a, b) : a.endsWith(b) ? `(${a.slice(0, -b.length)})${b}` : `${a}(${b})`; });
    const next = e => { const here = e.closest('.eitem'), n = blanks[blanks.indexOf(e) + 1]; if (!n || n.closest('.eitem') !== here) return $('[data-m]', here).focus(); n.focus(); const g = getSelection(); g.selectAllChildren(n); g.collapseToEnd(); };
    blanks.forEach(e => {
      try { e.contentEditable = 'plaintext-only'; } catch (x) { /* 옛 브라우저는 보통 편집으로 쓴다 */ }
      const i = items.indexOf(e.closest('.eitem')), k = e.dataset.k; jo(k);
      e.addEventListener('beforeinput', x => { if (/^insert(Paragraph|LineBreak)$/.test(x.inputType)) { x.preventDefault(); next(e); } });
      e.oninput = () => { const w = neat(e.textContent); if (!e.textContent && e.firstChild) e.textContent = ''; if (w) mat[k] = w; else delete mat[k]; save(); jo(k); tell(i); };
      e.onblur = () => { if (e.textContent !== (mat[k] || '') || e.children.length) e.textContent = mat[k] || ''; };
    });
    D.qs.forEach((q, i) => { const t = area(i); t.value = v(i); t.oninput = () => keep(i, t.value); tell(i); note(i); fit(t); });
    $$('[data-m]').forEach(b => b.onclick = () => {
      const i = +b.dataset.m, L = D.qs[i][2], d = draft(i), rest = L.length - d.length, s = d.join(' '), id = '#' + doc + i;
      if (rest === L.filter(t => keysOf(t).length).length) { $('.left', items[i]).textContent = '한 문장이라도 빈칸을 다 채우면 옮길 수 있습니다'; return; }
      const run = () => { mat[id] = s; area(i).value = s; keep(i, s); $('.left', items[i]).textContent = rest ? `빈칸이 남은 ${rest}문장은 빼고 옮겼습니다` : '모두 옮겼습니다'; area(i).scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
      const now = v(i).trim(); if (!now || now === mat[id] || now === s) return run();
      $('.yes', dlg).onclick = () => { dlg.close(); run(); }; $('.no', dlg).onclick = () => dlg.close(); dlg.showModal();
    });
    $$('[data-d]').forEach(b => b.onclick = () => { doc = b.dataset.d; history.replaceState(null, '', '#essay/' + doc); essay(); $('.tabs [aria-pressed=true]').focus({ preventScroll: true }); });
    $('.cp').onclick = async e => { const b = e.target, s = texts().join('\n'); let ok = true; try { await navigator.clipboard.writeText(s); } catch (x) { ok = false; } b.textContent = !s ? '쓴 글이 없습니다' : ok ? '복사했습니다' : '복사하지 못했습니다'; setTimeout(() => b.textContent = '전체 복사', 1800); };
    count(); proof();
  }

  function apply() {
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">일정과 서류</h1>
      <h2 style="margin-top:22px">지원할 수 있는 사람</h2><ul class="facts"><li>입학일을 기준으로 삼성전자 DS부문에 1년 이상 재직하고 회사 추천을 받은 사람</li><li>고등학교를 졸업했거나 고졸 검정고시에 합격한 사람</li></ul>
      <h2 style="margin-top:34px">지원 순서</h2><ol class="steps">${STEPS.map(stepLi).join('')}</ol>
      <h2 style="margin-top:34px">시험 보는 날</h2><ul class="facts"><li>지원서를 낸 뒤 접수 기간 안에 원하는 때를 골라 한 번 봅니다. 전화 상담을 받는 시간에 보는 편이 안전합니다.</li><li>유선 인터넷에 연결한 컴퓨터로 봅니다. 휴대폰이면 LTE나 안정된 와이파이를 씁니다.</li><li>동료와 같은 장소에서 시험을 보거나 답을 나누면 부정행위로 입학이 취소될 수 있습니다.</li><li>시험 중에 문제가 생기면 02-2290-0082로 바로 전화합니다. 평일은 밤 10시, 주말은 오후 6시까지 받습니다.</li></ul>
      <h2 style="margin-top:34px">합격한 뒤</h2><ul class="facts"><li>수업료는 학교가 절반을 감면하고 회사가 절반을 내서 본인이 내는 돈은 없습니다.</li><li>다른 학과로 옮기거나 다른 학과를 부전공, 복수전공할 수 없습니다.</li><li>본인 뜻으로 퇴직하면 입학이 취소되거나 제적됩니다.</li></ul>
      <div class="links" style="margin-top:34px"><a class="btn" href="${SITE}/user/nwAdms/go/samsung/index.do" target="_blank" rel="noopener">학교 모집요강과 지원서</a><a class="btn ghost" href="${SITE}/user/comm/html/go_AG_9.do" target="_blank" rel="noopener">서류 내는 방법</a><a class="btn ghost" href="tel:02-2290-0082">입학 상담 02-2290-0082</a></div></div></div>`;
    bindSteps();
  }

  function render(first) {
    clearInterval(tick); keys = null;
    const [a, b, c] = location.hash.replace(/^#/, '').split('/');
    ({ study: () => b ? learn(b) : study(), exam: () => b ? (c === 'result' ? result(+b) : exam(+b)) : examHome(), essay: () => { if (ESSAY.some(d => d.id === b)) doc = b; essay(); }, apply, retest, more: () => more(b) }[a] || home)();
    $$('.nav a').forEach(x => { if (x.dataset.tab === (a === 'retest' || a === 'more' ? 'study' : a || 'home')) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    if (first !== true) { scrollTo(0, 0); const h = $('h1', main); if (h) h.focus({ preventScroll: true }); }
  }
  addEventListener('hashchange', render);
  render(true);
})();
