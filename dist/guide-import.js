// Reads the sample questions out of the user's own copy of GISCI's study guide (PDF, or text copied from
// gisci.org) entirely in the browser. No GISCI text is stored in this app's code; the imported questions are
// saved only to the user's own profile, labelled with their source.
import {KSA_BY_CODE} from './ksa.js';
import {CUSTOM_LIMITS} from './core.js';
const FROM_COPY=' · imported from your own copy';
export const GUIDE_SOURCE='GISCI Official Study Guide sample question'+FROM_COPY;
export const examSource=n=>`GISCI Official Practice Exam ${n}`+FROM_COPY;
// Any question imported from a GISCI file the user supplied.
export const isOfficialSource=s=>typeof s==='string'&&s.startsWith('GISCI Official ')&&s.endsWith(FROM_COPY);
export const officialSetName=s=>isOfficialSource(s)?s.slice(0,-FROM_COPY.length).replace(' sample question',' samples'):'';
export const isGuideImport=c=>isOfficialSource(c?.source);
const SAMPLE=/^\s*sample\s+questions?\s*[:.]?\s*(.*)$/i;
const OPT=/^\s*\(?([A-F])\s*[).:]\s*(.*)$/;
const ANSWER=/^\s*(?:correct\s+)?answers?\s*[:\-–]\s*(.*)$/i;
const ANSWER_PROSE=/\b(?:correct\s+)?answer\s+is\s*:?\s*\(?([A-F])\s*\)/i;
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// "A) text", "(b)", "C" or the option's own text -> [index]. "All (of) the above" with no such choice -> every index.
function answerSet(rest,options){const m=rest.match(/^\s*\(?([A-Fa-f])\s*(?:[).:]|$)/);if(m)return ['ABCDEF'.indexOf(m[1].toUpperCase())];
 const r=norm(rest);if(!r)return [-1];const i=options.findIndex(o=>{const n=norm(o);return n&&(r===n||r.startsWith(n)||n.startsWith(r));});if(i>=0)return [i];
 return /^all (?:of )?(?:the above|these|of them)\b/.test(r)?options.map((_,n)=>n):[-1];}
const EXPL=/^\s*(?:explanation|rationale)\s*[:\-–]?\s*(.*)$/i;
const STOP=/^\s*(?:key\s+concepts?|resources?|references?|recommended\s+(?:reading|resources)|sample\s+questions?|appendi(?:x|ces))\b/i;
const DOMAIN_HEAD=/^\s*\d{1,2}\s*[-–—.]\s*[A-Z][A-Z &,/-]{3,}$/;
function ksaHead(line){const m=line.match(/^\s*(\d{3,4})\s*[-–—.:]\s*(.+)$/);if(!m||!KSA_BY_CODE.has(m[1]))return null;
 const letters=m[2].replace(/[^A-Za-z]/g,'');return letters.length>=4&&letters.replace(/[^A-Z]/g,'').length/letters.length>0.7?m[1]:null;}
const clean=s=>s.replace(/\s+/g,' ').trim();
// Drop running headers/footers (short lines that repeat many times) and bare page numbers.
function tidy(text){const lines=String(text).replace(/\r/g,'').split('\n').map(l=>l.replace(/ /g,' ').replace(/[‘’]/g,"'").replace(/[“”]/g,'"'));
 const freq=new Map();for(const l of lines){const k=clean(l);if(k&&k.length<80)freq.set(k,(freq.get(k)||0)+1);}
 return lines.filter(l=>{const k=clean(l);return k&&!/^(?:page\s*)?\d{1,3}(?:\s*(?:of|\/)\s*\d{1,3})?$/i.test(k)&&!((freq.get(k)||0)>=6&&!OPT.test(k)&&!SAMPLE.test(k)&&!ANSWER.test(k)&&!STOP.test(k));});}
export function parseGuideText(text){
 const lines=tidy(text),out=[],problems=[];let ksa=null;
 for(let i=0;i<lines.length;i++){
  const head=ksaHead(lines[i]);if(head){ksa=head;continue;}
  const s=lines[i].match(SAMPLE);if(!s)continue;
  // Stem: from after the label until option A.
  let j=i+1,stem=[s[1]];while(j<lines.length&&!/^\s*\(?A\s*[).:]/.test(lines[j])&&!SAMPLE.test(lines[j])&&!ksaHead(lines[j])&&!ANSWER.test(lines[j]))stem.push(lines[j++]);
  const options=[];let next=0;
  while(j<lines.length&&!ANSWER.test(lines[j])&&!(options.length>=2&&ANSWER_PROSE.test(lines[j]))&&!SAMPLE.test(lines[j])&&!ksaHead(lines[j])&&!STOP.test(lines[j])){const m=lines[j].match(OPT);
   if(m&&m[1]==='ABCDEF'[next]){options.push(m[2]);next++;}else if(options.length)options[options.length-1]+=' '+lines[j];else stem.push(lines[j]);j++;}
  const label=`KSA ${ksa||'?'} sample`;
  let answers=[-1],k;const a=j<lines.length?lines[j].match(ANSWER):null;
  if(a){answers=answerSet(a[1],options);k=j+1;}
  else{const p=j<lines.length?lines[j].match(ANSWER_PROSE):null;if(p){answers=['ABCDEF'.indexOf(p[1].toUpperCase())];k=j;}}  // "The answer is A). Because…" 
  if(k===undefined){if(options.length>=2)problems.push(`${label}: no “Answer:” line found`);i=j-1;continue;}
  const expl=[];
  while(k<lines.length&&!SAMPLE.test(lines[k])&&!ksaHead(lines[k])&&!DOMAIN_HEAD.test(lines[k])&&!(STOP.test(lines[k])&&!EXPL.test(lines[k]))){const e=lines[k].match(EXPL);expl.push(e?e[1]:lines[k]);k++;}
  i=k-1;
  const q={ksa:ksa||'',prompt:clean(stem.join(' ')),options:options.map(clean),answers,explanation:clean(expl.join(' ')).slice(0,CUSTOM_LIMITS.explanation)};
  if(!q.ksa)problems.push(`${label}: could not tell which KSA it belongs to`);
  else if(q.options.length<2)problems.push(`${label}: fewer than two answer choices found`);
  else if(q.answers.some(n=>n<0||n>=q.options.length))problems.push(`${label}: answer letter not among the choices`);
  else if(!q.prompt)problems.push(`${label}: question text not found`);
  else out.push(q);
 }
 // One question per KSA and prompt (the guide's table of contents can repeat headings).
 const seen=new Set(),questions=out.filter(q=>{const k=q.ksa+'|'+q.prompt.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});
 return {questions,problems};
}
const FIGURE=/\b(?:figure|image|graphic|exhibit|diagram|illustration|pictured|shown (?:above|below|here)|(?:map|table|chart) (?:above|below))\b/i;
// GISCI official practice exam layout: "12. Question…" / "A. choice" … then an answer key "12. BD".
export function parsePracticeExam(text){
 const lines=tidy(text),keyAt=lines.findIndex(l=>/answer\s*key/i.test(l));if(keyAt<0)return null;
 const key=new Map();for(const l of lines.slice(keyAt+1)){const m=l.match(/^\s*(\d{1,3})\s*[.)]\s*([A-F](?:\s*,?\s*[A-F])*)\s*$/i);if(m)key.set(Number(m[1]),[...m[2].toUpperCase().replace(/[^A-F]/g,'')].map(c=>'ABCDEF'.indexOf(c)).sort((a,b)=>a-b));}
 if(!key.size)return null;
 const name=(lines.find(l=>/practice\s+exam\s*\d+/i.test(l))||'').match(/practice\s+exam\s*(\d+)/i)?.[1]||'1';
 const qs=[],problems=[];let cur=null,next=1;
 for(const l of lines.slice(0,keyAt)){if(/^\s*(?:official\s+)?(?:gisci\s+)?(?:[a-z]+\s+)?practice\s+exam\s*\d+\s*$/i.test(l))continue;  // running title/footer
  const n=l.match(/^\s*(\d{1,3})[.)](?:\s+(.*))?$/);
  if(n&&Number(n[1])===next){cur={n:next++,stem:[n[2]||''],options:[],bare:!n[2]};qs.push(cur);continue;}
  if(!cur)continue;const o=l.match(OPT);
  if(o&&o[1]==='ABCDEF'[cur.options.length])cur.options.push(o[2]);else if(cur.options.length)cur.options[cur.options.length-1]+=' '+l;else cur.stem.push(l);}
 const source=examSource(name),questions=[];
 for(const c of qs){const answers=key.get(c.n),q={ksa:'',prompt:clean(c.stem.join(' ')),options:c.options.map(clean),answers:answers||[],explanation:`Answer from the exam’s answer key (question ${c.n}).`,source,figure:c.bare||FIGURE.test(c.stem.join(' '))};
  if(q.figure){q.prompt=`[Figure in the PDF, question ${c.n}] `+q.prompt;q.explanation+=' This question uses a figure: open your copy of the exam PDF to see it.';}
  if(!answers)problems.push(`Question ${c.n}: not in the answer key`);else if(q.options.length<2)problems.push(`Question ${c.n}: fewer than two answer choices found`);
  else if(answers.some(i=>i>=q.options.length))problems.push(`Question ${c.n}: answer letter not among the choices`);else questions.push(q);}
 return {questions,problems,title:`GISCI Official Practice Exam ${name}`};
}
// Either GISCI file: practice exam (has an answer key) or the study guide.
export function parseOfficialText(text){const exam=parsePracticeExam(text);if(exam&&exam.questions.length)return exam;const g=parseGuideText(text);return {...g,title:'GISCI GISP Study Guide'};}
// Text of a PDF File/ArrayBuffer, one line per text line, using the bundled pdf.js (Apache-2.0).
export async function pdfText(data){
 const pdfjs=await import('./vendor/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href;
 const doc=await pdfjs.getDocument({data:data instanceof ArrayBuffer?data:await data.arrayBuffer()}).promise;let text='';
 for(let p=1;p<=doc.numPages;p++){const page=await doc.getPage(p),c=await page.getTextContent();let y=null;
  for(const it of c.items){if(!('str' in it))continue;const iy=Math.round(it.transform[5]);if(y!==null&&Math.abs(iy-y)>2&&!text.endsWith('\n'))text+='\n';text+=it.str;y=iy;if(it.hasEOL)text+='\n';}
  text+='\n';}
 return text;
}
// Imported question -> draft accepted by cleanCustomDraft.
export const toDraft=q=>({ksa:q.ksa,prompt:q.prompt,options:q.options,correct:q.answers,multi:q.answers.length>1,explanation:q.explanation,source:q.source||GUIDE_SOURCE});
