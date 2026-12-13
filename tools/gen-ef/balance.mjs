// node balance.mjs -> per-exam guessability stats and the single-answer items where the key is the longest/shortest option (ties included)
import fs from 'fs';const all=[];for(let c=1;c<=10;c++)for(const q of JSON.parse(fs.readFileSync(`/home/claude/b2/gen/out/cat${c}.json`,'utf8')))all.push({...q,cat:c});
let bad=false;
for(const F of ['E','F']){const s=all.filter(q=>q.exam===F&&!q.multi),L=q=>q.options.map(o=>o.length);
 const lg=s.filter(q=>L(q)[q.answer]===Math.max(...L(q))),sh=s.filter(q=>L(q)[q.answer]===Math.min(...L(q)));
 // expected score of "pick the longest (or shortest) option, break ties at random"
 const exp=(arr,f)=>arr.reduce((t,q)=>t+1/L(q).filter(x=>x===f(...L(q))).length,0)/s.length;
 const pl=exp(lg,Math.max),ps=exp(sh,Math.min);if(pl>0.33||ps>0.33)bad=true;
 console.log(`Exam ${F}: pick-longest strategy scores ${(pl*100).toFixed(0)}% (target <=33%); pick-shortest scores ${(ps*100).toFixed(0)}% (target <=33%)`);
 console.log('  items where the key is the UNIQUE longest option: '+lg.filter(q=>L(q).filter(x=>x===Math.max(...L(q))).length===1).map(q=>q.slot).join(' '));}
console.log(bad?'NOT BALANCED':'BALANCED');
