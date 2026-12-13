import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
if (!existsSync('.env.server')) {
 console.error('Missing .env.server. Copy .env.server.example to .env.server and fill in MongoDB Atlas and admin settings.');
 process.exit(1);
}
const npm = process.platform==='win32'?'npm.cmd':'npm';
const children=['server','dev'].map(script=>spawn(npm,['run',script],{stdio:'inherit',shell:process.platform==='win32'}));
let stopping=false;
function stop(code=0){if(stopping)return;stopping=true;for(const child of children)child.kill('SIGTERM');process.exitCode=code;}
for(const child of children){child.on('error',err=>{console.error(err.message);stop(1);});child.on('exit',code=>stop(code??0));}
process.on('SIGINT',()=>stop(0));process.on('SIGTERM',()=>stop(0));
