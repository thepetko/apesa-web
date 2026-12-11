import { readFileSync } from 'node:fs';

export const labels = {
  items:'Ďalšie aktuality',summary:'Krátke predstavenie',body:'Text aktuality',demo:'Ukážková aktualita',book:'Kniha Hviezdy',archive:'Staršie pozvánky',price:'Cena a doručenie',
  line:'Prvý riadok nadpisu',hero:'Úvodná sekcia',line1:'Prvý riadok nadpisu',line2:'Druhý riadok nadpisu',emphasis:'Zvýraznený text',description:'Popis',
  homeOffer:'Ponuky na úvode',title:'Nadpis',azor:'Text k Azorovi',teens:'Text k tínedžerskému vzdelávaniu',approach:'Náš prístup',photos:'Fotografie',photo:'Fotografia',src:'Súbor fotografie',alt:'Popis fotografie pre čítačky obrazovky',
  page:'Predstavenie školenia',audience:'Pre koho je školenie',facts:'Údaje o programe pre deti',label:'Označenie',value:'Hodnota',training:'Obsah školenia a program',text:'Organizátor',content:'Čo sa naučíte',practice:'Praktická časť',author:'Autorka programu',authorBio:'Medailón autorky',authorHref:'Odkaz na profil',programme:'Ako funguje program',suitability:'Komu program pomáha',materials:'Metodické materiály',licenseHref:'Odkaz na licenciu',support:'Podpora po školení',equipment:'Obsah metodického setu',
  event:'Termín, cena a prihláška',status:'Stav ponuky',startDate:'Prvý deň školenia',endDate:'Posledný deň školenia',venue:'Miesto konania',address:'Adresa',city:'Mesto',mapHref:'Odkaz na mapu',schedule:'Časový rozvrh',day:'Deň',hours:'Čas',registrationHref:'Odkaz na prihlášku',email:'Kontaktný e-mail',completePrice:'Školenie so setom (€)',trainingPrice:'Samotné školenie za osobu (€)',pairPrice:'Školenie za osobu pri dvojici (€)',earlyEnabled:'Použiť zvýhodnenú cenu',earlyPrice:'Zvýhodnená cena so setom (€)',earlyDeadline:'Objednávka aj úhrada najneskôr do',lead:'Hlavná myšlienka programu',
  lecturer:'Meno lektorky',lecturerRole:'Odborné zameranie',lecturerBio:'Medailón lektorky',formats:'Formy vzdelávania',id:'Identifikátor',name:'Názov',intent:'Čo účastník potrebuje',topics:'Témy',
  organization:'Kontaktné a identifikačné údaje',legalName:'Úplný názov združenia',chair:'Predseda združenia',ico:'IČO',dic:'DIČ',website:'Pôvodný web',calendar:'Odkaz na kalendár',contact:'Kontaktná sekcia',role:'Funkcia kontaktnej osoby',calendarLabel:'Text odkazu na kalendár',calendarNote:'Poznámka ku kalendáru',helpTitle:'Nadpis kontaktu pri programoch',helpDescription:'Pomoc s výberom',about:'O APESA na úvode',activitiesLabel:'Nadpis ďalších činností',aboutPage:'Stránka O APESA',heading:'Hlavný nadpis',education:'Predstavenie vzdelávania',areasTitle:'Nadpis oblastí činnosti',collaboration:'Text k spolupráci',transparency:'Transparentnosť',documentTitle:'Názov dokumentu',period:'Obdobie dokumentu',href:'Odkaz na dokument',linkLabel:'Text odkazu',formatLabel:'Formát a umiestnenie dokumentu',activities:'Oblasti činnosti',icon:'Ikona',
};
const hints = {startDate:'Dátum vo formáte RRRR-MM-DD, napríklad 2027-01-28.',endDate:'Dátum vo formáte RRRR-MM-DD.',src:'Vyberte alebo nahrajte JPG, PNG či WebP. Web pripraví veľkosti pre mobil aj desktop.',alt:'Stručne opíšte, čo je na obrázku. Popis sa nezobrazuje pod fotografiou.',event:'Po začiatku školenia sa prihláška automaticky zmení na e-mailový dopyt. Stav môžete uzavrieť aj skôr.',earlyDeadline:'Platí do konca tohto dňa podľa času v Bratislave. Potom zvýhodnenie zmizne.',status:'Pri tínedžerskom vzdelávaní aktuálne oznamujeme, že ďalší termín nie je naplánovaný.'};
function fields(value, path='') {
  return Object.entries(value).sort(([a],[b]) => (a==='event'?-1:b==='event'?1:0)).map(([name,value]) => {
    const key=path ? `${path}.${name}` : name;
    const field={name,label:labels[name] ?? name,required:true,...(hints[name] ? {hint:hints[name]} : {})};
    if (name==='id'||name==='icon') return {...field,widget:'hidden'};
    if (key==='event.status') return {...field,widget:'select',hint:'Otvorené prihlášky sa po začiatku školenia uzavrú automaticky.',options:[{label:'Prihlášky otvorené',value:'open'},{label:'Prihlášky uzavreté',value:'closed'},{label:'Termín zrušený',value:'cancelled'},{label:'Nový termín zatiaľ nie je',value:'unplanned'}]};
    if (name==='src') return {...field,widget:'image',choose_url:false,allow_multiple:false,media_library:{config:{multiple:false}},media_processing:{enabled:true,format:{enabled:true,default:'webp'},quality:82,strip_metadata:true,width:1800}};
    if (typeof value==='boolean') return {...field,widget:'boolean'};
    if (typeof value==='number') return {...field,widget:'number',value_type:'float',min:0,max:100000,step:0.01};
    if (Array.isArray(value)) return {...field,widget:'list',collapsed:true,summary:typeof value[0]==='string'?'{{fields.item}}':'{{fields.label}}{{fields.name}}{{fields.day}}',min:1,...(['facts','formats','activities'].includes(name)?{allow_add:false,min:value.length,max:value.length}:{}),...(typeof value[0]==='string'?{field:{label:'Položka',name:'item',widget:'text'}}:{fields:fields(value[0],key)})};
    if (typeof value==='object') return {...field,widget:'object',collapsed:!['hero','page','event','organization'].includes(name),fields:fields(value,key)};
    const pattern=/Date$|Deadline$/.test(name)?['^\\d{4}-\\d{2}-\\d{2}$','Zadajte dátum RRRR-MM-DD.']: name==='email'?['^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$','Zadajte platný e-mail.'] : /Href$|^href$|^calendar$|^website$/.test(name)?['^https://[^\\s]+$','Odkaz musí začínať https://.']:null;
    return {...field,widget:value.length>110||['description','content','practice','lecturerBio','authorBio'].includes(name)?'text':'string',...(pattern?{pattern}:{pattern:['.*\\S.*','Vyplňte text.']})};
  });
}
export const entries=[{name:'news',label:'Aktuality',path:'aktuality/'},{name:'home',label:'Úvodná stránka',path:''},{name:'azor',label:'Azor — školenie a program',path:'vzdelavanie/azor/'},{name:'teens',label:'Tínedžerské vzdelávanie',path:'vzdelavanie/tinedzerske-skupiny/'},{name:'organization',label:'Kontakty a O APESA',path:'o-apesa/'}];
export function editorConfig(origin,base) {
  return {load_config_file:false,backend:{name:'git-gateway'},local_backend:{url:'http://127.0.0.1:8081/api/v1'},locale:'sk',publish_mode:'simple',search:false,show_preview_links:false,
    media_folder:'src/assets',public_folder:'src/assets',display_url:origin+base,site_url:origin+base,logo:{src:origin+base+'favicon.png',show_in_header:true},
    collections:[{name:'web',label:'Stránky webu',description:'Vyberte stránku, upravte obsah a uložte ho lokálne. Verejný web sa tým nemení.',delete:false,editor:{preview:false},preview:false,files:entries.map(entry=>({name:entry.name,label:entry.label,file:`src/content/${entry.name}.json`,format:'json',fields:fields(JSON.parse(readFileSync(new URL(`../src/content/${entry.name}.json`,import.meta.url),'utf8')))}))}],
  };
}
