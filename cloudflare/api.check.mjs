import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState} from '../dist/core.js';
import {questions} from '../dist/bank.js';
const base='http://127.0.0.1:8787';
const call=async(route,{method='GET',cookie,body,origin,profile}={})=>{const r=await fetch(base+route,{method,headers:{...(cookie?{Cookie:cookie}:{}),...(origin?{Origin:origin}:{}),...(profile?{'X-GISPrep-Profile':encodeURIComponent(profile)}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0],raw:r.headers.get('set-cookie')};};
const uniq='T'+Date.now();
test('same rules as the home server',async()=>{
 assert.equal((await call('/api/state')).status,401);
 assert.equal((await call('/api/login',{method:'POST',body:{name:'../escape'}})).status,400);
 assert.equal((await call('/api/login',{method:'POST',body:{name:'Alex'},origin:'http://different.example'})).status,403);
 const first=await call('/api/login',{method:'POST',body:{name:uniq}});assert.equal(first.status,200);assert.equal(first.data.revision,0);assert.match(first.raw,/HttpOnly; Secure; SameSite=Strict; Path=\/api/);
 const st=freshState();st.bookmarks=[questions[0].id];st.notes[questions[0].id]='中文筆記 — coordinate reference ✓ it\'s';
 const saved=await call('/api/state',{method:'PUT',cookie:first.cookie,body:{state:st,revision:0}});assert.equal(saved.status,200);assert.equal(saved.data.revision,1);
 const again=await call('/api/login',{method:'POST',body:{name:'  '+uniq.toLowerCase()+' '}});assert.deepEqual(again.data.state,st);assert.equal(again.data.revision,1);
 const stale=await call('/api/state',{method:'PUT',cookie:again.cookie,body:{state:st,revision:0}});assert.equal(stale.status,409);assert.equal(stale.data.revision,1);
 const other=await call('/api/login',{method:'POST',body:{name:uniq+'-other'}});assert.equal(other.data.state.attempts.length,0);
 const wrong=await call('/api/state',{method:'PUT',cookie:other.cookie,profile:uniq,body:{state:st,revision:0}});assert.equal(wrong.status,409);
 const bad=await call('/api/state',{method:'PUT',cookie:first.cookie,body:{state:{...st,version:9},revision:1}});assert.equal(bad.status,400);
 const badrev=await call('/api/state',{method:'PUT',cookie:first.cookie,body:{state:st,revision:-1}});assert.equal(badrev.status,400);
 // many sequential saves: revision climbs, history keeps at most 10
 let rev=1;for(let i=0;i<14;i++){const r=await call('/api/state',{method:'PUT',cookie:first.cookie,body:{state:st,revision:rev}});assert.equal(r.status,200);rev=r.data.revision;}
 assert.equal(rev,15);
 // two devices racing on the same revision: exactly one wins
 const [a,b]=await Promise.all([call('/api/state',{method:'PUT',cookie:first.cookie,body:{state:st,revision:rev}}),call('/api/state',{method:'PUT',cookie:again.cookie,body:{state:st,revision:rev}})]);
 assert.deepEqual([a.status,b.status].sort(),[200,409]);
 const out=await call('/api/logout',{method:'POST',cookie:first.cookie});assert.equal(out.status,200);
 assert.equal((await call('/api/state',{cookie:first.cookie})).status,401);
});
// Optional: after copying home-server profiles into the local D1 (deploy step 3), set
// MIGRATED_NAME, MIGRATED_ATTEMPTS and MIGRATED_REVISION to check one migrated profile opens unchanged.
test('migrated home-server profiles open with the same name',{skip:!process.env.MIGRATED_NAME},async()=>{
 const s=await call('/api/login',{method:'POST',body:{name:process.env.MIGRATED_NAME}});assert.equal(s.status,200);
 assert.equal(s.data.state.attempts.length,Number(process.env.MIGRATED_ATTEMPTS));assert.equal(s.data.revision,Number(process.env.MIGRATED_REVISION));
});
