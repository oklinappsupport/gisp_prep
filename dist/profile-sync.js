export const profileCacheKey=name=>'gisprep-profile:'+name.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en-US');
const metaKey=name=>profileCacheKey(name)+':sync';
function metadata(name){try{return JSON.parse(localStorage.getItem(metaKey(name)))||{};}catch{return {};}}
export class ProfileSync{
 constructor({readState,onLoad,onGuest,onStatus}){
  this.readState=readState;this.onLoad=onLoad;this.onGuest=onGuest;this.onStatus=onStatus;
  this.name=localStorage.getItem('gisprep-profile-name')||'';this.revision=metadata(this.name).revision||0;this.dirty=!!metadata(this.name).dirty;this.authenticated=false;this.conflict=false;this.sequence=0;this.flight=null;this.timer=null;
 }
 status(text){this.message=text;this.onStatus(this);}
 persist(){if(this.name)localStorage.setItem(metaKey(this.name),JSON.stringify({revision:this.revision,dirty:this.dirty}));}
 async request(url,options={}){const response=await fetch(url,{...options,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',...(url==='/api/state'&&this.name?{'X-GISPrep-Profile':encodeURIComponent(this.name)}:{})},signal:AbortSignal.timeout(10000)});const data=await response.json();if(!response.ok)throw Object.assign(Error(data.error||'Server unavailable.'),{status:response.status});return data;}
 async init(){
  try{const remote=await this.request('/api/state');await this.connect(remote);}catch(error){if(error.status===401&&this.name){try{await this.login(this.name);return;}catch{}}this.status(this.name?`Open ${this.name} to reconnect. Cached progress stays on this device.`:'Device only · Open a login name to save on the server.');}
 }
 async connect(remote){
  const meta=metadata(remote.name);
  this.name=remote.name;this.authenticated=true;this.conflict=false;localStorage.setItem('gisprep-profile-name',this.name);
  if(meta.dirty){this.dirty=true;this.revision=meta.revision||0;
   const cached=localStorage.getItem(profileCacheKey(this.name));if(cached)this.onLoad({...remote,state:JSON.parse(cached)});
   if(this.revision!==remote.revision){this.conflict=true;this.status('Save conflict · download your local backup, then load the server copy.');return;}
   this.status('Saving cached changes…');await this.flush();return;
  }
  this.revision=remote.revision;this.dirty=false;this.persist();this.onLoad(remote);this.status(remote.updated?'Saved on server · '+new Date(remote.updated).toLocaleTimeString():'New server profile · ready to save');
 }
 async login(name){
  if(this.flight)await this.flight;
  if(this.authenticated&&this.dirty&&!this.conflict)await this.flush();
  const remote=await this.request('/api/login',{method:'POST',body:JSON.stringify({name})});await this.connect(remote);
 }
 // The login cookie expired or the server restarted: sign in again by name (profiles are name-only)
 // and continue only if the server copy is the one these local changes were based on.
 async reauth(){
  try{const remote=await this.request('/api/login',{method:'POST',body:JSON.stringify({name:this.name})});this.authenticated=true;
   if(remote.revision!==this.revision){this.conflict=true;this.persist();this.status('Save conflict · local changes preserved. Export them, then load the server copy.');return false;}
   return true;}
  catch{this.status('Not synced · cached on this device. Check the connection and press Save now.');return false;}
 }
 async saveNow(){
  if(!this.name)throw Error('Open your login name first.');
  if(this.flight)await this.flight;
  if(this.conflict){this.status('Save conflict · local changes preserved. Export them, then load the server copy.');return;}
  if(!this.dirty){if(!this.authenticated)await this.reauth();if(!this.conflict)this.status('Everything is saved · '+new Date().toLocaleTimeString());return;}
  this.status('Saving to server…');await this.flush();
 }
 changed(){
  if(!this.name)return;
  this.dirty=true;this.sequence++;this.persist();
  if(this.conflict){this.status('Save conflict · local changes preserved. Export them before loading the server copy.');return;}
  this.status(this.authenticated?'Saving to server…':'Cached on device · reopen your login name to sync');clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),400);
 }
 async flush(){
  if(this.flight)return this.flight;
  if(!this.name||!this.dirty||this.conflict)return;
  if(!this.authenticated&&!(await this.reauth()))return;
  const sequence=this.sequence,revision=this.revision,snapshot=JSON.stringify(this.readState());
  this.flight=(async()=>{
   try{const result=await this.request('/api/state',{method:'PUT',body:JSON.stringify({revision,state:JSON.parse(snapshot)})});this.revision=result.revision;if(this.sequence===sequence)this.dirty=false;this.persist();this.status(this.dirty?'Saving newer changes…':'Saved on server · '+new Date(result.updated).toLocaleTimeString());}
   catch(error){if(error.status===401&&!this.retried){this.authenticated=false;this.retried=true;this.flight=null;try{return await this.flush();}finally{this.retried=false;}}if(error.status===409)this.conflict=true;if(error.status===401)this.authenticated=false;this.persist();this.status(error.status===409?'Save conflict · local changes preserved. Export them, then load the server copy.':'Not synced · cached on this device. Reopen your login name or retry.');}
  })();
  await this.flight;this.flight=null;if(this.dirty&&!this.conflict&&this.authenticated&&this.sequence!==sequence)return this.flush();
 }
 async pull(force=false){
  if(this.flight)await this.flight;
  if(!this.authenticated)return;
  if(!force&&(this.dirty||this.conflict||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)))return;
  const sequence=this.sequence,name=this.name;
  try{const remote=await this.request('/api/state');if(name!==this.name||(!force&&(this.sequence!==sequence||this.dirty||this.flight)))return;if(force||remote.revision!==this.revision){this.revision=remote.revision;this.dirty=false;this.conflict=false;this.persist();this.onLoad(remote);this.status('Loaded latest server progress');}}catch{this.status('Server unavailable or profile changed · reopen your login name. Cached progress is retained.');}
 }
 async logout(){
  clearTimeout(this.timer);if(this.flight)await this.flight;if(this.authenticated&&this.dirty&&!this.conflict)await this.flush();
  if(this.authenticated)await this.request('/api/logout',{method:'POST',body:'{}'});
  this.name='';this.authenticated=false;this.dirty=false;this.conflict=false;this.revision=0;localStorage.removeItem('gisprep-profile-name');this.onGuest();this.status('Device only · Open a login name to save on the server.');
 }
}
export function mountProfilePanel(sync,{importLocal,exportLocal}){
 const host=document.getElementById('profile-panel');
 host.innerHTML=`<div class="profile-summary"><strong id="profile-name">Device workspace</strong><span id="sync-status" role="status" aria-live="polite">Checking server…</span><a class="button" href="#backup">Upload backup ↑</a><details><summary>Login / sync</summary><div class="profile-controls"><form id="profile-form"><label class="field">Login name<input id="profile-login-name" maxlength="48" autocomplete="username" placeholder="e.g. Alex" required></label><button class="primary" type="submit">Open profile</button></form><p class="small">Use the same name on each device. Name-only profiles are for your trusted home network; anyone who knows a name can open it.</p><div class="row"><button id="sync-retry" type="button">Save now</button><button id="sync-pull" type="button">Load server copy</button><button id="sync-export" type="button">Download local backup</button><button id="sync-import" type="button">Copy earlier device progress</button><button id="sync-logout" type="button">Sign out</button></div><p id="profile-error" class="small" role="alert"></p></div></details></div>`;
 document.getElementById('profile-login-name').value=sync.name;
 const run=fn=>async e=>{e?.preventDefault();const error=document.getElementById('profile-error');error.textContent='';try{await fn();}catch(e){error.textContent=e.message;}};
 document.getElementById('profile-form').addEventListener('submit',run(()=>sync.login(document.getElementById('profile-login-name').value)));
 document.getElementById('sync-retry').addEventListener('click',run(()=>sync.saveNow()));
 document.getElementById('sync-pull').addEventListener('click',run(()=>{if(!sync.authenticated)throw Error('Open your login name first.');if((sync.dirty||sync.conflict)&&!confirm('Load the latest server copy? Download your local backup first. Pending local changes will be replaced.'))return;return sync.pull(true);}));
 document.getElementById('sync-logout').addEventListener('click',run(()=>sync.logout()));
 document.getElementById('sync-import').addEventListener('click',run(()=>{if(!sync.authenticated)throw Error('Open a server profile first.');if(sync.conflict)throw Error('Resolve the save conflict before importing.');return importLocal();}));
 document.getElementById('sync-export').addEventListener('click',exportLocal);
 window.addEventListener('online',()=>{if(sync.dirty)sync.flush();else sync.pull();});
 window.addEventListener('focus',()=>sync.pull());
 setInterval(()=>{if(sync.dirty)sync.flush();else sync.pull();},15000);
}
