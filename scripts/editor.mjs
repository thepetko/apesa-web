import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mkdir,cp} from 'node:fs/promises';
const root=fileURLToPath(new URL('../',import.meta.url));
const backup=new URL('../.local-history/editor/start-'+new Date().toISOString().replaceAll(':','-')+'/',import.meta.url);
await mkdir(backup,{recursive:true});await cp(new URL('../src/content/',import.meta.url),backup,{recursive:true});
const env={...process.env,ASTRO_TELEMETRY_DISABLED:'1',APESA_EDITOR:'1',BIND_HOST:'127.0.0.1',PORT:'8081',ORIGIN:'http://127.0.0.1:4321',MODE:'fs',GIT_REPO_DIRECTORY:root};
const children=[spawn(process.execPath,['node_modules/decap-server/dist/index.js'],{cwd:root,env,stdio:'inherit',windowsHide:true}),spawn(process.execPath,['node_modules/astro/bin/astro.mjs','dev','--host','127.0.0.1','--port','4321'],{cwd:root,env,stdio:'inherit',windowsHide:true})];
let stopping=false;
function stop(code=0){if(stopping)return;stopping=true;children.forEach(child=>child.kill());process.exitCode=code;}
children.forEach(child=>{child.on('error',error=>{console.error(error);stop(1);});child.on('exit',code=>stop(code??0));});
process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop());
console.log('\nEditor: http://127.0.0.1:4321/apesa-web/admin/\nWeb: http://127.0.0.1:4321/apesa-web/\nUkladá iba lokálne súbory. Bez Git commitov a publikovania.\n');
