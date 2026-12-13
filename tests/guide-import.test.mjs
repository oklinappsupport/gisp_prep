import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseGuideText,toDraft,GUIDE_SOURCE} from '../dist/guide-import.js';
import {cleanCustomDraft,freshState,saveCustomQuestion,customToQuestion,isCorrect,validateState} from '../dist/core.js';
const text=readFileSync(new URL('./fixtures/guide-layout.txt',import.meta.url),'utf8');
test('reads sample questions in the study guide layout (invented fixture text)',()=>{
 const {questions:q,problems}=parseGuideText(text);
 assert.deepEqual(problems,[]);assert.equal(q.length,3);
 assert.equal(q[0].ksa,'101');assert.equal(q[0].prompt,'Which test fixture value is the first option here?');
 assert.equal(q[0].options[0],'Fixture alpha that wraps onto a second line');assert.deepEqual(q[0].answers,[0]);
 assert.equal(q[0].explanation,'Alpha is first in this invented fixture.');
 assert.equal(q[1].ksa,'207');assert.deepEqual(q[1].answers,[0,1,2,3]);assert.match(q[1].explanation,/made up/);
 assert.equal(q[2].ksa,'1005');assert.deepEqual(q[2].answers,[1]);assert.equal(q[2].options.length,4);assert.ok(!/APPENDI/.test(q[2].explanation));
});
test('imported questions save as own questions labelled with their source, incl. all-correct',()=>{
 const state=freshState();for(const q of parseGuideText(text).questions){const c=cleanCustomDraft(toDraft(q));assert.ok(!c.error,c.error);assert.ok(!saveCustomQuestion(state,c.record).error);}
 assert.equal(state.custom.length,3);assert.ok(state.custom.every(c=>c.source===GUIDE_SOURCE));
 const all=customToQuestion(state.custom[1]);assert.ok(all.multi);assert.ok(isCorrect(all,[0,1,2,3]));assert.ok(!isCorrect(all,[0]));
 assert.ok(validateState(state));
});
test('text with no sample questions gives nothing',()=>{assert.equal(parseGuideText('Hello\nA) not a question').questions.length,0);});
import {parseOfficialText,isOfficialSource,officialSetName} from '../dist/guide-import.js';
import {createSession,choiceOrder,recordPractice,finalize} from '../dist/core.js';
const exam=readFileSync(new URL('./fixtures/exam-layout.txt',import.meta.url),'utf8');
test('reads the official practice exam layout with its answer key (invented fixture text)',()=>{
 const r=parseOfficialText(exam);assert.deepEqual(r.problems,[]);assert.equal(r.title,'GISCI Official Practice Exam 7');assert.equal(r.questions.length,3);
 const [a,b,c]=r.questions;assert.deepEqual(a.answers,[0]);assert.deepEqual(b.answers,[1,3]);assert.equal(b.options[3],'Item four that wraps onto a second line');
 assert.equal(b.prompt,'Select all that apply. Which invented items are even in this made-up fixture?');
 assert.ok(c.figure);assert.equal(c.options[3],'Zone west');assert.match(c.prompt,/^\[Figure in the PDF, question 3\] Using/);assert.deepEqual(c.answers,[2]);
 assert.ok(isOfficialSource(a.source));assert.equal(officialSetName(a.source),'GISCI Official Practice Exam 7');
 assert.equal(officialSetName(parseOfficialText(text).questions[0].source||'GISCI Official Study Guide sample question · imported from your own copy'),'GISCI Official Study Guide samples');
 const st=freshState();for(const q of r.questions){const d=cleanCustomDraft(toDraft(q));assert.ok(!d.error,d.error);saveCustomQuestion(st,d.record);}
 assert.ok(customToQuestion(st.custom[1]).multi);
});
test('choice order: shuffled, "All of the above" stays last, or original order when shuffle is off',()=>{
 const opts=['x','y','z','All of the above'];for(let i=0;i<30;i++){const o=choiceOrder(opts);assert.equal(o[3],3);assert.deepEqual([...o].sort(),[0,1,2,3]);}
 assert.deepEqual(choiceOrder(opts,false),[0,1,2,3]);
});
test('test round: no answers revealed or recorded until finish, then scored',()=>{
 const st=freshState();for(const q of parseOfficialText(exam).questions){saveCustomQuestion(st,cleanCustomDraft(toDraft(q)).record);}
 const items=st.custom.map(customToQuestion);st.active=createSession(items,'custom',Date.now(),{test:true,shuffleChoices:false});
 assert.equal(st.active.test,true);assert.deepEqual(st.active.optionOrders[items[0].id],[0,1,2,3]);assert.equal(st.active.deadline,null);
 st.active.answers[items[0].id]=0;assert.equal(recordPractice(st,items[0].id),false);assert.equal(st.attempts.length,0);
 assert.ok(validateState(st));
 st.active.answers[items[1].id]=[1,3];const res=finalize(st);assert.equal(res.correct,2);assert.equal(res.total,3);assert.equal(res.percent,67);assert.equal(st.attempts.length,3);
 assert.ok(validateState(st));
});
