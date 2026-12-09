import sk from './sk.js';
const status=document.getElementById('editor-status');
const CMS=window.CMS;
const paths={home:'',azor:'vzdelavanie/azor/',teens:'vzdelavanie/tinedzerske-skupiny/',organization:'o-apesa/'};
sk.editor.editorToolbar.backCollection=' Späť na stránky webu';
sk.editor.editorToolbar.deployPreviewPendingButtonLabel='Otvoriť web';
sk.editor.editorToolbar.deployPreviewButtonLabel='Otvoriť web';
sk.editor.editorToolbar.published='Uložené lokálne';
sk.editor.editorToolbar.publish='Uložiť lokálne';
sk.editor.editorToolbar.publishNow='Uložiť lokálne';
sk.editor.editorToolbar.publishing='Ukladám lokálne…';
sk.editor.editorToolbar.save='Uložiť lokálne';
CMS.registerLocale('sk',sk);
CMS.registerEventListener({name:'preSave',handler:async({entry})=>{
  const name=entry.get('slug');status.textContent='Kontrolujem obsah…';
  try{
    const response=await fetch('./validate.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,data:entry.get('data').toJS(),uploads:(entry.get('mediaFiles')?.toJS()??[]).filter(file=>file.draft).map(file=>file.path)})});
    const result=await response.json();if(!response.ok)throw new Error(result.error);
    return entry.get('data');
  }catch(error){status.textContent='Zmeny sa neuložili. '+error.message;throw error;}
}});
let savedPage=null;
function saved({entry}){
  savedPage=entry.get('slug');
  setTimeout(()=>{location.hash='#/collections/web';previewLink();},0);
}
CMS.registerEventListener({name:'postSave',handler:saved});
function previewLink(){const name=location.hash.match(/entries\/([^/]+)/)?.[1];status.textContent=(!name&&savedPage)?'Uložené lokálne. Otvorte web a skontrolujte výsledok. Verejný web sa nezmenil.':'Upravte obsah a potvrďte ho tlačidlom Uložiť lokálne.';document.getElementById('site-preview').href='/apesa-web/'+(paths[name??savedPage]??'');}
window.addEventListener('hashchange',previewLink);previewLink();
try{
  const config=await fetch('./config.json').then(r=>r.json());
  await CMS.init({config});status.textContent='Vyberte stránku. Zmeny potvrďte tlačidlom Uložiť lokálne, potom otvorte web.';
}catch(error){status.textContent='Editor sa nenačítal. Overte, že beží príkaz npm run editor. '+error.message;}
