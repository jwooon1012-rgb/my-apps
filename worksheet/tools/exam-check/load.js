const fs=require('fs'),vm=require('vm'),W=require('path').join(__dirname,'../../');
// 문제지 화면(index.html)의 난수·식 쓰기 도우미 부분만 잘라 씀 ("같은 번호면" 주석 ~ 연립방정식 풀이 주석 앞)
const src=fs.readFileSync(W+'index.html','utf8'), a=src.indexOf('function rng('), b=src.indexOf('/* 연립방정식 가감법 풀이');
if(a<0||b<0) throw new Error('index.html에서 도우미 함수를 찾지 못함');
const html=src.slice(a,b);
const ctx={window:{},console,Math}; vm.createContext(ctx);
vm.runInContext(html.replace(/^\s*var R;/m,'var R;')+'\n;window.H={ri,nz,pick,num,poly,gcd};window.seed=function(s){R=rng(s)};',ctx);
for(const f of ['exam-core.js','exam-g2a.js','exam-g2b.js']) vm.runInContext(fs.readFileSync(W+f,'utf8'),ctx,{filename:f});
const w=ctx.window; w.seed(1);
const C=w.makeExamCore(w.H), A=w.makeG2a(C.K), B=w.makeG2b(C.K);
module.exports={w,C,T:{dec:A.dec,calc:A.calc,ineq:B.ineq,sys:B.sys,func:B.func}};
