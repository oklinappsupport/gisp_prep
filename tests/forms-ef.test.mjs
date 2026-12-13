import test from 'node:test';
import assert from 'node:assert/strict';
import {questions,domains} from '../dist/bank.js';
import {buildMockSession,freshState,isCorrect,isReserved,mockQuestions,finalize} from '../dist/core.js';
const want={1:16,2:24,3:16,4:18,5:18,6:18,7:16,8:11,9:11,10:12};
for(const F of ['E','F'])test(`Practice Exam ${F}: 160 items to the spec (categories, styles, difficulty, KSAs, diagrams, multi-select)`,()=>{
 const x=questions.filter(q=>q.form===F);assert.equal(x.length,160);
 for(const d of domains)assert.equal(x.filter(q=>q.domain===d.id).length,want[d.id],d.name);
 const n=(k,v)=>x.filter(q=>q[k]===v).length;
 assert.deepEqual([n('style','conceptual'),n('style','scenario'),n('style','comparison'),n('style','visual'),n('style','calculation'),n('style','sql-pseudocode-workflow')],[40,48,24,16,16,16]);
 assert.deepEqual([n('level','Easy'),n('level','Intermediate'),n('level','Advanced')],[32,80,48]);
 assert.equal(new Set(x.map(q=>q.ksa)).size,45);assert.equal(x.filter(q=>q.multi).length,12);
 for(const q of x){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);
  if(q.multi){assert.ok(q.answers.length>=2&&/Select all that apply\.\s*$/.test(q.prompt));assert.ok(isCorrect(q,q.answers));}else assert.ok(isCorrect(q,q.answer));
  if(q.style==='visual'){assert.match(q.figure,/^<svg[\s>]/);assert.doesNotMatch(q.figure,/<script|<foreignObject|\son\w+=|href=|<image|url\(|<style/i);}else assert.equal(q.figure,undefined);
  assert.ok(isReserved(q));}
 // a no-knowledge "pick the longest option" strategy (ties random) must not do well
 const s=x.filter(q=>!q.multi),exp=s.reduce((t,q)=>{const L=q.options.map(o=>o.length),m=Math.max(...L);return t+(L[q.answer]===m?1/L.filter(v=>v===m).length:0);},0)/s.length;
 assert.ok(exp<=0.33,`pick-longest scores ${(exp*100).toFixed(0)}%`);
});
test('Exams E and F are separate: no shared prompts; not used by other mocks or practice',()=>{
 const e=new Set(questions.filter(q=>q.form==='E').map(q=>q.prompt));assert.ok(questions.filter(q=>q.form==='F').every(q=>!e.has(q.prompt)));
 for(let i=0;i<20;i++){assert.ok(mockQuestions().every(q=>!['E','F'].includes(q.form)));for(const k of ['fresh','endurance','form-a','form-b','form-c','form-d'])assert.ok(buildMockSession(k,freshState()).ids.every(id=>!id.startsWith('pex-')));}
});
test('Practice Exam E/F mock: all 160 items scored, exact set, finalize scores multi-select exactly',()=>{
 for(const k of ['form-e','form-f']){const st=freshState();st.active=buildMockSession(k,st);assert.equal(st.active.ids.length,160);assert.deepEqual([...st.active.scoredIds].sort(),[...st.active.ids].sort());
  const byId=new Map(questions.map(q=>[q.id,q]));for(const id of st.active.ids){const q=byId.get(id);st.active.answers[id]=q.multi?q.answers:q.answer;}
  const r=finalize(st);assert.equal(r.correct,160);assert.equal(r.total,160);}
});
