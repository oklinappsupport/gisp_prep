// Assemble Practice Exams E and F from the reviewed generator output (gen/out/cat*.json) into dist/advanced-ef.js.
import fs from 'node:fs';
const dir=process.argv[2]||'../gen/out';
const level2diff={Easy:'Foundation',Intermediate:'Applied',Advanced:'Challenge'};
const all=[];for(let c=1;c<=10;c++){const items=JSON.parse(fs.readFileSync(`${dir}/cat${c}.json`,'utf8'));for(const q of items)all.push({...q,domain:c});}
const out=[];
for(const F of ['E','F']){const items=all.filter(q=>q.exam===F).sort((a,b)=>a.domain-b.domain||a.slot.localeCompare(b.slot));
 if(items.length!==160)throw Error(`Exam ${F} has ${items.length} items`);
 items.forEach((q,i)=>{const o={id:`pex-${F.toLowerCase()}-${String(i+1).padStart(3,'0')}`,domain:q.domain,ksa:q.ksa,topic:q.topic,source:'blueprint',
  difficulty:level2diff[q.difficulty],level:q.difficulty,style:q.style,prompt:q.prompt,options:q.options};
  if(q.multi){o.multi=true;o.answers=q.answers;}else o.answer=q.answer;
  o.explanation=q.explanation;if(q.figure)o.figure=q.figure;if(q.reference)o.reference=q.reference;
  Object.assign(o,{origin:'original',generated:'Dec 2026',form:F,verified:'2026-12-08'});out.push(o);});}
fs.writeFileSync('dist/advanced-ef.js',`// Practice Exams E and F: two separate 160-question exams written for GISPrep on Dec 8, 2026 (2019 blueprint
// weights, all 45 KSAs) and independently reviewed. Original items, not official, retired or recalled GISCI questions.
// Built by tools/build-forms-ef.mjs. pex-e-* = Practice Exam E, pex-f-* = Practice Exam F.
export const advancedEF=${JSON.stringify(out,null,1)};
`);
console.log('wrote',out.length);
