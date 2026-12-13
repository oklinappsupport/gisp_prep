// node validate.mjs out/catN.json in/catN.json  -> prints problems, exit 1 if any
import fs from 'fs';
const [outF,inF]=process.argv.slice(2);const probs=[];const P=m=>probs.push(m);
let out;try{out=JSON.parse(fs.readFileSync(outF,'utf8'));}catch(e){console.log('Cannot parse '+outF+': '+e.message);process.exit(1);}
const inp=JSON.parse(fs.readFileSync(inF,'utf8'));
if(!Array.isArray(out))P('Top level must be an array');
const bySlot=new Map();for(const q of out||[]){if(bySlot.has(q.slot))P(`${q.slot}: duplicate slot`);bySlot.set(q.slot,q);}
for(const s of inp.slots){const q=bySlot.get(s.slot);if(!q){P(`${s.slot}: missing`);continue;}
 for(const k of ['exam','ksa','style','difficulty','multi'])if(q[k]!==s[k])P(`${s.slot}: ${k} must be ${JSON.stringify(s[k])}`);
 if(typeof q.topic!=='string'||!q.topic.trim()||q.topic.split(/\s+/).length>8)P(`${s.slot}: topic 1-8 words`);
 if(typeof q.prompt!=='string'||q.prompt.length<25||q.prompt.length>1100)P(`${s.slot}: prompt length 25-1100`);
 if(!Array.isArray(q.options)||q.options.length!==4)P(`${s.slot}: exactly 4 options`);
 else{if(q.options.some(o=>typeof o!=='string'||!o.trim()||o.length>320))P(`${s.slot}: options must be non-empty strings <=320 chars`);
  if(new Set(q.options.map(o=>o.trim().toLowerCase())).size!==4)P(`${s.slot}: duplicate options`);
  if(q.options.some(o=>/^(all|none|both) of the (above|these)|^all the above/i.test(o.trim())))P(`${s.slot}: no all/none of the above`);
  if(q.options.some(o=>/^\s*\(?[A-D][).:]\s/.test(o)))P(`${s.slot}: do not prefix options with letters`);}
 if(s.multi){if(!Array.isArray(q.answers)||q.answers.length<2||q.answers.length>3||q.answers.some(i=>!Number.isInteger(i)||i<0||i>3)||new Set(q.answers).size!==q.answers.length||q.answers.join()!==[...q.answers].sort((a,b)=>a-b).join())P(`${s.slot}: multi needs answers: 2-3 sorted distinct indexes 0-3`);
  if(!/Select all that apply\.\s*$/.test(q.prompt))P(`${s.slot}: multi prompt must end with "Select all that apply."`);if('answer' in q)P(`${s.slot}: multi uses answers, not answer`);}
 else{if(!Number.isInteger(q.answer)||q.answer<0||q.answer>3)P(`${s.slot}: answer must be index 0-3`);if('answers' in q)P(`${s.slot}: single uses answer, not answers`);if(/select all/i.test(q.prompt))P(`${s.slot}: single-answer prompt must not say select all`);}
 if(typeof q.explanation!=='string'||q.explanation.length<40||q.explanation.length>650)P(`${s.slot}: explanation 40-650 chars`);
 if(s.style==='visual'){const f=q.figure||'';if(!/^<svg[\s>]/.test(f.trim())||!/<\/svg>\s*$/.test(f))P(`${s.slot}: visual needs figure = one <svg>…</svg>`);
  if(/<script|<foreignObject|\son\w+=|href=|xlink:|<image|url\(|<style/i.test(f))P(`${s.slot}: figure must not contain script/foreignObject/event handlers/links/images/url()/style`);
  if(!/viewBox=/.test(f))P(`${s.slot}: figure needs viewBox`);if(f.length>9000)P(`${s.slot}: figure over 9000 chars`);
  if(!/\b(diagram|figure)\b/i.test(q.prompt))P(`${s.slot}: visual prompt must refer to "the diagram"`);}
 else if(q.figure)P(`${s.slot}: only visual items have a figure`);
 if(s.style==='sql-pseudocode-workflow'&&!/\n|SELECT|FOR |IF |WHILE|def |→|->|Step 1/i.test(q.prompt))P(`${s.slot}: sql/pseudocode/workflow item should include the snippet or steps in the prompt`);
 if(q.reference!==undefined&&!(typeof q.reference==='string'&&/^https:\/\/\S+$/.test(q.reference)))P(`${s.slot}: reference must be an https URL or omitted`);
}
for(const q of out||[])if(!inp.slots.some(s=>s.slot===q.slot))P(`${q.slot}: not a requested slot`);
// guessability across the file (single-answer items)
const single=(out||[]).filter(q=>Number.isInteger(q.answer)&&Array.isArray(q.options)&&q.options.length===4);
if(single.length>=8){const pos=[0,0,0,0];single.forEach(q=>pos[q.answer]++);if(Math.max(...pos)>Math.ceil(single.length*0.4))P(`answer letters too uneven ${JSON.stringify(pos)} (keep each letter <=40%)`);
 const longest=single.filter(q=>{const L=q.options.map(o=>o.length),m=Math.max(...L);return L[q.answer]===m&&L.filter(x=>x===m).length===1;}).length;
 if(longest/single.length>0.4)P(`correct answer is the unique longest option in ${longest}/${single.length} items (keep <=40%); lengthen distractors or trim keys`);
 const shortest=single.filter(q=>{const L=q.options.map(o=>o.length),m=Math.min(...L);return L[q.answer]===m&&L.filter(x=>x===m).length===1;}).length;
 if(shortest/single.length>0.4)P(`correct answer is the unique shortest option in ${shortest}/${single.length} items (keep <=40%)`);}
console.log(probs.length?probs.join('\n'):`OK ${out.length} items`);process.exit(probs.length?1:0);
