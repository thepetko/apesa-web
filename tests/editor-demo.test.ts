import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pages,defaultValues,validateDraft,validateValue} from '../src/editor/model.ts';

test('public demo starts with valid content and shared fields agree across pages',()=>{
  assert.deepEqual(validateDraft(defaultValues()),[]);
  const seen=new Map();
  for(const field of pages.flatMap(p=>p.sections.flatMap(s=>s.fields))){
    if(seen.has(field.id))assert.deepEqual(field.value,seen.get(field.id),field.id);
    seen.set(field.id,field.value);
  }
});
test('demo rejects unsafe URL and image input, empty fields and invalid prices',()=>{
  const fields=pages.flatMap(p=>p.sections.flatMap(s=>s.fields));
  const url=fields.find(f=>f.type==='url')!,image=fields.find(f=>f.type==='image')!,number=fields.find(f=>f.type==='number')!;
  for(const value of ['javascript:alert(1)','http://example.com','data:text/html,test'])assert.ok(validateValue(url,value));
  for(const value of ['javascript:alert(1)','data:image/svg+xml,<svg/>','src/assets/../../x.jpg','https://example.com/x.jpg'])assert.ok(validateValue(image,value));
  for(const value of [-1,NaN,Infinity,'10',100001])assert.ok(validateValue(number,value));
  assert.ok(validateValue(fields[0],'  '));
});
test('demo refuses contradictory dates and discounts before saving',()=>{
  const values=defaultValues();
  for(const [key,value] of [['event.endDate','2026-01-01'],['event.earlyDeadline','2027-01-28'],['event.earlyPrice',999],['event.pairPrice',999],['event.startDate','2027-02-30']] as const)
    assert.ok(validateDraft({...values,[key]:value}).some(issue=>issue.id===key));
});
