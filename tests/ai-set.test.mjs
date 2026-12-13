import test from 'node:test';
import assert from 'node:assert/strict';
import {questions,domains,cards} from '../dist/bank.js';
import {advancedAI} from '../dist/advanced-ai.js';
import {KSA_BY_CODE} from '../dist/ksa.js';
import {buildMockSession,freshState,isAISet,isCorrect,isReserved,mockQuestions,createSession,recordPractice,mistakes,validateState} from '../dist/core.js';

const ai=questions.filter(q=>q.form==='AI');

test('AI & GeoAI set: 20 well-formed original items in the bank',()=>{
 assert.equal(advancedAI.length,20);assert.equal(ai.length,20);assert.deepEqual(ai.map(q=>q.id),advancedAI.map(q=>q.id));
 assert.equal(new Set(ai.map(q=>q.id)).size,20);
 const others=new Set(questions.filter(q=>q.form!=='AI').map(q=>q.prompt));
 assert.equal(new Set(ai.map(q=>q.prompt)).size,20);assert.ok(ai.every(q=>!others.has(q.prompt)));
 const lv={Easy:'Foundation',Intermediate:'Applied',Advanced:'Challenge'};
 for(const q of ai){
  assert.match(q.id,/^ai-\d{3}$/);assert.ok(KSA_BY_CODE.has(q.ksa),q.id);assert.equal(q.domain,KSA_BY_CODE.get(q.ksa).domain,q.id);
  assert.equal(q.difficulty,lv[q.level],q.id);assert.equal(q.origin,'original');assert.equal(q.source,'blueprint');
  assert.equal(q.generated,'Dec 2026');assert.equal(q.verified,'2026-12-09');
  assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);
  assert.ok(q.options.every(o=>!/^\s*\(?[A-D][).:]\s/.test(o)&&!/^(all|none) of the above/i.test(o)),q.id);
  if(q.multi){assert.equal('answer' in q,false);assert.ok(q.answers.length>=2&&q.answers.length<=3,q.id);assert.deepEqual(q.answers,[...q.answers].sort((a,b)=>a-b));
   assert.ok(q.answers.every(i=>Number.isInteger(i)&&i>=0&&i<4));assert.match(q.prompt,/Select all that apply\.\s*$/);assert.ok(isCorrect(q,q.answers));assert.equal(isCorrect(q,[q.answers[0]]),false);}
  else{assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4,q.id);assert.doesNotMatch(q.prompt,/select all/i);assert.ok(isCorrect(q,q.answer));}
  assert.match(q.reference,/^https:\/\/\S+$/,q.id);assert.ok(q.explanation.length>=40);assert.equal(q.figure,undefined);
 }
 const n=(k,v)=>ai.filter(q=>q[k]===v).length;
 assert.deepEqual([n('level','Easy'),n('level','Intermediate'),n('level','Advanced')],[5,10,5]);
 assert.equal(ai.filter(q=>q.multi).length,3);
});

test('AI set is reserved: never in mocks, Practice Exams, practice filters or flashcards',()=>{
 for(const q of ai){assert.ok(isAISet(q));assert.ok(isReserved(q));}
 assert.ok(cards.every(c=>!c.id.startsWith('card-ai-')));
 for(let i=0;i<20;i++){
  assert.ok(mockQuestions().every(q=>q.form!=='AI'));
  for(const k of ['fresh','endurance','form-a','form-b','form-c','form-d','form-e','form-f'])assert.ok(buildMockSession(k,freshState()).ids.every(id=>!id.startsWith('ai-')),k);
 }
 // the Practice studio's filtered pool excludes reserved items
 assert.ok(questions.filter(q=>!isReserved(q)).every(q=>q.form!=='AI'));
 for(const d of domains)assert.ok(questions.filter(q=>q.domain===d.id&&!isReserved(q)).length>=d.weight);
});

test('pick-the-longest strategy scores at most 33% on the single-answer items',()=>{
 const s=ai.filter(q=>!q.multi);assert.equal(s.length,17);
 const exp=s.reduce((t,q)=>{const L=q.options.map(o=>o.length),m=Math.max(...L);return t+(L[q.answer]===m?1/L.filter(v=>v===m).length:0);},0)/s.length;
 assert.ok(exp<=0.33,`pick-longest scores ${(exp*100).toFixed(0)}%`);
 const pos=[0,0,0,0];s.forEach(q=>pos[q.answer]++);assert.ok(Math.max(...pos)<=Math.ceil(s.length*0.4),JSON.stringify(pos));
});

test('a custom session of the AI set records practice, and misses reach Mistake review',()=>{
 const st=freshState();st.active=createSession(ai,'custom',1000);
 const single=ai.find(q=>!q.multi),multi=ai.find(q=>q.multi);
 st.active.answers[single.id]=(single.answer+1)%4;assert.ok(recordPractice(st,single.id,2000));
 st.active.answers[multi.id]=multi.answers;assert.ok(recordPractice(st,multi.id,2100));
 assert.equal(st.attempts.find(a=>a.id===single.id).correct,false);assert.equal(st.attempts.find(a=>a.id===multi.id).correct,true);
 assert.ok(mistakes(st).some(q=>q.id===single.id));assert.ok(!mistakes(st).some(q=>q.id===multi.id));
 assert.ok(validateState(JSON.parse(JSON.stringify(st))));
});
