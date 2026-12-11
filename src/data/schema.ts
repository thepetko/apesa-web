import { z } from 'astro/zod';

const text = z.string().trim().min(1, 'Vyplňte toto pole.').max(3000);
const url = z.url('Zadajte úplnú adresu odkazu.').refine(v => v.startsWith('https://'), 'Odkaz musí začínať https://.');
const email = z.email('Skontrolujte e-mailovú adresu.');
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Použite dátum RRRR-MM-DD.').refine(v => {
  const parsed = new Date(`${v}T12:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === v;
}, 'Tento dátum neexistuje.');
const photo = z.object({ src: text.refine(v => /^src\/assets\/(?!.*\.\.)[\p{L}\p{N}_/ .-]+\.(jpg|jpeg|png|webp)$/iu.test(v), 'Vyberte lokálnu fotografiu JPG, PNG alebo WebP.'), alt: text });
const money = z.number().min(0).max(100000);

export const eventSchema = z.object({
  status: z.enum(['open', 'closed', 'cancelled', 'unplanned']),
  startDate: date, endDate: date, venue: text, address: text, city: text, mapHref: url,
  schedule: z.array(z.object({day: text, hours: text})).min(1).max(10),
  registrationHref: url, email,
  completePrice: money, trainingPrice: money, pairPrice: money,
  earlyEnabled: z.boolean(), earlyPrice: money, earlyDeadline: date,
}).superRefine((v, ctx) => {
  if (v.endDate < v.startDate) ctx.addIssue({code:'custom',path:['endDate'],message:'Koniec školenia nesmie byť pred začiatkom.'});
  if (v.earlyEnabled && v.earlyDeadline >= v.startDate) ctx.addIssue({code:'custom',path:['earlyDeadline'],message:'Zvýhodnenie musí skončiť pred začiatkom školenia.'});
  if (v.earlyEnabled && v.earlyPrice > v.completePrice) ctx.addIssue({code:'custom',path:['earlyPrice'],message:'Zvýhodnená cena nesmie byť vyššia než bežná cena.'});
  if (v.pairPrice > v.trainingPrice) ctx.addIssue({code:'custom',path:['pairPrice'],message:'Cena pre dvojicu za osobu nesmie byť vyššia než bežná cena.'});
});
const heading = z.object({line:text,emphasis:text});
const titleDescription = z.object({title:text,description:text});
const training = z.object({title:text,text,audience:text,content:text,practice:text,author:text,authorBio:text,authorHref:url,programme:text,suitability:text,materials:text,licenseHref:url,support:text,equipment:z.array(text).min(1).max(20)});
export const schemas = {
  news: z.object({title:text,description:text,book:z.object({title:text,summary:text,description:text,price:text,href:url,photo}),azor:z.object({title:text,summary:text,photo}),items:z.array(z.object({id:text.regex(/^[a-z0-9-]+$/),title:text,summary:text,body:text,demo:z.boolean(),photo})).max(100).refine(items=>new Set(items.map(item=>item.id)).size===items.length,'Aktuality musia mať odlišné identifikátory.'),archive:titleDescription}),
  home: z.object({hero:z.object({line1:text,line2:text,emphasis:text,description:text}),homeOffer:z.object({title:text,azor:text,teens:text}),approach:titleDescription,photos:z.object({hero:photo,approach:photo})}),
  azor: z.object({heading,page:z.object({title:text,description:text,audience:text}),facts:z.array(z.object({label:text,value:text})).length(3),training,event:eventSchema,lead:text,photos:z.object({programme:photo,author:photo})}),
  teens: z.object({heading,title:text,status:text,lecturer:text,lecturerRole:text,lecturerBio:text,lead:text,description:text,photo,formats:z.array(z.object({id:z.enum(['webinar','workshop']),label:text,name:text,intent:text,content:text,description:text,topics:z.array(text)})).length(2)}).refine(v => new Set(v.formats.map(f=>f.id)).size === 2, 'Zachovajte jednu položku webinára a jednu workshopu.'),
  organization: z.object({
    organization:z.object({name:text,legalName:text,email,chair:text,ico:text,dic:text,website:url,calendar:url}),
    contact:z.object({title:text,description:text,name:text,role:text,calendarLabel:text,calendarNote:text,helpTitle:text,helpDescription:text}),
    about:z.object({title:text,description:text,activitiesLabel:text}),
    aboutPage:z.object({title:text,heading:text,description:text,education:text,areasTitle:text,collaboration:text,transparency:z.object({title:text,description:text,documentTitle:text,period:text,href:url,linkLabel:text,formatLabel:text})}),
    activities:z.array(z.object({id:text,icon:z.enum(['wellbeing','family','community','collaboration','creativity']),label:text,description:text})).length(5),
  }).refine(v => new Set(v.activities.map(a=>a.id)).size === 5 && v.activities.every(a=>/^[a-z0-9-]+$/.test(a.id)), 'Oblasti musia mať odlišné identifikátory bez medzier a diakritiky.'),
};
export type TrainingEvent = z.infer<typeof eventSchema>;
