// Builds dist/flashcards-offline.html: a single self-contained file with every
// recall card, the same review intervals as the app, on-device progress, and a
// backup export that GISPrep's "Upload backup → Merge" accepts.
// Run from the project root: node tools/build-offline-flashcards.mjs
import fs from 'node:fs';
import {cards, domains} from '../dist/bank.js';
import {schedule, freshState} from '../dist/core.js';

const data = {
  built: new Date().toISOString().slice(0, 10),
  targetDate: freshState().targetDate,
  domains: domains.map(d => ({id: d.id, short: d.short})),
  cards: cards.map(({id, domain, ksa, topic, front, back}) => ({id, domain, ksa, topic, front, back})),
};
const json = JSON.stringify(data).replace(/</g, '\\u003c');

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#101a1a">
<title>GISPrep Flashcards (offline)</title>
<style>
:root{color-scheme:dark;--ink:#e0ebe5;--paper:#101a1a;--card:#192724;--line:#31433e;--muted:#a5b9af;--green:#2f7a6b;--lime:#d9eab8;--red:#ffac9c}
*{box-sizing:border-box}html,body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:18px 16px calc(28px + env(safe-area-inset-bottom))}
header{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap}
h1{font-size:1.15rem;margin:0}.muted{color:var(--muted)}.small{font-size:.85rem}
.bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:14px 0}
select,button{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
select{flex:1;min-width:0}button{cursor:pointer;touch-action:manipulation}
button.primary{background:var(--green);border-color:var(--green);color:#fff;font-weight:600}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:24px 20px;min-height:260px;display:flex;flex-direction:column;justify-content:center}
.eyebrow{font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:14px}
.front{font-size:1.3rem;font-weight:600;margin:0}.back{font-size:1.08rem;white-space:pre-wrap}
.grades{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}
.grades button{padding:12px 4px;display:flex;flex-direction:column;align-items:center}.grades small{color:var(--muted);font-size:.72rem}
.grades .primary small{color:#dff}
.reveal{width:100%;margin-top:14px;padding:14px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}
.stat{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px;text-align:center}.stat b{display:block;font-size:1.25rem}
.sync{margin-top:22px;border-top:1px solid var(--line);padding-top:16px}
.sync .row{display:flex;gap:10px;flex-wrap:wrap}.warn{color:var(--red)}
.done{text-align:center}
</style></head><body><main>
<header><h1>GISPrep Flashcards</h1><span class="small muted" id="when"></span></header>
<p class="small muted" style="margin:6px 0 0">Source: original GISPrep flashcards written by AI for this site. Not GISCI exam questions.</p>
<div class="stats"><div class="stat"><b id="s-due">0</b><span class="small muted">due now</span></div><div class="stat"><b id="s-new">0</b><span class="small muted">new</span></div><div class="stat"><b id="s-done">0</b><span class="small muted">reviewed today</span></div></div>
<div class="bar"><select id="domain" aria-label="Knowledge area"></select></div>
<section id="view"></section>
<section class="sync">
<div class="small muted" id="sync-note"></div>
<div class="row" style="margin-top:10px"><button id="export" class="primary">Save progress file</button><button id="import">Load progress file</button><input type="file" id="file" accept="application/json,.json" hidden></div>
<p class="small muted">Back home: in GISPrep, open her name, go to <b>Upload backup</b>, choose the saved file and keep <b>Merge</b>. Newer reviews win; nothing else in her profile changes.</p>
<p class="small warn" id="storage-warn" hidden>This browser is not keeping progress between visits. Tap "Save progress file" before closing, and "Load progress file" next time.</p>
</section>
</main>
<script>
const DATA=${json};
const KEY='gisprep-offline-flashcards-v1';
const schedule=${schedule.toString()};
let state={srs:{},log:[],exported:0},storageOk=true;
try{const raw=localStorage.getItem(KEY);if(raw)state=Object.assign(state,JSON.parse(raw));localStorage.setItem(KEY+'-probe','1');localStorage.removeItem(KEY+'-probe');}catch(e){storageOk=false;}
function save(){if(!storageOk)return;try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){storageOk=false;render();}}
let domain='all',current=null,flipped=false;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pool=()=>DATA.cards.filter(c=>domain==='all'||c.domain==domain);
function queue(now=Date.now()){return pool().filter(c=>!state.srs[c.id]||state.srs[c.id].due<=now).sort((a,b)=>(state.srs[a.id]?.due??Infinity)-(state.srs[b.id]?.due??Infinity));}
function startOfDay(){const d=new Date();d.setHours(0,0,0,0);return d.getTime();}
function render(){
 const now=Date.now(),q=queue(now);
 $('s-due').textContent=q.filter(c=>state.srs[c.id]).length;
 $('s-new').textContent=pool().filter(c=>!state.srs[c.id]).length;
 $('s-done').textContent=state.log.filter(t=>t>=startOfDay()).length;
 const days=Math.ceil((new Date(DATA.targetDate+'T00:00:00')-new Date(new Date().toDateString()))/86400000);
 $('when').textContent=days>0?days+' days to exam':'';
 if(!current||!q.some(c=>c.id===current.id)){current=q[0]||null;flipped=false;}
 const v=$('view');
 if(!current){const next=pool().map(c=>state.srs[c.id]?.due).filter(Boolean).sort((a,b)=>a-b)[0];
  v.innerHTML='<div class="card done"><p class="front">You\\u2019re up to date here.</p><p class="muted small">'+(next?'Next card due '+new Date(next).toLocaleString():'')+'</p></div>';}
 else{
  const c=current,where=DATA.domains.find(d=>d.id===c.domain)?.short||'';
  v.innerHTML='<div class="card"><div class="eyebrow">'+esc(where)+' \\u00b7 '+esc(c.topic)+' \\u00b7 KSA '+esc(c.ksa)+'</div>'+(flipped?'<div class="back">'+esc(c.back)+'</div>':'<p class="front">'+esc(c.front)+'</p><p class="small muted">Say the answer in your own words.</p>')+'</div>'+
  (flipped?'<div class="grades">'+['again','hard','good','easy'].map(g=>{const n=schedule(state.srs[c.id],g);return '<button data-g="'+g+'" class="'+(g==='good'?'primary':'')+'">'+g[0].toUpperCase()+g.slice(1)+'<small>'+(g==='again'?'10 min':n.interval+' day'+(n.interval===1?'':'s'))+'</small></button>';}).join('')+'</div>':'<button class="primary reveal" id="flip">Reveal answer</button>');
 }
 const pending=state.log.filter(t=>t>(state.exported||0)).length;
 $('sync-note').textContent=pending?pending+' review'+(pending===1?'':'s')+' not yet saved to a progress file.':'All reviews are saved to a progress file.';
 $('storage-warn').hidden=storageOk;
}
$('view').addEventListener('click',e=>{
 if(e.target.closest('#flip')){flipped=true;render();return;}
 const b=e.target.closest('[data-g]');if(!b||!current)return;
 state.srs[current.id]=schedule(state.srs[current.id],b.dataset.g);state.log.push(Date.now());save();current=null;render();
});
$('domain').innerHTML='<option value="all">All knowledge areas ('+DATA.cards.length+')</option>'+DATA.domains.map(d=>'<option value="'+d.id+'">'+esc(d.short)+' ('+DATA.cards.filter(c=>c.domain===d.id).length+')</option>').join('');
$('domain').addEventListener('change',e=>{domain=e.target.value;current=null;render();});
$('export').addEventListener('click',()=>{
 const backup={version:1,targetDate:DATA.targetDate,attempts:[],sessions:[],bookmarks:[],notes:{},srs:state.srs,active:null};
 const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,1)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='gisprep-flashcards-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
 state.exported=Date.now();save();render();
});
$('import').addEventListener('click',()=>$('file').click());
$('file').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 try{const b=JSON.parse(await f.text());if(!b||typeof b.srs!=='object')throw 0;let n=0;
  for(const [id,s] of Object.entries(b.srs)){if(!DATA.cards.some(c=>c.id===id)||!s||!isFinite(s.last)||!isFinite(s.due))continue;if(!state.srs[id]||s.last>state.srs[id].last){state.srs[id]=s;n++;}}
  save();current=null;render();alert('Loaded '+n+' newer card schedule'+(n===1?'':'s')+'.');}
 catch(err){alert('That file is not a GISPrep progress file.');}
 e.target.value='';
});
setInterval(render,60000);render();
</script></body></html>
`;
fs.writeFileSync(new URL('../dist/flashcards-offline.html', import.meta.url), html);
console.log(`wrote dist/flashcards-offline.html (${cards.length} cards, ${(html.length / 1024).toFixed(0)} KB)`);
