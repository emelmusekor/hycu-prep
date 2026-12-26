/* 연습 문제 만들기: 재료(data.js)와 숫자를 섞어 부를 때마다 새 문제를 낸다 */
(function (root) {
  'use strict';
  function build(DATA, GEN) {
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[R(0, a.length - 1)];
    const mix = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const some = (l, n) => mix(l).slice(0, n), won = n => Number(n).toLocaleString('ko-KR'), opts = GEN.opts;
    // 받침에 맞는 조사
    const fin = w => { const s = String(w).replace(/[^0-9A-Za-z가-힣]+$/, ''), c = s.charCodeAt(s.length - 1); return c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : /[036]$/.test(s) ? 1 : /[178LRlr]$/.test(s) ? 8 : /[MNmn]$/.test(s) ? 1 : 0; };
    const jo = (w, a, b) => w + (fin(w) ? a : b), eun = w => jo(w, '은', '는'), iga = w => jo(w, '이', '가'), eul = w => jo(w, '을', '를'), gwa = w => jo(w, '과', '와');
    const ro = w => w + (fin(w) && fin(w) !== 8 ? '으로' : '로'), qt = w => `'${w}'`, after = (w, f) => qt(w) + f(w).slice(String(w).length);
    // 정답 하나와 오답 넷을 섞는다. 오답은 문자열이거나 [문자열, 그 보기를 골랐을 때 보여 줄 설명]
    function make(area, kind, q, box, right, wrong, why, extra) {
      const seen = new Set([right]), w = mix(wrong).map(x => Array.isArray(x) ? x : [x, '']).filter(x => !seen.has(x[0]) && seen.add(x[0])).slice(0, 4), a = R(0, 4);
      w.splice(a, 0, [right, '']);
      const o = { area, kind, q, box: box || '', c: w.map(x => x[0]), a, why };
      if (w.some(x => x[1])) o.wc = w.map(x => x[1]);
      return Object.assign(o, extra);
    }
    const num = (kind, q, box, o, why, fig) => Object.assign({ area: 'math', kind, q, box: box || '', why }, o, fig ? { fig } : {});
    const T = {};
    const add = (id, area, lesson, t, list, f) => { T[id] = { area, lesson, t, n: list.length, f: i => f(list[i]) }; };

    /* 언어 */
    add('REL', 'lang', 'L1', '낱말 관계', DATA.rel.flatMap(g => g.pairs.map(p => [g, p])), ([g, p]) => {
      const verb = x => /다$/.test(x.a) && x.a.length > 1, ex0 = g.pairs.filter(x => x !== p && x.b !== p.b && x.a !== p.a), ex1 = ex0.filter(x => verb(x) === verb(p)), ex = pick(ex1.length ? ex1 : ex0);
      return make('lang', '낱말 관계', '다음 두 낱말의 관계가 같아지도록 빈칸에 알맞은 말을 고르시오.', `${ex.a} : ${ex.b} = ${p.a} : (   )`, p.b, p.x, `${ex.s} ${p.s}`);
    });
    add('WORD', 'lang', 'L1', '비슷한 말과 반대말', DATA.word.flatMap(w => [...(w.only ? [] : [[w, 0]]), ...(w.ant ? [[w, 1]] : [])]), ([w, anti]) => anti
      ? make('lang', '반대말', `${qt(w.w)}의 반대말은 무엇인가?`, '', w.ant, [[w.syn, `${after(w.syn, eun)} ${after(w.w, gwa)} 비슷한 말입니다.`], ...w.x], `${w.s} 반대말은 ${qt(w.ant)}입니다.`)
      : make('lang', '비슷한 말', `${after(w.w, gwa)} 뜻이 가장 비슷한 말은 무엇인가?`, '', w.syn, w.ant ? [[w.ant, `${after(w.ant, eun)} ${qt(w.w)}의 반대말입니다.`], ...w.x] : w.x, `${w.s} 비슷한 말은 ${qt(w.syn)}입니다.`));

    const twoWay = l => l.flatMap(e => [[e, 0], [e, 1]]);
    add('SPELL', 'lang', 'L2', '맞춤법', twoWay(DATA.spell), ([e, bad]) => {
      const o = some(DATA.spell.filter(x => x.ok !== e.ok), 4);
      return bad ? make('lang', '맞춤법', '다음 중 맞춤법이 틀린 것을 고르시오.', '', e.no, o.map(x => x.ok), `${after(e.ok, iga)} 맞습니다. ${e.s}`)
        : make('lang', '맞춤법', '다음 중 맞춤법이 옳은 것을 고르시오.', '', e.ok, o.map(x => [x.no, `${after(x.ok, ro)} 적습니다. ${x.s}`]), `${e.s} 나머지는 ${o.map(x => qt(x.ok)).join(', ')}${ro(o[3].ok).slice(o[3].ok.length)} 적습니다.`);
    });
    const sentence = (id, t, list, word) => add(id, 'lang', 'L2', t, twoWay(list), ([e, bad]) => {
      const o = some(list.filter(x => x.ok !== e.ok), 4);
      return bad ? make('lang', t, `다음 중 ${word} 틀린 문장을 고르시오.`, '', e.no, o.map(x => x.ok), `${qt(e.ok)}라고 써야 합니다. ${e.s}`)
        : make('lang', t, `다음 중 ${word} 옳은 문장을 고르시오.`, '', e.ok, o.map(x => [x.no, `${qt(x.ok)}라고 써야 합니다. ${x.s}`]), e.s);
    });
    sentence('SENT', '바른 문장', DATA.sent, '맞춤법이'); sentence('SPACE', '띄어쓰기', DATA.space, '띄어쓰기가');

    const isv = m => /일이다$/.test(m) ? m.slice(0, -2) + '이라는' : m + '는', means = e => e.k === '관용 표현' ? `${qt(e.t)}의 뜻은 ${qt(e.m)}입니다.` : /다$/.test(e.m) ? `${after(e.t, eun)} ${isv(e.m)} 뜻입니다.` : `${after(e.t, eun)} ${eul(e.m)} 뜻합니다.`;
    [['PROV', '속담'], ['HANJA', '한자성어'], ['GWAN', '관용 표현']].forEach(([id, k]) => {
      const list = DATA.idiom.filter(e => e.k === k);
      add(id, 'lang', 'L3', k, list.flatMap(e => e.e ? [[e, 0], [e, 1], [e, 2]] : [[e, 0], [e, 1]]), ([e, form]) => {
        const g = new Set([e.g]), no = new Set(e.nx), o = mix(list).filter(x => !no.has(x.t) && !g.has(x.g) && g.add(x.g)).slice(0, 4), w = o.map(x => [x.t, means(x)]);
        if (form === 1) return make('lang', k, `${k} ${qt(e.t)}의 뜻으로 알맞은 것은 무엇인가?`, '', e.m, o.map(x => [x.m, `${qt(x.t)}의 뜻입니다.`]), means(e));
        if (form === 2) return make('lang', k, `다음 상황에 어울리는 ${eun(k)} 무엇인가?`, e.e, e.t, w, means(e));
        return make('lang', k, k === '관용 표현' ? `뜻이 ${qt(e.m)}인 ${eun(k)} 무엇인가?` : /다$/.test(e.m) ? `${qt(isv(e.m).slice(0, /일이다$/.test(e.m) ? -3 : -1))}${/일이다$/.test(e.m) ? '이라는' : '는'} 뜻의 ${eun(k)} 무엇인가?` : `${after(e.m, eul)} 뜻하는 ${eun(k)} 무엇인가?`, '', e.t, w, means(e));
      });
    });

    add('CONN', 'lang', 'L4', '이어 주는 말', DATA.conn, e => make('lang', '이어 주는 말', '빈칸에 알맞은 이어 주는 말은 무엇인가?', e.box, e.a, e.x, e.s));
    // 보기마다 어울리는 조사가 다르면 답이 드러나므로 두 꼴을 함께 보인다
    const both = (box, words) => box.replace(/\(   \)(을|를|이|가|은|는|과|와|으로|로)(?=[ .,?!]|$)/, (m, j) => {
      const r = /로$/.test(j), z = words.map(w => fin(w) && !(r && fin(w) === 8)); if (z.every(Boolean) || !z.some(Boolean)) return m;
      return '(   )' + (r ? '(으)로' : ['을/를', '이/가', '은/는', '과/와'].find(p => p.split('/').includes(j)));
    });
    add('FILL', 'lang', 'L4', '문맥에 맞는 낱말', DATA.fill, e => make('lang', '문맥에 맞는 낱말', '빈칸에 들어갈 낱말로 알맞은 것은 무엇인가?', both(e.box, [e.a, ...e.x]), e.a, e.x, e.s));
    add('READ', 'lang', 'L4', '글 읽기', DATA.read, e => make('lang', e.kind, e.q, e.box, e.a, e.x, e.s));
    add('ORDER', 'lang', 'L4', '문장 순서', DATA.order, e => {
      const L = ['(가)', '(나)', '(다)', '(라)'], str = p => p.map(i => L[i]).join('-');
      let at; do at = mix([0, 1, 2, 3]); while (at.every((v, i) => v === i)); // at[i] = 바른 순서 i번째 문장이 놓인 자리
      const show = []; at.forEach((pos, i) => show[pos] = `${L[pos]} ${e.l[i]}`);
      const right = str(at), sw = (p, a, b) => { const q = [...p]; [q[a], q[b]] = [q[b], q[a]]; return q; }, near = new Set([[0, 1], [1, 2], [2, 3], [0, 2], [1, 3]].map(([a, b]) => str(sw(at, a, b))));
      const all = []; for (let i = 0; i < 256; i++) { const p = [i >> 6, i >> 4 & 3, i >> 2 & 3, i & 3]; if (new Set(p).size === 4) all.push(str(p)); }
      const lo = all.filter(x => x < right), hi = all.filter(x => x > right), n = pick([0, 1, 2, 3, 4].filter(k => k <= lo.length && 4 - k <= hi.length)); // 정답 번호가 한쪽에 몰리지 않게 한다
      const take = (l, k) => l.map(x => [Math.random() * (near.has(x) ? 1 : 2.4), x]).sort((x, y) => x[0] - y[0]).slice(0, k).map(x => x[1]);
      const c = [...take(lo, n), right, ...take(hi, 4 - n)].sort(); return { area: 'lang', kind: '문장 순서', q: '다음 문장을 순서대로 바르게 배열한 것을 고르시오.', box: show.join('\n'), c, a: c.indexOf(right), why: `${e.s} 바른 순서는 ${right}입니다.` };
    });

    /* 결론 고르기 */
    const NAMES = ['지수', '민호', '서연', '준영', '하은', '유진', '태희', '수빈', '정민', '은주', '성훈', '미경'], TRUE = '다음이 모두 사실일 때 반드시 참인 것은 무엇인가?';
    const ALLOF = [ // 집단, 가진 성질, 성질의 반대, 꾸미는 말
      ['우체국 직원', '운전면허가 있다', '운전면허가 없다', '운전면허가 있는'], ['이 아파트 주민', '주차증을 받았다', '주차증을 받지 않았다', '주차증을 받은'], ['등산 모임 회원', '등산화가 있다', '등산화가 없다', '등산화가 있는'],
      ['요리 학원 수강생', '앞치마를 샀다', '앞치마를 사지 않았다', '앞치마를 산'], ['도서관 봉사자', '회원증을 만들었다', '회원증을 만들지 않았다', '회원증을 만든'], ['야간 근무자', '간식을 받는다', '간식을 받지 않는다', '간식을 받는'],
      ['수영반 학생', '수영모를 쓴다', '수영모를 쓰지 않는다', '수영모를 쓰는'], ['신입 사원', '안전 교육을 들었다', '안전 교육을 듣지 않았다', '안전 교육을 들은'], ['합창단원', '악보를 볼 줄 안다', '악보를 볼 줄 모른다', '악보를 볼 줄 아는'], ['자전거 동호회 회원', '안전모를 쓴다', '안전모를 쓰지 않는다', '안전모를 쓰는']
    ];
    const IFTHEN = [ // 조건, 결과, 결과가 일어나지 않음, 결론, 함부로 고르기 쉬운 말
      ['비가 오면 세차장은 문을 닫는다.', '오늘 세차장은 문을 열었다.', '오늘은 비가 오지 않았다.', ['오늘은 비가 왔다.', '내일은 비가 온다.', '비가 오지 않으면 세차장은 늘 문을 연다.', '세차장이 문을 닫은 날은 모두 비가 온 날이다.', '내일도 세차장은 문을 연다.']],
      ['지하철이 늦으면 민호는 지각한다.', '오늘 민호는 지각하지 않았다.', '오늘 지하철은 늦지 않았다.', ['오늘 지하철은 늦었다.', '민호가 지각한 날은 모두 지하철이 늦은 날이다.', '지하철이 늦지 않으면 민호는 지각하지 않는다.', '내일 지하철은 늦지 않는다.', '민호는 지각한 적이 없다.']],
      ['주문이 100개를 넘으면 가게는 저녁에도 문을 연다.', '어제 가게는 저녁에 문을 열지 않았다.', '어제 주문은 100개를 넘지 않았다.', ['어제 주문은 100개를 넘었다.', '주문이 100개를 넘지 않으면 저녁에 문을 열지 않는다.', '저녁에 문을 연 날은 모두 주문이 100개를 넘은 날이다.', '어제 가게에는 주문이 하나도 없었다.', '오늘 가게는 저녁에 문을 연다.']],
      ['창문이 열려 있으면 에어컨이 꺼진다.', '지금 에어컨이 켜져 있다.', '지금 창문은 열려 있지 않다.', ['지금 창문이 열려 있다.', '창문이 닫혀 있으면 에어컨은 늘 켜져 있다.', '에어컨이 꺼져 있으면 창문이 열려 있다.', '에어컨은 하루 종일 켜져 있다.', '창문은 한 번도 열린 적이 없다.']],
      ['눈이 많이 오면 등산로를 막는다.', '오늘 등산로를 막지 않았다.', '오늘 눈이 많이 오지 않았다.', ['오늘 눈이 많이 왔다.', '등산로를 막은 날은 모두 눈이 많이 온 날이다.', '눈이 오지 않으면 등산로를 막지 않는다.', '내일은 등산로를 막는다.', '오늘은 날씨가 맑았다.']],
      ['회원이면 배송비를 내지 않는다.', '은주는 배송비를 냈다.', '은주는 회원이 아니다.', ['은주는 회원이다.', '회원이 아니면 늘 배송비를 낸다.', '배송비를 내지 않은 사람은 모두 회원이다.', '은주는 다음에도 배송비를 낸다.', '은주는 물건을 처음 샀다.']],
      ['알람이 울리면 성훈은 일어난다.', '오늘 아침 성훈은 일어나지 않았다.', '오늘 아침 알람은 울리지 않았다.', ['오늘 아침 알람이 울렸다.', '알람이 울리지 않으면 성훈은 일어나지 못한다.', '성훈이 일어난 날은 모두 알람이 울린 날이다.', '성훈은 알람 시계가 없다.', '내일 아침 알람은 울린다.']],
      ['기름이 떨어지면 보일러가 멈춘다.', '지금 보일러가 돌아가고 있다.', '지금 기름은 떨어지지 않았다.', ['지금 기름이 떨어졌다.', '보일러가 멈추면 기름이 떨어진 것이다.', '기름이 있으면 보일러는 멈추지 않는다.', '보일러는 새로 산 것이다.', '내일은 보일러가 멈춘다.']]
    ];
    const CHAIN = [ // [집단], [성질1 서술, 꾸미는 말], [성질2 서술, 꾸미는 말], 성질1 부정, 성질2 부정
      ['요리반 학생', '앞치마가 있다', '앞치마가 있는', '조리실을 쓸 수 있다', '조리실을 쓸 수 있는', '앞치마가 없다', '조리실을 쓸 수 없다'], ['정회원', '출입증이 있다', '출입증이 있는', '주말에도 들어올 수 있다', '주말에도 들어올 수 있는', '출입증이 없다', '주말에 들어올 수 없다'],
      ['응급 구조반원', '무전기를 받는다', '무전기를 받는', '무전기 교육을 듣는다', '무전기 교육을 듣는', '무전기를 받지 않는다', '무전기 교육을 듣지 않는다'], ['3층 직원', '새 의자를 쓴다', '새 의자를 쓰는', '의자 설문에 답했다', '의자 설문에 답한', '새 의자를 쓰지 않는다', '의자 설문에 답하지 않았다'],
      ['텃밭 회원', '장갑을 받았다', '장갑을 받은', '물뿌리개를 빌릴 수 있다', '물뿌리개를 빌릴 수 있는', '장갑을 받지 않았다', '물뿌리개를 빌릴 수 없다'], ['저녁반 수강생', '교재를 샀다', '교재를 산', '강의 영상을 볼 수 있다', '강의 영상을 볼 수 있는', '교재를 사지 않았다', '강의 영상을 볼 수 없다']
    ];
    const MORE = [['키가 크다', '키가 큰', '키가 가장 큰'], ['나이가 많다', '나이가 많은', '나이가 가장 많은'], ['먼저 도착했다', '먼저 도착한', '가장 먼저 도착한'], ['책을 많이 읽었다', '책을 많이 읽은', '책을 가장 많이 읽은'], ['집이 역에서 멀다', '집이 역에서 먼', '집이 역에서 가장 먼'], ['가방이 무겁다', '가방이 무거운', '가방이 가장 무거운']];
    add('LOGIC', 'lang', 'L4', '결론 고르기', [...ALLOF.map(x => ['all', x]), ...IFTHEN.map(x => ['if', x]), ...CHAIN.map(x => ['chain', x]), ...MORE.flatMap(x => [['more', x], ['most', x]])], ([k, x]) => {
      const nm = some(NAMES, 5), L = (box, right, wrong, why, q) => make('lang', '결론 고르기', q || TRUE, box, right, wrong, why);
      if (k === 'all') return L(`${eun(x[0])} 모두 ${x[1]}.\n${eun(nm[0])} ${x[0]}이다.`, `${eun(nm[0])} ${x[1]}.`, [`${x[3]} 사람은 모두 ${x[0]}이다.`, `${jo(x[0], '이', '가')} 아닌 사람은 ${x[2]}.`, `${eun(nm[0])} ${x[2]}.`, `${x[0]} 가운데 ${nm[0]}만 ${x[1]}.`, `${eun(nm[1])} ${x[1]}.`], `${eun(x[0])} 모두 ${x[1]}고 했고 ${iga(nm[0])} 거기에 듭니다. ${jo(x[0], '이', '가')} 아닌 사람이 어떤지는 알 수 없습니다.`);
      if (k === 'if') return L(`${x[0]}\n${x[1]}`, x[2], x[3], `앞의 일이 일어났다면 뒤의 일도 일어났을 것입니다. 뒤의 일이 일어나지 않았으므로 앞의 일도 일어나지 않았습니다. 다른 까닭이 있을 수 있어 나머지는 알 수 없습니다.`);
      if (k === 'chain') return L(`${eun(x[0])} 모두 ${x[1]}.\n${x[2]} 사람은 모두 ${x[3]}.`, `${eun(x[0])} 모두 ${x[3]}.`, [`${x[4]} 사람은 모두 ${x[0]}이다.`, `${x[2]} 사람은 모두 ${x[0]}이다.`, `${jo(x[0], '이', '가')} 아닌 사람은 모두 ${x[5]}.`, `${jo(x[0], '이', '가')} 아닌 사람은 모두 ${x[6]}.`], `두 문장을 이으면 ${eun(x[0])} 모두 ${x[3]}는 말이 됩니다. 거꾸로 말한 문장은 알 수 없습니다.`);
      const say = (a, b) => `${eun(nm[a])} ${nm[b]}보다 ${x[0]}.`, ord = `${nm.slice(0, k === 'most' ? 5 : 4).join(', ')} 순서입니다`;
      if (k === 'most') { const last = R(0, 1); return L(mix([[0, 1], [1, 2], [2, 3], [3, 4]]).map(p => say(...p)).join('\n'), last ? nm[4] : nm[0], nm.slice(last ? 0 : 1, last ? 4 : 5), `${x[1]} 사람부터 적으면 ${ord}.`, last ? `다섯 사람을 ${x[1]} 사람부터 차례로 세울 때 맨 끝에 서는 사람은 누구인가?` : `다섯 사람 가운데 ${x[2]} 사람은 누구인가?`); }
      const ok = pick([[0, 2], [1, 3], [0, 3]]); return L(mix([[0, 1], [1, 2], [2, 3]]).map(p => say(...p)).join('\n'), say(...ok), [say(2, 0), say(3, 1), say(3, 0), say(1, 0), say(2, 1), say(3, 2)], `${x[1]} 사람부터 적으면 ${ord}.`);
    });

    /* 수리 */
    const tpl = (id, lesson, t, fs) => add(id, 'math', lesson, t, fs, f => f());
    const G = GEN.G, near = (v, l, u, o) => opts(v, l, u, o);
    tpl('CALC', 'M1', '계산식의 빈칸', [...G.M1,
      () => { const x = R(4, 15), a = R(6, 19), b = R(12, 60), c = x * a + b; return num('계산식의 빈칸', '□에 들어갈 알맞은 수를 고르시오.', `□ × ${a} + ${b} = ${c}`, near(x, [x + 1, x - 1, x * a, x + 2]), `□ × ${a} = ${c} − ${b} = ${x * a}입니다. □ = ${x * a} ÷ ${a} = ${x}입니다.`); },
      () => { const b = R(3, 9), q = R(4, 12), a = b * q, x = R(5, 30), c = q * x; return num('계산식의 빈칸', '□에 들어갈 알맞은 수를 고르시오.', `${a} ÷ ${b} × □ = ${won(c)}`, near(x, [q, x + 1, x - 2, x + 3]), `앞에서부터 계산하면 ${a} ÷ ${b} = ${q}입니다. ${q} × □ = ${won(c)}이므로 □ = ${won(c)} ÷ ${q} = ${x}입니다.`); },
      () => { const x = R(6, 25), b = R(5, 20), k = R(3, 9), c = (x + b) * k; return num('계산식의 빈칸', '□에 들어갈 알맞은 수를 고르시오.', `(□ + ${b}) × ${k} = ${c}`, near(x, [x + b, x + 1, x - 1, x + 4]), `${c} ÷ ${k} = ${x + b}이므로 괄호 안은 ${x + b}입니다. □ = ${x + b} − ${b} = ${x}입니다.`); }
    ]);
    tpl('ADD', 'M1', '덧셈과 뺄셈', [
      () => { const v = [R(60, 98), R(12, 49), R(11, 39), R(12, 40)], s = v[0] - v[1] + v[2] - v[3]; if (s < 5) return T.ADD.f(0); return num('덧셈과 뺄셈', '다음을 계산한 값을 고르시오.', `${v[0]} − ${v[1]} + ${v[2]} − ${v[3]}`, near(s, [s + 10, s - 10, s + 2, s - 2, v[0] - v[1] - v[2] - v[3]]), `왼쪽부터 차례로 계산합니다. ${v[0]} − ${v[1]} = ${v[0] - v[1]}, ${v[0] - v[1]} + ${v[2]} = ${v[0] - v[1] + v[2]}, ${v[0] - v[1] + v[2]} − ${v[3]} = ${s}입니다.`); },
      () => { const v = [R(120, 480), R(65, 290), R(48, 190)], s = v[0] + v[1] - v[2]; return num('덧셈과 뺄셈', '다음을 계산한 값을 고르시오.', `${v[0]} + ${v[1]} − ${v[2]}`, near(s, [s + 10, s - 10, s + 100, s - 100]), `왼쪽부터 차례로 계산합니다. ${v[0]} + ${v[1]} = ${v[0] + v[1]}, ${v[0] + v[1]} − ${v[2]} = ${s}입니다.`); },
      () => { const a = R(3, 9) * 10 + R(1, 9), x = R(15, 60), c = a + x; return num('덧셈과 뺄셈', '□에 들어갈 알맞은 수를 고르시오.', `${a} + □ − ${R(0, 0) + 8} = ${c - 8}`, near(x, [x - 8, x + 8, x + 10, x - 10]), `${c - 8} + 8 = ${c}이므로 ${a} + □ = ${c}입니다. □ = ${c} − ${a} = ${x}입니다.`); }
    ]);
    tpl('PCT', 'M2', '퍼센트와 비율', G.M2);
    const MIXES = [['쌀', '물', '컵'], ['밀가루', '우유', '컵'], ['간장', '식초', '숟가락'], ['딸기', '설탕', '컵'], ['시멘트', '모래', '삽']];
    tpl('RATIO', 'M2', '비례', [
      () => { const [a, b, u] = pick(MIXES), p = R(2, 4), q = p + R(1, 4), k = R(2, 6), v = q * k; return num('비례', `${a} ${p}${u}에 ${b} ${q}${eul(u).slice(-1)} 넣는다. 같은 비율로 ${a}${eul(a).slice(-1)} ${p * k}${u} 쓰면 ${eun(b)} 몇 ${u} 필요한가?`.replace(`${q}${eul(u).slice(-1)}`, `${q}${eul(u)}`), '', near(v, [q + p * k - p, v + 1, v - q, v + q], u), `${iga(a)} ${p}에서 ${p * k}${ro(String(p * k)).slice(String(p * k).length)} ${k}배가 되었습니다. ${b}도 ${k}배 하면 ${q} × ${k} = ${v}${u}입니다.`); },
      () => { const [a, u] = pick([['사과', '개'], ['공책', '권'], ['생수', '병'], ['달걀', '개'], ['볼펜', '자루']]), n = R(3, 6), one = pick([400, 500, 600, 700, 800, 900, 1200]), m = n + R(2, 6), v = one * m; return num('비례', `${a} ${n}${u}의 값이 ${won(one * n)}원이다. 같은 값으로 ${m}${eul(u)} 사면 얼마인가?`, '', near(v, [one * n + one, v - one, v + one, one * n * 2], '원', { step: one }), `하나의 값은 ${won(one * n)} ÷ ${n} = ${won(one)}원입니다. ${won(one)} × ${m} = ${won(v)}원입니다.`); },
      () => { const p = R(2, 4), q = p + R(1, 5), u = pick([50, 100, 150, 200]), t = (p + q) * u, v = q * u; return num('비례', `과일 원액과 물을 ${p} : ${ro(String(q))} 섞어 음료 ${won(t)}mL를 만들었다. 음료에 넣은 물은 몇 mL인가?`, '', near(v, [p * u, t - u, v + u, v - u], 'mL', { step: u }), `전체를 ${p} + ${q} = ${ro(String(p + q))} 나누면 한 몫은 ${won(t)} ÷ ${p + q} = ${u}mL입니다. 물은 ${u} × ${q} = ${won(v)}mL입니다.`); }
    ]);
    const line = l => l.map(n => String(n).replace('-', '−')).join('   ');
    const seq = (l, v, w, why, box) => num('규칙 수열', '일정한 규칙에 따라 수를 늘어놓았다. □에 들어갈 수를 고르시오.', box || line(l) + '   □', near(v, w, '', { neg: true }), why);
    tpl('SEQ', 'M3', '규칙 수열', [...G.M3,
      () => { const m = pick([2, 2, 3]), c = pick(m === 2 ? [1, -1, 2, 3] : [1, -1, -2]), l = [R(2, 5)]; while (l.length < 5) l.push(l[l.length - 1] * m + c); const v = l[4] * m + c; return seq(l, v, [l[4] * m, v + m, 2 * l[4] - l[3], v - 2], `앞의 수에 ${eul(String(m))} 곱하고 ${eul(String(Math.abs(c)))} ${c > 0 ? '더하면' : '빼면'} 다음 수가 됩니다. ${l[4]} × ${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)} = ${v}입니다.`); },
      () => { const k = R(0, 5), s = R(1, 3), l = [0, 1, 2, 3, 4].map(i => (s + i) ** 2 + k), v = (s + 5) ** 2 + k, d = l[4] - l[3]; return seq(l, v, [l[4] + d, v + 1, v - 1, v + 2], `이웃한 두 수의 차가 ${l.slice(1).map((x, i) => x - l[i]).join(', ')}로 2씩 커집니다. 다음 차는 ${d + 2}이므로 ${l[4]} + ${d + 2} = ${v}입니다.`); },
      () => { const a = R(2, 5), l = [R(1, 5)]; while (l.length < 6) l.push(l.length % 2 ? l[l.length - 1] + a : l[l.length - 1] * 2); const v = l[5] * 2; return seq(l, v, [l[5] + a, v + a, v - 2, v + 2], `${eul(String(a))} 더하는 계산과 2를 곱하는 계산이 번갈아 나옵니다. 이번에는 2를 곱할 차례라 ${l[5]} × 2 = ${v}입니다.`); },
      () => { const k = R(1, 3), l = [R(70, 120)]; for (let i = 1; i < 5; i++) l.push(l[i - 1] - k * i); const v = l[4] - k * 5; return seq(l, v, [l[4] - k * 4, v + 1, v - 1, v - k], `빼는 수가 ${[1, 2, 3, 4].map(i => k * i).join(', ')}로 ${k}씩 커집니다. 다음에는 ${eul(String(k * 5))} 빼므로 ${l[4]} − ${k * 5} = ${v}입니다.`); },
      () => { const e = pick([3, 5, 7, 9]), l = [32, 16, 8, 4, 2].map(x => x * e), v = e; return seq(l, v, [e * 2 - 2, e + 1, e - 1, e + 2], `앞의 수를 2로 나누면 다음 수가 됩니다. ${l[4]} ÷ 2 = ${v}입니다.`); },
      () => { const a = R(5, 9), b = R(1, 4), l = [R(4, 20)]; while (l.length < 6) l.push(l.length % 2 ? l[l.length - 1] + a : l[l.length - 1] - b); const v = l[5] - b; return seq(l, v, [l[5] + a, v + 1, v - 1, l[5] + b], `${eul(String(a))} 더하는 계산과 ${eul(String(b))} 빼는 계산이 번갈아 나옵니다. 이번에는 뺄 차례라 ${l[5]} − ${b} = ${v}입니다.`); },
      () => { const d = R(4, 12), s = R(2, 20), l = [0, 1, 2, 3, 4, 5].map(i => s + d * i), h = R(1, 4), v = l[h]; return seq(l, v, [v + 1, v - 1, v + 2, v - 2], `이웃한 두 수의 차가 ${d}입니다. □는 ${l[h - 1]} + ${d} = ${v}입니다.`, l.map((x, i) => i === h ? '□' : x).join('   ')); }
    ]);
    // 기호 규칙: 보기 셋에 맞는 다른 간단한 규칙이 오답을 가리키면 숫자를 다시 고른다
    const FAM = []; for (let p = -3; p <= 3; p++) for (let q = -3; q <= 3; q++) for (let r = -1; r <= 2; r++) for (let s = -6; s <= 6; s++) if ([p, q, r, s].filter(Boolean).length <= 2) FAM.push((a, b) => p * a + q * b + r * a * b + s);
    const nk = n => eul(String(n));
    const RULES = [
      k => [(a, b) => a * b + k, `두 수를 곱한 뒤 ${nk(k)} 더하는`, (a, b) => `${a} × ${b} + ${k}`], k => [(a, b) => a * b - k, `두 수를 곱한 뒤 ${nk(k)} 빼는`, (a, b) => `${a} × ${b} − ${k}`],
      () => [(a, b) => a * b + a, '두 수를 곱한 뒤 앞의 수를 더하는', (a, b) => `${a} × ${b} + ${a}`], () => [(a, b) => a * b + b, '두 수를 곱한 뒤 뒤의 수를 더하는', (a, b) => `${a} × ${b} + ${b}`],
      () => [(a, b) => a * b - b, '두 수를 곱한 뒤 뒤의 수를 빼는', (a, b) => `${a} × ${b} − ${b}`], k => [(a, b) => (a + b) * k, `두 수를 더한 뒤 ${nk(k)} 곱하는`, (a, b) => `(${a} + ${b}) × ${k}`],
      k => [(a, b) => a * k + b, `앞의 수에 ${nk(k)} 곱한 뒤 뒤의 수를 더하는`, (a, b) => `${a} × ${k} + ${b}`], k => [(a, b) => a + b * k, `뒤의 수에 ${nk(k)} 곱한 뒤 앞의 수를 더하는`, (a, b) => `${a} + ${b} × ${k}`], k => [(a, b) => a + b + k, `두 수를 더한 뒤 ${nk(k)} 더하는`, (a, b) => `${a} + ${b} + ${k}`]
    ];
    const sym = nested => () => {
      for (let t = 0; t < 400; t++) {
        const [f, say, ex] = pick(RULES)(R(2, 4)), s = pick(['◎', '★', '◆', '♣', '◇', '▲', '♠', '○']), used = new Set(), P = [];
        while (P.length < 3) { const a = R(2, 8), b = R(2, 8), k = a + ',' + b; if (a !== b && !used.has(k)) { used.add(k); P.push([a, b]); } }
        const fit = FAM.filter(g => P.every(([a, b]) => g(a, b) === f(a, b))), box = P.map(([a, b]) => `${a} ${s} ${b} = ${f(a, b)}`).join('\n');
        let q, v, w, why, all;
        if (nested) { const a = R(2, 4), b = R(1, 3), c = R(1, 4), m = f(b, c); if (b === c || m < 1 || m > 20) continue; v = f(a, m); q = `${a} ${s} (${b} ${s} ${c})`; w = [f(f(a, b), c), a * m, v + a, v - 2]; all = fit.map(g => g(a, g(b, c))); why = `괄호 안을 먼저 계산하면 ${ex(b, c)} = ${m}입니다. ${ex(a, m)} = ${v}입니다.`; }
        else { let a, b; do { a = R(3, 9); b = R(2, 9); } while (used.has(a + ',' + b) || a === b); v = f(a, b); q = `${a} ${s} ${b}`; w = [a * b, a + b, v + a, v - b]; all = fit.map(g => g(a, b)); why = `${ex(a, b)} = ${v}입니다.`; }
        const o = near(v, w); if (all.some(x => x !== v && o.c.includes(won(x).replace('-', '−')))) continue;
        return num('기호 규칙', `기호 ${s}의 규칙을 찾아 ${q}의 값을 고르시오.`, box, o, `${say} 규칙입니다. ${why}`);
      }
    };
    tpl('SYM', 'M4', '기호 규칙', [sym(false), sym(false), sym(true)]);
    tpl('SPEED', 'M5', '속력', G.M5.slice(0, 2)); tpl('MIX', 'M5', '농도', G.M5.slice(2, 4)); tpl('WORK', 'M5', '함께 하는 일', G.M5.slice(4));
    const clock = m => { const h = Math.floor(m / 60), n = m % 60; return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시${n ? ` ${n}분` : ''}`; }, DAY = ['월', '화', '수', '목', '금', '토', '일'].map(d => d + '요일');
    tpl('TIME', 'M5', '시간 계산', [
      () => { const s = R(7, 15) * 60 + R(3, 11) * 5, h = R(1, 3), m = R(3, 11) * 5; if (s % 60 + m < 60) return T.TIME.f(0); const v = s + h * 60 + m, w = [v - 60, v + 60, v - 10, v + 10, v - 40 > s ? v - 40 : v + 40]; return make('math', '시간 계산', `${clock(s)}에 출발해 ${h}시간 ${m}분이 걸렸다. 도착한 시각은 언제인가?`, '', clock(v), w.map(clock), `분끼리 더하면 ${s % 60} + ${m} = ${s % 60 + m}분이고, 60분을 1시간으로 올리면 ${s % 60 + m - 60}분입니다. 도착한 시각은 ${clock(v)}입니다.`.replace(' 0분입니다', ' 0분입니다')); },
      () => { const s = R(8, 11) * 60 + R(5, 11) * 5, e = R(13, 18) * 60 + R(0, 4) * 5, v = e - s, say = x => `${Math.floor(x / 60)}시간${x % 60 ? ` ${x % 60}분` : ''}`; return make('math', '시간 계산', `${clock(s)}에 시작한 일을 ${clock(e)}에 마쳤다. 걸린 시간은 얼마인가?`, '', say(v), [v + 60, v - 60, v + 10, v - 10, v + 20].map(say), `${clock(s)}부터 낮 12시까지 ${say(720 - s).replace('0시간 ', '')}, 낮 12시부터 ${clock(e)}까지 ${say(e - 720)}입니다. 더하면 ${say(v)}입니다.`); },
      () => { const d = R(0, 6), n = R(10, 60), r = n % 7; if (!r) return T.TIME.f(2); const v = DAY[(d + r) % 7]; return make('math', '시간 계산', `오늘은 ${DAY[d]}이다. ${n}일 뒤는 무슨 요일인가?`, '', v, DAY.filter(x => x !== v), `요일은 7일마다 되풀이됩니다. ${n} ÷ 7 = ${Math.floor(n / 7)}이고 나머지가 ${r}이므로 ${DAY[d]}에서 ${r}일 뒤인 ${v}입니다.`); }
    ]);
    tpl('AGE', 'M5', '나이', [
      () => { for (;;) { const k = R(2, 4), x = R(2, 15), s = R(8, 30), kid = s - x, dad = k * s - x; if (kid < 3 || dad - kid < 23 || dad - kid > 40 || dad > 70) continue; return num('나이', `올해 아버지는 ${dad}세, 자녀는 ${kid}세이다. 아버지의 나이가 자녀 나이의 ${k}배가 되는 때는 몇 년 후인가?`, '', near(x, [x + 2, x - 1, x + 4, s], '년 후'), `□년 후라고 하면 ${dad} + □ = ${k} × (${kid} + □)입니다. □ = ${x}이면 아버지는 ${dad + x}세, 자녀는 ${s}세로 ${k}배가 됩니다.`); } },
      () => { const d = R(2, 9), y = R(12, 45), t = 2 * y + d, v = y + d; return num('나이', `언니와 동생의 나이를 더하면 ${t}세이고, 언니가 동생보다 ${d}세 많다. 언니는 몇 세인가?`, '', near(v, [y, v + 1, v - 1, v + d], '세'), `합에서 차를 빼면 동생 나이의 두 배입니다. (${t} − ${d}) ÷ 2 = ${y}이므로 동생은 ${y}세, 언니는 ${y} + ${d} = ${v}세입니다.`); }
    ]);
    tpl('AVG', 'M6', '평균', G.M6.slice(0, 2));
    const SHOP = [['어느 빵집의 요일별 식빵 판매량', '판매량(개)', '개'], ['어느 도서관의 요일별 방문자 수', '방문자(명)', '명'], ['어느 정류장의 요일별 버스 이용자 수', '이용자(명)', '명'], ['어느 가게의 요일별 우유 판매량', '판매량(병)', '병']];
    tpl('TABLE', 'M6', '표 읽기', [
      () => { const [t, r, u] = pick(SHOP), D = ['월', '화', '수', '목', '금'], m = R(30, 70); let l; do { l = [0, 0, 0, 0].map(() => m + R(-15, 15)); l.push(m * 5 - l.reduce((a, b) => a + b)); } while (new Set(l).size < 5 || l[4] < 12); const s = m * 5, mid = [...l].sort((a, b) => a - b)[2]; return num('표 읽기', `표는 ${t}이다. 하루 평균은 얼마인가?`, '', near(m, [mid, m + 2, m - 2, m + 4], u), `모두 더하면 ${s}${u}입니다. 5일로 나누면 ${s} ÷ 5 = ${m}${u}입니다.`, { type: 'table', head: ['', ...D], rows: [[r, ...l]] }); },
      () => { const [t, r, u] = pick(SHOP), D = ['월', '화', '수', '목', '금']; let l; do l = D.map(() => R(20, 90)); while (new Set(l).size < 5); const hi = Math.max(...l), lo = Math.min(...l), v = hi - lo; return num('표 읽기', `표는 ${t}이다. 가장 많은 날과 가장 적은 날의 차는 얼마인가?`, '', near(v, [v + 10, v - 10, v + 2, hi - l[0]], u), `가장 많은 날은 ${D[l.indexOf(hi)]}요일 ${hi}${u}, 가장 적은 날은 ${D[l.indexOf(lo)]}요일 ${lo}${u}입니다. ${hi} − ${lo} = ${v}${u}입니다.`, { type: 'table', head: ['', ...D], rows: [[r, ...l]] }); },
      () => { const N = ['가', '나', '다', '라', '마']; let d, h, m; do { d = N.map(() => R(15, 23)); h = N.map(() => R(6, 10)); m = N.map((_, i) => d[i] * h[i]); } while (new Set(m).size < 5 || m.indexOf(Math.max(...m)) === d.indexOf(Math.max(...d))); const a = m.indexOf(Math.max(...m)); return { area: 'math', kind: '표 읽기', q: '표는 직원 다섯 명의 이번 달 근무 일수와 하루 근무 시간이다. 총 근무 시간이 가장 많은 직원은 누구인가?', box: '', c: N, a, why: `근무 일수에 하루 근무 시간을 곱하면 ${N.map((n, i) => `${n} ${m[i]}`).join(', ')}시간입니다. ${iga(N[a])} 가장 많습니다.`, fig: { type: 'table', head: ['직원', ...N], rows: [['근무 일수(일)', ...d], ['하루 시간(시간)', ...h]] } }; }
    ]);
    tpl('BLOCK', 'M6', '블록 세기', [G.M6[2],
      () => { const h = [[], [], []]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const cap = Math.min(r ? h[r - 1][c] : 3, c ? h[r][c - 1] : 3); h[r][c] = r + c === 0 ? 3 : Math.max(0, cap - R(0, 1)); } const v = h.flat().reduce((a, b) => a + b); if (v < 9 || v > 22) return T.BLOCK.f(1); return num('블록 세기', '같은 크기의 블록을 쌓았다. 보이지 않는 아래쪽도 모두 채워져 있을 때 블록은 모두 몇 개인가?', '', near(v, [h.flat().filter(Boolean).length, v + 1, v - 1, v + 2], '개'), `자리마다 몇 층인지 세어 줄마다 더합니다. 뒤쪽 줄부터 ${h.map(r => r.reduce((a, b) => a + b)).filter(Boolean).join(' + ')} = ${v}개입니다.`, { type: 'blocks', h }); }
    ]);
    const CO = { 빨강: '#E0323C', 주황: '#F0811A', 노랑: '#F7D21E', 연두: '#93C83D', 초록: '#1E9A4C', 청록: '#0C8C8C', 파랑: '#1C6FC4', 남색: '#2B3A8F', 보라: '#7A3E98', 자주: '#B2246E' }, WHEEL = Object.keys(CO);
    const far = WHEEL.slice(0, 5).map((c, i) => [c, WHEEL[i + 5]]), side = WHEEL.map((c, i) => [c, WHEEL[(i + 1) % 10]]).filter(p => !(p[0] === '남색' && p[1] === '보라'));
    const colors = (odd, rest, why) => { const a = R(0, 4), l = rest.map(p => R(0, 1) ? p : [p[1], p[0]]); l.splice(a, 0, odd); return { area: 'math', kind: '색 조합', q: '두 색의 조합 가운데 성격이 다른 하나를 고르시오.', box: '', c: l.map(p => `${gwa(p[0])} ${p[1]}`), a, sw: l.map(p => p.map(x => CO[x])), why }; };
    tpl('COLOR', 'M6', '색 조합', [
      () => { const o = pick(side); return colors(o, some(far, 4), `${gwa(o[0])} ${eun(o[1])} 색상환에서 이웃한 비슷한 색입니다. 나머지 네 짝은 마주 보는 보색입니다.`); },
      () => { const o = pick(far); return colors(o, some(side, 4), `${gwa(o[0])} ${eun(o[1])} 색상환에서 마주 보는 보색입니다. 나머지 네 짝은 이웃한 비슷한 색입니다.`); }
    ]);
    const same = n => () => {
      const g = []; do { g.length = 0; for (let i = 0; i < n * n; i++) g.push(R(0, 1)); } while (g.reduce((a, b) => a + b) < n * n * .3 || g.reduce((a, b) => a + b) > n * n * .7);
      const str = x => { const r = []; for (let i = 0; i < n; i++) r.push(x.slice(i * n, i * n + n).join('')); return r.join('/'); }, right = str(g), cells = some([...g.keys()], 4), a = R(0, 4), row = i => Math.floor(i / n) + 1, ORD = ['첫째', '둘째', '셋째', '넷째', '다섯째'];
      const w = cells.map(i => { const x = [...g]; x[i] = 1 - x[i]; return str(x); }), p = [...w]; p.splice(a, 0, right); const wc = cells.map(i => `위에서 ${ORD[row(i) - 1]} 줄이 다릅니다.`); wc.splice(a, 0, '');
      return { area: 'math', kind: '같은 그림 찾기', q: '위의 그림과 똑같은 것을 고르시오.', box: '', c: ORD.map(o => o + ' 그림'), a, why: '한 줄씩 비교해 다른 칸이 보이면 그 보기를 지웁니다. 나머지 네 그림은 한 칸씩 다릅니다.', fig: { type: 'pat', g: right }, pat: p, wc };
    };
    tpl('SAME', 'M6', '같은 그림 찾기', [same(4), same(5)]);

    /* 사이버윤리와 컴퓨터: 알맞은 문장과 알맞지 않은 문장 */
    const act = (id, area, lesson, t) => {
      const topics = DATA.act.filter(a => a.lesson === lesson);
      add(id, area, lesson, t, topics.flatMap(p => [...p.good.map((s, i) => [p, 1, i]), ...p.bad.map((s, i) => [p, 0, i])]), ([p, good, i]) => {
        const s = (good ? p.good : p.bad)[i];
        if (Math.random() < .3) {
          const ng = pick([2, 2, 3]), g = some(p.good.filter(x => x !== s), ng - (good ? 1 : 0)), b = some(p.bad.filter(x => x !== s), 4 - ng - (good ? 0 : 1)); (good ? g : b).push(s);
          const l = mix([...g.map(x => [x, 1]), ...b.map(x => [x, 0])]), K = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'], key = m => m.map(k => K[k]).join(', '), right = key([0, 1, 2, 3].filter(k => l[k][1]));
          const sub = []; for (let m = 1; m < 16; m++) { const k = [0, 1, 2, 3].filter(j => m >> j & 1); if (k.length === 2 || k.length === 3) sub.push(key(k)); }
          const c = [right, ...some(sub.filter(x => x !== right), 4)].sort((x, y) => x.length - y.length || (x < y ? -1 : 1));
          return { area, kind: p.kind, q: p.q3, box: l.map((x, k) => `${K[k]}. ${x[0][0]}`).join('\n'), c, a: c.indexOf(right), why: l.map((x, k) => `${K[k]}. ${x[1] ? '맞습니다.' : '틀립니다.'} ${x[0][1]}`).join('\n') };
        }
        return make(area, p.kind, good ? p.q1 : p.q2, '', s[0], good ? p.bad : p.good.map(x => [x[0], `맞는 말입니다. ${x[1]}`]), s[1]);
      });
    };
    act('ACTC1', 'ethic', 'C1', '개인정보와 보안'); act('ACTC2', 'ethic', 'C2', '저작권'); act('ACTC3', 'ethic', 'C3', '온라인 예절');
    const DEF = { 익명성: '누구인지 드러나지 않는', 개방성: '누구에게나 열려 있는', 평등성: '나이나 지위에 상관없이 같은 자격으로 참여하는', 비대면성: '얼굴을 마주하지 않고 만나는', 자율성: '참여할지, 무엇을 할지 스스로 정하는', 신속성: '정보가 빠르게 전해지는', 쌍방향성: '정보를 양쪽이 서로 주고받는' };
    const def = t => `${eun(t)} ${DEF[t]} 특성입니다.`;
    add('TRAIT', 'ethic', 'C3', '사이버 공간의 특성', DATA.trait.flatMap(t => t.d.map(d => [t, d])), ([t, d]) => {
      if (R(0, 1)) return make('ethic', '사이버 공간의 특성', '다음과 관계 깊은 사이버 공간의 특성은 무엇인가?', d, t.t, [...DATA.trait.filter(x => x !== t).map(x => [x.t, def(x.t)]), '폐쇄성', '일방성'], def(t.t));
      return make('ethic', '사이버 공간의 특성', `사이버 공간의 특성 가운데 ${qt(t.t)}에 대한 설명으로 알맞은 것은 무엇인가?`, '', d, some(DATA.trait.filter(x => x !== t), 4).map(x => [pick(x.d), `${x.t}에 대한 설명입니다.`]), def(t.t));
    });

    act('ACTK1', 'comp', 'K1', '파일 관리'); act('ACTK2', 'comp', 'K2', '저장과 압축'); act('ACTK3', 'comp', 'K3', '인터넷 이용');
    add('KEY', 'comp', 'K1', '단축키', twoWay(DATA.key), ([e, back]) => {
      const o = some(DATA.key.filter(x => x !== e), 4), say = x => `${x.t}의 기능은 ${qt(x.f)}입니다.`;
      return back ? make('comp', '단축키', `단축키 ${e.t}의 기능으로 알맞은 것은 무엇인가?`, '', e.f, o.map(x => [x.f, `${x.t}의 기능입니다.`]), say(e)) : make('comp', '단축키', `${e.d} 쓰는 단축키를 고르시오.`, '', e.t, o.map(x => [x.t, say(x)]), say(e));
    });
    const EXT = { 문서: ['hwp', 'docx', 'pdf', 'txt'], 그림: ['jpg', 'png', 'gif', 'bmp'], 소리: ['mp3', 'wav', 'wma'], 동영상: ['mp4', 'avi', 'mov', 'wmv', 'mkv'], 압축: ['zip', '7z', 'rar'], '표 계산': ['xlsx'], '발표 자료': ['pptx'] };
    const kindOf = x => Object.keys(EXT).find(k => EXT[k].includes(x)), extSay = x => `${eun(x)} ${kindOf(x)} 파일의 확장자입니다.`;
    add('EXT', 'comp', 'K1', '파일 확장자', Object.values(EXT).flat().flatMap(x => [[x, 0], [x, 1], [x, 2]]), ([x, form]) => {
      const k = kindOf(x), other = Object.keys(EXT).filter(y => y !== k);
      if (form === 1) return make('comp', '파일 확장자', `확장자가 ${x}인 파일은 어떤 파일인가?`, '', `${k} 파일`, other.map(y => `${y} 파일`), extSay(x));
      if (form === 2) { const big = other.filter(y => EXT[y].length >= 4), g = pick(big); return make('comp', '파일 확장자', `다음 확장자 가운데 ${g} 파일이 아닌 것은 무엇인가?`, '', x, some(EXT[g], 4), `${extSay(x)} 나머지는 모두 ${g} 파일입니다.`); }
      return make('comp', '파일 확장자', `다음 중 ${k} 파일의 확장자는 무엇인가?`, '', x, some(other, 4).map(y => { const z = pick(EXT[y]); return [z, extSay(z)]; }), extSay(x));
    });
    const IN = ['키보드', '마우스', '스캐너', '마이크', '웹캠', '바코드 리더기', '조이스틱', '지문 인식기'], OUT = ['모니터', '프린터', '스피커', '빔 프로젝터', '이어폰'], STO = ['SSD', '하드디스크', 'USB 메모리', 'SD 카드'], ETC = ['CPU', 'RAM', '메인보드', '그래픽 카드'];
    const devSay = x => IN.includes(x) ? `${eun(x)} 정보를 컴퓨터에 넣는 입력 장치입니다.` : OUT.includes(x) ? `${eun(x)} 처리한 결과를 내보내는 출력 장치입니다.` : STO.includes(x) ? `${eun(x)} 전원을 꺼도 자료가 남는 보조기억장치입니다.` : x === 'RAM' ? 'RAM은 전원을 끄면 내용이 지워지는 주기억장치입니다.' : x === 'CPU' ? 'CPU는 계산과 명령을 맡는 중앙 처리 장치입니다.' : `${eun(x)} 컴퓨터 본체 안에 들어가는 부품입니다.`;
    add('DEV', 'comp', 'K2', '컴퓨터 장치', [...IN.flatMap(x => [['in', x], ['notout', x]]), ...OUT.flatMap(x => [['out', x], ['notin', x]]), ...STO.map(x => ['sto', x]), ['pair', 0], ['pair', 1], ['pair', 2]], ([k, x]) => {
      const m = (q, right, wrong, why) => make('comp', '컴퓨터 장치', q, '', right, wrong.map(w => [w, IN.concat(OUT, STO, ETC).includes(w) ? devSay(w) : '']), why || devSay(right));
      if (k === 'in') return m('다음 중 입력 장치는 무엇인가?', x, [...some(OUT, 3), 'CPU']); if (k === 'out') return m('다음 중 출력 장치는 무엇인가?', x, [...some(IN, 3), 'CPU']);
      if (k === 'notin') return m('다음 중 입력 장치가 아닌 것은 무엇인가?', x, some(IN, 4)); if (k === 'notout') return m('다음 중 출력 장치가 아닌 것은 무엇인가?', x, some(OUT, 4));
      if (k === 'sto') return m('전원을 꺼도 자료가 남는 보조기억장치는 무엇인가?', x, ['RAM', 'CPU', pick(IN), pick(OUT)]);
      const i = some(IN, 4), o = some(OUT, 4), p = (a, b) => `${a}, ${b}`; return m('입력 장치와 출력 장치를 차례대로 짝지은 것은 무엇인가?', p(i[0], o[0]), [p(o[1], i[1]), p(i[2], i[3]), p(o[2], o[3]), p(o[0], i[2])], `${devSay(i[0])} ${devSay(o[0])}`);
    });
    add('UNIT', 'comp', 'K2', '저장 용량', [0, 0, 1, 2, 3], k => {
      const U = ['KB', 'MB', 'GB', 'TB'], why = '저장 용량은 KB, MB, GB, TB 순서로 커집니다.';
      if (k === 0) { const up = R(0, 1), r = up ? U : [...U].reverse(), w = new Set(); while (w.size < 5) { const s = mix(U).join(', '); if (s !== r.join(', ')) w.add(s); } return make('comp', '저장 용량', `저장 용량의 단위를 ${up ? '작은 것부터 큰 것' : '큰 것부터 작은 것'}까지 바르게 나열한 것은 무엇인가?`, '', r.join(', '), [[...r].reverse().join(', '), ...w], why); }
      if (k === 1) { const big = R(0, 1), v = [[R(3, 9) * 100, 'KB'], [R(2, 9), 'MB'], [R(2, 9) * 100, 'MB'], [R(2, 9), 'GB'], [R(1, 4), 'TB']], s = v.map(x => x.join('')), i = big ? 4 : 0; return make('comp', '저장 용량', `다음 중 용량이 가장 ${big ? '큰' : '작은'} 파일은 무엇인가?`, '', s[i], s.filter((_, j) => j !== i), `${why} 숫자보다 단위를 먼저 비교합니다.`); }
      if (k === 2) { const n = R(2, 8); return make('comp', '저장 용량', `비어 있는 공간이 ${n}GB인 저장 장치에 담을 수 없는 파일의 크기는 무엇인가?`, '', `${n + R(1, 4)}GB`, [`${R(3, 9) * 100}MB`, `${R(1, 9) * 100}KB`, `${R(11, 29) * 10}MB`, n > 2 ? `${n - 1}GB` : '1GB'], `남은 공간보다 큰 파일은 담을 수 없습니다. ${why}`); }
      const f = R(2, 6), c = R(4, 12), t = f * c; return Object.assign({ area: 'comp', kind: '저장 용량', q: `남은 공간이 ${t}GB인 저장 장치에 ${f}GB짜리 영상을 몇 개까지 담을 수 있는가?`, box: '', why: `${t} ÷ ${f} = ${c}이므로 ${c}개까지 담을 수 있습니다.` }, near(c, [t - f, c + 1, c - 1, c + 2], '개'));
    });
    const term = (id, lesson, t, gs) => add(id, 'comp', lesson, t, twoWay(DATA.term.filter(x => gs.includes(x.g))), ([e, back]) => {
      const o = some(DATA.term.filter(x => x.g === e.g && x !== e), 4), s = x => `${after(x.t, eun)} ${x.d}입니다.`;
      return back ? make('comp', t, `${qt(e.t)}에 대한 설명으로 알맞은 것은 무엇인가?`, '', e.d, o.map(x => [x.d, `${qt(x.t)}에 대한 설명입니다.`]), e.s || s(e)) : make('comp', t, '다음 설명에 알맞은 말은 무엇인가?', e.d, e.t, o.map(x => [x.t, s(x)]), e.s || s(e));
    });
    term('TERM1', 'K1', '프로그램과 파일 용어', ['프로그램', '파일']); term('TERM2', 'K2', '장치 용어', ['장치']); term('TERM3', 'K3', '인터넷 용어', ['인터넷', '전자우편', '보안']);

    /* 교육이념 및 목표: 학교 공식 안내 문구 */
    const MAN = { 교양인: '폭넓은 교육을 통하여 근면하고 정직하며 겸손한 인재', 전문인: '전공분야의 심오한 이론과 기술을 겸비한 인재', 실용인: '다양한 학문의 지식을 사회에 응용할 수 있는 인재', 세계인: '문화적 다원성을 이해하고 국제사회에서 활약할 수 있는 인재', 봉사인: '지역사회와 국가, 나아가 인류사회의 번영에 공헌하는 인재' }, MK = Object.keys(MAN), H = '한양사이버대학교', VIR = '근면, 정직, 겸손, 봉사';
    const manSay = k => `${eun(k)} ${MAN[k]}입니다.`;
    const CAP = { 교양인: ['자율책임', '자기관리'], 전문인: ['지식탐구', '종합적사고'], 실용인: ['창의', '협의조정'], 세계인: ['책임의식', '글로벌소통'], 봉사인: ['나눔', '공감'] }, capSay = k => `${k}의 핵심역량은 ${gwa(CAP[k][0])} ${CAP[k][1]}입니다.`;
    const STR = [['학생가치중심의', '서비스'], ['역량강화를 위한', '교육'], ['사용자 중심', '교육플랫폼'], ['지속가능 발전을 위한', '경영']];
    const GOAL = [['폭넓은 (   )을 통하여 근면하고 정직하며 겸손한 교양인을 기른다.', '교육', ['경험', '여행', '실습', '토론', '운동'], '교양인'], ['폭넓은 교육을 통하여 근면하고 정직하며 (   ) 교양인을 기른다.', '겸손한', ['용감한', '활발한', '유능한', '엄격한', '민첩한'], '교양인'],
      ['전공분야의 심오한 (   )을 겸비한 전문인을 기른다.', '이론과 기술', ['전통과 예술', '경험과 인맥', '자본과 경영', '체력과 정신력', '이념과 사상'], '전문인'], ['다양한 학문의 지식을 (   )에 응용할 수 있는 실용인을 기른다.', '사회', ['시험', '놀이', '취미', '경쟁', '여행'], '실용인'],
      ['문화적 (   )을 이해하고 국제사회에서 활약할 수 있는 세계인을 기른다.', '다원성', ['우월성', '획일성', '희소성', '경제성', '폐쇄성'], '세계인'], ['문화적 다원성을 이해하고 (   )에서 활약할 수 있는 세계인을 기른다.', '국제사회', ['산업현장', '지역사회', '연구기관', '정보사회', '교육현장'], '세계인'],
      ['지역사회와 국가, 나아가 (   )의 번영에 공헌하는 봉사인을 기른다.', '인류사회', ['동문회', '소속 회사', '자기 가족', '고향 마을', '정보기관'], '봉사인'], ['지역사회와 국가, 나아가 인류사회의 (   )에 공헌하는 봉사인을 기른다.', '번영', ['경쟁', '통제', '분리', '축소', '침체'], '봉사인']];
    const S = [
      ...MK.map(k => () => [`${H}의 인재상 가운데 다음 설명에 해당하는 것은 무엇인가?`, MAN[k], k, MK.filter(x => x !== k).map(x => [x, manSay(x)]), manSay(k)]),
      ...MK.map(k => () => [`${H}의 인재상 가운데 ${qt(k)}에 대한 설명으로 알맞은 것은 무엇인가?`, '', MAN[k], MK.filter(x => x !== k).map(x => [MAN[x], `${x}에 대한 설명입니다.`]), manSay(k)]),
      () => [`${H}의 인재상이 아닌 것은 무엇인가?`, '', pick(['경영인', '언론인', '문화인', '체육인', '예술인']), some(MK, 4), `인재상은 ${MK.join(', ')}입니다.`],
      () => [`${H}의 교육이념은 무엇인가?`, '', '사랑의 실천', ['진리의 탐구', '자유와 창조', '성실과 협동', '지식의 나눔', '창의와 도전', '정의와 자유'], `${H}는 한양학원의 건학정신인 '사랑의 실천'을 교육이념으로 삼습니다.`],
      () => [`${H}의 교육이념이 제시하는 덕목이 아닌 것은 무엇인가?`, '', pick(['경쟁', '도전', '창조', '명예', '절약']), VIR.split(', '), `교육이념이 제시하는 덕목은 ${VIR}입니다.`],
      () => [`${H}의 교육이념이 제시하는 덕목으로만 짝지은 것은 무엇인가?`, '', VIR, ['근면, 자조, 협동, 봉사', '성실, 정직, 창의, 봉사', '정직, 도전, 겸손, 협력', '근면, 청렴, 겸손, 창조', '근면, 정직, 경쟁, 봉사', '정직, 겸손, 용기, 봉사'], `교육이념이 제시하는 덕목은 ${VIR}입니다.`],
      () => [`${H}의 교육목적이다. 빈칸에 알맞은 말은 무엇인가?`, '열린 고등교육을 통한 (   ) 양성', '창의적 전문인재', ['국제적 연구인재', '실무형 기능인재', '융합형 과학인재', '지도자형 행정인재', '도전적 경영인재'], "교육목적은 '열린 고등교육을 통한 창의적 전문인재 양성'입니다."],
      () => [`${H}의 교육목적이다. 빈칸에 알맞은 말은 무엇인가?`, '(   )을 통한 창의적 전문인재 양성', '열린 고등교육', ['엄격한 직업교육', '기초 학문교육', '집중 현장교육', '국제 교류교육', '평생 교양교육'], "교육목적은 '열린 고등교육을 통한 창의적 전문인재 양성'입니다."],
      () => [`${H}의 미션이다. 빈칸에 알맞은 말은 무엇인가?`, '실용지식과 (   )를 겸비한 창의적 전문인재 양성', '공존의 지혜', ['경쟁의 기술', '탐구의 자세', '소통의 언어', '성장의 의지', '도전의 용기'], "미션은 '실용지식과 공존의 지혜를 겸비한 창의적 전문인재 양성'입니다."],
      () => [`${H}의 미션이다. 빈칸에 알맞은 말은 무엇인가?`, '(   )과 공존의 지혜를 겸비한 창의적 전문인재 양성', '실용지식', ['연구실적', '외국어능력', '경영감각', '예술감각', '이론지식'], "미션은 '실용지식과 공존의 지혜를 겸비한 창의적 전문인재 양성'입니다."],
      () => [`${H}의 비전은 무엇인가?`, '', '행복한 미래를 함께 만들어가는 대학', ['세계를 이끄는 연구 중심 대학', '지역 산업을 선도하는 기술 대학', '첨단 과학으로 앞서가는 대학', '전통과 학문을 이어가는 대학', '도전과 창업을 이끄는 대학'], "비전은 '행복한 미래를 함께 만들어가는 대학'입니다."],
      () => [`${H}의 건학이념 전문이다. 빈칸에 알맞은 말은 무엇인가?`, '나만을 위한 것이 아니라 나라와 겨레, 나아가 (   )를 위해 이바지하는 위대한 사랑의 실천자를 기르는 데 있다.', '인류', ['학교', '회사', '동료', '후배', '경제'], "'나라와 겨레, 나아가 인류를 위해 이바지하는 위대한 사랑의 실천자'가 원문입니다."],
      () => [`${H}의 건학이념 전문이다. 빈칸에 알맞은 말은 무엇인가?`, '(   )을 이해하고 실천할 수 있도록 교육하여 근면, 정직, 겸손, 봉사할 수 있는 인간형성을 도모하고', '사랑', ['학문', '기술', '법', '자신', '세상'], "'사랑을 이해하고 실천할 수 있도록 교육하여'가 원문입니다."],
      () => [`${H}의 건학이념 전문이다. 빈칸에 알맞은 말은 무엇인가?`, '숭고한 (   )을 드높여, 나만을 위한 것이 아니라 나라와 겨레, 나아가 인류를 위해 이바지하는 위대한 사랑의 실천자를 기르는 데 있다.', '학문정신', ['애교심', '경쟁력', '기술력', '자부심', '희생정신'], "'숭고한 학문정신을 드높여'가 원문입니다."],
      ...[0, 1].map(good => () => { const g = ['배운 지식으로 동료와 이웃을 돕는다.', '맡은 일을 끝까지 성실하게 해낸다.', '모르는 것은 솔직하게 말하고 배운다.', '실수를 인정하고 바로잡는다.', '시간을 내어 봉사 활동에 참여한다.', '함께 이룬 성과를 동료의 공으로도 돌린다.'], b = ['맡은 일을 다른 사람에게 미룬다.', '어떤 일에서든 내 이익을 먼저 챙긴다.', '모르는 것을 아는 척하고 넘어간다.', '동료의 성과를 내 것으로 말한다.', '작은 약속은 지키지 않아도 된다고 여긴다.', '어려운 사람을 보고도 모른 척한다.'];
        return good ? [`${H}의 교육이념 '사랑의 실천'에 맞는 행동은 무엇인가?`, '', pick(g), b, `'사랑의 실천'은 ${VIR}의 덕목을 바탕으로 합니다.`] : [`${H}의 교육이념 '사랑의 실천'에 맞지 않는 행동은 무엇인가?`, '', pick(b), g, `'사랑의 실천'은 ${VIR}의 덕목을 바탕으로 합니다.`]; }),
      ...MK.map(k => () => [`${H}의 인재상 가운데 ${qt(k)}과 짝지어진 핵심역량은 무엇인가?`, '', CAP[k].join(', '), MK.filter(x => x !== k).map(x => [CAP[x].join(', '), `${x}과 짝지어진 핵심역량입니다.`]), capSay(k)]),
      ...MK.flatMap(k => CAP[k].map(c => () => [`${H}의 핵심역량 ${qt(c)}${fin(c) ? '은' : '는'} 어느 인재상과 짝지어져 있는가?`, '', k, MK.filter(x => x !== k).map(x => [x, capSay(x)]), capSay(k)])),
      ...GOAL.map(([box, right, wrong, k]) => () => [`${H}의 교육목표이다. 빈칸에 알맞은 말은 무엇인가?`, box, right, wrong, manSay(k)]),
      ...[['사랑의 실천을 바탕으로 학문의 심오한 (   )를 연구하고', '이론과 실무', ['역사와 문화', '제도와 규제', '유행과 소비', '경쟁과 승부', '취미와 여가']], ['열린 고등교육을 통해 교육함으로써 개인의 (   )를 실현하고', '자아', ['승리', '재테크', '취미', '명예', '경쟁 우위']], ['지역사회와 국가, 나아가 인류사회의 번영에 기여하는 (   ) 양성을 목적으로 함', '창의적 전문 인재', ['우수한 운동선수', '숙련된 통역사', '이름난 예술가', '직업 정치인', '소수의 연구자']]].map(([box, right, wrong]) => () => [`${H}의 교육목적을 풀어 쓴 글이다. 빈칸에 알맞은 말은 무엇인가?`, box, right, wrong, `원문은 '${box.replace('(   )', right)}'입니다.`]),
      () => [`${H}를 세운 한양학원의 건학이념은 어떤 사람을 기르는 것인가?`, '', '위대한 사랑의 실천자', ['위대한 지식의 탐구자', '위대한 기술의 개척자', '위대한 예술의 창조자', '위대한 역사의 기록자', '위대한 자연의 관찰자'], "건학이념은 '위대한 사랑의 실천자를 기르는 데 있다'로 끝납니다."],
      () => [`${H}의 비전이다. 빈칸에 알맞은 말은 무엇인가?`, '(   )를 함께 만들어가는 대학', '행복한 미래', ['강한 국가', '새로운 산업', '우수한 연구', '빠른 변화', '앞선 과학'], "비전은 '행복한 미래를 함께 만들어가는 대학'입니다."],
      () => [`${H}의 발전계획이 내세운 목표이다. 빈칸에 알맞은 말은 무엇인가?`, '(   )의 글로벌 No.1 한양사이버대학교', '온라인 교육', ['과학 연구', '기술 창업', '외국어 교육', '예술 교육', '체육 교육'], "목표는 '온라인 교육의 글로벌 No.1 한양사이버대학교'입니다."],
      ...STR.map(([a, b]) => () => [`${H}의 전략목표이다. 빈칸에 알맞은 말은 무엇인가?`, `${a} (   ) 혁신`, b, [...STR.filter(x => x[1] !== b).map(x => [x[1], `'${x[0]} ${x[1]} 혁신'이 전략목표입니다.`]), pick(['시설', '행사', '홍보'])], `전략목표는 '${a} ${b} 혁신'입니다.`]),
      () => [`${H}의 전략목표가 아닌 것은 무엇인가?`, '', pick(['이윤 극대화를 위한 사업 혁신', '교내 행사를 위한 시설 혁신', '순위 경쟁을 위한 홍보 혁신']), STR.map(x => `${x[0]} ${x[1]} 혁신`), '전략목표는 서비스, 교육, 교육플랫폼, 경영의 네 가지 혁신입니다.'],
      () => [`${H}의 10대 핵심역량에 속하지 않는 것은 무엇인가?`, '', pick(['이윤추구', '경쟁우위', '체력단련', '외모관리']), some(['자율책임', '자기관리', '지식탐구', '종합적사고', '창의', '협의조정', '책임의식', '글로벌소통', '나눔', '공감'], 4), '10대 핵심역량은 자율책임, 자기관리, 지식탐구, 종합적사고, 창의, 협의조정, 책임의식, 글로벌소통, 나눔, 공감입니다.']
    ];
    add('SCHOOL', 'school', 'H1', '교육이념과 목표', S, f => { const [q, box, right, wrong, why] = f(); return make('school', '교육이념과 목표', q, both(box, [right, ...wrong.map(x => Array.isArray(x) ? x[0] : x)]), right, wrong, why); });

    act('ACTH1', 'school', 'H1', '이념과 인재상 설명');
    add('VIRTUE', 'school', 'H1', '네 가지 덕목', DATA.virtue.flatMap(v => v.d.flatMap(d => [[v, d, 0], [v, d, 1]])), ([v, d, back]) => {
      const o = DATA.virtue.filter(x => x !== v);
      return back ? make('school', '네 가지 덕목', `${H}의 교육이념이 제시하는 덕목 가운데 ${qt(v.t)}에 가장 가까운 행동은 무엇인가?`, '', d, (l => [...l, ...some(o, 1).map(x => [pick(x.d.filter(y => !l.some(z => z[0] === y))), `${qt(x.t)}에 가까운 행동입니다.`])])(o.map(x => [pick(x.d), `${qt(x.t)}에 가까운 행동입니다.`])), v.s)
        : make('school', '네 가지 덕목', `${H}의 교육이념이 제시하는 덕목 가운데 다음 행동과 가장 가까운 것은 무엇인가?`, d, v.t, [...o.map(x => [x.t, x.s]), pick(['경쟁', '절약', '도전'])], v.s);
    });

    // 모의시험 34문항의 짜임. 한 칸에 여러 유형이 있으면 그 가운데 하나를 고른다
    const PLAN = ['SCHOOL', 'SCHOOL ACTH1 VIRTUE', 'REL', 'REL', 'WORD', 'SPELL', 'SENT SPACE', 'PROV HANJA GWAN', 'CONN FILL', 'READ ORDER', 'LOGIC',
      'CALC', 'CALC ADD', 'SEQ', 'SEQ', 'SYM', 'SYM', 'PCT RATIO AVG TABLE', 'SPEED MIX WORK TIME AGE', 'BLOCK', 'COLOR', 'SAME',
      'TRAIT', 'ACTC1', 'ACTC2', 'ACTC2', 'ACTC3', 'ACTC3', 'KEY', 'EXT', 'ACTK1 ACTK2', 'DEV UNIT TERM2', 'ACTK3 TERM3', 'TERM1 KEY TERM3'].map(s => s.split(' '));
    const of = {}; Object.keys(T).forEach(t => (of[T[t].lesson] = of[T[t].lesson] || []).push(t));
    return { T, of, PLAN, fin };
  }
  if (typeof module !== 'undefined') module.exports = build; else root.MAKE = build(root.DATA, root.GEN);
})(this);
