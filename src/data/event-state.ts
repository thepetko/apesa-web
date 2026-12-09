export interface EventTiming { status: 'open' | 'closed' | 'cancelled' | 'unplanned'; startDate: string; endDate: string; earlyEnabled: boolean; earlyDeadline: string; }
export function bratislavaDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Bratislava',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  return ['year','month','day'].map(type => parts.find(part=>part.type===type)?.value).join('-');
}
export function eventState(event: EventTiming, now = new Date()) {
  const today = bratislavaDate(now);
  const state: keyof typeof eventMessages = event.status === 'cancelled' || event.status === 'unplanned' ? event.status
    : today > event.endDate ? 'past' : today >= event.startDate ? 'ongoing' : event.status;
  return {state, canRegister:state === 'open', showDiscount:state === 'open' && event.earlyEnabled && today <= event.earlyDeadline};
}
export function formatDate(value: string) { return new Intl.DateTimeFormat('sk-SK', {timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(new Date(`${value}T12:00:00Z`)); }
export function formatRange(start: string, end: string) { return start === end ? formatDate(start) : `${formatDate(start)} – ${formatDate(end)}`; }
export const eventMessages = {
  open:'Prihlášky sú otvorené.', closed:'Prihlášky na tento termín sú uzavreté.',
  cancelled:'Tento termín školenia je zrušený.', unplanned:'Nový termín školenia zatiaľ nie je naplánovaný.',
  ongoing:'Školenie práve prebieha. Prihlášky sú uzavreté.', past:'Tento termín školenia sa už skončil.',
};
