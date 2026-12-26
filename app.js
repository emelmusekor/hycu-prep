(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const main = $('#main'), BANK = window.BANK, LES = window.LESSONS, STEPS = window.STEPS, ESSAY = window.ESSAY, GEN = window.GEN;
  const byId = Object.fromEntries(BANK.map(q => [q.id, q])), lesson = Object.fromEntries(LES.map(l => [l.id, l]));
  const AREA = { lang: '언어', math: '수리', ethic: '사이버윤리', comp: '컴퓨터학습능력', school: '교육이념 및 목표' }, AO = ['school', 'lang', 'math', 'ethic', 'comp'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SITE = 'https://go.hycu.ac.kr';

  /* 기록은 이 기기에만 남는다 */
  const KEY = 'hycu-prep-v1';
  const S = Object.assign({ ok: {}, miss: {}, chk: {}, essay: {}, exam: {}, run: null }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const mark = (id, right) => { if (right) { S.ok[id] = 1; delete S.miss[id]; } else if (byId[id]) { S.miss[id] = 1; delete S.ok[id]; } save(); };

  const itemsOf = l => l.area === 'math' ? [0, 1, 2, 3].map(i => l.id + '#' + i) : BANK.filter(q => q.lesson === l.id).map(q => q.id);
  const examIds = n => BANK.filter(q => q.exam === n).sort((a, b) => AO.indexOf(a.area) - AO.indexOf(b.area)).map(q => q.id);
  const EX = { 3: '예상 문제', 1: '모의시험 1회', 2: '모의시험 2회' }, EO = [3, 1, 2];
  const ALL = [...LES.flatMap(itemsOf), ...EO.flatMap(examIds)];
  const done = l => itemsOf(l).every(i => S.ok[i]);
  const missed = () => ALL.filter(i => S.miss[i] && byId[i]);

  /* 날짜 */
  const DL = new Date('2027-01-14T21:00:00+09:00'), OUT = new Date('2027-01-20T10:00:00+09:00');
  const kday = d => Math.floor((d.getTime() + 9 * 36e5) / 864e5);
  const mdd = k => { const d = new Date(k * 864e5); return `${d.getUTCMonth() + 1}월\u00a0${d.getUTCDate()}일`; };
  function headline() {
    const now = new Date(), n = kday(DL) - kday(now);
    if (now >= OUT) return ['합격자 발표가 시작됐습니다', '입학 홈페이지에서 결과를 확인하세요'];
    if (now >= DL) return ['지원 접수가 끝났습니다', '합격자 발표는 2027년 1월 20일(수) 오전 10시입니다'];
    if (n === 0) return ['오늘 밤 9시에 접수가 끝납니다', '서류까지 모두 냈는지 확인하세요'];
    return [`접수 마감까지 ${n}일 남았습니다`, '2027년 1월 14일(목) 밤 9시'];
  }
  function pace(rest) {
    const today = kday(new Date()), room = Math.max(1, kday(DL) - 3 - today), per = Math.max(1, Math.ceil(rest / room));
    const w = ['', '하나', '두 개', '세 개', '네 개', '다섯 개'][per] || per + '개';
    return `남은 공부는 ${rest}개입니다. 하루에 ${w}씩 하면 ${mdd(today + Math.ceil(rest / per) - 1)}에 끝납니다.`;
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
    const ok = ALL.filter(i => S.ok[i]).length, no = missed().length, f = pix.length / ALL.length;
    const nOk = ok === ALL.length ? pix.length : Math.min(pix.length - 1, ok ? Math.max(1, Math.round(ok * f)) : 0), nNo = no ? Math.max(1, Math.min(pix.length - nOk, Math.round(no * f))) : 0;
    const on = new Set(order.slice(0, nOk)), bad = new Set(order.slice(nOk, nOk + nNo));
    for (let y = 0; y < H; y++) for (let k = 0; k < W; k++) {
      const x = y % 2 ? W - 1 - k : k, px = x * cw, py = y * ch;
      const far = Math.max(...[[0, 0], [cw, 0], [0, ch], [cw, ch]].map(([a, b]) => Math.hypot(px + a - cx, py + b - cy))), near = Math.hypot(Math.max(0, Math.abs(px + cw / 2 - cx) - cw / 2), Math.max(0, Math.abs(py + ch / 2 - cy) - ch / 2));
      if (near > rad) continue;
      const key = x + ',' + y, full = far <= rad - 3, cls = full ? 'd' + (on.has(key) ? ' on' : bad.has(key) ? ' no' : '') : 'e';
      dies.push(`<rect class="${cls}" x="${px + .7}" y="${py + .7}" width="${cw - 1.4}" height="${ch - 1.4}"${scan && full ? ` style="animation-delay:${Math.round((y * W + k) * 1.7)}ms"` : ''}/>`);
    }
    return `<svg class="${scan ? 'scan' : ''}" viewBox="${cx - 193} ${cy - 193} 386 386" role="img" aria-label="전체 ${ALL.length}문항 가운데 ${ok}문항을 맞힌 진도 지도"><defs><clipPath id="wf"><path d="M${cx} ${cy - rad}a${rad} ${rad} 0 1 1 -.01 0Z"/></clipPath></defs><circle class="disc" cx="${cx}" cy="${cy}" r="${rad + 4}"/><g clip-path="url(#wf)">${dies.join('')}</g><circle cx="${cx}" cy="${cy + rad + 6}" r="7" fill="#FFD02E"/></svg>`;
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

  /* 한 문제씩 풀기 */
  let keys = null;
  function quiz(box, qs, ids, end) {
    let i = 0, right = 0;
    const show = () => {
      const q = qs[i];
      box.innerHTML = `<div class="qhead"><span>${esc(q.kind || '')}</span><span>${i + 1} / ${qs.length}</span></div>${ask(q)}<div class="chs">${q.c.map((_, k) => `<button class="ch" data-k="${k}"><span class="n">${k + 1}</span><span class="x">${label(q, k)}</span></button>`).join('')}</div><div aria-live="polite" class="res"></div>`;
      $$('.ch', box).forEach(b => b.onclick = () => answer(+b.dataset.k));
      keys = k => { const b = $$('.ch', box)[k]; if (b && !b.disabled) answer(k); };
    };
    const answer = p => {
      const q = qs[i], good = p === q.a; if (good) right++; mark(ids[i], good);
      $('.chs', box).outerHTML = shown(q, p);
      $('.res', box).innerHTML = `<div class="why"><b>${good ? '맞았습니다' : `정답은 ${q.a + 1}번입니다`}</b><p>${esc(q.why)}</p></div><div class="btns"><button class="btn go">${i + 1 < qs.length ? '다음 문제' : '결과 보기'}</button></div>`;
      keys = null; const g = $('.go', box); g.focus({ preventScroll: true });
      g.onclick = () => { i++; if (i < qs.length) { show(); box.scrollIntoView({ block: 'start' }); } else { end(right, qs.length); box.scrollIntoView({ block: 'start' }); } };
    };
    show();
  }
  document.addEventListener('keydown', e => { if (keys && e.key >= '1' && e.key <= '5' && !/TEXTAREA|INPUT/.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) keys(+e.key - 1); });

  /* 화면 */
  const nextLesson = () => LES.find(l => !done(l));
  const stepLi = s => `<li><label><input type="checkbox" data-s="${s.id}"${S.chk[s.id] ? ' checked' : ''}><span>${esc(s.t)}</span></label><p>${esc(s.d)}</p></li>`;
  const bindSteps = () => $$('[data-s]').forEach(c => c.onchange = () => { S.chk[c.dataset.s] = c.checked ? 1 : 0; save(); });

  function home() {
    const [h, sub] = headline(), n = nextLesson(), ex = EO.filter(k => !S.exam[k]), rest = LES.filter(l => !done(l)).length + ex.length;
    const ok = ALL.filter(i => S.ok[i]).length, ms = missed().length, open = new Date() < DL;
    const cta = S.run ? `<a class="btn" href="#exam/${S.run.n}">풀던 시험 이어서 보기</a>` : n ? `<a class="btn" href="#study/${n.id}">‘${esc(n.t)}’ 공부하기</a>` : ex.length ? `<a class="btn" href="#exam/${ex[0]}">${EX[ex[0]]} 풀기</a>` : `<a class="btn" href="#essay">지원서 글 다듬기</a>`;
    const todo = STEPS.filter(s => !S.chk[s.id]).slice(0, 3);
    main.innerHTML = `<section class="hero"><div class="wrap"><div><h1 tabindex="-1">${h}</h1><p class="when">${sub}</p>${open && rest ? `<p class="pace">${pace(rest)}</p>` : ''}<div class="btns">${cta}</div></div><div class="waferbox">${wafer(true)}</div></div></section>
      <div class="wrap wcap">${ALL.length}문항 가운데 ${ok}문항을 맞혔습니다.${ms ? ` <a href="#retest">틀린 ${ms}문항 다시 풀기</a>` : ''}</div>
      <section class="sec wrap"><h2>글이 70점, 시험이 30점입니다</h2><div class="bar"><a href="#essay"><b>70</b>자기소개서와 학업계획서</a><a href="#study"><b>30</b>학업수행<wbr>검사</a></div><p class="lead read">둘을 더해 60점이 안 되면 모집 인원이 남아도 불합격입니다. 글은 학과 교수 두 명이 읽고 매긴 점수의 평균을 냅니다.</p></section>
      <div class="wrap two"><section class="sec">${todo.length ? `<h2>먼저 할 일</h2><ul class="steps">${todo.map(stepLi).join('')}</ul><p><a href="#apply">지원 순서와 날짜 모두 보기</a></p>` : '<h2>지원 준비를 모두 마쳤습니다</h2><p><a href="#apply">지원 순서와 날짜 보기</a></p>'}</section>
      <section class="sec"><h2>영역별 진도</h2><ul class="areas">${AO.slice(1).concat('school').map(a => `<li><b>${AREA[a]}</b><span class="strip" role="img" aria-label="${ALL.filter(i => areaOf(i) === a).length}문항 가운데 ${ALL.filter(i => areaOf(i) === a && S.ok[i]).length}문항 맞힘">${ALL.filter(i => areaOf(i) === a).map(i => `<i class="${S.ok[i] ? 'on' : S.miss[i] ? 'no' : ''}"></i>`).join('')}</span></li>`).join('')}</ul></section></div>`;
    bindSteps();
  }
  const areaOf = i => byId[i] ? byId[i].area : 'math';

  function study() {
    const ms = missed().length;
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">공부</h1><p class="lead">한 단원은 10분 안팎입니다. 정리한 내용을 읽고 바로 네 문제를 풉니다.</p>${ms ? `<div class="btns" style="margin:0 0 26px"><a class="btn ghost" href="#retest">틀린 ${ms}문항 다시 풀기</a></div>` : ''}
      ${['lang', 'math', 'ethic', 'comp', 'school'].map(a => `<h2 class="group">${AREA[a]}</h2><ul class="lessons">${LES.filter(l => l.area === a).map(l => { const it = itemsOf(l), k = it.filter(i => S.ok[i]).length; return `<li><a href="#study/${l.id}"${done(l) ? ' class="fin"' : ''}><span>${esc(l.t)}</span><small>${done(l) ? '마침' : k ? `${k} / ${it.length}` : `${l.min}분`}</small></a></li>`; }).join('')}</ul>`).join('')}</div></div>`;
  }

  const block = b => b[0] === 'p' ? `<p>${esc(b[1])}</p>` : b[0] === 'ex' ? `<div><div class="ex"><b>${esc(b[1])}</b><ol>${b[2].map(x => `<li>${esc(x)}</li>`).join('')}</ol></div></div>` : `<table class="tbl"><thead><tr>${b[1].map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${b[2].map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  function learn(id) {
    const l = lesson[id]; if (!l) return study();
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">${esc(l.t)}</h1><div class="note">${l.body.map(block).join('')}</div><section class="quiz" aria-label="확인 문제"></section></div></div>`;
    const box = $('.quiz'), start = () => {
      const ids = itemsOf(l), qs = l.area === 'math' ? GEN.set(id) : ids.map(i => byId[i]);
      quiz(box, qs, ids, (r, n) => {
        const nx = nextLesson();
        box.innerHTML = `<p class="score">${n}문제 가운데 ${r}문제를 맞혔습니다</p>${r < n ? `<p>위의 정리를 한 번 더 읽고 다시 풀어 보세요.</p>` : ''}<div class="btns">${nx && nx.id !== id ? `<a class="btn" href="#study/${nx.id}">‘${esc(nx.t)}’ 공부하기</a>` : !nx ? '<a class="btn" href="#exam">모의시험 보기</a>' : ''}<button class="btn ghost again">${l.area === 'math' ? '숫자를 바꿔 다시 풀기' : '다시 풀기'}</button></div>`;
        $('.again', box).onclick = start;
      });
    };
    start();
  }

  function retest() {
    const ids = missed();
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">틀린 문제 다시 풀기</h1>${ids.length ? '<section class="quiz" style="margin-top:20px"></section>' : '<p>지금은 다시 풀 문제가 없습니다.</p><div class="btns"><a class="btn" href="#study">공부하기</a></div>'}</div></div>`;
    if (ids.length) quiz($('.quiz'), ids.map(i => byId[i]), ids, (r, n) => { $('.quiz').innerHTML = `<p class="score">${n}문제 가운데 ${r}문제를 맞혔습니다</p><div class="btns">${missed().length ? '<button class="btn again">남은 문제 다시 풀기</button>' : ''}<a class="btn ghost" href="#">홈으로</a></div>`; const a = $('.again'); if (a) a.onclick = retest; });
  }

  /* 모의시험 */
  let tick = null;
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  function examHome() {
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">모의시험</h1><p class="lead">실제 검사와 같이 34문항을 35분 동안 풉니다. 한 문항에 1분꼴이므로 막히면 넘어가고 끝에 다시 봅니다. </p><p>예상 문제는 학교 맛보기에 나온 유형을 모두 넣고, 다른 사이버대가 공개한 견본의 유형을 더해 새로 만들었습니다. 실제 기출문제와 영역별 문항 수는 학교가 공개하지 않습니다.</p>
      <ul class="lessons">${EO.map(n => { const e = S.exam[n], ids = examIds(n), k = e ? ids.filter(i => e.ans[i] === byId[i].a).length : 0; return `<li><a href="#exam/${n}${e && !(S.run && S.run.n === n) ? '/result' : ''}"${e ? ' class="fin"' : ''}><span>${EX[n]}</span><small>${S.run && S.run.n === n ? '푸는 중' : e ? `${ids.length}문항 중 ${k}` : '35분'}</small></a></li>`; }).join('')}</ul>
      <h2>학교가 공개한 맛보기 시험</h2><p>실제 시험과 같은 화면에서 14문항을 풀어 볼 수 있습니다. 화면에 익숙해지도록 시험 전에 한 번은 풀어 보세요.</p><div class="btns"><a class="btn ghost" href="${SITE}/user/comm/html/go_AG09.do" target="_blank" rel="noopener">학교 맛보기 시험 열기</a></div></div></div>`;
  }
  function exam(n) {
    const ids = examIds(n); if (!ids.length) return examHome();
    if (!S.run || S.run.n !== n) {
      main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">${EX[n]}</h1><p class="lead">시작하면 35분이 흐릅니다. 창을 닫아도 시간은 계속 갑니다.</p>${S.run ? `<p>${EX[S.run.n]}를 푸는 중입니다. 새로 시작하면 풀던 답은 지워집니다.</p>` : ''}<div class="btns"><button class="btn st">시작하기</button><a class="btn ghost" href="#exam">돌아가기</a></div></div></div>`;
      $('.st').onclick = () => { S.run = { n, end: Date.now() + 35 * 6e4, ans: {}, p: 0 }; save(); exam(n); scrollTo(0, 0); };
      return;
    }
    const run = S.run, pages = Math.ceil(ids.length / 2);
    const finish = () => { clearInterval(tick); S.exam[n] = { ans: run.ans, used: Math.min(2100, Math.round((run.end - Date.now()) / -1000 + 2100)) }; ids.forEach(i => mark(i, run.ans[i] === byId[i].a)); S.run = null; save(); location.hash = `exam/${n}/result`; };
    if (Date.now() >= run.end) return finish();
    main.innerHTML = `<div class="wrap"><h1 class="skip" tabindex="-1">${EX[n]}</h1><div class="ebar"><span>${EX[n]}</span><span class="tm" role="timer"></span></div><div class="examgrid"><div class="side"><div class="sheet" aria-label="답안표">${ids.map((_, i) => `<button data-i="${i}">${i + 1}</button>`).join('')}</div></div><div class="body"></div></div></div><dialog><p></p><div class="btns"><button class="btn no">계속 풀기</button><button class="btn ghost yes">제출하기</button></div></dialog>`;
    const body = $('.body'), dlg = $('dialog');
    const sheet = () => $$('.sheet button').forEach((b, i) => { b.className = (ids[i] in run.ans ? 'on' : '') + (Math.floor(i / 2) === run.p ? ' now' : ''); b.setAttribute('aria-label', `${i + 1}번 ${ids[i] in run.ans ? run.ans[ids[i]] + 1 + '번을 고름' : '안 풂'}`); });
    const page = () => {
      body.innerHTML = [0, 1].map(k => run.p * 2 + k).filter(i => i < ids.length).map(i => { const q = byId[ids[i]]; return `<div class="eq"><div class="qhead"><span>${i + 1}번</span><span>${AREA[q.area]}</span></div>${ask(q)}<fieldset class="chs" aria-label="${i + 1}번 보기">${q.c.map((_, c) => `<label class="ch"><input type="radio" name="q${i}" value="${c}"${run.ans[ids[i]] === c ? ' checked' : ''}><span class="n">${c + 1}</span><span class="x">${label(q, c)}</span></label>`).join('')}</fieldset></div>`; }).join('') + `<div class="btns">${run.p ? '<button class="btn ghost pv">이전 쪽</button>' : ''}${run.p < pages - 1 ? '<button class="btn nx">다음 쪽</button>' : ''}<button class="btn ${run.p < pages - 1 ? 'ghost' : ''} sb">답안 제출</button></div>`;
      $$('input', body).forEach(r => r.onchange = () => { run.ans[ids[+r.name.slice(1)]] = +r.value; save(); sheet(); });
      const go = d => () => { run.p += d; save(); page(); scrollTo(0, 0); };
      if ($('.pv')) $('.pv').onclick = go(-1); if ($('.nx')) $('.nx').onclick = go(1);
      $('.sb').onclick = () => { const e = ids.filter(i => !(i in run.ans)).length; $('p', dlg).textContent = e ? `안 푼 문항이 ${e}개 있습니다. 제출할까요?` : '모든 문항을 풀었습니다. 제출할까요?'; dlg.showModal(); };
      sheet();
    };
    $$('.sheet button').forEach(b => b.onclick = () => { run.p = Math.floor(b.dataset.i / 2); save(); page(); scrollTo(0, 0); });
    $('.no', dlg).onclick = () => dlg.close(); $('.yes', dlg).onclick = () => { dlg.close(); finish(); };
    const clock = () => { const s = Math.max(0, Math.round((run.end - Date.now()) / 1000)); $('.tm').textContent = `남은 시간 ${mmss(s)}`; $('.ebar').classList.toggle('late', s <= 300); if (!s) finish(); };
    clearInterval(tick); tick = setInterval(clock, 500); clock(); page();
  }
  function result(n) {
    const e = S.exam[n]; if (!e) return exam(n);
    const ids = examIds(n), good = i => e.ans[i] === byId[i].a, k = ids.filter(good).length, bad = ids.filter(i => !good(i));
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">${EX[n]} 결과</h1><p class="score">${ids.length}문항 가운데 ${k}문항을 맞혔습니다</p><p class="lead">걸린 시간은 ${Math.floor(e.used / 60)}분 ${e.used % 60}초입니다.</p>
      <table class="tbl"><thead><tr><th scope="col">영역</th><th scope="col">맞힌 문항</th></tr></thead><tbody>${AO.map(a => { const l = ids.filter(i => byId[i].area === a); return `<tr><td>${AREA[a]}</td><td>${l.length}문항 중 ${l.filter(good).length}</td></tr>`; }).join('')}</tbody></table>
      ${bad.length ? `<h2>틀린 문항</h2>${bad.map(i => { const q = byId[i]; return `<details class="rv"><summary>${ids.indexOf(i) + 1}번 ${esc(q.kind)}${i in e.ans ? '' : ' (안 풂)'}</summary><div class="in">${ask(q)}${shown(q, e.ans[i])}<div class="why"><p>${esc(q.why)}</p></div></div></details>`; }).join('')}` : ''}
      <div class="btns">${missed().length ? '<a class="btn" href="#retest">틀린 문제 다시 풀기</a>' : ''}<button class="btn ghost re">처음부터 다시 보기</button><a class="btn ghost" href="#exam">모의시험 목록</a></div></div></div>`;
    $('.re').onclick = () => { delete S.exam[n]; save(); location.hash = 'exam/' + n; };
  }

  /* 지원서 글 */
  let doc = 'intro';
  function essay() {
    const D = ESSAY.find(d => d.id === doc), v = i => S.essay[doc + i] || '';
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">지원서 글</h1><p class="lead">학교가 정한 물음에 답하는 글입니다. 자기소개서와 학업계획서를 각각 띄어쓰기를 포함해 1,000자 안으로 씁니다. 여기에 쓴 글은 이 기기에만 저장됩니다.</p>
      <p class="warn">설비 이름, 공정 조건, 수율 같은 회사 내부 정보는 적지 않습니다.</p>
      <div class="tabs">${ESSAY.map(d => `<button data-d="${d.id}" aria-pressed="${d.id === doc}">${d.t}</button>`).join('')}</div>
      ${D.qs.map((q, i) => `<div class="eitem"><h2><label for="t${i}">${esc(q[0])}</label></h2><p class="hint">${esc(q[1])}</p><ul>${q[2].map(x => `<li>${esc(x)}</li>`).join('')}</ul><textarea id="t${i}" data-i="${i}">${esc(v(i))}</textarea></div>`).join('')}
      <div class="cnt"><span aria-live="off"></span><button class="btn cp">전체 복사</button></div>
      <p style="margin-top:22px">쓰기 전에 <a href="${SITE}/user/comm/html/go_AG20.do" target="_blank" rel="noopener">학교가 올려 둔 작성 예시</a>를 읽어 보면 분량과 말투를 짐작할 수 있습니다.</p></div></div>`;
    const texts = () => D.qs.map((_, i) => v(i).trim()).filter(Boolean), count = () => { const n = [...texts().join('\n')].length; $('.cnt span').textContent = `${D.t} ${n.toLocaleString()} / 1,000자`; $('.cnt').classList.toggle('over', n > 1000); };
    $$('textarea').forEach(t => { const fit = () => { t.style.height = 'auto'; t.style.height = Math.max(170, t.scrollHeight + 4) + 'px'; }; t.oninput = () => { S.essay[doc + t.dataset.i] = t.value; save(); count(); fit(); }; fit(); });
    $$('[data-d]').forEach(b => b.onclick = () => { doc = b.dataset.d; essay(); });
    $('.cp').onclick = async e => { const b = e.target, s = texts().join('\n'); let ok = true; try { await navigator.clipboard.writeText(s); } catch (x) { ok = false; } b.textContent = !s ? '쓴 글이 없습니다' : ok ? '복사했습니다' : '복사하지 못했습니다'; setTimeout(() => b.textContent = '전체 복사', 1800); };
    count();
  }

  function apply() {
    main.innerHTML = `<div class="wrap page"><div class="read"><h1 tabindex="-1">일정과 서류</h1>
      <h2 style="margin-top:22px">지원할 수 있는 사람</h2><ul class="facts"><li>입학일을 기준으로 삼성전자 DS부문에 1년 이상 재직하고 회사 추천을 받은 사람</li><li>고등학교를 졸업했거나 고졸 검정고시에 합격한 사람</li></ul>
      <h2 style="margin-top:34px">지원 순서</h2><ol class="steps">${STEPS.map(stepLi).join('')}</ol>
      <h2 style="margin-top:34px">시험 보는 날</h2><ul class="facts"><li>유선 인터넷에 연결한 컴퓨터로 봅니다. 휴대폰이면 LTE나 안정된 와이파이를 씁니다.</li><li>동료와 같은 장소에서 시험을 보거나 답을 나누면 부정행위로 입학이 취소될 수 있습니다.</li><li>시험 중에 문제가 생기면 02-2290-0082로 바로 전화합니다. 평일은 밤 10시, 주말은 오후 6시까지 받습니다.</li></ul>
      <h2 style="margin-top:34px">합격한 뒤</h2><ul class="facts"><li>수업료는 학교가 절반을 감면하고 회사가 절반을 내서 본인이 내는 돈은 없습니다.</li><li>다른 학과로 옮기거나 다른 학과를 부전공, 복수전공할 수 없습니다.</li><li>본인 뜻으로 퇴직하면 입학이 취소되거나 제적됩니다.</li></ul>
      <div class="links" style="margin-top:34px"><a class="btn" href="${SITE}/user/nwAdms/go/samsung/index.do" target="_blank" rel="noopener">학교 모집요강과 지원서</a><a class="btn ghost" href="${SITE}/user/comm/html/go_AG_9.do" target="_blank" rel="noopener">서류 내는 방법</a><a class="btn ghost" href="tel:02-2290-0082">입학 상담 02-2290-0082</a></div></div></div>`;
    bindSteps();
  }

  function render(first) {
    clearInterval(tick); keys = null;
    const [a, b, c] = location.hash.replace(/^#/, '').split('/');
    ({ study: () => b ? learn(b) : study(), exam: () => b ? (c === 'result' ? result(+b) : exam(+b)) : examHome(), essay, apply, retest }[a] || home)();
    $$('.nav a').forEach(x => { if (x.dataset.tab === (a === 'retest' ? 'study' : a || 'home')) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    if (first !== true) { scrollTo(0, 0); const h = $('h1', main); if (h) h.focus({ preventScroll: true }); }
  }
  addEventListener('hashchange', render);
  render(true);
})();
