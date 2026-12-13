import test from 'node:test';
import assert from 'node:assert/strict';
import {questions} from '../dist/bank.js';
import {isCorrect,parsePastedQuestion,customLabel,customKey,freshState,validateState,mergeStudyStates,createSession,recordPractice,finalize,mistakes,score,domainStats,buildMockSession,
  cleanCustomDraft,saveCustomQuestion,deleteCustomQuestion,customEditResetsHistory,findQuestion,customStats,questionLookup} from '../dist/core.js';

const draft=(over={})=>({id:null,ksa:'',prompt:'Which datum is the official U.S. vertical datum today?',options:['NAVD 88','NGVD 29','',' NAPGD2022 '],answer:0,explanation:'Still official until the modernized NSRS is adopted.',source:'NGS website',...over});
function withQuestion(over){const st=freshState();const c=cleanCustomDraft(draft(over),1000);assert.ok(c.record,c.error);assert.ok(saveCustomQuestion(st,c.record).ok);return {st,rec:c.record};}
function answer(st,id,choice,now=2000){st.active=createSession([findQuestion(st,id)],'custom',now);st.active.answers[id]=choice;assert.ok(recordPractice(st,id,now));finalize(st,now+1);}

test('draft cleaning drops blank choices, trims text and remaps the answer',()=>{
  const {record}=cleanCustomDraft(draft({answer:3}),5);
  assert.deepEqual(record.options,['NAVD 88','NGVD 29','NAPGD2022']);assert.equal(record.answer,2);assert.match(record.id,/^my-/);
  assert.equal(record.domain,0);assert.equal(record.ksa,'');assert.equal(record.created,5);
  for(const [over,msg] of [[{prompt:'  '},/question/],[{answer:2},/blank/],[{answer:null},/correct answer/i],[{options:['A','','',''],answer:0},/two/],[{options:['Same','same','',''],answer:0},/same/],[{ksa:'999'},/KSA/],[{ksa:null},/KSA/]])
    assert.match(cleanCustomDraft(draft(over)).error,msg);
});

test('own questions validate, sync as version 2 and old version-1 progress still loads',()=>{
  const {st,rec}=withQuestion({ksa:'204'});
  const v=validateState(JSON.parse(JSON.stringify(st)));assert.equal(v.version,3);assert.deepEqual(v.custom,[rec]);
  const v1={...freshState(),version:1};delete v1.custom;delete v1.customDeleted;
  const loaded=validateState(v1);assert.equal(loaded.version,3);assert.deepEqual(loaded.custom,[]);
  const bad=c=>assert.throws(()=>validateState({...st,custom:[{...rec,...c}]}));
  bad({id:'gisp-001'});bad({ksa:'999'});bad({ksa:'203',domain:5});bad({answer:5});bad({options:['only one']});bad({prompt:''});bad({domain:12});bad({options:['a','A']});
  assert.throws(()=>validateState({...st,custom:Array.from({length:501},(_,i)=>({...rec,id:'my-x'+String(i).padStart(4,'0')}))}));
});

test('answering own questions records history, feeds mistakes, and stays out of bank stats and mocks',()=>{
  const {st,rec}=withQuestion({ksa:'301'});
  answer(st,rec.id,1);
  assert.equal(st.attempts.at(-1).correct,false);assert.ok(mistakes(st).some(q=>q.id===rec.id));
  assert.equal(st.sessions.at(-1).mode,'custom');assert.equal(st.sessions.at(-1).correct,0);
  assert.equal(domainStats(st).find(d=>d.id===3).attempts,0,'bank area stats ignore own questions');
  assert.deepEqual(customStats(st),{count:1,attempts:1,answered:1,correctLatest:0});
  assert.ok(!buildMockSession('fresh',st).ids.some(id=>id.startsWith('my-')));
  answer(st,rec.id,0,3000);assert.ok(!mistakes(st).some(q=>q.id===rec.id));
  validateState(JSON.parse(JSON.stringify(st)));
});

test('two-choice and six-choice questions shuffle and score correctly',()=>{
  for(const options of [['True','False'],['a','b','c','d','e','f']]){
    const {st,rec}=withQuestion({options,answer:options.length-1});
    const s=createSession([findQuestion(st,rec.id)],'custom');assert.equal(s.optionOrders[rec.id].length,options.length);
    st.active=s;s.answers[rec.id]=options.length-1;assert.equal(score(s,questionLookup(st)).correct,1);finalize(st);
    validateState(JSON.parse(JSON.stringify(st)));
  }
});

test('editing text keeps history; changing the answer clears that question\'s attempts only',()=>{
  const {st,rec}=withQuestion();
  answer(st,rec.id,0);const bankQ=questions[0];st.attempts.push({id:bankQ.id,answer:bankQ.answer,correct:true,confidence:'unsure',time:5,sessionId:'x'});
  const typo=cleanCustomDraft({...rec,prompt:rec.prompt+'?',options:[...rec.options],answer:rec.answer},9000).record;
  assert.equal(customEditResetsHistory(st,typo),false);saveCustomQuestion(st,typo);assert.equal(st.attempts.filter(a=>a.id===rec.id).length,1);
  const rekey=cleanCustomDraft({...typo,answer:1},9500).record;
  assert.equal(customEditResetsHistory(st,rekey),true);assert.equal(saveCustomQuestion(st,rekey).reset,true);
  assert.equal(st.attempts.filter(a=>a.id===rec.id).length,0);assert.ok(st.attempts.some(a=>a.id===bankQ.id));
  // the earlier completed session keeps its recorded score and still validates
  validateState(JSON.parse(JSON.stringify(st)));
});

test('deleting removes attempts, note and bookmark, keeps old sessions valid, and is blocked mid-session',()=>{
  const {st,rec}=withQuestion();answer(st,rec.id,0);st.notes[rec.id]='remember';st.bookmarks.push(rec.id);
  st.active=createSession([findQuestion(st,rec.id)],'custom');
  assert.match(deleteCustomQuestion(st,rec.id).error,/unfinished/);
  st.active=null;assert.ok(deleteCustomQuestion(st,rec.id).ok);
  assert.equal(st.custom.length,0);assert.ok(!st.attempts.some(a=>a.id===rec.id));assert.ok(!(rec.id in st.notes));assert.ok(!st.bookmarks.includes(rec.id));
  assert.deepEqual(st.customDeleted,[rec.id]);
  validateState(JSON.parse(JSON.stringify(st)));
});

test('merging backups: newest edit wins and deletions are never undone',()=>{
  const {st:a,rec}=withQuestion();const b=structuredClone(a);
  const second=cleanCustomDraft(draft({prompt:'Second question?'}),3000).record;saveCustomQuestion(b,second);
  const edited=cleanCustomDraft({...rec,prompt:'Edited on phone?'},4000).record;saveCustomQuestion(b,edited);
  let m=mergeStudyStates(a,b);assert.equal(m.custom.length,2);assert.equal(m.custom.find(c=>c.id===rec.id).prompt,'Edited on phone?');
  const old=structuredClone(m);deleteCustomQuestion(m,second.id);
  m=mergeStudyStates(m,old);assert.ok(!m.custom.some(c=>c.id===second.id),'old backup does not resurrect a deleted question');
  // version-1 backup (e.g. offline flashcards file) merges into a version-2 state
  const v1={version:1,targetDate:'2026-12-11',attempts:[],sessions:[],bookmarks:[],notes:{},srs:{},active:null};
  assert.equal(mergeStudyStates(m,v1).custom.length,1);
});

test('an older app version refuses newer progress instead of silently dropping own questions',()=>{
  const {st}=withQuestion();
  const oldValidate=input=>{if(input.version!==2)throw Error('This is not a valid version 1 GISPrep Lab backup.');};
  assert.throws(()=>oldValidate(validateState(JSON.parse(JSON.stringify(st)))));
});

test('KSA picks the knowledge area; older area-only questions still load and label by area',()=>{
  const {st,rec}=withQuestion({ksa:'501'});
  assert.equal(rec.domain,5);assert.equal(customLabel(rec),'KSA 501 · Georeferencing, format conversion & transformation');assert.equal(customKey(rec),'501');
  assert.equal(findQuestion(st,rec.id).topic,customLabel(rec));
  const general=cleanCustomDraft(draft()).record;assert.equal(customLabel(general),'General');assert.equal(customKey(general),'general');
  const legacy={...rec,id:'my-legacy-1'};delete legacy.ksa;legacy.domain=2;
  const v=validateState({...st,custom:[...st.custom,legacy]});
  assert.equal(customLabel(v.custom[1]),'Geospatial data');assert.equal(customKey(v.custom[1]),'d2');
});

test('pasting a whole question fills the fields and finds the answer',()=>{
  assert.deepEqual(parsePastedQuestion('Which datum is official?\nA. NAVD 88\nB. NGVD 29\nC. NAPGD2022\nD. WGS 84\nAnswer: A'),{prompt:'Which datum is official?',options:['NAVD 88','NGVD 29','NAPGD2022','WGS 84'],correct:[0],multi:false});
  assert.deepEqual(parsePastedQuestion('12. Which is official? A. NAVD 88 B. NGVD 29 C. WGS 84'),{prompt:'Which is official?',options:['NAVD 88','NGVD 29','WGS 84'],correct:[],multi:false});
  assert.deepEqual(parsePastedQuestion('What is a. typical cell?\n(A) 10 m\n(B) 30 m*\n(C) 90 m'),{prompt:'What is a. typical cell?',options:['10 m','30 m','90 m'],correct:[1],multi:false});
  assert.deepEqual(parsePastedQuestion('答案：C\nQ: Pick one\na) one\nb) two\nc) three\nd) four'),{prompt:'Pick one',options:['one','two','three','four'],correct:[2],multi:false});
  assert.deepEqual(parsePastedQuestion('A. yes\nB. no'),{prompt:'',options:['yes','no'],correct:[],multi:false});
  assert.deepEqual(parsePastedQuestion('A. x B. y C. z D. w E. v F. u Answer: F').correct,[5]);
  assert.match(parsePastedQuestion('no choices here').error,/A\., B\./);
  assert.match(parsePastedQuestion('  ').error,/Paste/);
});

test('select-all-that-apply questions: exact set scores, partial or extra does not',()=>{
  const {st,rec}=withQuestion({prompt:'Which are raster formats?',options:['GeoTIFF','Shapefile','JPEG 2000','KML'],correct:[2,0],multi:true});
  assert.deepEqual(rec.answers,[0,2]);assert.equal(rec.answer,0);
  const q=findQuestion(st,rec.id);assert.ok(q.multi);
  assert.ok(isCorrect(q,[0,2]));assert.ok(isCorrect(q,[2,0]));assert.ok(!isCorrect(q,[0]));assert.ok(!isCorrect(q,[0,1,2]));assert.ok(!isCorrect(q,0));
  answer(st,rec.id,[2],2000);assert.equal(st.attempts.at(-1).correct,false);assert.ok(mistakes(st).some(x=>x.id===rec.id));
  answer(st,rec.id,[2,0],3000);assert.deepEqual(st.attempts.at(-1).answer,[0,2]);assert.equal(st.attempts.at(-1).correct,true);
  assert.equal(st.sessions.at(-1).correct,1);validateState(JSON.parse(JSON.stringify(st)));
  // blank choices are dropped and the correct set is remapped
  const r=cleanCustomDraft(draft({options:['a','','b','c'],correct:[2,3],multi:true})).record;assert.deepEqual(r.answers,[1,2]);
  assert.match(cleanCustomDraft(draft({correct:[0],multi:true})).error,/at least two/);
  assert.match(cleanCustomDraft(draft({correct:[0,1],multi:false})).error,/only one/);
  // every choice may be correct ("all of the above" style)
  const all=cleanCustomDraft(draft({options:['a','b','c',''],correct:[0,1,2],multi:true})).record;assert.deepEqual(all.answers,[0,1,2]);
  const {st:s2}=withQuestion({options:['a','b','c'],correct:[0,1,2],multi:true});const qa=findQuestion(s2,s2.custom[0].id);
  assert.ok(isCorrect(qa,[2,1,0]));assert.ok(!isCorrect(qa,[0,1]));validateState(JSON.parse(JSON.stringify(s2)));
  // switching between single and multiple clears that question's earlier answers
  const single=cleanCustomDraft({...rec,correct:[0],multi:false},9000).record;assert.equal(customEditResetsHistory(st,single),true);
  // bad stored multi records are rejected
  assert.throws(()=>validateState({...st,custom:[{...rec,answers:[2,0]}]}));
  assert.throws(()=>validateState({...st,custom:[{...rec,answers:[0]}]}));
});

test('pasting finds several correct answers',()=>{
  const r=parsePastedQuestion('Which are raster? A. GeoTIFF B. Shapefile C. JPEG 2000 D. KML Answers: A, C');
  assert.deepEqual([r.correct,r.multi],[[0,2],true]);
  assert.deepEqual(parsePastedQuestion('Q\nA. a\nB. b\nC. c\nAnswer: AC').correct,[0,2]);
  assert.deepEqual(parsePastedQuestion('Q\nA. a\nB. b\nC. c\n答案：B、C').correct,[1,2]);
  assert.deepEqual(parsePastedQuestion('Q\nA. a *\nB. b\nC. c *').correct,[0,2]);
  assert.deepEqual(parsePastedQuestion('Q\nA. a\nB. b\nAnswer: B because the datum…').correct,[1]);
  assert.deepEqual(parsePastedQuestion('Q\nA. a\nB. b\nAnswer: Both are wrong').correct,[]);
});

test('bank questions keep single-answer scoring',()=>{
  const q=questions[0];assert.ok(isCorrect(q,q.answer));assert.ok(!isCorrect(q,[q.answer]));assert.ok(!isCorrect(q,(q.answer+1)%4));
});
