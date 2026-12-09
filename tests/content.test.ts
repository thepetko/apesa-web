import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eventState,bratislavaDate} from '../src/data/event-state.ts';
import {schemas,eventSchema} from '../src/data/schema.ts';

const content=(name:string)=>JSON.parse(readFileSync(new URL('../src/content/'+name+'.json',import.meta.url),'utf8'));
const event=content('azor').event;
test('all four editable documents satisfy the shared schema',()=>{
  for(const name of Object.keys(schemas) as (keyof typeof schemas)[]) assert.equal(schemas[name].safeParse(content(name)).success,true,name);
});
test('discount ends at midnight Bratislava, inclusive of the deadline day',()=>{
  assert.equal(bratislavaDate(new Date('2026-12-31T23:00:00Z')),'2027-01-01');
  assert.equal(eventState(event,new Date('2026-12-31T22:59:59Z')).showDiscount,true);
  assert.equal(eventState(event,new Date('2026-12-31T23:00:00Z')).showDiscount,false);
});
test('registration closes on the first day; completed and manual states remain explicit',()=>{
  assert.equal(eventState(event,new Date('2027-01-27T22:59:59Z')).canRegister,true);
  assert.equal(eventState(event,new Date('2027-01-27T23:00:00Z')).state,'ongoing');
  assert.equal(eventState(event,new Date('2027-01-29T22:59:59Z')).state,'ongoing');
  assert.equal(eventState(event,new Date('2027-01-29T23:00:00Z')).state,'past');
  for(const status of ['closed','cancelled','unplanned'] as const){
    assert.equal(eventState({...event,status},new Date('2026-12-09')).canRegister,false);
    assert.equal(eventState({...event,status},new Date('2026-12-09')).showDiscount,false);
  }
  assert.equal(eventState({...event,status:'cancelled'},new Date('2028-01-01')).state,'cancelled');
});
test('invalid dates, inconsistent prices and unsafe links are rejected',()=>{
  for(const change of [{startDate:'2027-02-30'},{endDate:'2026-01-01'},{earlyDeadline:event.startDate},{earlyPrice:999},{pairPrice:999},{completePrice:-1},{completePrice:Infinity},{registrationHref:'javascript:alert(1)'},{email:'broken'}])
    assert.equal(eventSchema.safeParse({...event,...change}).success,false,JSON.stringify(change));
});
test('missing text and remote or traversing image paths cannot be saved',()=>{
  const home=content('home');
  assert.equal(schemas.home.safeParse({...home,hero:{...home.hero,line1:'  '}}).success,false);
  for(const src of ['https://example.com/a.jpg','src/assets/../../a.jpg'])
    assert.equal(schemas.home.safeParse({...home,photos:{...home.photos,hero:{...home.photos.hero,src}}}).success,false);
});
test('programme format identifiers cannot be duplicated',()=>{
  const teens=content('teens');teens.formats[1].id=teens.formats[0].id;
  assert.equal(schemas.teens.safeParse(teens).success,false);
});
