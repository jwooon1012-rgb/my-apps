// 중2 경우의 수·확률 검산 도우미: 문제 글만 읽고, 일어날 수 있는 경우를 하나하나 모두 늘어놓아 세요.
// (생성기의 공식 n!, 조합, 곱의 법칙을 쓰지 않고 직접 세기 때문에 공식 실수를 잡을 수 있어요.)
const V = require('./v.js'), {Q} = V;
const isPrime = v => v > 1 && [...Array(v).keys()].slice(2).every(d => v % d);
// 숫자 하나에 대한 조건: "짝수", "3의 배수", "4 이상" …
function cond1(t) {
  t = t.replace(/의 눈$/, '').trim(); let m;
  if (t === '짝수') return v => v % 2 === 0;
  if (t === '홀수') return v => v % 2 === 1;
  if (t === '소수') return isPrime;
  if ((m = t.match(/^(\d+)의 배수$/))) return v => v % +m[1] === 0;
  if ((m = t.match(/^(\d+)의 약수$/))) return v => +m[1] % v === 0;
  if ((m = t.match(/^(\d+) 이상$/))) return v => v >= +m[1];
  if ((m = t.match(/^(\d+) 이하$/))) return v => v <= +m[1];
  if ((m = t.match(/^(\d+) 미만$/))) return v => v < +m[1];
  if ((m = t.match(/^(\d+) 초과$/))) return v => v > +m[1];
  if ((m = t.match(/^(\d+)$/))) return v => v === +m[1];
  if ((m = t.match(/^(\d+) 또는 (\d+)$/))) return v => v === +m[1] || v === +m[2];
  throw new Error('조건을 모름: ' + t);
}
// 두 주사위 조건: "두 눈의 수의 합이 7", "두 눈의 수가 같", "곱이 홀수"
function cond2(t) {
  if (/두 눈의 수가 같/.test(t)) return (x, y) => x === y;
  const m = t.match(/두 눈의 수의 (합|차|곱)(?:이|가) (.+)$/); if (!m) throw new Error('두 눈 조건을 모름: ' + t);
  const f = {합: (x, y) => x + y, 차: (x, y) => Math.abs(x - y), 곱: (x, y) => x * y}[m[1]], c = cond1(m[2]);
  return (x, y) => c(f(x, y));
}
function count(list, f) { return list.filter(f).length; }
const die = [1, 2, 3, 4, 5, 6], dice2 = []; die.forEach(x => die.forEach(y => dice2.push([x, y])));
function perms(arr, r) { if (!r) return [[]]; const o = []; arr.forEach((a, i) => perms(arr.filter((_, j) => j !== i), r - 1).forEach(p => o.push([a, ...p]))); return o; }
function subsets(arr, r) { if (!r) return [[]]; if (arr.length < r) return []; const [h, ...t] = arr; return subsets(t, r - 1).map(s => [h, ...s]).concat(subsets(t, r)); }
function tuples(k, vals) { if (!k) return [[]]; const o = []; tuples(k - 1, vals).forEach(t => vals.forEach(v => o.push([...t, v]))); return o; }
const names = s => s.split(', ').map(x => x.trim());
// 숫자 카드로 만든 수 모두
function cardNums(q) {
  const m = q.match(/([\d, ]+)의 숫자가 각각 하나씩 적힌 (\d+)장의 카드 중에서 (\d)장을 뽑아/); if (!m) throw new Error('카드 글');
  const ds = names(m[1]).map(Number); if (ds.length !== +m[2]) throw new Error('카드 장 수');
  return perms(ds, +m[3]).filter(p => p[0] !== 0).map(p => +p.join(''));
}
function numCond(t) { let m; if (t === '짝수') return v => v % 2 === 0; if (t === '홀수') return v => v % 2 === 1; if ((m = t.match(/^(\d+) 이상/))) return v => v >= +m[1]; throw new Error('수 조건: ' + t); }
// 색칠 그림: 직사각형 칸을 읽고 변을 맞댄 칸을 이웃으로 봐요
function regions(raw) {
  const R = [...raw.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"[^>]*data-n="(\w)"/g)].map(m => ({n: m[5], x: +m[1], y: +m[2], w: +m[3], h: +m[4]}));
  if (R.length < 3) throw new Error('색칠 그림 없음');
  const ov = (a1, a2, b1, b2) => Math.min(a2, b2) - Math.max(a1, b1) > 0.5;
  const adj = [];
  R.forEach((a, i) => R.forEach((b, j) => { if (j <= i) return;
    const v = (Math.abs(a.x + a.w - b.x) < 0.5 || Math.abs(b.x + b.w - a.x) < 0.5) && ov(a.y, a.y + a.h, b.y, b.y + b.h);
    const h = (Math.abs(a.y + a.h - b.y) < 0.5 || Math.abs(b.y + b.h - a.y) < 0.5) && ov(a.x, a.x + a.w, b.x, b.x + b.w);
    if (v || h) adj.push([i, j]); }));
  return {k: R.length, adj, names: R.map(r => r.n)};
}

// ---------- 경우의 수 ----------
function solveCount(q, raw) {
  let m;
  if ((m = q.match(/^주사위 한 개를 던질 때, (.+?)(이|가) 나오는/))) return count(die, cond1(m[1]));
  if ((m = q.match(/첫째 주사위의 눈의 수를 x, 둘째 주사위의 눈의 수를 y라 하자\. (\d*)x \+ (\d*)y = (\d+)(이|가) 되는/))) {
    const a = +(m[1] || 1), b = +(m[2] || 1), k = +m[3]; return count(dice2, ([x, y]) => a * x + b * y === k);
  }
  if ((m = q.match(/서로 다른 두 개의 주사위를 동시에 던질 때, (.+?)(인|은) 경우의 수/))) return count(dice2, ([x, y]) => cond2(m[1])(x, y));
  if ((m = q.match(/서로 다른 두 개의 주사위를 동시에 던질 때, 일어나는 모든 경우의 수/))) return dice2.length;
  if ((m = q.match(/1부터 (\d+)까지의 자연수가 각각 하나씩 적힌 (?:(\d+)장의 )?카드 중에서 한 장을 뽑을 때, (\d+)의 배수(?: 또는 (\d+)의 배수)?가 나오/))) {
    const n = +m[1]; if (m[2] && +m[2] !== n) throw new Error('장 수'); const a = +m[3], b = m[4] ? +m[4] : 0, L = [...Array(n).keys()].map(i => i + 1);
    return count(L, v => v % a === 0 || (b && v % b === 0));
  }
  if ((m = q.match(/(\S+) 노선이 (\d+)가지, (\S+) 노선이 (\d+)가지 있을 때, (\S+) 또는 (\S+)로/))) {
    const L = []; for (let i = 0; i < +m[2]; i++) L.push(m[1] + i); for (let i = 0; i < +m[4]; i++) L.push(m[3] + i); return new Set(L).size;
  }
  if ((m = q.match(/(\S+) (\d+)(벌|개|켤레|종류)(?:과|와) (\S+) (\d+)(벌|개|켤레|종류) 중(?:에서)? 각각 (?:하나|한 가지)씩/))) return tuples(1, [...Array(+m[2]).keys()]).length * tuples(1, [...Array(+m[5]).keys()]).length;
  if (/A 지점에서 B 지점으로 가는 길이 (\d+)가지/.test(q)) {
    const ab = +q.match(/A 지점에서 B 지점으로 가는 길이 (\d+)가지/)[1], bcm = q.match(/B 지점에서 C 지점으로 가는 길이 (\d+)가지/), acm = q.match(/C 지점으로 바로 가는 길이 (\d+)가지/);
    if (/다시 A 지점으로 돌아올 때, 갈 때와 다른 길로/.test(q)) return count(tuples(2, [...Array(ab).keys()]), ([i, j]) => i !== j);
    // 길을 하나하나 이어 A에서 C까지 가는 길 목록 만들기
    const E = []; for (let i = 0; i < ab; i++) E.push(['A', 'B']); for (let i = 0; i < +bcm[1]; i++) E.push(['B', 'C']); if (acm) for (let i = 0; i < +acm[1]; i++) E.push(['A', 'C']);
    if (acm && !/거치지 않고/.test(q)) throw new Error('바로 가는 길 글');
    let n = 0; (function go(at, used) { if (at === 'C') { n++; return; } E.forEach((e, i) => { if (e[0] === at && !used.includes(i)) go(e[1], [...used, i]); }); })('A', []); return n;
  }
  if ((m = q.match(/서로 다른 동전 (\d+)개와 서로 다른 주사위 (\d+)개를 동시에 던질 때, 일어나는 모든/))) return tuples(+m[1], ['앞', '뒤']).length * tuples(+m[2], die).length;
  if ((m = q.match(/서로 다른 동전 (\d+)개를 동시에 던질 때, 일어나는 모든/))) return tuples(+m[1], ['앞', '뒤']).length;
  if ((m = q.match(/서로 다른 동전 (\d+)개를 동시에 던질 때, 앞면이 (\d+)개 나오는/))) return count(tuples(+m[1], [1, 0]), t => t.reduce((s, x) => s + x, 0) === +m[2]);
  if ((m = q.match(/주사위 한 개와 동전 한 개를 동시에 던질 때, 일어나는 모든/))) return tuples(1, die).length * 2;
  if ((m = q.match(/^([A-G](?:, [A-G])*) (\d+)명을 한 줄로 세(?:우|울)/)) || (m = q.match(/^(\d+)명을 한 줄로 세(?:우|울)/))) {
    const L = m[2] ? names(m[1]) : 'ABCDEFG'.slice(0, +m[1]).split(''); if (m[2] && L.length !== +m[2]) throw new Error('인원');
    const P = perms(L, L.length), pos = (p, x) => p.indexOf(x);
    if (/A가 맨 앞에/.test(q)) return count(P, p => p[0] === 'A');
    if (/A와 B가 이웃하여/.test(q)) return count(P, p => Math.abs(pos(p, 'A') - pos(p, 'B')) === 1);
    if (/A와 B가 이웃하지 않게/.test(q)) return count(P, p => Math.abs(pos(p, 'A') - pos(p, 'B')) !== 1);
    if (/A와 B가 양 끝에/.test(q)) return count(P, p => ['A', 'B'].includes(p[0]) && ['A', 'B'].includes(p[p.length - 1]));
    if (/한 줄로 세우는 (경우의 수|.*?경우의 수)/.test(q)) return P.length;
    throw new Error('줄 세우기 조건');
  }
  if ((m = q.match(/(\d+)명의 학생 중에서 (\d+)명을 뽑아 한 줄로 세우는/))) return perms([...Array(+m[1]).keys()], +m[2]).length;
  if ((m = q.match(/(\d+)명(?:의 학생)? 중에서 회장 1명, 부회장 1명(, 총무 1명)?을 뽑는/))) return perms([...Array(+m[1]).keys()], m[2] ? 3 : 2).length;
  if ((m = q.match(/(\d+)명(?:의 학생)? 중에서 대표 (\d+)명을 뽑는/))) return subsets([...Array(+m[1]).keys()], +m[2]).length;
  if ((m = q.match(/남학생 (\d+)명, 여학생 (\d+)명 중에서 남학생 대표 1명과 여학생 대표 1명을 뽑는/))) return tuples(1, [...Array(+m[1]).keys()]).length * tuples(1, [...Array(+m[2]).keys()]).length;
  if (/숫자가 각각 하나씩 적힌/.test(q)) {
    const all = cardNums(q); m = q.match(/만들 수 있는 (두|세) 자리 자연수(?: 중 (짝수|홀수|\d+ 이상인 수))?의 개수/); if (!m) throw new Error('카드 수 글');
    if (all.some(v => String(v).length !== (m[1] === '두' ? 2 : 3))) throw new Error('자릿수');
    return m[2] ? count(all, numCond(m[2])) : all.length;
  }
  if ((m = q.match(/원 위에 서로 다른 (\d+)개의 점이 있다\. 이 중 (두|세) 점을 이어 만들 수 있는 (선분|삼각형)/))) return subsets([...Array(+m[1]).keys()], m[2] === '두' ? 2 : 3).length;
  if ((m = q.match(/(\d+)개의 팀이 서로 한 번씩 경기를 하는 리그전/)) || (m = q.match(/(\d+)명의 학생이 서로 한 번씩 악수를/))) return subsets([...Array(+m[1]).keys()], 2).length;
  if ((m = q.match(/([\d,]+)원짜리 동전 (\d+)개와 ([\d,]+)원짜리 동전 (\d+)개의 일부 또는 전부를 사용하여 지불할 수 있는 금액의 가짓수/))) {
    const c0 = +m[1].replace(/,/g, ''), c1 = +m[3].replace(/,/g, ''), A = new Set(); for (let i = 0; i <= +m[2]; i++) for (let j = 0; j <= +m[4]; j++) if (i + j) A.add(i * c0 + j * c1); return A.size;
  }
  if ((m = q.match(/남학생 (\d+)명, 여학생 (\d+)명 중에서 대표 2명을 뽑을 때, 적어도 한 명은 여학생이 뽑히는 경우의 수/))) {
    const S = []; for (let i = 0; i < +m[1]; i++) S.push('남'); for (let i = 0; i < +m[2]; i++) S.push('여'); return count(subsets(S, 2), p => p.includes('여'));
  }
  if ((m = q.match(/(\d+)원짜리 동전 (\d+)개와 (\d+)원짜리 동전 (\d+)개가 있다\. 이 동전을 사용하여 ([\d,]+)원을 지불하는 방법/))) {
    const x = +m[5].replace(/,/g, ''); let n = 0; for (let i = 0; i <= +m[2]; i++) for (let j = 0; j <= +m[4]; j++) if (i * +m[1] + j * +m[3] === x) n++; return n;
  }
  if ((m = q.match(/네 부분|세 부분/)) && /서로 다른 (\d+)가지 색으로 칠하려고/.test(q)) {
    const n = +q.match(/서로 다른 (\d+)가지 색/)[1], G = regions(raw), L = q.match(/그림의 ([A-D](?:, [A-D])*) /)[1].split(', ');
    if (L.join() !== G.names.join()) throw new Error('칸 이름');
    return count(tuples(G.k, [...Array(n).keys()]), c => G.adj.every(([i, j]) => c[i] !== c[j]));
  }
  throw new Error('경우의 수 글을 모름');
}

// ---------- 확률 ----------
const fr = s => { const m = s.match(/^\{(\d+)\|(\d+)\}$/); if (!m) throw new Error('분수: ' + s); return Q(+m[1], +m[2]); };
function P(fav, tot) { return Q(fav, tot); }
function solveProb(q, raw) {
  let m;
  if ((m = q.match(/^주사위 한 개를 던질 때, (.+?)(이|가) 나올 확률/))) return P(count(die, cond1(m[1])), 6);
  if ((m = q.match(/서로 다른 두 개의 주사위를 동시에 던질 때, 적어도 한 개는 (.+?)의 눈이 나올/))) { const c = cond1(m[1]); return P(count(dice2, ([x, y]) => c(x) || c(y)), 36); }
  if ((m = q.match(/서로 다른 두 개의 주사위를 동시에 던질 때, (.+?)(일|을) 확률/))) { const t = m[1].replace(/같$/, '같'); return P(count(dice2, ([x, y]) => cond2(t)(x, y)), 36); }
  if ((m = q.match(/주사위 한 개를 두 번 던져서 첫 번째에 나온 눈의 수를 a, 두 번째에 나온 눈의 수를 b라 할 때, (.+?) 확률/))) {
    const t = m[1].replace(/일$/, ''); let f;
    if (/x에 대한 일차방정식 ax − b = 0의 해가 정수/.test(t)) f = (a, b) => Number.isInteger(b / a);
    else if ((m = t.match(/^(\d+)a \+ b = (\d+)$/))) f = (a, b) => +m[1] * a + b === +m[2];
    else if ((m = t.match(/일차함수 y = ax \+ b의 그래프가 점 \((\d+), (\d+)\)(?:을|를) 지날$/))) f = (a, b) => a * +m[1] + b === +m[2];
    else throw new Error('a, b 조건: ' + t);
    return P(count(dice2, ([a, b]) => f(a, b)), 36);
  }
  if ((m = q.match(/서로 다른 동전 (\d+)개를 동시에 던질 때, (.+?) 확률/))) {
    const T = tuples(+m[1], [1, 0]), t = m[2], h = x => x.reduce((s, v) => s + v, 0); let k;
    if ((k = t.match(/^앞면이 (\d+)개 나올$/))) return P(count(T, x => h(x) === +k[1]), T.length);
    if (t === '모두 같은 면이 나올') return P(count(T, x => h(x) === 0 || h(x) === x.length), T.length);
    if (t === '적어도 한 개는 앞면이 나올') return P(count(T, x => h(x) >= 1), T.length);
    throw new Error('동전 조건: ' + t);
  }
  if ((m = q.match(/주머니 속에 (.+?)가 들어 있다\. 이 주머니에서 공 한 개를 꺼낼 때, (\S+) 공(일|이 아닐) 확률/))) {
    const balls = []; names(m[1]).forEach(s => { const k = s.match(/^(\S+) 공 (\d+)개$/); for (let i = 0; i < +k[2]; i++) balls.push(k[1]); });
    const f = m[3] === '일' ? b => b === m[2] : b => b !== m[2]; return P(count(balls, f), balls.length);
  }
  if ((m = q.match(/주머니 속에 빨간 공 (\d+)개, 파란 공 (\d+)개가 들어 있다\. 이 주머니에서 공 한 개를 꺼내 색을 확인하고 (다시 넣은 후|다시 넣지 않고) 또 한 개를 꺼낼 때, (.+?) 확률/))) {
    const B = []; for (let i = 0; i < +m[1]; i++) B.push('R' + i); for (let i = 0; i < +m[2]; i++) B.push('B' + i);
    const D = []; B.forEach((x, i) => B.forEach((y, j) => { if (m[3] === '다시 넣은 후' || i !== j) D.push([x[0], y[0]]); }));
    const t = m[4]; let f;
    if (t === '두 번 모두 빨간 공이 나올') f = ([x, y]) => x === 'R' && y === 'R';
    else if (t === '첫 번째에는 빨간 공, 두 번째에는 파란 공이 나올') f = ([x, y]) => x === 'R' && y === 'B';
    else if (t === '두 공의 색이 같을') f = ([x, y]) => x === y; else throw new Error('꺼내기 조건: ' + t);
    return P(count(D, f), D.length);
  }
  if (/1부터 \d+까지의 자연수가 각각 하나씩 적힌/.test(q) && /나올 확률/.test(q)) {
    const n = +q.match(/1부터 (\d+)까지/)[1]; return P(solveCount(q.replace(/나올 확률/, '나오는 경우의 수'), raw), n);
  }
  if ((m = q.match(/^([A-G](?:, [A-G])*) (\d+)명을 한 줄로 세울 때, (.+?) 설 확률/))) {
    const L = names(m[1]), tot = perms(L, L.length).length; return P(solveCount(q.replace(/설 확률.*/, '서는 경우의 수'), raw), tot);
  }
  if ((m = q.match(/남학생 (\d+)명, 여학생 (\d+)명 중에서 대표 2명을 뽑을 때, (.+?) 확률/))) {
    const S = []; for (let i = 0; i < +m[1]; i++) S.push('남' + i); for (let i = 0; i < +m[2]; i++) S.push('여' + i);
    const D = subsets(S, 2), t = m[3], g = p => p.filter(x => x[0] === '여').length; let f;
    if (t === '2명 모두 여학생이 뽑힐') f = p => g(p) === 2; else if (t === '2명 모두 남학생이 뽑힐') f = p => g(p) === 0;
    else if (t === '남학생과 여학생이 각각 1명씩 뽑힐') f = p => g(p) === 1; else if (t === '적어도 한 명은 여학생이 뽑힐') f = p => g(p) >= 1;
    else if (t === '특정한 학생 A가 뽑힐') f = p => p.includes(S[0]); else throw new Error('대표 조건: ' + t);
    return P(count(D, f), D.length);
  }
  if (/숫자가 각각 하나씩 적힌/.test(q)) {
    const all = cardNums(q); m = q.match(/(두|세) 자리 자연수를 만들 때, 그 수가 (짝수|홀수|\d+ 이상)일 확률/); if (!m) throw new Error('카드 확률 글');
    return P(count(all, numCond(m[2])), all.length);
  }
  if ((m = q.match(/확률이 (\{\d+\|\d+\})일 때, (.+?) 확률/))) {
    const p = fr(m[1]); if (!/않을|못할|아닐/.test(m[2])) throw new Error('여사건 글'); return V.sub(Q(1), p);
  }
  if ((m = q.match(/○, ×로 답하는 (\d+)개의 문제에 임의로 답할 때, 적어도 한 문제는 맞힐/))) {
    const T = tuples(+m[1], ['○', '×']), key = T[0]; return P(count(T, t => t.some((x, i) => x === key[i])), T.length);
  }
  // 두 사건: 확률이 각각 {a|b}, {c|d}
  if ((m = q.match(/확률은 (\{\d+\|\d+\}), .+? 확률은 (\{\d+\|\d+\})이다\. (?:\(.*?\) )?(.+?) 확률/))) {
    const p = [fr(m[1]), fr(m[2])], t = m[3]; let f;
    if (/^(두 사람|이틀) 모두 (명중시킬|합격할|비가 올)$/.test(t)) f = (x, y) => x && y;
    else if (/^(두 사람|이틀) 모두 (명중시키지 못할|불합격할|비가 오지 않을)$/.test(t)) f = (x, y) => !x && !y;
    else if (/^적어도 (한 사람은|하루는) /.test(t)) f = (x, y) => x || y;
    else if (/^(한 사람만|이틀 중 하루만) /.test(t)) f = (x, y) => x !== y; else throw new Error('두 사건 조건: ' + t);
    let s = Q(0); [[1, 1], [1, 0], [0, 1], [0, 0]].forEach(([x, y]) => { if (f(x, y)) s = V.add(s, V.mul(x ? p[0] : V.sub(Q(1), p[0]), y ? p[1] : V.sub(Q(1), p[1]))); });
    return s;
  }
  throw new Error('확률 글을 모름');
}
module.exports = {solveCount, solveProb};
