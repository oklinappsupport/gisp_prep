import http from 'node:http';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash,randomBytes} from 'node:crypto';
import path from 'node:path';
import {freshState,validateState} from './dist/core.js';
const root=path.resolve(fileURLToPath(new URL('./dist/',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
export function normalizeName(value){
 if(typeof value!=='string')throw Object.assign(Error('Enter a login name.'),{status:400});
 const name=value.normalize('NFKC').trim().replace(/\s+/g,' ');
 if(name.length<1||name.length>48||! /^[\p{L}\p{N} ._-]+$/u.test(name))throw Object.assign(Error('Use 1–48 letters, numbers, spaces, dots, underscores or hyphens.'),{status:400});
 return {name,key:createHash('sha256').update(name.toLocaleLowerCase('en-US')).digest('hex')};
}
export function createAppServer({dataDir=path.resolve(fileURLToPath(new URL('./data/',import.meta.url)))}={}){
 const sessions=new Map(),locks=new Map();
 const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
 async function body(req){req.setEncoding('utf8');let size=0,text='';for await(const chunk of req){size+=Buffer.byteLength(chunk);if(size>15*1024*1024)throw Object.assign(Error('Request exceeds 15 MB.'),{status:413});text+=chunk;}try{return JSON.parse(text);}catch{throw Object.assign(Error('Invalid JSON.'),{status:400});}}
 async function readProfile(profile){try{const record=JSON.parse(await readFile(path.join(dataDir,'profiles',profile.key+'.json'),'utf8'));record.state=validateState(record.state);return record;}catch(error){if(error.code==='ENOENT')return {name:profile.name,revision:0,state:freshState(),updated:null};throw Object.assign(Error('Saved profile cannot be read. Its file has been preserved; contact the server owner.'),{status:500});}}
 async function locked(key,fn){const previous=locks.get(key)||Promise.resolve();const job=previous.catch(()=>{}).then(fn);locks.set(key,job);try{return await job;}finally{if(locks.get(key)===job)locks.delete(key);}}
 return http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname.startsWith('/api/')){
   if(req.headers.origin){let same=false;try{same=new URL(req.headers.origin).host===req.headers.host;}catch{}if(!same)return json(res,403,{error:'Use this server’s own website to access profiles.'});}
   if(req.headers['sec-fetch-site']==='cross-site')return json(res,403,{error:'Cross-site request rejected.'});
   if(req.method==='GET'&&url.pathname==='/api/health')return json(res,200,{app:'gisprep-lab',version:'2.0.0'});
   if(req.method==='POST'&&url.pathname==='/api/login'){
    const profile=normalizeName((await body(req)).name);const record=await locked(profile.key,()=>readProfile(profile));
    const token=randomBytes(32).toString('hex');sessions.set(token,{...profile,expires:Date.now()+30*86400000});
    res.setHeader('Set-Cookie',`gisprep_session=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=2592000`);
    return json(res,200,record);
   }
   const token=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('gisprep_session='))?.slice(16);
   const profile=sessions.get(token);if(!profile||profile.expires<Date.now())return json(res,401,{error:'Open your login name to access server progress.'});
   if(url.pathname==='/api/state'&&req.headers['x-gisprep-profile']&&normalizeName(decodeURIComponent(req.headers['x-gisprep-profile'])).key!==profile.key)return json(res,409,{error:'The browser profile changed in another tab. Reopen your login name before saving.'});
   if(req.method==='POST'&&url.pathname==='/api/logout'){sessions.delete(token);res.setHeader('Set-Cookie','gisprep_session=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0');return json(res,200,{ok:true});}
   if(req.method==='GET'&&url.pathname==='/api/state')return json(res,200,await locked(profile.key,()=>readProfile(profile)));
   if(req.method==='PUT'&&url.pathname==='/api/state'){
    const input=await body(req);let clean;try{clean=validateState(input.state);}catch(error){return json(res,400,{error:error.message});}
    if(!Number.isSafeInteger(input.revision)||input.revision<0)return json(res,400,{error:'Invalid revision.'});
    return await locked(profile.key,async()=>{const old=await readProfile(profile);if(input.revision!==old.revision)return json(res,409,{error:'Another device saved newer progress. Download your local backup, then load the latest server copy.',revision:old.revision});
     const record={name:old.name,revision:old.revision+1,state:clean,updated:new Date().toISOString()};
     await mkdir(path.join(dataDir,'profiles'),{recursive:true});await mkdir(path.join(dataDir,'backups'),{recursive:true});
     // Keep the last valid record separately before atomically replacing the main file.
     if(old.revision>0)await writeFile(path.join(dataDir,'backups',profile.key+'.previous.json'),JSON.stringify(old));
     const file=path.join(dataDir,'profiles',profile.key+'.json'),temporary=file+'.tmp';await writeFile(temporary,JSON.stringify(record));await rename(temporary,file);
     return json(res,200,{name:record.name,revision:record.revision,updated:record.updated});
    });
   }
   return json(res,404,{error:'Unknown API route.'});
  }
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end('Method not allowed');}
  const pathname=decodeURIComponent(url.pathname),file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end('Forbidden');}
  const data=await readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);
 }catch(error){if(req.url?.startsWith('/api/'))return json(res,error.status||500,{error:error.status?error.message:'Could not save progress. Your browser copy is retained; try again.'});res.writeHead(404);res.end('Not found');}
 });
}
