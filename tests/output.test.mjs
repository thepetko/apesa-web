import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
function files(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(f=>f.isDirectory()?files(join(dir,f.name)):[join(dir,f.name)]);}
test('static output includes safe demo but excludes local admin, proxy and backups',()=>{
  assert.ok(existsSync(root),'Run npm run build first');
  assert.equal(existsSync(join(root,'admin')),false);
  assert.ok(existsSync(join(root,'editor','index.html')));
  for(const path of files(root)) assert.doesNotMatch(path,/decap|editor\.js|config\.json|local-history/i);
});
test('generated local links, fragment identifiers and image sources resolve',()=>{
  for(const path of files(root).filter(p=>p.endsWith('.html'))){
    const html=readFileSync(path,'utf8');
    assert.match(html,/noindex/);
    for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
      const href=match[1].replaceAll('&amp;','&');
      if(/^(?:https?:|mailto:|data:|\/\/)/.test(href))continue;
      const url=new URL(href,'http://local/apesa-web/'+path.slice(root.length).replaceAll('\\','/'));
      assert.ok(url.pathname.startsWith('/apesa-web/'),href);
      let target=resolve(root,decodeURIComponent(url.pathname.slice('/apesa-web/'.length)));
      if(url.pathname.endsWith('/'))target=join(target,'index.html');
      assert.ok(existsSync(target),`${path}: ${href}`);
      if(url.hash&&target.endsWith('.html')){
        const ids=[...readFileSync(target,'utf8').matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
        assert.ok(ids.includes(decodeURIComponent(url.hash.slice(1))),`${href} missing fragment`);
      }
    }
  }
});
