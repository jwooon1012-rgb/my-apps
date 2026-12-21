// 독립 정답 재검산 도구: 문제 글(HTML)만 읽고 답을 다시 계산해서, 표시된 정답과 비교한다.
const {w, C, T} = require('./load.js');
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function txt(h) {
  h = String(h);
  // 제곱근 √<span class="rt">5</span> → √(5). 분수 안에 근호, 근호 안에 분수가 있을 수 있어 안쪽부터 되풀이
  for (let k = 0, o = ''; k < 9 && o !== h; k++) { o = h; h = h.replace(/<span class="rt">([^<]*)<\/span>/g, '($1)').replace(/<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, '{$1|$2}'); }
  return h
    .replace(/<span class="rd">(.)<\/span>/g, '[$1]')
    .replace(/<span class="sysb"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '⟨$1 ; $2⟩')
    .replace(/<sup>(.*?)<\/sup>/g, '^($1)')
    .replace(/<svg[\s\S]*?<\/svg>/g, ' [그림] ')
    .replace(/<div><i>/g, '\n').replace(/<br>/g, '\n')
    .replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ').trim();
}
function svgs(h) { return (String(h).match(/<svg[\s\S]*?<\/svg>/g) || []); }
// ---- 유리수 ----
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
function Q(n, d = 1) { if (d === 0) throw new Error('0으로 나눔'); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return [n / g, d / g]; }
const add = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const eq = (a, b) => a && b && a[0] * b[1] === b[0] * a[1];
const cmp = (a, b) => a[0] * b[1] - b[0] * a[1];
const pw = (a, n) => { let r = [1, 1]; for (let i = 0; i < Math.abs(n); i++) r = mul(r, a); return n < 0 ? div([1, 1], r) : r; };
const fs = q => q[1] === 1 ? String(q[0]) : q[0] + '/' + q[1];
// 순환소수 "1.1[3][5]" 또는 "0.75" → 유리수
function rd(s) {
  s = s.replace(/,/g, '');
  const neg = s[0] === '-'; if (neg) s = s.slice(1);
  const m = s.match(/^(\d+)(?:\.([\d\[\]]*))?$/); if (!m) throw new Error('수 아님: ' + s);
  const ip = m[1], fp = m[2] || '';
  let pre = '', rep = '';
  for (let i = 0; i < fp.length; i++) {
    if (fp[i] === '[') { const d = fp[i + 1]; i += 2; rep += d; }
    else if (rep) { rep += fp[i]; } // 양 끝 점 사이 숫자
    else pre += fp[i];
  }
  let v = Q(+(ip + pre), Math.pow(10, pre.length));
  if (rep) v = add(v, Q(+rep, Math.pow(10, pre.length) * (Math.pow(10, rep.length) - 1)));
  return neg ? Q(-v[0], v[1]) : v;
}
// 유리수 → 순환소수 표기 (점 표시 [d], 양 끝에만 점)
function todot(q) {
  let [n, d] = q; const neg = n < 0; n = Math.abs(n);
  let ip = Math.floor(n / d), r = n % d, digs = '', seen = {};
  while (r && seen[r] === undefined) { seen[r] = digs.length; r *= 10; digs += Math.floor(r / d); r %= d; }
  let out = String(ip);
  if (!r) out += digs ? '.' + digs : '';
  else { const st = seen[r], pre = digs.slice(0, st), rep = digs.slice(st); out += '.' + pre + (rep.length === 1 ? '[' + rep + ']' : '[' + rep[0] + ']' + rep.slice(1, -1) + '[' + rep.slice(-1) + ']'); }
  return (neg ? '-' : '') + out;
}
// 소수 전개 (자리 n개)
function digits(q, n) { let [a, d] = q; a = Math.abs(a); let r = a % d, s = ''; for (let i = 0; i < n; i++) { r *= 10; s += Math.floor(r / d); r %= d; } return s; }
// ---- 수식 계산기 (유리수, 문자 없음) ----
function ev(s, vars = {}) {
  s = s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/·/g, '*').replace(/,(?=\d{3})/g, '')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^(' + [...m].map(c => SUPS.indexOf(c)).join('') + ')')
    .replace(/\{/g, '((').replace(/\|/g, ')/(').replace(/\}/g, '))');
  let i = 0;
  const ws = () => { while (s[i] === ' ') i++; };
  function E() { let v = Tm(); for (;;) { ws(); if (s[i] === '+') { i++; v = add(v, Tm()); } else if (s[i] === '-') { i++; v = sub(v, Tm()); } else return v; } }
  function Tm() { let v = U(); for (;;) { ws(); if (s[i] === '*') { i++; v = mul(v, U()); } else if (s[i] === '/') { i++; v = div(v, U()); } else if (s[i] === '(' || /[a-z]/.test(s[i] || '')) { v = mul(v, U()); } else return v; } }
  function U() { ws(); if (s[i] === '-') { i++; const v = U(); return [-v[0], v[1]]; } if (s[i] === '+') { i++; return U(); } return Pw(); }
  function Pw() { let v = A(); ws(); while (s[i] === '^') { i++; const e = A(); v = pw(v, e[0] / e[1]); ws(); } return v; }
  function A() {
    ws();
    if (s[i] === '(') { i++; const v = E(); ws(); if (s[i] !== ')') throw new Error('괄호: ' + s); i++; return v; }
    const m = s.slice(i).match(/^\d+(\.[\d\[\]]+)?/); if (m) { i += m[0].length; return rd(m[0]); }
    const v = s.slice(i).match(/^[a-z]/); if (v && vars[v[0]]) { i++; return vars[v[0]]; }
    throw new Error('읽을 수 없음 @' + i + ': ' + s);
  }
  const v = E(); ws(); if (i < s.length) throw new Error('남음 @' + i + ': ' + s); return v;
}
// 보기에서 값 꺼내기: "x = −3", "14개", "(4/11)"
function val(c) { c = c.replace(/\s*(이상|이하|초과|미만|까지)$/, '').replace(/^[a-z]\s*=\s*/, '').replace(/\s*(송이|개|자리|cm|m|km|원|분|시간|°|명|점|살|g|%|cm²|일|자루|권|대|쪽|번|회)$/, '').trim(); for (let k = 0; k < 3; k++) c = c.replace(/\s*(후|전|이상|이하|초과|미만|까지)$/, '').replace(/\s*([가-힣]+|L|mL|kg|cm²|cm|km|m|g|°C|%)$/, '').trim(); return ev(c); }
// ---- 실수 계산기 (근호 √ 포함, 소수로 계산해 1e-9 안쪽이면 같다고 봄) ----
function fev(s, vars = {}) {
  s = s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/·/g, '*').replace(/,(?=\d{3})/g, '')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^(' + [...m].map(c => SUPS.indexOf(c)).join('') + ')')
    .replace(/\{/g, '((').replace(/\|/g, ')/(').replace(/\}/g, '))');
  let i = 0;
  const ws = () => { while (s[i] === ' ') i++; };
  const start = () => { ws(); return s[i] === '(' || s[i] === '√' || /[a-zπ]/.test(s[i] || ''); };
  function E() { let v = Tm(); for (;;) { ws(); if (s[i] === '+') { i++; v += Tm(); } else if (s[i] === '-') { i++; v -= Tm(); } else return v; } }
  function Tm() { let v = U(); for (;;) { ws(); if (s[i] === '*') { i++; v *= U(); } else if (s[i] === '/') { i++; v /= U(); } else if (start()) { v *= Pw(); } else return v; } }
  function U() { ws(); if (s[i] === '-') { i++; return -U(); } if (s[i] === '+') { i++; return U(); } return Pw(); }
  function Pw() { let v = A(); ws(); while (s[i] === '^') { i++; v = Math.pow(v, A()); ws(); } return v; }
  function A() {
    ws();
    if (s[i] === '√') { i++; const v = A(); if (v < -1e-12) throw new Error('음수의 제곱근'); return Math.sqrt(Math.max(0, v)); }
    if (s[i] === '(') { i++; const v = E(); ws(); if (s[i] !== ')') throw new Error('괄호: ' + s); i++; return v; }
    const m = s.slice(i).match(/^\d+(\.[\d\[\]]+)?/); if (m) { i += m[0].length; const r = rd(m[0]); return r[0] / r[1]; } // 순환소수 0.[6]도
    if (s[i] === 'π') { i++; return Math.PI; }
    const v = s.slice(i).match(/^[a-z]/); if (v && vars[v[0]] !== undefined) { i++; return vars[v[0]]; }
    throw new Error('읽을 수 없음 @' + i + ': ' + s);
  }
  const v = E(); ws(); if (i < s.length) throw new Error('남음 @' + i + ': ' + s); return v;
}
const feq = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
function fval(c) { c = c.replace(/^[a-z]\s*=\s*/, '').replace(/\s*\(≈.*\)$/, '').replace(/\s*(개|cm²|cm|m²|m|초|번째|살)$/, '').trim(); return fev(c); }
const nums = s => (s.replace(/−/g, '-').replace(/,(?=\d{3})/g, '').match(/-?\d+(\.\d+)?/g) || []).map(Number);
// ---- 실행 ----
const NUM = ['①', '②', '③', '④', '⑤'];
let RNG = 12345; const rr = n => { RNG = (RNG * 1103515245 + 12345) % 2147483648; return RNG % n; };
function runMC(topic, name, solve, N = 300) {
  const ent = T[topic].mc.find(e => e[0].name === name); if (!ent) return { name, err: '없음' };
  let ok = 0, bad = [], skip = 0;
  for (let k = 0; k < N; k++) {
    w.seed(1000 + k * 7919);
    let it; try { it = ent[0](); } catch (e) { bad.push('생성 오류 ' + e.message); continue; }
    if (!it) { skip++; continue; }
    const r = it.fin(rr(5)); if (!r) { skip++; continue; }
    const q = txt(it.q), raw = it.q, ch = r.ch.map(txt);
    let res;
    try { res = solve({q, raw, ch, rawch: r.ch}); } catch (e) { bad.push('검산기 오류: ' + e.message + ' | ' + q.slice(0, 160)); continue; }
    if (res === 'skip') { skip++; continue; }
    // res: {val} → 값이 같은 보기 / {pred} → 참인 보기 / {idx}
    let hits;
    if (res.idx !== undefined) hits = [res.idx];
    else if (res.pred) { try { hits = ch.map((c, i) => res.pred(c, i) ? i : -1).filter(i => i >= 0); } catch (e) { bad.push('검산기 오류(보기): ' + e.message + ' | ' + q.slice(0, 120) + ' || ' + ch.join(' ; ')); continue; } }
    else if (res.f !== undefined) hits = ch.map((c, i) => { try { return feq(fval(c), res.f) ? i : -1; } catch (e) { return -1; } }).filter(i => i >= 0);
    else hits = ch.map((c, i) => { try { return (res.same ? res.same(c) : eq(val(c), res.val)) ? i : -1; } catch (e) { return -1; } }).filter(i => i >= 0);
    if (hits.length === 1 && hits[0] === r.ans) ok++;
    else bad.push('정답 ' + NUM[r.ans] + ' / 검산 ' + (hits.map(i => NUM[i]).join('') || '없음') + (res.val ? ' (' + fs(res.val) + ')' : res.f !== undefined ? ' (' + res.f + ')' : '') + ' | ' + q.replace(/\n/g, ' / ').slice(0, 200) + ' || ' + ch.join(' ; '));
  }
  return { name, ok, skip, bad };
}
function runSR(topic, name, solve, N = 300) {
  const ent = T[topic].sr.find(e => e[0].name === name); if (!ent) return { name, err: '없음' };
  let ok = 0, bad = [], skip = 0;
  for (let k = 0; k < N; k++) {
    w.seed(2000 + k * 7919);
    let it; try { it = ent[0](); } catch (e) { bad.push('생성 오류 ' + e.message); continue; }
    if (!it) { skip++; continue; }
    const q = txt(it.q), a = txt(it.a);
    let res; try { res = solve({q, raw: it.q, a, steps: it.steps.map(s => txt(s[1]))}); } catch (e) { bad.push('검산기 오류: ' + e.message + ' | ' + q.slice(0, 160)); continue; }
    if (res === 'skip') { skip++; continue; }
    let good; try { good = res.same ? res.same(a) : res.f !== undefined ? feq(fval(a), res.f) : eq(val(a), res.val); } catch (e) { good = false; }
    if (good) ok++; else bad.push('답 ' + a + ' / 검산 ' + (res.val ? fs(res.val) : res.f !== undefined ? res.f : res.show || '?') + ' | ' + q.replace(/\n/g, ' / ').slice(0, 220));
  }
  return { name, ok, skip, bad };
}
function report(rs, topic) {
  const all = new Set([...T[topic].mc.map(e => e[0].name), ...T[topic].sr.map(e => e[0].name)]);
  let tot = 0, totBad = 0;
  for (const r of rs) {
    all.delete(r.name);
    if (r.err) { console.log('✗ ' + r.name + ' ' + r.err); continue; }
    tot += r.ok; totBad += r.bad.length;
    console.log((r.bad.length ? '✗ ' : '✓ ') + r.name.padEnd(14) + ' 맞음 ' + r.ok + (r.skip ? ' 건너뜀 ' + r.skip : '') + (r.bad.length ? ' 틀림 ' + r.bad.length : ''));
    r.bad.slice(0, 3).forEach(b => console.log('     ' + b));
  }
  console.log(topic + ': 맞음 ' + tot + ', 문제 ' + totBad + (all.size ? ', 검산기 없음: ' + [...all].join(' ') : ''));
}
module.exports = { fev, feq, fval, txt, svgs, Q, add, sub, mul, div, eq, cmp, pw, fs, rd, todot, digits, ev, val, nums, runMC, runSR, report, gcd };
