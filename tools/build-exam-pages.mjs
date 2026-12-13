// Printable Practice Exam E / F pages (Part 1 exam, Part 2 answer key) from dist/advanced-ef.js.
import fs from 'node:fs';
import {advancedEF} from '../dist/advanced-ef.js';
import {KSA_BY_CODE} from '../dist/ksa.js';
import {domains} from '../dist/bank.js';
const outDir=process.argv[2]||'exam-pages';fs.mkdirSync(outDir,{recursive:true});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CODE=/^\s*(?:SELECT|FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|JOIN|LEFT JOIN|INNER JOIN|UNION|EXCEPT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|GRANT|REVOKE|BEGIN|COMMIT|ROLLBACK|SET |VALUES|ON |AND |OR |CASE|WHEN|ELSE|END|for |if |elif |else:|while |def |return|print\(|import |with |try:|except|FOR |IF |ELSE|WHILE|END|RETURN|\s{2,}\S|[A-Za-z_][\w.\[\]]*\s*(?:[+\-*/]?=)\s*\S|[\w.]+\(.*\)\s*;?$|--|#|\}|[();,])/;
const prompt=p=>{const L=String(p).split('\n');if(L.length===1)return `<p class="stem">${esc(p)}</p>`;let h='',txt=[],code=[];
 const flush=()=>{if(txt.length){h+=`<p class="stem">${txt.map(esc).join('<br>')}</p>`;txt=[];}if(code.length){h+=`<pre>${code.map(esc).join('\n')}</pre>`;code=[];}};
 for(const l of L){if(CODE.test(l)){if(txt.length)flush();code.push(l);}else{if(code.length)flush();txt.push(l);}}flush();return h;};
// Seeded shuffle so categories are mixed but the printed order is fixed.
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};}
const L='ABCD';const short=c=>KSA_BY_CODE.get(c)?.full||'';
for(const F of ['E','F']){
 const r=rng(F==='E'?20261208:20261209),items=advancedEF.filter(q=>q.form===F).map(q=>[r(),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const multi=items.filter(q=>q.multi).length;
 const qs=items.map((q,i)=>`<li class="q" id="q${i+1}"><div class="qn">${i+1}</div><div class="qb">${q.multi?'<p class="sel">Multiple-select: choose every correct answer</p>':''}${prompt(q.prompt)}${q.figure?`<figure class="fig">${q.figure}</figure>`:''}<ol class="opts">${q.options.map((o,j)=>`<li><b>${L[j]}</b><span>${esc(o)}</span></li>`).join('')}</ol></div></li>`).join('\n');
 const key=items.map((q,i)=>`<tr><td class="n">${i+1}</td><td class="a">${q.multi?q.answers.map(j=>L[j]).join(', '):L[q.answer]}</td><td class="k">${q.ksa}<small>${esc(short(q.ksa))}</small></td><td>${esc(q.explanation)}</td></tr>`).join('\n');
 const dist=domains.map(d=>`<tr><td>${esc(d.name)}</td><td class="n">${items.filter(q=>q.domain===d.id).length}</td></tr>`).join('');
 const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GISP Practice Exam ${F}</title>
<meta name="claude:search" content="A printable 160-question GISP practice exam (Practice Exam ${F}) written to the GISCI 2019 exam blueprint, dated December 8, 2026. Part 1 is the exam with numbered multiple-choice questions, SQL snippets and diagrams; Part 2 is a hidden-until-opened answer key table with KSA codes and short explanations. Looks like a clean printed exam booklet.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
/* VOICE: a calm, formal exam booklet. IDEA: the printed test paper and its separate answer key.
   PICTURE: the questions themselves, with their diagrams. COLOUR+TYPE: white paper, near-black ink, one survey-orange accent; IBM Plex.
   LAYOUT: single 760px column, numbered hanging questions, answer key on its own page. */
:root{color-scheme:light dark;--bg:light-dark(#fff,#15171a);--ink:light-dark(#16181b,#e9eaec);--mute:light-dark(#5d636b,#a3a9b1);--line:light-dark(#d9dce0,#34383e);--acc:#c8501a;--soft:light-dark(#f5f6f7,#1e2125)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 'IBM Plex Sans',system-ui,sans-serif;overflow-x:clip}
.page{max-width:820px;margin:0 auto;padding:clamp(24px,4vw,56px) max(4vw,16px)}
h1{font-size:clamp(32px,5vw,46px);line-height:1.05;margin:.2em 0 .3em;text-wrap:balance}h2{font-size:26px;line-height:1.15;margin:0 0 .4em}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style></head><body><main class="page">
<style>.cover{border-bottom:3px solid var(--ink);padding-bottom:22px;margin-bottom:28px}.kick{color:var(--acc);font-weight:600}.meta{display:flex;flex-wrap:wrap;gap:6px 22px;color:var(--mute);font-size:15px}.meta b{color:var(--ink);font-weight:600}
.box{background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:16px 20px;margin:18px 0}.box ul{margin:.3em 0 0;padding-left:1.2em}.box li{margin:.25em 0}
.dist{border-collapse:collapse;font-size:14px;width:100%;max-width:420px}.dist td{border-bottom:1px solid var(--line);padding:4px 0}.dist .n{text-align:right;font-variant-numeric:tabular-nums}
.jump{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.jump a{color:var(--ink);border:1px solid var(--line);border-radius:999px;padding:8px 14px;text-decoration:none;font-size:14px;min-height:40px;display:inline-flex;align-items:center}</style>
<header class="cover"><p class="kick">GISPrep Lab · original practice material</p><h1>GISP Practice Exam ${F}</h1>
<div class="meta"><span><b>Dated</b> December 8, 2026</span><span><b>Questions</b> 160</span><span><b>Time</b> 4 hours</span><span><b>Blueprint</b> GISCI 2019 (45 KSAs)</span></div>
<div class="box"><b>Instructions</b><ul><li>This practice examination contains <b>160 questions</b>, numbered 1 to 160, mixed across all 10 knowledge categories. Every question is scored.</li><li>Each question has four options, A to D. Choose the <b>one best answer</b> unless the question is marked <b>Multiple-select</b> (${multi} questions); for those, choose every correct option, and only an exactly correct set earns the point.</li><li>Some questions include a diagram or a SQL / pseudocode snippet; everything needed to answer is shown with the question.</li><li>Allow 4 hours, as for the real exam. The answer key is in Part 2, on a separate page, closed until you open it.</li></ul></div>
<details class="box"><summary><b>Questions per knowledge category</b></summary><table class="dist">${dist}<tr><td><b>Total</b></td><td class="n"><b>160</b></td></tr></table></details>
<p style="font-size:14px;color:var(--mute)">Original questions written with AI for GISPrep on Dec 8, 2026 to the GISCI 2019 blueprint weights, then independently reviewed. They are not official, retired or recalled GISCI exam questions. The same exam can be taken timed on the GISPrep site (Mock exams → Practice Exam ${F}).</p>
<nav class="jump"><a href="#part1">Part 1 · Exam</a><a href="#part2">Part 2 · Answer key</a></nav></header>
<style>.part{font-size:13px;color:var(--acc);font-weight:600;margin-top:36px}ol.qs{list-style:none;margin:0;padding:0}
.q{display:grid;grid-template-columns:44px minmax(0,1fr);gap:0 8px;padding:20px 0;border-bottom:1px solid var(--line);break-inside:avoid}.qn{font-weight:700;font-size:18px;color:var(--acc);font-variant-numeric:tabular-nums}
.stem{margin:0 0 10px}.sel{margin:0 0 6px;font-size:13px;font-weight:600;color:var(--acc)}
pre{font:14px/1.5 'IBM Plex Mono',ui-monospace,monospace;background:var(--soft);border:1px solid var(--line);border-radius:8px;padding:10px 12px;overflow-x:auto;margin:0 0 10px;white-space:pre-wrap}
.fig{margin:6px 0 12px;max-width:560px;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#fff}.fig svg{display:block;width:100%;height:auto}
.opts{list-style:none;margin:0;padding:0;display:grid;gap:6px}.opts li{display:grid;grid-template-columns:28px minmax(0,1fr);gap:6px}.opts b{font-weight:600}</style>
<section id="part1"><p class="part">PART 1</p><h2>Mock examination</h2><ol class="qs">
${qs}
</ol><p style="margin-top:28px;font-weight:600">End of Part 1.</p></section>
<style>#part2{break-before:page;margin-top:48px}.key{border-collapse:collapse;width:100%;font-size:14px}.key th,.key td{border-bottom:1px solid var(--line);padding:8px 6px;text-align:left;vertical-align:top}.key th{font-size:13px;border-bottom:2px solid var(--ink)}
.key .n{width:3em;font-variant-numeric:tabular-nums}.key .a{width:5em;font-weight:700;white-space:nowrap}.key .k{width:11em}.key .k small{display:block;white-space:normal;color:var(--mute)}
#key-wrap[hidden]{display:none}.open{font:inherit;font-weight:600;background:var(--ink);color:var(--bg);border:0;border-radius:8px;padding:12px 18px;min-height:44px;cursor:pointer}.open:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
@media(max-width:600px){.key{font-size:13px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}.stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em;text-align:start;width:auto}.stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;color:var(--mute)}}
@media print{.jump,.open,details.box summary{display:none}#key-wrap[hidden]{display:block}.q{padding:12px 0}body{font-size:12pt}}</style>
<section id="part2"><p class="part">PART 2</p><h2>Consolidated answer key</h2><p>Closed so the exam stays a test. Open it after you finish.</p>
<button class="open" id="show-key" type="button" aria-expanded="false" aria-controls="key-wrap">Show answer key</button>
<div id="key-wrap" hidden><table class="key stack"><thead><tr><th>Question No.</th><th>Correct Answer</th><th>Official KSA</th><th>Explanation</th></tr></thead><tbody>
${key}
</tbody></table></div></section></main>
<script>new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})</script>
<script>{const b=document.getElementById('show-key'),w=document.getElementById('key-wrap');b.addEventListener('click',()=>{const open=w.hidden;w.hidden=!open;b.setAttribute('aria-expanded',String(open));b.textContent=open?'Hide answer key':'Show answer key';});
for(const c of document.querySelectorAll('.stack td'))if(!c.dataset.l){let i=0,p=c;while(p=p.previousElementSibling)i++;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||'';}}</script>
</body></html>`;
 fs.writeFileSync(`${outDir}/practice-exam-${F.toLowerCase()}.html`,html);console.log(F,html.length);}
