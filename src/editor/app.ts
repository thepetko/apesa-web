import {pages,defaultValues,validateDraft,validateValue,initialEvent,type Field,type Value} from './model';
import {eventState,eventMessages,formatRange,formatDate} from '../data/event-state';

const $=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const base=$('editor-app').dataset.base!;
const frame=$<HTMLIFrameElement>('preview');
const pagePicker=$<HTMLSelectElement>('page'),sectionPicker=$<HTMLSelectElement>('section');
const form=$<HTMLFormElement>('section-form'),fields=$('fields'),status=$('save-status');
const library:Record<string,string>=JSON.parse($('editor-images').textContent!);
const photoLabels:Record<string,string>={
  'src/assets/azor-workshop-real.webp':'Školenie Azora',
  'src/assets/teens-workshop-real.webp':'Tínedžerský workshop',
  'src/assets/azor-activity.jpg':'Deti s Azorom',
  'src/assets/azor-materials.jpg':'Program Azor',
  'src/assets/jana-olikova.jpg':'Autorka programu',
  'src/assets/hviezdy-karolina.png':'Karolína Olíková — kniha Hviezdy',
};
const storageKey='apesa-editor-demo-v2';
const defaults=defaultValues();
let values={...defaults},page=pages[0],section=page.sections[0],dirty=false,ready=false;
let saved=JSON.stringify(values),loadMessage='';
try {
  const raw=localStorage.getItem(storageKey);
  if(raw){
    const stored=JSON.parse(raw);
    if(stored&&typeof stored==='object'&&!Array.isArray(stored)){
      const merged={...defaults};
      for(const key of Object.keys(defaults))if(Object.hasOwn(stored,key))merged[key]=stored[key];
      if(validateDraft(merged).length===0){values=merged;saved=JSON.stringify(values);loadMessage='Načítaná vaša uložená skúška. Spoločný web sa nemení.';}
      else loadMessage='Staršia skúška obsahovala neplatné údaje. Zobrazujem pôvodný obsah.';
    }
  }
}catch{loadMessage='Ukladanie v tomto prehliadači nie je dostupné. Úpravy si môžete vyskúšať a stiahnuť.';}

function node<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
function markDirty(){const next=JSON.stringify(values)!==saved;if(next!==dirty){dirty=next;status.textContent=dirty?'Máte neuložené skúšobné zmeny.':'Bez neuložených zmien.';}}
function fieldId(id:string){return 'field-'+id.replaceAll('.','-');}
function imageUrl(value:Value){return library[String(value)]??(/^data:image\/webp;base64,/.test(String(value))?String(value):'');}
function setPanel(panel:'edit'|'preview'){
  document.body.dataset.panel=panel;
  document.querySelectorAll<HTMLButtonElement>('[data-panel]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.panel===panel)));
}
function renderSection(focus=false){
  sectionPicker.value=section.id;
  $('section-heading').textContent=section.label;
  $('section-note').textContent=section.note??'';
  fields.replaceChildren();
  section.fields.forEach(renderField);
  if(ready)highlightSection(true);
  if(focus){setPanel('edit');$('section-heading').focus();}
}
function showError(field:Field,message:string){
  const input=document.getElementById(fieldId(field.id)) as HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement|null;
  if(input)input.setAttribute('aria-invalid',String(!!message));
  const error=document.getElementById(fieldId(field.id)+'-error');
  if(error){error.textContent=message;error.hidden=!message;}
}
function update(field:Field,value:Value){
  values[field.id]=value;
  showError(field,'');markDirty();applyPreview();
}
function renderField(field:Field){
  const wrapper=node('div');wrapper.className='field';
  const id=fieldId(field.id),hintId=id+'-hint',errorId=id+'-error';
  const label=node('label',field.label);label.htmlFor=id;
  wrapper.append(label);
  if(field.type==='image'){
    const img=node('img');img.className='photo-current';img.src=imageUrl(values[field.id]);img.alt='Vybraná fotografia';wrapper.append(img);
    const actions=node('div');actions.className='photo-buttons';
    const choose=node('button','Vybrať z knižnice');choose.type='button';choose.id=id;choose.setAttribute('aria-expanded','false');
    const gallery=node('div');gallery.id=id+'-library';gallery.className='photo-library';gallery.hidden=true;choose.setAttribute('aria-controls',gallery.id);
    Object.entries(library).forEach(([path,url])=>{const b=node('button');b.type='button';b.setAttribute('aria-pressed',String(values[field.id]===path));const thumb=node('img');thumb.src=url;thumb.alt='';b.append(thumb,node('span',photoLabels[path]??path));b.addEventListener('click',()=>{update(field,path);img.src=url;gallery.hidden=true;choose.setAttribute('aria-expanded','false');gallery.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button===b)));choose.focus();});gallery.append(b);});
    choose.addEventListener('click',()=>{gallery.hidden=!gallery.hidden;choose.setAttribute('aria-expanded',String(!gallery.hidden));});
    const upload=node('button','Skúsiť vlastnú');upload.type='button';
    const file=node('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';file.hidden=true;file.name=id+'-file';
    upload.addEventListener('click',()=>file.click());
    file.addEventListener('change',async()=>{
      const selected=file.files?.[0];if(!selected)return;
      upload.disabled=true;upload.textContent='Pripravujem…';
      try{
        if(selected.size>8*1024*1024||!['image/jpeg','image/png','image/webp'].includes(selected.type))throw new Error('Vyberte JPG, PNG alebo WebP do 8 MB.');
        const bitmap=await createImageBitmap(selected);
        const scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height));
        const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
        const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Prehliadač nedokáže pripraviť fotografiu. Skúste knižnicu.');
        ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const data=canvas.toDataURL('image/webp',.8);
        if(!data.startsWith('data:image/webp;')||data.length>1800000)throw new Error('Fotografia je príliš veľká. Skúste menší obrázok alebo knižnicu.');
        update(field,data);img.src=data;status.textContent='Fotografia sa zmenila iba vo vašej skúške. Uložte ju tlačidlom Uložiť skúšku.';
      }catch(error){showError(field,(error as Error).message);}
      finally{upload.disabled=false;upload.textContent='Skúsiť vlastnú';file.value='';}
    });
    actions.append(choose,upload,file);wrapper.append(actions,gallery);
  }else if(field.type==='select'){
    label.remove();const set=node('fieldset');const legend=node('legend',field.label);set.append(legend);
    field.options?.forEach((option,i)=>{const row=node('label');row.className='radio-label';const radio=node('input');radio.type='radio';radio.name=field.id;radio.id=i===0?id:id+'-'+i;radio.value=option.value;radio.checked=values[field.id]===option.value;row.append(radio,document.createTextNode(option.label));radio.addEventListener('change',()=>update(field,radio.value));set.append(row);});wrapper.append(set);
  }else if(field.type==='checkbox'){
    label.remove();const input=node('input');input.type='checkbox';input.id=id;input.name=field.id;input.checked=values[field.id]===true;label.className='checkbox-label';label.prepend(input);wrapper.append(label);input.addEventListener('change',()=>update(field,input.checked));
  }else{
    const multiline=['textarea','heading','list'].includes(field.type??'textarea');
    const input=multiline?node('textarea'):node('input');input.id=id;input.name=field.id;input.value=String(values[field.id]);input.required=true;
    if(input instanceof HTMLTextAreaElement){input.rows=field.type==='heading'?3:4;if(field.type==='heading')input.className='heading-input';}
    else {input.type=['date','number','email','url'].includes(field.type??'')?field.type!:'text';if(field.type==='number'){input.min='0';input.max='100000';input.step='0.01';}}
    if(input instanceof HTMLTextAreaElement||input.type!=='date')input.maxLength=3000;
    if(field.type==='url'||field.type==='email'){input.spellcheck=false;input.autocapitalize='none';}
    input.setAttribute('aria-describedby',errorId+(field.hint?' '+hintId:''));
    input.addEventListener('input',()=>update(field,field.type==='number'?(input.value.trim()?Number(input.value):NaN):input.value));
    input.addEventListener('blur',()=>showError(field,validateValue(field,values[field.id])));
    input.addEventListener('focus',()=>highlightField(field));wrapper.append(input);
  }
  if(field.hint){const hint=node('p',field.hint);hint.id=hintId;hint.className='field-hint';wrapper.append(hint);}
  const error=node('p');error.id=errorId;error.className='field-error';error.setAttribute('aria-live','polite');error.hidden=true;wrapper.append(error);fields.append(wrapper);
}

function headingText(target:Element,value:string){
  const lines=value.split('\n').filter(line=>line.trim());const parts:Node[]=[];
  lines.forEach((line,i)=>{if(i)parts.push(target.ownerDocument.createElement('br'));if(i===lines.length-1&&lines.length>1){const span=target.ownerDocument.createElement('span');span.textContent=line;parts.push(span);}else parts.push(target.ownerDocument.createTextNode(line));});
  target.replaceChildren(...parts);
}
function plainText(target:Element,value:string){
  // Keep the existing arrow icon on links, without injecting user HTML.
  const arrow=target.querySelector('svg');target.replaceChildren(target.ownerDocument.createTextNode(value));if(arrow)target.append(arrow);
}
function applyPreview(){
  const doc=frame.contentDocument;if(!ready||!doc)return;
  const previewFields=page.sections.flatMap(s=>s.fields);
  if(page.id!=='news')previewFields.push(...pages.find(p=>p.id==='news')!.sections.flatMap(s=>s.fields));
  for(const field of previewFields){
    if(!field.selector)continue;const value=values[field.id];if(validateValue(field,value))continue;
    doc.querySelectorAll(field.selector).forEach(target=>{
      if(field.type==='heading'){headingText(target,String(value));return;}
      if(field.type==='image'){const url=imageUrl(value);if(url){target.removeAttribute('srcset');target.setAttribute('src',url);target.setAttribute('loading','eager');}return;}
      if(field.attribute==='alt'||field.attribute==='href'){target.setAttribute(field.attribute,String(value));return;}
      if(field.attribute==='email-href'){target.setAttribute('href','mailto:'+value);return;}
      if(field.attribute==='course-name'){const caption=doc.createElement('span');caption.textContent='Názov vzdelávania';target.replaceChildren(caption,doc.createTextNode(String(value)));const article=target.closest('article');article?.querySelector('a.concept-button')?.setAttribute('href','mailto:'+values['organization.email']+'?subject='+encodeURIComponent('Záujem o ďalší termín — '+value));return;}
      if(field.type==='list'){target.replaceChildren(...String(value).split('\n').filter(Boolean).map(line=>{const li=doc.createElement('li');li.textContent=line;return li;}));return;}
      plainText(target,(field.suffix==='period'?'Obdobie: ':'')+String(value));
      if(field.type==='email')target.setAttribute('href','mailto:'+value);
    });
  }
  renderEvent(doc);
  const azorTitle=doc.querySelector('#azor-title');
  if(azorTitle)headingText(azorTitle,String(values['azor.heading']));
  const azorImage=imageUrl(values['azor.photo.src']);
  doc.querySelectorAll('#azor img, .studio-inset img').forEach(target=>{
    if(azorImage){target.removeAttribute('srcset');target.setAttribute('src',azorImage);}
    target.setAttribute('alt',String(values['azor.photo.alt']));
  });
  const records=doc.querySelector('.footer-bottom > p:first-child');
  if(records)records.replaceChildren(doc.createTextNode(String(values['organization.legalName'])),doc.createElement('br'),doc.createTextNode('IČO: '+values['organization.ico']+' · DIČ: '+values['organization.dic']));
  // Shared labels also follow their edits on the homepage and in the footer.
  doc.querySelectorAll<HTMLAnchorElement>('.home-activities a').forEach(link=>{const id=link.hash.slice(1);const value=values['activity.'+id+'.label'];if(value)link.querySelector('span')!.textContent=String(value);});
}
function renderEvent(doc:Document){
  const event={...initialEvent};
  for(const key of Object.keys(initialEvent)){if(Object.hasOwn(values,'event.'+key))(event as Record<string,unknown>)[key]=values['event.'+key];}
  const eventErrors=validateDraft(values).filter(i=>i.id.startsWith('event.'));if(eventErrors.length)return;
  const result=eventState(event);const date=formatRange(event.startDate,event.endDate);
  doc.querySelectorAll<HTMLElement>('[data-event]').forEach(root=>{
    root.dataset.event=JSON.stringify(event);
    root.querySelectorAll<HTMLElement>('[data-event-open]').forEach(el=>{el.hidden=!result.canRegister;});
    root.querySelectorAll<HTMLElement>('[data-event-message]').forEach(el=>{el.hidden=result.canRegister;el.textContent=eventMessages[result.state];});
    root.querySelectorAll<HTMLElement>('[data-event-discount]').forEach(el=>{el.hidden=!result.showDiscount;});
    root.querySelectorAll<HTMLElement>('[data-event-followup]').forEach(el=>{el.hidden=result.canRegister;});
    root.querySelectorAll<HTMLElement>('[data-event-date]').forEach(el=>{el.hidden=result.state==='unplanned';el.textContent=date;});
    if(root.hasAttribute('data-event-summary'))root.querySelector('[data-event-open]')!.textContent='Školenie · '+date+' · '+event.city;
  });
  const write=(selector:string,value:string)=>doc.querySelectorAll(selector).forEach(el=>plainText(el,value));
  write('.booking-location strong',event.venue);write('.booking-location a',event.address);
  doc.querySelector('.booking-location a')?.setAttribute('href',event.mapHref);
  write('.event-prices > div:first-child dd',event.completePrice+' €');write('.event-prices > div:nth-child(2) dd',event.trainingPrice+' € / osoba');
  const discount=doc.querySelector('.booking-discount');if(discount){const strong=doc.createElement('strong');strong.textContent=event.earlyPrice+' € za školenie so setom';discount.replaceChildren(strong,doc.createTextNode(' pri objednávke a úhrade do '+formatDate(event.earlyDeadline)+'.'));}
  // Select the note by its class within the open block; it follows the discount paragraph.
  const pair=doc.querySelector('[data-event-open] > .booking-note');if(pair)pair.textContent='Pri dvoch účastníkoch z jedného zariadenia stojí samotné školenie '+event.pairPrice+' € za osobu. Pre pracovisko je potrebný aspoň jeden kompletný set.';
  doc.querySelector('#termin .concept-button')?.setAttribute('href',event.registrationHref);
  doc.querySelector('.booking-question')?.setAttribute('href','mailto:'+event.email+'?subject='+encodeURIComponent('Záujem o školenie Azora'));
}
function highlightSection(scroll:boolean){
  const doc=frame.contentDocument;if(!ready||!doc)return;
  doc.querySelectorAll('[data-edit-selected]').forEach(el=>el.removeAttribute('data-edit-selected'));
  const target=doc.querySelector<HTMLElement>(section.selector);if(target){target.dataset.editSelected='true';if(scroll)target.scrollIntoView({block:'start',behavior:'instant'});}
}
function highlightField(field:Field){
  if(!ready||!field.selector)return;const doc=frame.contentDocument!;
  doc.querySelectorAll('[data-edit-field]').forEach(el=>el.removeAttribute('data-edit-field'));
  const target=doc.querySelector<HTMLElement>(field.selector);if(target){target.dataset.editField='true';const rect=target.getBoundingClientRect();if(rect.top<0||rect.bottom>(frame.clientHeight-20))target.scrollIntoView({block:'center',behavior:'instant'});}
}
function setupPreview(){
  const doc=frame.contentDocument;
  if(!doc||!doc.querySelector('.website')){ready=false;$('preview-loading').textContent='Náhľad sa nepodarilo načítať. Obnovte stránku alebo otvorte web samostatne.';return;}
  ready=true;$('preview-loading').hidden=true;
  const css=doc.createElement('style');css.textContent=`html{scroll-behavior:auto!important}body{overflow-x:hidden}.site-header{position:relative!important}[data-edit-section]{position:relative;scroll-margin-top:12px}[data-edit-selected]{outline:3px solid #0048bc;outline-offset:-3px}[data-edit-field]{outline:2px dashed #0048bc;outline-offset:5px}.learning-hero [data-edit-field]{outline-color:#2dc6a0}.editor-section-button{position:absolute!important;z-index:20;right:10px;bottom:10px;padding:8px 12px!important;background:white!important;color:#0048bc!important;border:1px solid #0048bc!important;border-radius:6px;min-height:44px;font:800 14px/1.3 'Nunito Sans',sans-serif;cursor:pointer;opacity:0}.editor-section-button:focus-visible,[data-edit-section]:hover>.editor-section-button,[data-edit-selected]>.editor-section-button{opacity:1}.editor-section-button:focus-visible{outline:3px solid #0048bc;outline-offset:3px}a{cursor:default!important}*{animation:none!important;transition:none!important}@media(pointer:coarse){.editor-section-button{opacity:1}}`;
  doc.head.append(css);
  page.sections.forEach(s=>{
    const target=doc.querySelector<HTMLElement>(s.selector);if(!target)return;target.dataset.editSection=s.id;
    const button=doc.createElement('button');button.type='button';button.className='editor-section-button';button.textContent='Upraviť: '+s.label;target.append(button);
    button.addEventListener('click',event=>{event.stopPropagation();section=s;renderSection(true);});
  });
  doc.addEventListener('click',event=>{
    const target=event.target as Element;if(target.closest('a,form'))event.preventDefault();
    if(target.closest('button,summary,input,select,textarea'))return;
    const area=target.closest<HTMLElement>('[data-edit-section]');if(area){const found=page.sections.find(s=>s.id===area.dataset.editSection);if(found){section=found;renderSection(true);}}
  },true);
  doc.querySelectorAll<HTMLAnchorElement>('a').forEach(a=>a.tabIndex=-1);
  applyPreview();highlightSection(false);
}
function selectPage(id:string){
  page=pages.find(p=>p.id===id)??pages[0];section=page.sections[0];pagePicker.value=page.id;
  sectionPicker.replaceChildren(...page.sections.map(s=>{const option=node('option',s.label);option.value=s.id;return option;}));
  ready=false;$('preview-loading').hidden=false;$('preview-loading').textContent='Načítavam náhľad stránky…';
  $('preview-label').textContent='Náhľad · '+page.label;
  $<HTMLAnchorElement>('open-page').href=base+page.path;
  renderSection();frame.src=base+page.path;setPanel('edit');
}
frame.addEventListener('load',setupPreview);
pagePicker.addEventListener('change',()=>selectPage(pagePicker.value));
sectionPicker.addEventListener('change',()=>{section=page.sections.find(s=>s.id===sectionPicker.value)!;renderSection();});
document.querySelectorAll<HTMLButtonElement>('[data-width]').forEach(button=>button.addEventListener('click',()=>{frame.classList.toggle('mobile-preview',button.dataset.width==='mobile');document.querySelectorAll('[data-width]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}));
document.querySelectorAll<HTMLButtonElement>('.mobile-switch [data-panel]').forEach(button=>button.addEventListener('click',()=>setPanel(button.dataset.panel as 'edit'|'preview')));
form.addEventListener('submit',event=>{
  event.preventDefault();const issues=validateDraft(values);
  if(issues.length){
    const first=issues[0];const targetPage=pages.find(p=>p.sections.some(s=>s.fields.some(f=>f.id===first.id)))!;
    if(targetPage.id!==page.id)selectPage(targetPage.id);
    section=page.sections.find(s=>s.fields.some(f=>f.id===first.id))!;renderSection();setPanel('edit');
    for(const field of section.fields){const issue=issues.find(i=>i.id===field.id);if(issue)showError(field,issue.message);}
    $(fieldId(first.id)).focus();status.textContent='Skúška sa neuložila. Opravte označené pole.';return;
  }
  try{
    const changes=Object.fromEntries(Object.entries(values).filter(([key,value])=>value!==defaults[key]));localStorage.setItem(storageKey,JSON.stringify(changes));saved=JSON.stringify(values);dirty=false;status.textContent='Skúška uložená v tomto prehliadači. Spoločný web sa nezmenil.';
  }catch{status.textContent='Prehliadač nedovolil uložiť skúšku. Stiahnite si zmeny alebo použite menšiu fotografiu.';}
});
const resetDialog=$<HTMLDialogElement>('reset-dialog');
$('reset').addEventListener('click',()=>resetDialog.showModal());$('cancel-reset').addEventListener('click',()=>resetDialog.close());
$('confirm-reset').addEventListener('click',()=>{
  try{localStorage.removeItem(storageKey);}catch{status.textContent='Uloženú skúšku nemožno odstrániť. Skontrolujte nastavenie úložiska prehliadača.';resetDialog.close();return;}
  values={...defaults};saved=JSON.stringify(values);dirty=false;renderSection();applyPreview();resetDialog.close();status.textContent='Pôvodný obsah je obnovený. Vaše skúšobné zmeny sú zrušené.';
});
$('export').addEventListener('click',()=>{
  const changed=Object.entries(values).filter(([key,value])=>value!==defaults[key]);
  if(!changed.length){status.textContent='Zatiaľ nemáte žiadne zmeny na stiahnutie.';return;}
  const lines=['APESA — skúšobné úpravy','Tieto zmeny nie sú publikované.',''];
  const all=pages.flatMap(p=>p.sections.flatMap(s=>s.fields.map(f=>({page:p,section:s,field:f}))));
  for(const [key,value] of changed){const item=all.find(i=>i.field.id===key)!;const imageDescription=String(value).startsWith('data:')?'Vlastná fotografia — obrázok pošlite osobitne.':'Fotografia z knižnice: '+(photoLabels[String(value)]??value)+' ('+value+')';lines.push(item.page.label+' / '+item.section.label+' / '+item.field.label, item.field.type==='image'?imageDescription:'Pôvodne: '+defaults[key]+'\nNávrh: '+value,'');}
  const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const link=node('a');link.href=url;link.download='APESA-moje-pripomienky.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Zmeny sú pripravené ako textový súbor. Môžete ho poslať Petrovi.';
});
window.addEventListener('beforeunload',event=>{if(dirty)event.preventDefault();});
selectPage('home');if(loadMessage)status.textContent=loadMessage;
