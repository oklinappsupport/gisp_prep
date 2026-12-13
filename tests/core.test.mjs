import test from 'node:test';
import assert from 'node:assert/strict';
import {questions,cards,domains,sources} from '../dist/bank.js';
import {freshState,mockQuestions,createSession,score,recordPractice,finalize,mistakes,domainStats,schedule,dueCards,validateState,bufferContains,mercatorAreaFactor} from '../dist/core.js';
import {calendarDaysUntil} from '../dist/core.js';
import {buildMockSession,mergeStudyStates} from '../dist/core.js';
test('advanced forms are disjoint, weighted and use the full new challenge bank',()=>{
 const a=buildMockSession('form-a'),b=buildMockSession('form-b');assert.equal(a.ids.length,100);assert.equal(b.ids.length,100);assert.equal(new Set([...a.ids,...b.ids]).size,200);
 for(const s of [a,b]){assert.ok(validateState({...freshState(),active:s}));for(const d of domains)assert.equal(s.ids.filter(id=>questions.find(q=>q.id===id).domain===d.id).length,d.weight);for(const id of s.ids){assert.equal(questions.find(q=>q.id===id).difficulty,'Challenge');assert.deepEqual([...s.optionOrders[id]].sort(),[0,1,2,3]);}}
});
test('fresh mock avoids already attempted challenge items when sufficient unseen items exist',()=>{
 const a=buildMockSession('form-a'),st=freshState();st.attempts=a.ids.map(id=>({id}));const fresh=buildMockSession('fresh',st);assert.equal(fresh.ids.filter(id=>a.ids.includes(id)).length,0);
});
test('160-item endurance mock scores only its 100 blueprint items and records review for all',()=>{
 const st=freshState(),s=buildMockSession('endurance');st.active=s;assert.equal(s.ids.length,160);assert.equal(new Set(s.ids).size,160);assert.equal(s.scoredIds.length,100);
 for(const id of s.ids)s.answers[id]=s.scoredIds.includes(id)?questions.find(q=>q.id===id).answer:(questions.find(q=>q.id===id).answer+1)%4;
 const result=finalize(st);assert.equal(result.total,100);assert.equal(result.percent,100);assert.equal(result.answered,100);assert.equal(st.attempts.length,160);assert.equal(mistakes(st).length,60);assert.ok(validateState(JSON.parse(JSON.stringify(st))));
});
test('legacy progress merge is repeatable, preserves server notes and does not resurrect completed sessions',()=>{
 const local=freshState(),server=freshState(),q=questions[0];local.active=createSession([q]);local.active.answers[q.id]=q.answer;finalize(local,10000);local.notes[q.id]='local';server.notes[q.id]='server';local.bookmarks=[q.id];local.active=structuredClone(local.sessions[0]);
 const once=mergeStudyStates(server,local),twice=mergeStudyStates(once,local);assert.equal(once.attempts.length,1);assert.equal(twice.attempts.length,1);assert.equal(once.sessions.length,1);assert.equal(once.notes[q.id],'server');assert.equal(once.active,null);assert.deepEqual(once.bookmarks,[q.id]);
});
test('exam countdown counts calendar days across daylight-saving changes',()=>{
 assert.equal(freshState().targetDate,'2026-12-11');
 assert.equal(calendarDaysUntil('2026-12-11',new Date(2026,9,31,12)),41);
 assert.equal(calendarDaysUntil('2026-12-11',new Date(2026,10,1,0)),40);
 assert.equal(calendarDaysUntil('2026-12-11',new Date(2026,11,11,23)),0);
 assert.equal(calendarDaysUntil('2026-12-11',new Date(2026,11,12)),0);
});
test('bank integrity, all 45 KSAs, category capacity and original provenance',()=>{
 assert.equal(questions.length,964);assert.equal(cards.length,182);assert.equal(new Set(questions.map(q=>q.ksa)).size,45);assert.equal(new Set(questions.map(q=>q.prompt)).size,964);assert.equal(domains.reduce((n,d)=>n+d.weight,0),100);
 for(const q of questions){assert.equal(q.origin,'original');assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.prompt.length>15);assert.ok(q.explanation.length>50);assert.ok(sources[q.source]);assert.ok(q.multi?(q.answers.length>=2&&q.answers.every(i=>Number.isInteger(i)&&i>=0&&i<4)):(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4));assert.ok(domains.some(d=>d.id===q.domain));}
 for(const d of domains)assert.ok(questions.filter(q=>q.domain===d.id).length>=d.weight);
});
test('100-item mock uses exact blueprint counts with no duplicates on repeated generations',()=>{
 for(let n=0;n<100;n++){const mock=mockQuestions();assert.equal(mock.length,100);assert.equal(new Set(mock.map(q=>q.id)).size,100);for(const d of domains)assert.equal(mock.filter(q=>q.domain===d.id).length,d.weight);}
});
test('practice feedback records once; finalization accounts for unanswered without double counting',()=>{
 const st=freshState(),[a,b,c]=questions;st.active=createSession([a,b,c],'practice',1000);st.active.answers[a.id]=a.answer;st.active.confidence[a.id]='confident';assert.ok(recordPractice(st,a.id,2000));assert.equal(recordPractice(st,a.id,2500),false);st.active.answers[b.id]=(b.answer+1)%4;recordPractice(st,b.id,3000);const result=finalize(st,4000);assert.equal(result.correct,1);assert.equal(result.answered,2);assert.equal(result.percent,33);assert.equal(st.attempts.length,3);assert.equal(st.active,null);assert.equal(mistakes(st).length,2);assert.deepEqual(validateState(JSON.parse(JSON.stringify(st))),st);
});
test('mock keeps answers out of learning history until submission and validates restored active sessions',()=>{
 const st=freshState();st.active=createSession(mockQuestions(),'mock',1000);const q=questions.find(q=>q.id===st.active.ids[0]);st.active.answers[q.id]=q.answer;assert.equal(recordPractice(st,q.id),false);assert.equal(st.attempts.length,0);assert.equal(st.active.deadline,14401000);assert.ok(validateState(JSON.parse(JSON.stringify(st))));const result=finalize(st,2000);assert.equal(result.correct,1);assert.equal(st.attempts.length,100);assert.ok(validateState(st));
});
test('latest correct response resolves a mistake while analytics retain historical attempts',()=>{
 const st=freshState(),q=questions[0];for(const correct of [false,true]){st.active=createSession([q]);st.active.answers[q.id]=correct?q.answer:(q.answer+1)%4;finalize(st);}
 assert.equal(mistakes(st).length,0);const d=domainStats(st)[0];assert.equal(d.attempts,2);assert.equal(d.seen,1);assert.equal(d.accuracy,50);
});
test('spaced repetition schedules all four grades and respects due time',()=>{
 const now=100000,st=freshState(),card=cards[0];assert.equal(schedule(null,'again',now).due,now+600000);assert.equal(schedule(null,'hard',now).interval,1);assert.equal(schedule(null,'good',now).interval,1);assert.equal(schedule(null,'easy',now).interval,4);assert.equal(schedule({interval:4,reps:2},'good',now).interval,10);st.srs[card.id]=schedule(null,'good',now);assert.equal(dueCards(st,now).length,cards.length-1);assert.equal(dueCards(st,now+86400000).length,cards.length);
});
test('overdue flashcard reviews are served before unstudied cards',()=>{
 const st=freshState();st.srs[cards[5].id]={interval:1,reps:1,due:100,last:10};assert.equal(dueCards(st,200)[0].id,cards[5].id);
});
test('backup validation rejects malformed or inconsistent data before mutation',()=>{
 const bad=[{},null,{...freshState(),version:4},{...freshState(),targetDate:'2026-02-30'},{...freshState(),notes:{unknown:'x'}},{...freshState(),srs:{evil:{}}},{...freshState(),bookmarks:['unknown']}];for(const state of bad)assert.throws(()=>validateState(state));
 const st=freshState();st.active=createSession([questions[0]]);st.active.answers[questions[0].id]=9;assert.throws(()=>validateState(st));st.active.answers[questions[0].id]=0;st.active.ids.push('unknown');assert.throws(()=>validateState(st));
 const attempts=freshState();attempts.attempts=[{id:questions[0].id,answer:questions[0].answer,correct:false,confidence:'unsure',time:100,sessionId:'test'}];assert.throws(()=>validateState(attempts));
});
test('backup roundtrip preserves notes, saved items, flashcards and session flags',()=>{
 const st=freshState(),q=questions[0];st.notes[q.id]='Datum ≠ projection <review>';st.bookmarks=[q.id];st.srs[cards[0].id]=schedule(null,'good');st.active=createSession([q]);st.active.flags=[q.id];st.active.answers[q.id]=q.answer;assert.deepEqual(validateState(JSON.parse(JSON.stringify(st))),st);
});
test('visual lab calculations have known geometric results',()=>{
 assert.equal(bufferContains(300,180,50),true);assert.equal(bufferContains(300,180,49),false);assert.equal(bufferContains(250,310,130),true);assert.ok(Math.abs(mercatorAreaFactor(60)-4)<1e-10);assert.equal(mercatorAreaFactor(0),1);
});

test('forms C and D (Nov 2026) are fixed, blueprint-weighted, and share no item with each other or with forms A and B',()=>{
 const forms=Object.fromEntries(['form-a','form-b','form-c','form-d'].map(k=>[k,buildMockSession(k)]));
 for(const [k,s] of Object.entries(forms)){assert.equal(s.ids.length,100,k);assert.ok(validateState({...freshState(),active:s}));
  for(const d of domains)assert.equal(s.ids.filter(id=>questions.find(q=>q.id===id).domain===d.id).length,d.weight,k+' '+d.name);}
 assert.equal(new Set(Object.values(forms).flatMap(s=>s.ids)).size,400);
 const c=forms['form-c'].ids.map(id=>questions.find(q=>q.id===id)),dd=forms['form-d'].ids.map(id=>questions.find(q=>q.id===id));
 assert.ok(c.every(q=>q.form==='C'&&q.generated));assert.ok(dd.every(q=>q.form==='D'&&q.generated));
 assert.deepEqual(buildMockSession('form-c').ids.slice().sort(),forms['form-c'].ids.slice().sort(),'membership is fixed');
 // every KSA of an area appears in each new form
 for(const s of [c,dd])for(const d of domains){const ksas=new Set(questions.filter(q=>q.domain===d.id).map(q=>q.ksa));const have=new Set(s.filter(q=>q.domain===d.id).map(q=>q.ksa));for(const k of ksas)assert.ok(have.has(k),`KSA ${k} missing`);}
 // reserved items never leak into fresh/endurance mocks, practice drawings or flashcards
 for(let n=0;n<20;n++){const f=buildMockSession('fresh'),e=buildMockSession('endurance');assert.ok(![...f.ids,...e.ids].some(id=>/^(C|D)$/.test(questions.find(q=>q.id===id).form||'')));}
 assert.ok(!mockQuestions().some(q=>q.form==='C'||q.form==='D'));assert.ok(!cards.some(c=>questions.find(q=>'card-'+q.id===c.id)?.generated));
 const drill=questions.filter(q=>q.form==='drill');assert.equal(drill.length,60);assert.deepEqual([...new Set(drill.map(q=>q.ksa))].sort(),['101','104','204','205']);
});
