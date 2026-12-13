// Build the optional AI & GeoAI practice set (Dec 9, 2026) from tools/gen-ai/ai-questions.json into dist/advanced-ai.js.
// Run from the project folder: node tools/gen-ai/validate.mjs && node tools/build-ai-set.mjs
// The set is beyond the December 2026 exam (2019 blueprint); it matches 2026-blueprint KSAs 904-905 (first used June 2027).
// Items carry form:'AI', so isReserved() keeps them out of mocks, practice filters and flashcards.
import fs from 'node:fs';
const src=process.argv[2]||'tools/gen-ai/ai-questions.json';
const VERIFIED='2026-12-09';
const level2diff={Easy:'Foundation',Intermediate:'Applied',Advanced:'Challenge'};
const items=JSON.parse(fs.readFileSync(src,'utf8'));
if(items.length!==20)throw Error(`AI set has ${items.length} items, expected 20`);
const out=items.map(q=>{
 if(!level2diff[q.level])throw Error(`${q.id}: unknown level ${q.level}`);
 const o={id:q.id,domain:q.domain,ksa:q.ksa,topic:q.topic,source:'blueprint',difficulty:level2diff[q.level],level:q.level,style:q.style,prompt:q.prompt,options:q.options};
 if(q.multi){o.multi=true;o.answers=q.answers;}else o.answer=q.answer;
 o.explanation=q.explanation;o.reference=q.reference;
 Object.assign(o,{origin:'original',generated:'Dec 2026',form:'AI',verified:VERIFIED});return o;});
fs.writeFileSync('dist/advanced-ai.js',`// AI & GeoAI optional practice set: 20 original questions written for GISPrep on Dec 9, 2026 and independently checked.
// Beyond the December 2026 exam (2019 blueprint): GISCI's 2026 blueprint adds KSAs 904-905 (LLMs, ML/GeoAI, responsible AI),
// first used June 2027. Each item is mapped to its closest 2019 KSA. Not official, retired or recalled GISCI questions.
// Built by tools/build-ai-set.mjs from tools/gen-ai/ai-questions.json; sources in tools/gen-ai/sources.md.
export const advancedAI=${JSON.stringify(out,null,1)};
`);
console.log('wrote',out.length);
