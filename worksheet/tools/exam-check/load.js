const fs=require('fs'),vm=require('vm'),W=require('path').join(__dirname,'../../');
// 문제지 화면(index.html)의 난수·식 쓰기 도우미 부분만 잘라 씀 ("같은 번호면" 주석 ~ 연립방정식 풀이 주석 앞)
const src=fs.readFileSync(W+'index.html','utf8'), a=src.indexOf('function rng('), b=src.indexOf('/* 연립방정식 가감법 풀이');
if(a<0||b<0) throw new Error('index.html에서 도우미 함수를 찾지 못함');
const html=src.slice(a,b);
const ctx={window:{},console,Math}; vm.createContext(ctx);
vm.runInContext(html.replace(/^\s*var R;/m,'var R;')+'\n;window.H={ri,nz,pick,num,poly,gcd};window.seed=function(s){R=rng(s)};',ctx);
for(const f of ['exam-core.js','exam-g1a.js','exam-g1b.js','exam-g2a.js','exam-g2b.js','exam-g3a.js','exam-g3b.js','geo.js','geo-g1.js','exam-g1c.js','geo-g2.js','exam-g2c.js','geo-g3.js','exam-g3c.js','stat-g1.js','exam-g1d.js','prob-g2.js','exam-g2d.js','stat-g3.js','exam-g3d.js']) vm.runInContext(fs.readFileSync(W+f,'utf8'),ctx,{filename:f});
const w=ctx.window; w.seed(1);
const C=w.makeExamCore(w.H), A=w.makeG2a(C.K), B=w.makeG2b(C.K), A1=w.makeG1a(C.K), B1=w.makeG1b(C.K), A3=w.makeG3a(C.K), B3=w.makeG3b(C.K), GEO1=w.makeGeoG1(w.H, w.makeGeo()), C1=w.makeG1c(C.K, GEO1), C2=w.makeG2c(C.K, w.makeGeoG2(w.H, w.makeGeo(), GEO1)), C3=w.makeG3c(C.K, w.makeGeoG3(w.H, w.makeGeo(), GEO1)), D1=w.makeG1d(C.K, w.makeStatG1(w.H, GEO1)), D2=w.makeG2d(C.K, w.makeProbG2(w.H, GEO1)), ST3=w.makeStatG3(w.H, GEO1, w.makeGeoG3(w.H, w.makeGeo(), GEO1)), D3=w.makeG3d(C.K, ST3);
module.exports={w,C,T:{prime:A1.prime,intq:A1.intq,expr:A1.expr,lineq:B1.lineq,coord:B1.coord,basic:C1.basic,cong:C1.cong,plane:C1.plane,solid:C1.solid,dec:A.dec,calc:A.calc,ineq:B.ineq,sys:B.sys,func:B.func,tri:C2.tri,para:C2.para,sim:C2.sim,pyth:C2.pyth,sqrt:A3.sqrt,mult:A3.mult,factor:B3.factor,quad:B3.quad,parab:B3.parab,trig:C3.trig,circ:C3.circ,rep:D1.rep,freq:D1.freq,case:D2['case'],prob:D2.prob,disp:D3.disp,corr:D3.corr},ST3};
