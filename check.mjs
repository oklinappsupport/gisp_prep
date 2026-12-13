import {readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const files=['server.mjs','server-app.mjs','launch.mjs',...readdirSync('dist').filter(f=>f.endsWith('.js')).map(f=>'dist/'+f)];
for(const file of files){const result=spawnSync(process.execPath,['--check',file],{stdio:'inherit'});if(result.status!==0)process.exit(result.status||1);}
console.log(`Syntax checked ${files.length} application/server files.`);
