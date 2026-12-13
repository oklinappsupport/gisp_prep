import {domains,questions,cards} from './bank.js';
import {KSA_BY_CODE} from './ksa.js';
export const STORAGE_KEY='gisprep-lab-v1';
export function freshState(){return {version:3,targetDate:'2026-12-11',attempts:[],sessions:[],srs:{},bookmarks:[],notes:{},active:null,custom:[],customDeleted:[]};}
// ---- User-authored questions ("My questions") -------------------------------------
// Stored in the profile as state.custom; ids start with "my-" so they never collide with
// the bank. Domain 0 means General. Bank lookups stay fast via BANK.
export const BANK=new Map(questions.map(q=>[q.id,q]));
export const CUSTOM_ID=/^my-[a-z0-9-]{4,40}$/;
// Answers: a single choice is an index; a "select all that apply" question takes a sorted array of
// indices and is correct only when it matches the full set of correct choices exactly.
export const isAnswered=a=>Number.isInteger(a)||(Array.isArray(a)&&a.length>0);
export function isCorrect(q,a){if(!q)return false;if(q.multi)return Array.isArray(a)&&a.length===q.answers.length&&q.answers.every(i=>a.includes(i));return Number.isInteger(a)&&a===q.answer;}
const indexIn=(n,count)=>Number.isInteger(n)&&n>=0&&n<count;
// Valid stored answer for question q (or for a deleted own question: anything plausible).
function validAnswer(q,a){if(a===null)return true;if(!q)return indexIn(a,6)||(Array.isArray(a)&&a.length>0&&a.length<=6&&new Set(a).size===a.length&&a.every(n=>indexIn(n,6)));
 if(q.multi)return Array.isArray(a)&&a.length>0&&new Set(a).size===a.length&&a.every(n=>indexIn(n,q.options.length));return indexIn(a,q.options.length);}
export const CUSTOM_LIMITS={count:500,prompt:2000,option:500,explanation:4000,source:200,minOptions:2,maxOptions:6,tombstones:5000};
export const GENERAL={id:0,name:'General',short:'General'};
export const topicName=domain=>domain===0?'General':(domains.find(d=>d.id===domain)?.short||'General');
// Label for an own question: "KSA 203 · Data quality", "General", or (older records) the area name.
export const customLabel=c=>c.ksa?`KSA ${c.ksa} · ${KSA_BY_CODE.get(c.ksa).short}`:topicName(c.domain);
// Filter key: KSA code, "general", or "d<area>" for older area-only records.
export const customKey=c=>c.ksa||(c.domain?'d'+c.domain:'general');
const customCache=new WeakMap();
export function customToQuestion(c){let q=customCache.get(c);if(!q){const multi=Array.isArray(c.answers)&&c.answers.length>1;q={id:c.id,domain:c.domain,multi,answers:multi?c.answers:[c.answer],ksa:c.ksa||'',ksaLabel:c.ksa?KSA_BY_CODE.get(c.ksa).short:'',topic:customLabel(c),source:null,sourceText:c.source||'',difficulty:'My question',prompt:c.prompt,options:c.options,answer:c.answer,explanation:c.explanation||'',origin:'custom'};customCache.set(c,q);}return q;}
const lookupCache=new WeakMap();
export function questionLookup(state){const list=state?.custom;if(!Array.isArray(list)||!list.length)return BANK;let m=lookupCache.get(list);if(!m){m=new Map(BANK);for(const c of list)m.set(c.id,customToQuestion(c));lookupCache.set(list,m);}return m;}
export function findQuestion(state,id){return questionLookup(state).get(id);}
export function customQuestions(state){return (state.custom||[]).map(customToQuestion);}
export function customStats(state){const ids=new Set((state.custom||[]).map(c=>c.id));const attempts=state.attempts.filter(a=>ids.has(a.id));const latest=[...latestAttempts({attempts}).values()];return {count:ids.size,attempts:attempts.length,answered:latest.length,correctLatest:latest.filter(a=>a.correct).length};}
export function newCustomId(){const r=globalThis.crypto?.randomUUID?.().replace(/-/g,'').slice(0,12)||Math.random().toString(36).slice(2,14);return 'my-'+Date.now().toString(36)+'-'+r;}
const str=(v,max,{required=false}={})=>typeof v==='string'&&v.length<=max&&(!required||v.trim().length>0);
function validCustom(c){
 const L=CUSTOM_LIMITS;
 return plain(c)&&typeof c.id==='string'&&CUSTOM_ID.test(c.id)&&Number.isInteger(c.domain)&&c.domain>=0&&c.domain<=10&&str(c.prompt,L.prompt,{required:true})
  &&Array.isArray(c.options)&&c.options.length>=L.minOptions&&c.options.length<=L.maxOptions&&c.options.every(o=>str(o,L.option,{required:true}))
  &&new Set(c.options.map(o=>o.trim().toLowerCase())).size===c.options.length&&Number.isInteger(c.answer)&&c.answer>=0&&c.answer<c.options.length
  &&(c.answers===undefined||(Array.isArray(c.answers)&&c.answers.length>=2&&c.answers.length<=c.options.length&&new Set(c.answers).size===c.answers.length&&c.answers.every((n,i)=>indexIn(n,c.options.length)&&(i===0||n>c.answers[i-1]))&&c.answers[0]===c.answer))
  &&str(c.explanation??'',L.explanation)&&str(c.source??'',L.source)&&finite(c.created)&&finite(c.updated)
  &&(c.ksa===undefined||c.ksa===''||(KSA_BY_CODE.has(c.ksa)&&KSA_BY_CODE.get(c.ksa).domain===c.domain));
}
// Draft from the form -> clean record, or {error}. Blank option boxes are dropped.
export function cleanCustomDraft(draft,now=Date.now()){
 const L=CUSTOM_LIMITS,ksa=draft.ksa;
 if(typeof ksa!=='string'||(ksa!==''&&!KSA_BY_CODE.has(ksa)))return {error:'Choose General or a KSA.'};
 const domain=ksa?KSA_BY_CODE.get(ksa).domain:0;
 const prompt=String(draft.prompt||'').trim();if(!prompt)return {error:'Enter the question.'};if(prompt.length>L.prompt)return {error:`Keep the question under ${L.prompt} characters.`};
 const raw=(draft.options||[]).map(o=>String(o??'').trim());const picked=[...new Set(Array.isArray(draft.correct)?draft.correct:Number.isInteger(draft.answer)?[draft.answer]:[])].filter(i=>indexIn(i,raw.length)).sort((a,b)=>a-b),multi=!!draft.multi;
 if(!picked.length)return {error:multi?'Pick the correct answers: tap every correct letter under “Correct answers”.':'Pick the correct answer: tap A, B, C… under “Correct answer”.'};
 if(multi&&picked.length<2)return {error:'Pick at least two correct answers, or turn off “More than one correct answer”.'};
 if(!multi&&picked.length>1)return {error:'Pick only one correct answer, or turn on “More than one correct answer”.'};
 if(picked.some(i=>!raw[i]))return {error:'A correct answer you picked is blank. Fill it in or pick another letter.'};
 const kept=raw.map((o,i)=>({o,i})).filter(x=>x.o);if(kept.length<L.minOptions)return {error:'Enter at least two answer choices.'};if(kept.length>L.maxOptions)return {error:`Use at most ${L.maxOptions} answer choices.`};
 if(kept.some(x=>x.o.length>L.option))return {error:`Keep each choice under ${L.option} characters.`};
 if(new Set(kept.map(x=>x.o.toLowerCase())).size!==kept.length)return {error:'Two answer choices are the same.'};
 const explanation=String(draft.explanation||'').trim(),source=String(draft.source||'').trim();
 if(explanation.length>L.explanation)return {error:`Keep the explanation under ${L.explanation} characters.`};if(source.length>L.source)return {error:`Keep the source under ${L.source} characters.`};
 return {record:{id:draft.id||newCustomId(),domain,ksa,prompt,options:kept.map(x=>x.o),answer:kept.findIndex(x=>x.i===picked[0]),...(multi?{answers:picked.map(i=>kept.findIndex(x=>x.i===i))}:{}),explanation,source,created:draft.created||now,updated:now}};
}
const inActive=(state,id)=>!!state.active?.ids.includes(id);
// True when saving this edit must clear the question's earlier answers (key or choices changed).
export function customEditResetsHistory(state,record){const old=(state.custom||[]).find(c=>c.id===record.id);if(!old||!state.attempts.some(a=>a.id===record.id))return false;const set=c=>JSON.stringify(Array.isArray(c.answers)?c.answers:[c.answer]);return set(old)!==set(record)||old.options.length!==record.options.length||old.options[old.answer]!==record.options[record.answer];}
export function saveCustomQuestion(state,record){
 if(inActive(state,record.id))return {error:'This question is in your unfinished session. Finish that session first.'};
 const list=state.custom||[],exists=list.some(c=>c.id===record.id);
 if(!exists&&list.length>=CUSTOM_LIMITS.count)return {error:`You can keep up to ${CUSTOM_LIMITS.count} of your own questions.`};
 const reset=customEditResetsHistory(state,record);
 if(reset)state.attempts=state.attempts.filter(a=>a.id!==record.id);
 state.custom=exists?list.map(c=>c.id===record.id?record:c):[...list,record];
 state.customDeleted=(state.customDeleted||[]).filter(id=>id!==record.id);
 return {ok:true,reset};
}
export function deleteCustomQuestion(state,id){
 if(inActive(state,id))return {error:'This question is in your unfinished session. Finish that session first.'};
 state.custom=(state.custom||[]).filter(c=>c.id!==id);state.attempts=state.attempts.filter(a=>a.id!==id);
 state.bookmarks=state.bookmarks.filter(b=>b!==id);if(id in state.notes){const {[id]:_,...rest}=state.notes;state.notes=rest;}
 state.customDeleted=[...new Set([...(state.customDeleted||[]),id])].slice(-CUSTOM_LIMITS.tombstones);
 return {ok:true};
}
export function calendarDaysUntil(targetDate,now=new Date()){
 const [year,month,day]=targetDate.split('-').map(Number);
 const target=Date.UTC(year,month-1,day);
 const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
 return Math.max(0,Math.round((target-today)/86400000));
}
export function shuffle(items,rng=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// Form C and D questions are reserved for those two exams, so they stay unseen until she takes them.
// Practice Exams E and F (Dec 8, 2026) are their own fixed 160-item exams.
export const isFullExam=q=>q.form==='E'||q.form==='F';
// The optional AI & GeoAI set (Dec 9, 2026) is beyond the Dec 2026 (2019) blueprint: practised only from its own card.
export const isAISet=q=>q.form==='AI';
export const isReserved=q=>q.form==='C'||q.form==='D'||isFullExam(q)||isAISet(q);
export function mockQuestions(rng=Math.random){return shuffle(domains.flatMap(d=>shuffle(questions.filter(q=>q.domain===d.id&&!isReserved(q)),rng).slice(0,d.weight)),rng);}
export function buildMockSession(kind='fresh',state=freshState(),rng=Math.random){
 const seen=new Set(state.attempts.map(a=>a.id));
 if(kind==='form-e'||kind==='form-f'){const F=kind.slice(-1).toUpperCase(),items=questions.filter(q=>q.form===F).sort((a,b)=>a.id.localeCompare(b.id));
  if(items.length!==160)throw Error('Practice Exam '+F+' is incomplete');const session=createSession(shuffle(items,rng),'mock');session.scoredIds=items.map(q=>q.id);session.mockKind=kind;return session;}
 const selected=domains.flatMap(d=>{
  const pool=questions.filter(q=>q.domain===d.id&&q.difficulty==='Challenge'&&!isFullExam(q)&&!isAISet(q)).sort((a,b)=>a.id.localeCompare(b.id));
  if(pool.length<d.weight*2)throw Error('The advanced bank is incomplete for '+d.name);
  if(kind==='form-a')return pool.slice(0,d.weight);
  if(kind==='form-b')return pool.slice(d.weight,d.weight*2);
  // Forms C and D (added Nov 2026) are the next two fixed slices; ids adv-201+ sort after A and B.
  if(kind==='form-c'||kind==='form-d'){const k=kind==='form-c'?2:3;if(pool.length<d.weight*(k+1))throw Error('Form '+kind.slice(-1).toUpperCase()+' is incomplete for '+d.name);return pool.slice(d.weight*k,d.weight*(k+1));}
  return shuffle(pool.filter(q=>!isReserved(q)),rng).sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id))).slice(0,d.weight);
 });
 const scoredIds=selected.map(q=>q.id);
 const extras=kind==='endurance'?shuffle(questions.filter(q=>!scoredIds.includes(q.id)&&!isReserved(q)),rng).slice(0,60):[];
 const session=createSession(shuffle([...selected,...extras],rng),'mock');
 session.scoredIds=scoredIds;session.mockKind=kind;return session;
}
export function latestAttempts(state){const m=new Map();for(const a of state.attempts)m.set(a.id,a);return m;}
export function mistakes(state){const latest=latestAttempts(state);return [...questionLookup(state).values()].filter(q=>latest.get(q.id)?.correct===false);}
export function domainStats(state){return domains.map(d=>{const a=state.attempts.filter(a=>BANK.get(a.id)?.domain===d.id);const seen=new Set(a.map(x=>x.id));return {...d,attempts:a.length,seen:seen.size,total:questions.filter(q=>q.domain===d.id).length,correct:a.filter(x=>x.correct).length,accuracy:a.length?Math.round(a.filter(x=>x.correct).length/a.length*100):null};});}
export function dueCards(state,now=Date.now()){return cards.filter(c=>!state.srs[c.id]||state.srs[c.id].due<=now).sort((a,b)=>(state.srs[a.id]?.due??Infinity)-(state.srs[b.id]?.due??Infinity));}
export function schedule(previous,grade,now=Date.now()){
 const p=previous||{interval:0,reps:0};
 const interval=grade==='again'?0:grade==='hard'?Math.max(1,Math.round((p.interval||1)*1.2)):grade==='easy'?Math.max(4,Math.round((p.interval||1)*3)):Math.max(1,Math.round((p.interval||0.4)*2.5));
 return {interval,reps:grade==='again'?0:p.reps+1,due:now+(grade==='again'?10*60*1000:interval*86400000),last:now};
}
// Shuffled choice order, keeping "All/None of the above"-style choices last where they make sense.
const PINNED=/^\s*(?:all|none|both)\s+(?:of\s+)?(?:the\s+)?(?:above|of\s+these|of\s+them|these)\b/i;
export function choiceOrder(options,shuffleChoices=true){const idx=options.map((_,i)=>i);if(!shuffleChoices)return idx;const order=shuffle(idx);return [...order.filter(i=>!PINNED.test(options[i])),...order.filter(i=>PINNED.test(options[i]))];}
export function createSession(items,mode='practice',now=Date.now(),{shuffleChoices=true,test=false}={}){
 return {...(test&&mode!=='mock'?{test:true}:{}),id:globalThis.crypto?.randomUUID?.()||`${now}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`,mode,ids:items.map(q=>q.id),optionOrders:Object.fromEntries(items.map(q=>[q.id,choiceOrder(q.options,shuffleChoices)])),index:0,answers:{},confidence:{},flags:[],checked:[],started:now,deadline:mode==='mock'?now+4*3600000:null};
}
export function score(session,lookup=BANK){const ids=session.scoredIds||session.ids;const answered=ids.filter(id=>isAnswered(session.answers[id]));const correct=ids.filter(id=>isCorrect(lookup.get(id),session.answers[id]));return {answered:answered.length,correct:correct.length,total:ids.length,percent:ids.length?Math.round(correct.length/ids.length*100):0};}
export function finalize(state,now=Date.now()){
 const s=state.active;if(!s)return null;
 const lookup=questionLookup(state),result={...s,ended:now,...score(s,lookup)};
 for(const id of s.ids){if(s.checked.includes(id))continue;const q=lookup.get(id);const answer=s.answers[id];state.attempts.push({id,answer:isAnswered(answer)?(Array.isArray(answer)?[...answer].sort((a,b)=>a-b):answer):null,correct:isCorrect(q,answer),confidence:s.confidence[id]||'unsure',time:now,sessionId:s.id});}
 state.sessions.push(result);state.active=null;return result;
}
export function recordPractice(state,id,now=Date.now()){
 const s=state.active;if(!s||s.mode==='mock'||s.test||s.checked.includes(id)||!isAnswered(s.answers[id]))return false;
 const q=findQuestion(state,id);const given=s.answers[id];state.attempts.push({id,answer:Array.isArray(given)?[...given].sort((a,b)=>a-b):given,correct:isCorrect(q,given),confidence:s.confidence[id]||'unsure',time:now,sessionId:s.id});s.checked.push(id);return true;
}
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const finite=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function validSession(s,completed=false,lookup=BANK){
 // Completed sessions may mention own questions that were later deleted or edited.
 const known=id=>lookup.has(id)||(completed&&CUSTOM_ID.test(id)),count=id=>lookup.get(id)?.options.length??CUSTOM_LIMITS.maxOptions;
 if(!plain(s)||typeof s.id!=='string'||!['practice','mock','mistakes','bookmarks','custom'].includes(s.mode)||!Array.isArray(s.ids)||!s.ids.length||s.ids.length>BANK.size+CUSTOM_LIMITS.count||new Set(s.ids).size!==s.ids.length||!s.ids.every(known)||!Number.isInteger(s.index)||s.index<0||s.index>=s.ids.length||!finite(s.started)||!(s.deadline===null||finite(s.deadline))||!plain(s.answers)||!plain(s.confidence)||!Array.isArray(s.flags)||!Array.isArray(s.checked))return false;
 const has=id=>s.ids.includes(id);if(!s.flags.every(has)||!s.checked.every(has))return false;
 if(!Object.entries(s.answers).every(([id,a])=>has(id)&&a!==null&&validAnswer(lookup.get(id),a))||!Object.entries(s.confidence).every(([id,c])=>has(id)&&['unsure','confident'].includes(c)))return false;
 if(s.scoredIds!==undefined&&(!Array.isArray(s.scoredIds)||s.mode!=='mock'||s.scoredIds.length!==100||new Set(s.scoredIds).size!==100||!s.scoredIds.every(has)))return false;
 if(s.optionOrders!==undefined&&(!plain(s.optionOrders)||!Object.entries(s.optionOrders).every(([id,order])=>has(id)&&Array.isArray(order)&&(lookup.has(id)?order.length===count(id):order.length>=CUSTOM_LIMITS.minOptions&&order.length<=CUSTOM_LIMITS.maxOptions)&&new Set(order).size===order.length&&order.every(n=>Number.isInteger(n)&&n>=0&&n<order.length))))return false;
 if(completed){
  if(!finite(s.ended)||!Number.isInteger(s.total)||s.total!==(s.scoredIds||s.ids).length)return false;
  const now=score(s,lookup);
  if(s.ids.some(id=>CUSTOM_ID.test(id))){
   // Own questions can be edited later: keep the score recorded at the time, but sanity-check it.
   if(s.answered!==now.answered||!Number.isInteger(s.correct)||s.correct<0||s.correct>s.answered||s.percent!==(s.total?Math.round(s.correct/s.total*100):0))return false;
  }else if(s.correct!==now.correct||s.answered!==now.answered||s.percent!==now.percent)return false;
 }
 return s.mode==='mock'?finite(s.deadline):s.deadline===null;
}
export function validateState(input){
 if(!plain(input)||![1,2,3].includes(input.version)||!validDate(input.targetDate)||!Array.isArray(input.attempts)||!Array.isArray(input.sessions)||!Array.isArray(input.bookmarks)||!plain(input.notes)||!plain(input.srs))throw Error('This is not a valid GISPrep Lab backup (or it was made by a newer version of the app).');
 if(input.attempts.length>200000||input.sessions.length>10000)throw Error('Backup exceeds supported history size.');
 const custom=input.version===1?[]:input.custom,customDeleted=input.version===1?[]:input.customDeleted;
 if(!Array.isArray(custom)||custom.length>CUSTOM_LIMITS.count||!custom.every(validCustom)||new Set(custom.map(c=>c.id)).size!==custom.length)throw Error('Backup contains invalid own questions.');
 if(!Array.isArray(customDeleted)||customDeleted.length>CUSTOM_LIMITS.tombstones||!customDeleted.every(id=>typeof id==='string'&&CUSTOM_ID.test(id))||custom.some(c=>customDeleted.includes(c.id)))throw Error('Backup contains invalid own-question history.');
 const lookup=questionLookup({custom}),ids=lookup;
 if(!input.attempts.every(a=>{const q=plain(a)&&lookup.get(a.id);return q&&finite(a.time)&&typeof a.sessionId==='string'&&['unsure','confident'].includes(a.confidence)&&validAnswer(q,a.answer)&&a.correct===isCorrect(q,a.answer);}))throw Error('Backup contains invalid answer history.');
 if(!input.bookmarks.every(id=>ids.has(id))||!Object.entries(input.notes).every(([id,n])=>ids.has(id)&&typeof n==='string'&&n.length<=10000))throw Error('Backup contains invalid bookmarks or notes.');
 if(!Object.entries(input.srs).every(([id,v])=>cards.some(c=>c.id===id)&&plain(v)&&finite(v.due)&&finite(v.interval)&&finite(v.reps)&&finite(v.last)))throw Error('Backup contains invalid review schedules.');
 if(!input.sessions.every(s=>validSession(s,true,lookup))||(input.active!==null&&!validSession(input.active,false,lookup)))throw Error('Backup contains an invalid study session.');
 return {version:3,targetDate:input.targetDate,attempts:input.attempts,sessions:input.sessions,bookmarks:[...new Set(input.bookmarks)],notes:input.notes,srs:input.srs,active:input.active,custom,customDeleted};
}
export function bufferContains(x,y,r){return Math.hypot(x-250,y-180)<=r;}
export function mercatorAreaFactor(latitude){return 1/Math.cos(latitude*Math.PI/180)**2;}
export function mergeStudyStates(server,local){
 const merged=structuredClone(server),attempts=new Map(),sessions=new Map();
 for(const a of [...server.attempts,...local.attempts]){const key=a.sessionId+':'+a.id;const old=attempts.get(key);if(!old||a.time>old.time)attempts.set(key,a);}
 for(const s of [...server.sessions,...local.sessions]){const old=sessions.get(s.id);if(!old||s.ended>old.ended)sessions.set(s.id,s);}
 merged.attempts=[...attempts.values()].sort((a,b)=>a.time-b.time);merged.sessions=[...sessions.values()].sort((a,b)=>a.ended-b.ended);
 merged.bookmarks=[...new Set([...server.bookmarks,...local.bookmarks])];merged.notes={...local.notes,...server.notes};
 for(const [id,s] of Object.entries(local.srs))if(!merged.srs[id]||s.last>merged.srs[id].last)merged.srs[id]=s;
 if(!merged.active&&local.active&&!sessions.has(local.active.id))merged.active=local.active;
 // Own questions: newest edit wins; a deletion on either side is final.
 const tomb=new Set([...(server.customDeleted||[]),...(local.customDeleted||[])]),byId=new Map();
 for(const c of [...(server.custom||[]),...(local.custom||[])]){const old=byId.get(c.id);if(!old||c.updated>old.updated)byId.set(c.id,c);}
 merged.custom=[...byId.values()].filter(c=>!tomb.has(c.id)).sort((a,b)=>a.created-b.created);merged.customDeleted=[...tomb].slice(-CUSTOM_LIMITS.tombstones);merged.version=3;
 const lookup=questionLookup(merged);
 merged.attempts=merged.attempts.filter(a=>{const q=lookup.get(a.id);return q&&validAnswer(q,a.answer)&&a.correct===isCorrect(q,a.answer);});
 merged.bookmarks=merged.bookmarks.filter(id=>lookup.has(id));merged.notes=Object.fromEntries(Object.entries(merged.notes).filter(([id])=>lookup.has(id)));
 if(merged.active&&!validSession(merged.active,false,lookup))merged.active=null;
 return validateState(merged);
}

// Split a pasted block ("question / A. … B. … / Answer: C") into fields.
// Markers: A. A) (A) A: a. at line starts, or inline after whitespace. Letters must run A, B, C… in order.
export function parsePastedQuestion(text){
 let t=String(text||'').replace(/\r\n?/g,'\n').trim();if(!t)return {error:'Paste a question with its choices first.'};
 let correct=[];
 const ans=/(?:^|\n|\s)(?:correct\s+answers?|answers?|ans\.?|key|正確答案|答案)\s*(?:is|are)?\s*[:：=]?\s*([^\n]*)/i.exec(t);
 if(ans){const rest=ans[1].trim().replace(/^\(|\)$/g,''),compact=/^([A-F]{2,6})(?![A-Za-z])/.exec(rest),list=/^\(?[A-Fa-f]\)?(?![A-Za-z])(?:\s*(?:,|，|、|&|\/|and|和|及)?\s*\(?[A-Fa-f]\)?(?![A-Za-z]))*/.exec(rest);
  const letters=compact?compact[1]:list?list[0].replace(/[^A-Fa-f]/g,''):'';
  if(letters){correct=[...new Set([...letters.toUpperCase()].map(l=>'ABCDEF'.indexOf(l)))].sort((a,b)=>a-b);t=(t.slice(0,ans.index)+t.slice(ans.index+ans[0].length)).trim();}}
 const find=lineStart=>{
  const re=lineStart?/(^|\n)[ \t]*\(?([A-Fa-f])[.):：][ \t]*/g:/(^|\s)\(?([A-Fa-f])[.):：]\s+/g,hits=[];let m;
  while((m=re.exec(t)))hits.push({letter:m[2],at:m.index+m[1].length,start:m.index+m[0].length});
  for(const upper of [true,false]){const seq=[];let want=0;for(const h of hits){const L='ABCDEF'[want];if(h.letter===(upper?L:L.toLowerCase())&&(!seq.length||h.at>=seq.at(-1).start)){seq.push(h);want++;if(want===6)break;}}if(seq.length>=2)return seq;}
  return null;
 };
 const seq=find(true)||find(false);
 if(!seq)return {error:'No choices starting with A., B., C. … were found. Check the format, or type the choices below.'};
 const prompt=t.slice(0,seq[0].at).trim().replace(/^(?:Q(?:uestion)?\s*\d*|\d+)\s*[.):：]\s*/i,'').trim();
 const options=seq.map((h,i)=>t.slice(h.start,i+1<seq.length?seq[i+1].at:undefined).trim().replace(/\s+/g,' '));
 const starred=[];options.forEach((o,i)=>{const star=/^\*\s*|\s*(?:\*|✓|✔|\(correct\))$/i;if(star.test(o)){starred.push(i);options[i]=o.replace(star,'').trim();}});
 if(!correct.length)correct=starred;correct=correct.filter(i=>i<options.length);
 return {prompt,options,correct,multi:correct.length>1};
}
