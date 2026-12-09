import {readFile, mkdir, copyFile, access} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join, resolve, sep} from 'node:path';
import type {Plugin} from 'vite';
import {schemas} from '../src/data/schema.ts';
import {editorConfig, labels} from './config.mjs';

const root=resolve(fileURLToPath(new URL('../',import.meta.url)));
export function localEditor(): Plugin {
  return {name:'apesa-local-editor',apply:'serve',configureServer(server){
    if(process.env.APESA_EDITOR!=='1') return;
    server.middlewares.use(async(req,res,next)=>{
      const base='/apesa-web/', path=new URL(req.url??'/', 'http://127.0.0.1').pathname;
      // Vite may strip base before invoking this middleware.
      const route=path.startsWith(base)?path.slice(base.length):path.slice(1);
      if(!route.startsWith('admin')) return next();
      res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');
      const origin='http://127.0.0.1:4321';
      const send=(type:string,body:string)=>{res.setHeader('Content-Type',type);res.end(body);};
      try {
        if(route==='admin'||route==='admin/') return send('text/html; charset=utf-8',await readFile(join(root,'editor/index.html'),'utf8'));
        if(route==='admin/config.json') return send('application/json',JSON.stringify(editorConfig(origin,base)));
        if(route==='admin/validate.json' && req.method==='POST') {
          if(req.headers.origin!==origin || !req.headers['content-type']?.startsWith('application/json')){res.statusCode=403;return res.end();}
          let body=''; for await(const chunk of req){body+=chunk;if(body.length>100_000){res.statusCode=413;return res.end();}}
          const {name,data,uploads=[]}=JSON.parse(body);
          if(!Object.hasOwn(schemas,name)){res.statusCode=400;return send('application/json',JSON.stringify({error:'Neznáma stránka.'}));}
          const parsed=schemas[name as keyof typeof schemas].safeParse(data);
          if(!parsed.success){res.statusCode=422;return send('application/json',JSON.stringify({error:parsed.error.issues.map(i=>`${i.path.map(p=>labels[p as keyof typeof labels] ?? String(p)).join(' → ')}: ${i.message}`).join('\n')}));}
          async function checkPhotos(value:unknown):Promise<void>{if(value&&typeof value==='object'){for(const [key,item]of Object.entries(value)){if(key==='src'&&typeof item==='string'){const p=resolve(root,item);if(!p.startsWith(root+sep))throw new Error('Neplatná cesta fotografie.');try{await access(p);}catch{if(!Array.isArray(uploads)||!uploads.includes(item))throw new Error("Fotografia sa nenašla. Vyberte ju z knižnice alebo ju nahrajte znova.");}}else await checkPhotos(item);}}}
          await checkPhotos(parsed.data);
          const backup=join(root,'.local-history','editor',new Date().toISOString().replaceAll(':','-'));
          await mkdir(backup,{recursive:true});await copyFile(join(root,'src/content',name+'.json'),join(backup,name+'.json'));
          return send('application/json',JSON.stringify({ok:true}));
        }
        const files:Record<string,string>={'admin/editor.js':'editor/editor.js','admin/editor.css':'editor/editor.css','admin/sk.js':'node_modules/decap-cms-locales/dist/esm/sk/index.js'};
        let file=files[route];
        if(/^admin\/vendor\/[a-zA-Z0-9._-]+\.(js|css|wasm)$/.test(route))file='node_modules/decap-cms/dist/'+route.split('/').pop();
        if(file){res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.wasm')?'application/wasm':'text/javascript');createReadStream(join(root,file)).on('error',()=>{res.statusCode=404;res.end();}).pipe(res);return;}
        res.statusCode=404;send('application/json',JSON.stringify({error:'Nenájdené',route,method:req.method}));
      }catch(error){res.statusCode=400;send('application/json',JSON.stringify({error:error instanceof Error?error.message:'Uloženie sa nepodarilo.'}));}
    });
  }};
}
