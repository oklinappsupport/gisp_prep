import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import {mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {launchHosting,hostStatus,lanAddresses} from '../launch.mjs';
test('launcher lists physical LAN addresses and prioritizes Wi-Fi',()=>{
 const ip=address=>({address,family:'IPv4',internal:false});
 assert.deepEqual(lanAddresses({'vEthernet (Default Switch)':[ip('172.20.32.1')],Ethernet:[ip('10.0.0.5')],'Wi-Fi':[ip('192.168.1.115')],Loopback:[{...ip('127.0.0.1'),internal:true}]}),['192.168.1.115','10.0.0.5']);
});
test('launcher starts a background host, waits for readiness and reuses it without duplicates',async t=>{
 const temporary=net.createServer();await new Promise(resolve=>temporary.listen(0,'127.0.0.1',resolve));const port=temporary.address().port;await new Promise(resolve=>temporary.close(resolve));
 const prefix=path.join(os.tmpdir(),'gisprep-launch-'),logDirectory=await mkdtemp(prefix);let pid;
 t.after(async()=>{if(pid)try{process.kill(pid);}catch{}assert.ok(logDirectory.startsWith(prefix));await rm(logDirectory,{recursive:true,force:true});});
 const first=await launchHosting({port,openBrowser:false,logDirectory,output:()=>{}});pid=first.pid;assert.ok(pid);assert.equal(first.reused,false);assert.equal(await hostStatus(port),'ready');
 const second=await launchHosting({port,openBrowser:false,logDirectory,output:()=>{}});assert.equal(second.reused,true);assert.equal(second.pid,null);assert.equal(second.url,first.url);
});
test('launcher refuses an unrelated occupied port',async t=>{
 const server=http.createServer((req,res)=>res.end('Another application'));await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>new Promise(resolve=>server.close(resolve)));
 await assert.rejects(()=>launchHosting({port:server.address().port,openBrowser:false,output:()=>{}}),/occupied/);
});
