// node tools/gen-ai/validate.mjs [tools/gen-ai/ai-questions.json] -> prints problems, exit 1 if any
// Same item rules as tools/gen-ef/validate.mjs, minus the slot and figure checks (this set has no slots or diagrams),
// plus the AI-set checks: ids, KSA codes from dist/ksa.js, level/style mix, references listed in sources.md.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const file=process.argv[2]||path.join(here,'ai-questions.json');
const {KSA_BY_CODE}=await import(pathToFileURL(path.join(root,'dist/ksa.js')).href);
const sourcesMd=fs.readFileSync(path.join(here,'sources.md'),'utf8');
const probs=[];const P=m=>probs.push(m);
let out;try{out=JSON.parse(fs.readFileSync(file,'utf8'));}catch(e){console.log('Cannot parse '+file+': '+e.message);process.exit(1);}
if(!Array.isArray(out))P('Top level must be an array');
const N=20,WANT={level:{Easy:5,Intermediate:10,Advanced:5},style:{conceptual:5,scenario:8,comparison:3,calculation:2,'sql-pseudocode-workflow':2},multi:3};
if(out.length!==N)P(`expected ${N} items, found ${out.length}`);
const ids=new Set(),prompts=new Set();
for(const [i,q] of (out||[]).entries()){
 const id=q.id||`#${i}`;
 if(q.id!==`ai-${String(i+1).padStart(3,'0')}`)P(`${id}: ids must run ai-001, ai-002, … in order`);
 if(ids.has(q.id))P(`${id}: duplicate id`);ids.add(q.id);
 if(prompts.has(q.prompt))P(`${id}: duplicate prompt`);prompts.add(q.prompt);
 const k=KSA_BY_CODE.get(q.ksa);if(!k)P(`${id}: ksa ${q.ksa} is not a 2019 KSA in dist/ksa.js`);else if(q.domain!==k.domain)P(`${id}: domain must be ${k.domain} for KSA ${q.ksa}`);
 if(!(q.level in WANT.level))P(`${id}: level must be Easy|Intermediate|Advanced`);
 if(!(q.style in WANT.style))P(`${id}: style must be one of ${Object.keys(WANT.style).join('|')}`);
 if(typeof q.topic!=='string'||!q.topic.trim()||q.topic.split(/\s+/).length>8)P(`${id}: topic 1-8 words`);
 if(typeof q.prompt!=='string'||q.prompt.length<25||q.prompt.length>1100)P(`${id}: prompt length 25-1100`);
 if(!Array.isArray(q.options)||q.options.length!==4)P(`${id}: exactly 4 options`);
 else{if(q.options.some(o=>typeof o!=='string'||!o.trim()||o.length>320))P(`${id}: options must be non-empty strings <=320 chars`);
  if(new Set(q.options.map(o=>o.trim().toLowerCase())).size!==4)P(`${id}: duplicate options`);
  if(q.options.some(o=>/^(all|none|both) of the (above|these)|^all the above/i.test(o.trim())))P(`${id}: no all/none of the above`);
  if(q.options.some(o=>/^\s*\(?[A-D][).:]\s/.test(o)))P(`${id}: do not prefix options with letters`);}
 if(q.multi){if(q.multi!==true)P(`${id}: multi must be true or absent`);
  if(!Array.isArray(q.answers)||q.answers.length<2||q.answers.length>3||q.answers.some(i=>!Number.isInteger(i)||i<0||i>3)||new Set(q.answers).size!==q.answers.length||q.answers.join()!==[...q.answers].sort((a,b)=>a-b).join())P(`${id}: multi needs answers: 2-3 sorted distinct indexes 0-3`);
  if(!/Select all that apply\.\s*$/.test(q.prompt))P(`${id}: multi prompt must end with "Select all that apply."`);if('answer' in q)P(`${id}: multi uses answers, not answer`);}
 else{if(!Number.isInteger(q.answer)||q.answer<0||q.answer>3)P(`${id}: answer must be index 0-3`);if('answers' in q)P(`${id}: single uses answer, not answers`);if(/select all/i.test(q.prompt))P(`${id}: single-answer prompt must not say select all`);}
 if(typeof q.explanation!=='string'||q.explanation.length<40||q.explanation.length>650)P(`${id}: explanation 40-650 chars`);
 if('figure' in q)P(`${id}: this set has no figures`);
 if(q.style==='sql-pseudocode-workflow'&&!/\n|SELECT|FOR |IF |WHILE|def |→|->|Step 1/i.test(q.prompt))P(`${id}: sql/pseudocode/workflow item should include the snippet or steps in the prompt`);
 if(q.style==='calculation'&&!/[0-9][^]*[=×÷\/][^]*[0-9]/.test(q.explanation))P(`${id}: calculation explanation should show the arithmetic`);
 if(!(typeof q.reference==='string'&&/^https:\/\/\S+$/.test(q.reference)))P(`${id}: reference must be an https URL`);
 else if(!sourcesMd.includes(q.reference))P(`${id}: reference ${q.reference} is not listed in sources.md`);
}
const count=(key,val)=>(out||[]).filter(q=>q[key]===val).length;
for(const [lv,n] of Object.entries(WANT.level))if(count('level',lv)!==n)P(`level mix: ${lv} ${count('level',lv)}, want ${n}`);
for(const [st,n] of Object.entries(WANT.style))if(count('style',st)!==n)P(`style mix: ${st} ${count('style',st)}, want ${n}`);
if((out||[]).filter(q=>q.multi).length!==WANT.multi)P(`multi-select items: want ${WANT.multi}`);
// guessability across the file (single-answer items), same thresholds as gen-ef, plus pick-longest <= 33%
const single=(out||[]).filter(q=>Number.isInteger(q.answer)&&Array.isArray(q.options)&&q.options.length===4);
if(single.length>=8){const pos=[0,0,0,0];single.forEach(q=>pos[q.answer]++);if(Math.max(...pos)>Math.ceil(single.length*0.4))P(`answer letters too uneven ${JSON.stringify(pos)} (keep each letter <=40%)`);
 const longest=single.filter(q=>{const L=q.options.map(o=>o.length),m=Math.max(...L);return L[q.answer]===m&&L.filter(x=>x===m).length===1;}).length;
 if(longest/single.length>0.4)P(`correct answer is the unique longest option in ${longest}/${single.length} items (keep <=40%)`);
 const shortest=single.filter(q=>{const L=q.options.map(o=>o.length),m=Math.min(...L);return L[q.answer]===m&&L.filter(x=>x===m).length===1;}).length;
 if(shortest/single.length>0.4)P(`correct answer is the unique shortest option in ${shortest}/${single.length} items (keep <=40%)`);
 const exp=single.reduce((t,q)=>{const L=q.options.map(o=>o.length),m=Math.max(...L);return t+(L[q.answer]===m?1/L.filter(v=>v===m).length:0);},0)/single.length;
 if(exp>0.33)P(`a pick-the-longest strategy scores ${(exp*100).toFixed(1)}% (keep <=33%)`);
 console.error(`letters A-D ${JSON.stringify(pos)} · key unique-longest ${longest}/${single.length} · unique-shortest ${shortest}/${single.length} · pick-longest ${(exp*100).toFixed(1)}%`);}
console.log(probs.length?probs.join('\n'):`OK ${out.length} items`);process.exit(probs.length?1:0);
