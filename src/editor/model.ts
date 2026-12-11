import home from '../content/home.json' with {type:'json'};
import azor from '../content/azor.json' with {type:'json'};
import teens from '../content/teens.json' with {type:'json'};
import org from '../content/organization.json' with {type:'json'};
import news from '../content/news.json' with {type:'json'};

export type Value = string | number | boolean;
export type Field = {id:string; label:string; value:Value; type?:'text'|'textarea'|'heading'|'image'|'date'|'number'|'email'|'url'|'select'|'checkbox'|'list'; selector?:string; hint?:string; options?:{value:string;label:string}[]; attribute?:string; eventKey?:string; suffix?:string};
export type Section = {id:string;label:string;selector:string;fields:Field[];note?:string};
export type Page = {id:string;label:string;path:string;sections:Section[]};
const text=(id:string,label:string,value:string,selector:string,type:Field['type']='textarea'):Field=>({id,label,value,selector,type});
const photo=(id:string,value:{src:string;alt:string},selector:string):Field[]=>[
  {...text(id+'.src','Fotografia',value.src,selector,'image'),hint:'Vyberte fotografiu z knižnice alebo skúste vlastnú.'},
  {...text(id+'.alt','Čo je na fotografii',value.alt,selector),attribute:'alt',hint:'Krátky popis pre čítačky obrazovky. Pod fotografiou sa nezobrazuje.'},
];
const heading=(id:string,value:string,selector:string):Field=>({...text(id,'Nadpis',value,selector,'heading'),hint:'Nadpis upravujete ako celok. Zalomenia môžete meniť klávesom Enter; posledný riadok je farebne zvýraznený.'});
const contact=(compact=false):Section=>({id:'contact',label:'Kontakt',selector:'#kontakt',note:'Kontaktná osoba a e-mail sa používajú aj na ďalších stránkach.',fields:[
  text('contact.'+(compact?'helpTitle':'title'),'Pozvanie ku kontaktu',compact?org.contact.helpTitle:org.contact.title,'#contact-title','text'),
  text('contact.'+(compact?'helpDescription':'description'),'Text kontaktu',compact?org.contact.helpDescription:org.contact.description,'.contact-intro'),
  text('contact.name','Kontaktná osoba',org.contact.name,'.contact-person strong','text'),
  {...text('organization.email','Kontaktný e-mail',org.organization.email,'.contact-person > a','email'),hint:'Zmení sa aj e-mailový odkaz.'},
]});
const eventFields:Field[]=[
  {id:'event.status',eventKey:'status',label:'Prihlášky',value:azor.event.status,type:'select',options:[{value:'open',label:'Otvorené'},{value:'closed',label:'Uzavreté'},{value:'cancelled',label:'Termín zrušený'},{value:'unplanned',label:'Nový termín zatiaľ nie je'}]},
  ...(['startDate','endDate'] as const).map((key,i)=>({id:'event.'+key,eventKey:key,label:i?'Posledný deň':'Prvý deň',value:azor.event[key],type:'date' as const})),
  ...(['venue','address','city'] as const).map((key,i)=>({id:'event.'+key,eventKey:key,label:['Miesto konania','Adresa','Mesto'][i],value:azor.event[key],type:'text' as const})),
  ...azor.event.schedule.flatMap((item,i)=>[
    {...text(`schedule.${i}.day`,'Označenie dňa '+(i+1),item.day,`.event-schedule > div:nth-child(${i+1}) dt`,'text')},
    text(`schedule.${i}.hours`,'Čas v deň '+(i+1),item.hours,`.event-schedule > div:nth-child(${i+1}) dd`,'text'),
  ]),
  ...(['completePrice','trainingPrice','pairPrice'] as const).map((key,i)=>({id:'event.'+key,eventKey:key,label:['Školenie a kompletný set (€)','Samotné školenie za osobu (€)','Školenie za osobu pri dvojici (€)'][i],value:azor.event[key],type:'number' as const})),
  {id:'event.earlyEnabled',eventKey:'earlyEnabled',label:'Ponúknuť zvýhodnenú cenu',value:azor.event.earlyEnabled,type:'checkbox'},
  {id:'event.earlyPrice',eventKey:'earlyPrice',label:'Zvýhodnená cena so setom (€)',value:azor.event.earlyPrice,type:'number'},
  {id:'event.earlyDeadline',eventKey:'earlyDeadline',label:'Objednávka aj úhrada najneskôr do',value:azor.event.earlyDeadline,type:'date'},
  {id:'event.registrationHref',eventKey:'registrationHref',label:'Odkaz na prihlášku',value:azor.event.registrationHref,type:'url'},
  {id:'event.mapHref',eventKey:'mapHref',label:'Odkaz na mapu',value:azor.event.mapHref,type:'url'},
  {id:'event.email',eventKey:'email',label:'E-mail ku školeniu',value:azor.event.email,type:'email'},
];
export const pages:Page[]=[
  {id:'home',label:'Úvodná stránka',path:'',sections:[
    {id:'hero',label:'Úvod s fotografiou',selector:'#uvod',fields:[heading('home.heading',[home.hero.line1,home.hero.line2,home.hero.emphasis].join('\n'),'#hero-title'),text('home.description','Krátke predstavenie',home.hero.description,'.hero-message p'),...photo('home.photo',home.photos.hero,'.studio-main img')]},
    {id:'azor',label:'Ponuka Azora',selector:'#azor',fields:[text('home.offerTitle','Nadpis ponuky vzdelávania',home.homeOffer.title,'#offer-title','text'),text('home.azor','Predstavenie Azora',home.homeOffer.azor,'#azor .home-program-copy > p:not([data-event])')]},
    {id:'teens',label:'Tínedžerské vzdelávanie',selector:'#tinedzerske-skupiny',fields:[text('teens.title','Nadpis ponuky',teens.title,'#teens-title','text'),text('teens.status','Oznámenie o termíne',teens.status,'#tinedzerske-skupiny .home-program-format'),text('home.teens','Predstavenie vzdelávania',home.homeOffer.teens,'#tinedzerske-skupiny .home-program-copy > p:not(.home-program-format)'),...photo('teens.photo',teens.photo,'#tinedzerske-skupiny img')]},
    {id:'approach',label:'Náš prístup',selector:'#nas-pristup',fields:[text('home.approachTitle','Nadpis',home.approach.title,'#approach-title','text'),text('home.approach','Text o prístupe',home.approach.description,'.home-approach > div p'),...photo('home.approachPhoto',home.photos.approach,'.approach-photo img')]},
    {id:'about',label:'O APESA',selector:'#o-apesa',fields:[text('about.title','Nadpis',org.about.title,'#about-title','text'),text('about.description','Predstavenie združenia',org.about.description,'.home-about > div > p'),text('about.activitiesLabel','Nadpis ďalších činností',org.about.activitiesLabel,'.home-activities h3','text')]},contact(),
  ]},
  {id:'azor',label:'Azor',path:'vzdelavanie/azor/',sections:[
    {id:'hero',label:'Predstavenie školenia',selector:'.detail-hero',fields:[heading('azor.heading',azor.heading.line+'\n'+azor.heading.emphasis,'#program-title'),text('azor.audience','Označenie školenia',azor.page.audience,'.detail-audience','text'),text('azor.description','Krátke predstavenie',azor.page.description,'.detail-description'),...photo('azor.photo',azor.photos.programme,'.detail-hero img')]},
    {id:'event',label:'Termín a cena',selector:'#termin',note:'Po začiatku školenia sa prihláška uzavrie automaticky. V skúške sa zmení iba váš náhľad.',fields:eventFields},
    {id:'training',label:'Čo sa naučíte',selector:'#skolenie > div',fields:[text('training.title','Nadpis',azor.training.title,'#training-title','text'),text('training.audience','Pre koho je školenie',azor.training.audience,'.training-section .section-intro'),...(['content','practice','support'] as const).map((key,i)=>text('training.'+key,['Obsah školenia','Praktická časť','Podpora po školení'][i],azor.training[key],`.training-content p:nth-child(${i+1})`)),text('training.equipment','Čo obsahuje set — jedna položka na riadok',azor.training.equipment.join('\n'),'.equipment-details ul','list'),text('training.text','Organizátor',azor.training.text,'.training-note')]},
    {id:'story',label:'Program a autorka',selector:'.program-story',fields:[text('azor.lead','Nadpis',azor.lead,'#principles-title','text'),text('training.author','Autorka',azor.training.author,'.author-note strong','text'),text('training.authorBio','Medailón autorky',azor.training.authorBio,'.author-note > p:not(:has(strong))'),...photo('azor.authorPhoto',azor.photos.author,'.author-photo'),...(['programme','suitability'] as const).map((key,i)=>text('training.'+key,['Ako program funguje','Komu pomáha'][i],azor.training[key],`.story-copy > p:nth-of-type(${i+1})`))]},contact(true),
  ]},
  {id:'teens',label:'Tínedžerské vzdelávanie',path:'vzdelavanie/tinedzerske-skupiny/',sections:[
    {id:'hero',label:'Predstavenie vzdelávania',selector:'.detail-hero',fields:[heading('teens.heading',teens.heading.line+'\n'+teens.heading.emphasis,'#program-title'),text('teens.description','Krátke predstavenie',teens.description,'.detail-description'),...photo('teens.photo',teens.photo,'.detail-hero img')]},
    {id:'status',label:'Dostupnosť termínov',selector:'.choice-intro',fields:[text('teens.status','Oznámenie o termíne',teens.status,'.choice-intro strong')]},
    ...teens.formats.map((item)=>({id:item.id,label:item.label,selector:'#'+item.id,fields:[text('format.'+item.id+'.intent','Potreba účastníka',item.intent,`#${item.id} h3`,'text'),text('format.'+item.id+'.label','Forma vzdelávania',item.label,`#${item.id} .format-mode`,'text'),text('format.'+item.id+'.content','Čo si účastník odnesie',item.content,`#${item.id} .choice-copy`),{...text('format.'+item.id+'.name','Názov vzdelávania',item.name,`#${item.id} .course-name`,'text'),attribute:'course-name'}]})),
    {id:'lecturer',label:'Lektorka',selector:'.lecturer-section',fields:[text('teens.lecturer','Meno',teens.lecturer,'.lecturer-section h3','text'),text('teens.lecturerRole','Odborné zameranie',teens.lecturerRole,'.lecturer-role','text'),text('teens.lecturerBio','Medailón',teens.lecturerBio,'.lecturer-section > div > p:not(.lecturer-role)')]},contact(true),
  ]},
  {id:'organization',label:'O APESA a údaje',path:'o-apesa/',sections:[
    {id:'hero',label:'Predstavenie združenia',selector:'.organization-intro',fields:[text('aboutPage.heading','Nadpis',org.aboutPage.heading,'.organization-intro h1','text'),text('aboutPage.description','Predstavenie',org.aboutPage.description,'.organization-intro p')]},
    {id:'activities',label:'Oblasti činnosti',selector:'#cinnost',fields:[text('aboutPage.areasTitle','Nadpis',org.aboutPage.areasTitle,'#activity-title','text'),text('aboutPage.education','Vzdelávanie',org.aboutPage.education,'.organization-heading p'),...org.activities.flatMap(a=>[text('activity.'+a.id+'.label','Názov: '+a.label,a.label,`#${a.id} h3`,'text'),text('activity.'+a.id+'.description',a.label,a.description,`#${a.id} p`)])]},
    {id:'collaboration',label:'Spolupráca a kontakt',selector:'#kontakt',fields:[text('aboutPage.collaboration','Pozvanie k spolupráci',org.aboutPage.collaboration,'.organization-contact p'),{...text('organization.email','Kontaktný e-mail',org.organization.email,'.organization-contact a','email'),attribute:'email-href'}]},
    {id:'records',label:'Údaje združenia',selector:'.organization-records > div:first-child',fields:[]},
    {id:'document',label:'Výkaz transparentnosti',selector:'.organization-document',fields:[text('document.title','Názov dokumentu',org.aboutPage.transparency.documentTitle,'.organization-document h3','text'),text('document.description','Popis dokumentu',org.aboutPage.transparency.description,'.organization-document > p:first-of-type'),{...text('document.period','Obdobie',org.aboutPage.transparency.period,'.document-period','text'),suffix:'period'},text('document.linkLabel','Text odkazu',org.aboutPage.transparency.linkLabel,'.organization-document .text-link','text'),{...text('document.href','Odkaz na dokument',org.aboutPage.transparency.href,'.organization-document .text-link','url'),attribute:'href'}]},
  ]},
];
pages[3].sections[3].fields=(['legalName','ico','dic','chair'] as const).map((key,i)=>text('organization.'+key,['Názov združenia','IČO','DIČ','Predseda združenia'][i],org.organization[key],`.organization-details > div:nth-child(${i+1}) dd`,'text'));
const newsText=(key:string,label:string,value:string)=>text('news.'+key,label,value,`[data-news-field="${key}"]`);
pages.push({id:'news',label:'Aktuality',path:'aktuality/',sections:[
  {id:'intro',label:'Úvod aktualít',selector:'.news-intro',fields:[newsText('title','Nadpis',news.title),newsText('description','Úvodný text',news.description)]},
  {id:'book',label:'Kniha Hviezdy',selector:'#hviezdy',note:'Nadpis, krátky text a fotografia sa používajú aj na úvodnej stránke.',fields:[newsText('book.title','Nadpis',news.book.title),newsText('book.summary','Krátke predstavenie',news.book.summary),newsText('book.description','Podrobnosti',news.book.description),newsText('book.price','Cena a doručenie',news.book.price),{...text('news.book.href','Odkaz na objednávku',news.book.href,'[data-news-order]','url'),attribute:'href'},...photo('news.book.photo',news.book.photo,'[data-news-photo]')]},
  {id:'training',label:'Správa o školení Azora',selector:'#skolenie-azora',note:'Termín a stav prihlášok upravíte na stránke Azora v časti Termín a cena.',fields:[newsText('azor.title','Nadpis',news.azor.title),newsText('azor.summary','Krátke predstavenie',news.azor.summary)]},
  ...news.items.map(item=>({id:'item-'+item.id,label:item.title+(item.demo?' (ukážka)':''),selector:'#sprava-'+item.id,note:item.demo?'Ukážkový obsah na posúdenie návrhu. Nadpis, krátky text a fotografia sa používajú aj na homepage.':'Nadpis, krátky text a fotografia sa používajú aj na homepage.',fields:[newsText('items.'+item.id+'.title','Nadpis',item.title),newsText('items.'+item.id+'.summary','Krátke predstavenie',item.summary),newsText('items.'+item.id+'.body','Text správy',item.body),...photo('news.items.'+item.id+'.photo',item.photo,`[data-news-item-photo="${item.id}"]`)]})),
  {id:'archive',label:'Staršie pozvánky',selector:'#starsie-pozvanky',fields:[newsText('archive.title','Nadpis pozvánky',news.archive.title),newsText('archive.description','Text staršej pozvánky',news.archive.description)]},
]});
const homeNewsSections=pages.find(page=>page.id==='news')!.sections
  .filter(section=>['book','training',...news.items.slice(0,2).map(item=>'item-'+item.id)].includes(section.id))
  .map(section=>({...section,id:'news-'+section.id,label:'Aktualita: '+section.label,selector:`[data-home-news="${section.id==='training'?'azor':section.id.replace(/^item-/,'')}"]`,note:'Táto správa sa používa aj na stránke Aktuality.',fields:section.fields.filter(field=>/\.(title|summary|photo\.(src|alt))$/.test(field.id))}));
pages[0].sections.splice(1,0,...homeNewsSections);
export const initialEvent={...azor.event,status:azor.event.status as 'open'|'closed'|'cancelled'|'unplanned'};
export function defaultValues():Record<string,Value>{return Object.fromEntries(pages.flatMap(p=>p.sections.flatMap(s=>s.fields.map(f=>[f.id,f.value]))));}
export function validateValue(field:Field,value:unknown):string {
  if(field.type==='checkbox')return typeof value==='boolean'?'':'Zvoľte zapnutie alebo vypnutie.';
  if(field.type==='number')return typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100000?'':'Zadajte cenu od 0 do 100 000 €.';
  if(typeof value!=='string'||!value.trim())return 'Vyplňte toto pole.';
  if(value.length>3000&&field.type!=='image')return 'Text skráťte na najviac 3 000 znakov.';
  if(field.type==='url'&&!/^https:\/\/[^\s]+$/.test(value))return 'Odkaz musí začínať https://.';
  if(field.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))return 'Skontrolujte e-mailovú adresu.';
  if(field.type==='date') {const d=new Date(value+'T12:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||Number.isNaN(+d)||d.toISOString().slice(0,10)!==value)return 'Zadajte platný dátum.';}
  if(field.type==='select'&&!field.options?.some(o=>o.value===value))return 'Vyberte jednu z ponúkaných možností.';
  if(field.type==='image'&&!/^src\/assets\/(?!.*\.\.)[^<>]+\.(jpg|jpeg|png|webp)$/i.test(value)&&!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(value))return 'Vyberte fotografiu z knižnice alebo nahrajte obrázok.';
  return '';
}
export function validateDraft(values:Record<string,Value>):{id:string;message:string}[] {
  const issues=pages.flatMap(p=>p.sections.flatMap(s=>s.fields.flatMap(f=>{const message=validateValue(f,values[f.id]);return message?[{id:f.id,message}]:[]})));
  if(String(values['event.endDate'])<String(values['event.startDate']))issues.push({id:'event.endDate',message:'Posledný deň nesmie byť pred prvým dňom.'});
  if(values['event.earlyEnabled']&&String(values['event.earlyDeadline'])>=String(values['event.startDate']))issues.push({id:'event.earlyDeadline',message:'Zvýhodnenie musí skončiť pred začiatkom školenia.'});
  if(values['event.earlyEnabled']&&Number(values['event.earlyPrice'])>Number(values['event.completePrice']))issues.push({id:'event.earlyPrice',message:'Zvýhodnená cena nesmie byť vyššia než bežná cena.'});
  if(Number(values['event.pairPrice'])>Number(values['event.trainingPrice']))issues.push({id:'event.pairPrice',message:'Cena pre dvojicu za osobu nesmie byť vyššia než bežná cena.'});
  return issues;
}
