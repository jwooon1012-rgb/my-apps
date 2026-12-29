// 중3 산점도와 상관관계 재검산: 산점도의 점을 눈금으로 직접 읽어 조건에 맞는 점을 세고, 상관계수로 상관관계를 따로 판단해요.
const V = require('./v.js'), H = require('./s3.js'), { same } = H;
const N = +process.argv[2] || 300;
const R_ = [], mc = (n, f) => R_.push(V.runMC('corr', n, f, N)), sr = (n, f) => R_.push(V.runSR('corr', n, f, N));
const KIND = { pos: '양의 상관관계', neg: '음의 상관관계', none: '상관관계가 없다' };
// 상관계수 r로 판단: 0.6 이상 양, −0.6 이하 음, 0.3 미만이면 없음 (그 사이는 애매하므로 문제로 내면 안 돼요)
function kindOf(P) { const r = H.corr(P); if (r >= 0.6) return 'pos'; if (r <= -0.6) return 'neg'; if (Math.abs(r) < 0.3) return 'none'; throw new Error('애매한 산점도 r = ' + r.toFixed(2)); }
// 실생활 두 변량 (교과서 예로 따로 정함)
const REAL = {
  '키와 몸무게': 'pos', '여름철 기온과 아이스크림 판매량': 'pos', '공부 시간과 시험 성적': 'pos', '자동차의 주행 거리와 소모된 연료의 양': 'pos', '도시의 인구수와 교통량': 'pos', '통화 시간과 통화 요금': 'pos',
  '산의 높이와 기온': 'neg', '자동차의 속력과 목적지까지 걸리는 시간': 'neg', '물건의 가격과 판매량': 'neg', '겨울철 기온과 난방비': 'neg', '운동량과 체지방률': 'neg', '컴퓨터 게임 시간과 수면 시간': 'neg',
  '키와 수학 성적': 'none', '발의 크기와 지능 지수': 'none', '몸무게와 시력': 'none', '머리카락의 길이와 키': 'none', '가방의 무게와 국어 성적': 'none' };
const real = c => { if (!(c in REAL)) throw new Error('모르는 두 변량 ' + c); return REAL[c]; };
function solve({ q, raw }) {
  const head = q.replace(/\n/g, ' ');
  let m;
  if (/산점도가 아래와 같이 될 것으로 예상되는 것/.test(head)) { const k = kindOf(H.scatter(raw).P); return { pred: c => real(c) === k }; }
  if (/두 변량 x, y 사이의 상관관계/.test(head)) { const k = kindOf(H.scatter(raw).P); return { pred: c => c === KIND[k] }; }
  if (!/산점도는/.test(head)) throw new Error('산점도 문제 아님');
  const { P, xl, yl } = H.scatter(raw);
  if ((m = head.match(/학생 (\d+)명의 (.+?)와 (.+?)를 조사/))) { if (+m[1] !== P.length) throw new Error('점 수가 학생 수와 다름'); if (m[2] !== xl || m[3] !== yl) throw new Error('축 이름이 글과 다름'); }
  else throw new Error('머리글');
  const n = P.length, ax = s => s + ' 점수' === xl ? 0 : s + ' 점수' === yl ? 1 : (() => { throw new Error('축 ' + s); })();
  let f = null;
  if ((m = head.match(/(\S+) 점수가 (\S+) 점수보다 높은 학생/))) { const a = ax(m[1]), b = ax(m[2]); f = p => p[a] > p[b]; }
  else if ((m = head.match(/(\S+) 점수와 (\S+) 점수가 같은 학생/))) f = p => p[0] === p[1];
  else if ((m = head.match(/두 점수가 모두 (\d+)점 이상인 학생/))) { const k = +m[1]; f = p => p[0] >= k && p[1] >= k; }
  else if ((m = head.match(/두 점수의 합이 (\d+)점 이상인 학생/))) { const k = +m[1]; f = p => p[0] + p[1] >= k; }
  else if ((m = head.match(/두 점수 중 적어도 하나가 (\d+)점 미만인 학생/))) { const k = +m[1]; f = p => p[0] < k || p[1] < k; }
  else if ((m = head.match(/(\S+) 점수가 (\d+)점 이상인 학생들의 (\S+) 점수의 평균/))) { const a = ax(m[1]), k = +m[2], b = ax(m[3]); const s = P.filter(p => p[a] >= k); if (!s.length) throw new Error('해당 없음'); return same(s.reduce((t, p) => t + p[b], 0) / s.length); }
  else if ((m = head.match(/(\S+) 점수가 (\d+)점 이상인 학생/))) { const a = ax(m[1]), k = +m[2]; f = p => p[a] >= k; }
  else if (/두 점수의 차가 가장 큰 학생의 두 점수의 차/.test(head)) return same(Math.max(...P.map(p => Math.abs(p[0] - p[1]))));
  if (!f) throw new Error('조건을 모름');
  const cnt = P.filter(f).length;
  if (/전체의 몇 %/.test(head)) return same(cnt * 100 / n);
  return same(cnt);
}
['c_read', 'c_kind', 'c_read1', 'c_line', 'c_match'].forEach(n => mc(n, solve));
['sr_c_read1', 'sr_c_line'].forEach(n => sr(n, solve));
mc('c_pick', ({ q }) => { const k = /상관관계가 없는 것/.test(q) ? 'none' : /양의 상관관계가 있는 것/.test(q) ? 'pos' : /음의 상관관계가 있는 것/.test(q) ? 'neg' : null; if (!k) throw new Error('묻는 것'); return { pred: c => real(c) === k }; });
const TRUTH = {
  '산점도는 두 변량의 순서쌍을 좌표평면 위에 점으로 나타낸 그림이다.': 1, '산점도는 한 변량의 도수를 막대로 나타낸 그림이다.': 0,
  '한 변량이 커질 때 다른 변량도 대체로 커지면 양의 상관관계가 있다.': 1, '한 변량이 커질 때 다른 변량은 대체로 작아지면 양의 상관관계가 있다.': 0,
  '양의 상관관계가 있는 산점도에서 점들이 한 직선에 가까이 모여 있을수록 상관관계가 강하다.': 1, '점들이 넓게 흩어져 있을수록 상관관계가 강하다.': 0,
  '산점도의 점들이 오른쪽 아래로 향하는 경향이 있으면 음의 상관관계가 있다.': 1, '산점도의 점들이 오른쪽 위로 향하는 경향이 있으면 음의 상관관계가 있다.': 0,
  '키와 몸무게 사이에는 양의 상관관계가 있다.': 1, '산의 높이와 기온 사이에는 양의 상관관계가 있다.': 0,
  '두 변량 사이에 상관관계가 있어도 한 변량이 다른 변량의 원인이라고 단정할 수는 없다.': 1, '양의 상관관계가 있으면 한 변량이 커질 때 다른 변량도 반드시 커진다.': 0 };
const truth = c => { if (!(c in TRUTH)) throw new Error('모르는 문장 ' + c); return !!TRUTH[c]; };
mc('c_tf', ({ q }) => { const ng = /옳지 않은/.test(q); return { pred: c => ng ? !truth(c) : truth(c) }; });
V.report(R_, 'corr');
