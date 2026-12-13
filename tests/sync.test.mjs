import test from 'node:test';
import assert from 'node:assert/strict';
import {ProfileSync,profileCacheKey} from '../dist/profile-sync.js';
const response=(data,status=200)=>({ok:status>=200&&status<300,status,json:async()=>data});
function setup(t){const map=new Map();globalThis.localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};globalThis.document={activeElement:{tagName:'BODY'}};const oldFetch=globalThis.fetch;t.after(()=>{globalThis.fetch=oldFetch;delete globalThis.localStorage;delete globalThis.document;});let state={value:0},loads=0;const sync=new ProfileSync({readState:()=>state,onLoad:r=>{state=r.state;loads++;},onGuest:()=>{state={value:0};},onStatus:()=>{}});return {sync,map,get:()=>state,set:v=>{state=v;},loads:()=>loads};}
test('client queues a second change made while the first save is in flight',async t=>{
 const f=setup(t),s=f.sync;await s.connect({name:'Alex',state:{value:0},revision:0});let release,calls=[];globalThis.fetch=async(url,options)=>{calls.push(JSON.parse(options.body));if(calls.length===1)return new Promise(resolve=>{release=()=>resolve(response({revision:1,updated:new Date().toISOString()}));});return response({revision:2,updated:new Date().toISOString()});};
 f.set({value:1});s.changed();clearTimeout(s.timer);const saving=s.flush();f.set({value:2});s.changed();clearTimeout(s.timer);release();await saving;assert.equal(calls.length,2);assert.equal(calls[0].state.value,1);assert.equal(calls[1].state.value,2);assert.equal(calls[1].revision,1);assert.equal(s.dirty,false);assert.equal(s.revision,2);
});
test('client preserves unsynced state on conflict and recovers cached changes on later login',async t=>{
 const f=setup(t),s=f.sync;await s.connect({name:'Alex',state:{value:0},revision:2});f.set({value:4});localStorage.setItem(profileCacheKey('Alex'),JSON.stringify(f.get()));s.changed();clearTimeout(s.timer);globalThis.fetch=async()=>response({error:'newer version'},409);await s.flush();assert.equal(s.conflict,true);assert.equal(f.get().value,4);
 s.name='';s.authenticated=false;await s.connect({name:'Alex',state:{value:8},revision:3});assert.equal(s.conflict,true);assert.equal(f.get().value,4);assert.equal(s.dirty,true);
});
test('background pull never overwrites edits made while its request was in flight',async t=>{
 const f=setup(t),s=f.sync;await s.connect({name:'Alex',state:{value:0},revision:0});let release;globalThis.fetch=()=>new Promise(resolve=>{release=()=>resolve(response({name:'Alex',state:{value:9},revision:1}));});const pulling=s.pull();f.set({value:2});s.changed();clearTimeout(s.timer);release();await pulling;assert.equal(f.get().value,2);assert.equal(s.dirty,true);
});
test('an expired login is renewed by name and the save goes through',async t=>{
 const f=setup(t),s=f.sync;let msg='';s.onStatus=x=>{msg=x.message;};await s.connect({name:'Alex',state:{value:0},revision:5});
 const calls=[];let loggedIn=false;globalThis.fetch=async(url,options)=>{calls.push(url);if(url==='/api/login'){loggedIn=true;return response({name:'Alex',revision:5,state:{value:0}});}
  if(!loggedIn)return response({error:'Open your login name'},401);return response({revision:6,updated:new Date().toISOString()});};
 f.set({value:1});s.changed();clearTimeout(s.timer);await s.flush();
 assert.deepEqual(calls,['/api/state','/api/login','/api/state']);assert.equal(s.revision,6);assert.equal(s.dirty,false);assert.match(msg,/Saved on server/);
});
test('renewing a login never overwrites newer progress saved by another device',async t=>{
 const f=setup(t),s=f.sync;let msg='';s.onStatus=x=>{msg=x.message;};await s.connect({name:'Alex',state:{value:0},revision:5});s.authenticated=false;
 const puts=[];globalThis.fetch=async(url,options)=>{if(url==='/api/login')return response({name:'Alex',revision:9,state:{value:7}});puts.push(url);return response({revision:10});};
 f.set({value:1});s.changed();clearTimeout(s.timer);await s.flush();
 assert.equal(puts.length,0);assert.equal(s.conflict,true);assert.match(msg,/conflict/i);assert.equal(f.get().value,1,'local work kept');
});
test('Save now always answers: saves pending work, or says everything is saved',async t=>{
 const f=setup(t),s=f.sync;let msg='';s.onStatus=x=>{msg=x.message;};await s.connect({name:'Alex',state:{value:0},revision:1});
 let rev=1;globalThis.fetch=async url=>url==='/api/login'?response({name:'Alex',revision:rev,state:{value:0}}):response({revision:++rev,updated:new Date().toISOString()});
 await s.saveNow();assert.match(msg,/Everything is saved/);
 f.set({value:3});s.changed();clearTimeout(s.timer);await s.saveNow();assert.match(msg,/Saved on server/);assert.equal(s.revision,2);
 s.authenticated=false;await s.saveNow();assert.match(msg,/Everything is saved/);assert.equal(s.authenticated,true);
 s.name='';await assert.rejects(()=>s.saveNow(),/login name/);
});
