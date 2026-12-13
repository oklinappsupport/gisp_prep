import {spawn} from 'node:child_process';
import {mkdirSync,openSync,closeSync} from 'node:fs';
import {networkInterfaces} from 'node:os';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const project=path.dirname(fileURLToPath(import.meta.url));
export function lanAddresses(interfaces=networkInterfaces()){
 const entries=Object.entries(interfaces).filter(([name])=>!/vethernet|virtual|vmware|docker|loopback|bluetooth/i.test(name)).sort(([a],[b])=>Number(!/wi-fi|wifi|wlan/i.test(a))-Number(!/wi-fi|wifi|wlan/i.test(b)));
 return [...new Set(entries.flatMap(([,items])=>(items||[]).filter(x=>!x.internal&&(x.family==='IPv4'||x.family===4)&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address)).map(x=>x.address)))];
}
export async function hostStatus(port){
 try{
  const health=await fetch(`http://127.0.0.1:${port}/api/health`,{signal:AbortSignal.timeout(1200)});
  if(health.ok){try{if((await health.json()).app==='gisprep-lab')return 'ready';}catch{}}
  // Recognize earlier GISPrep versions without a health endpoint.
  const page=await fetch(`http://127.0.0.1:${port}/`,{signal:AbortSignal.timeout(1200)});
  const html=await page.text();return page.ok&&html.includes('GISPrep')&&html.includes('id="profile-panel"')?'ready':'occupied';
 }catch(error){return error.cause?.code==='ECONNREFUSED'?'absent':'unreachable';}
}
export async function launchHosting({port=4173,openBrowser=true,logDirectory=path.join(project,'data','logs'),output=console.log}={}){
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('PORT must be a number from 1 to 65535.');
 let status=await hostStatus(port),pid=null;
 if(status==='occupied'||status==='unreachable')throw Error(`Port ${port} is occupied or not responding as GISPrep. No existing process was stopped. Try again, or set another PORT.`);
 const reused=status==='ready';
 if(!reused){
  mkdirSync(logDirectory,{recursive:true});const out=openSync(path.join(logDirectory,'server.log'),'a'),err=openSync(path.join(logDirectory,'server-error.log'),'a');
  try{const child=spawn(process.execPath,[path.join(project,'server.mjs')],{cwd:project,detached:true,windowsHide:true,stdio:['ignore',out,err],env:{...process.env,PORT:String(port),HOST:'0.0.0.0'}});child.on('error',()=>{});pid=child.pid;child.unref();}finally{closeSync(out);closeSync(err);}
  for(let attempt=0;attempt<30;attempt++){await new Promise(resolve=>setTimeout(resolve,200));status=await hostStatus(port);if(status==='ready')break;}
  if(status!=='ready')throw Error(`The server did not become ready. See ${path.join(logDirectory,'server-error.log')}`);
 }
 // Prefer the LAN address on this PC too, so phone and desktop use one origin.
 const addresses=lanAddresses(),url=`http://${addresses[0]||'localhost'}:${port}/`;
 output(reused?'GISPrep is already hosting. Opening the existing site.':'GISPrep is now hosting in the background.');
 output(`Open on this PC: ${url}`);
 for(const address of addresses)output(`Phone / other computer: http://${address}:${port}/`);
 if(!addresses.length)output('No Wi-Fi/LAN address detected. Connect to your home network for phone access.');
 output('You can close this launcher window. Keep this PC awake for other devices.');
 output('If a phone cannot connect, run Enable LAN Access.cmd as administrator once.');
 if(openBrowser){
  if(process.platform!=='win32')throw Error('Automatic browser opening uses the Windows launcher. Use the address printed above.');
  const browser=spawn(process.env.ComSpec||'cmd.exe',['/d','/s','/c',`start "" "${url}"`],{windowsHide:true,windowsVerbatimArguments:true,stdio:'ignore'});browser.on('error',()=>output('Open the printed address in your browser.'));browser.unref();
 }
 return {pid,reused,url,port};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 launchHosting({port:Number(process.env.PORT||4173),openBrowser:!process.argv.includes('--no-open')}).catch(error=>{console.error('Could not start GISPrep:',error.message);process.exitCode=1;});
}
