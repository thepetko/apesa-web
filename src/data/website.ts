import home from '../content/home.json';
import azor from '../content/azor.json';
import teens from '../content/teens.json';
import org from '../content/organization.json';
import newsContent from '../content/news.json';
import { schemas } from './schema';
import { formatDate, formatRange } from './event-state';
import type { ImageMetadata } from 'astro';

const homeData = schemas.home.parse(home);
const azorData = schemas.azor.parse(azor);
const teensData = schemas.teens.parse(teens);
const orgData = schemas.organization.parse(org);
export const base = import.meta.env.BASE_URL;
export const programHref = (id: string) => `${base}vzdelavanie/${id}/`;
export const aboutHref = `${base}o-apesa/`;
export const siteNavigation = [
  { label: 'Vzdelávanie', href: `${base}#vzdelavanie` },
  { label: 'Aktuality', href: `${base}aktuality/` },
  { label: 'O APESA', href: aboutHref },
  { label: 'Kontakt', href: '#kontakt' },
];


export const organization = orgData.organization;
export const news = schemas.news.parse(newsContent);
export const emailLink = (subject: string) => 'mailto:' + organization.email + '?subject=' + encodeURIComponent(subject);
export const website = {...homeData, about: {...orgData.about, transparency: aboutHref+'#transparentnost'}, contact: orgData.contact, teens: teensData};
export const educationPages = [{...azorData.page,id:'azor'}, {title:teensData.title,description:teensData.description,audience:'Pre pomáhajúce profesie',id:'tinedzerske-skupiny'}];
export const azorHeading = azorData.heading;
export const azorFacts = azorData.facts;
export const azorTraining = azorData.training;
export const azorLead = azorData.lead;
export const azorEvent = {...azorData.event,date:formatRange(azorData.event.startDate,azorData.event.endDate),earlyDeadlineLabel:formatDate(azorData.event.earlyDeadline)};
export const azorEmailLink = 'mailto:'+azorEvent.email+'?subject='+encodeURIComponent('Záujem o školenie Azora');
export const aboutPage = orgData.aboutPage;
export const activityAreas = orgData.activities.map(area=>({...area,href:aboutHref+'#'+area.id}));
export const photos = {...homeData.photos, ...azorData.photos, teens:teensData.photo};
const imageFiles = import.meta.glob<{default: ImageMetadata}>('../assets/**/*.{jpg,jpeg,png,webp}', {eager:true});
export function contentImage(path: string): ImageMetadata {
  const image = imageFiles[path.replace('src/assets/','../assets/')];
  if (!image) throw new Error('Fotografia neexistuje: '+path+'. Vyberte ju z knižnice médií.');
  return image.default;
}
