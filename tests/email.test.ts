import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emailOptions} from '../src/data/email.ts';

test('Gmail receives the same recipient and Slovak subject, without parameter injection',()=>{
  const subject='Záujem o školenie — Azor & aktivity + otázka';
  const href='mailto:azordavapozor@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent('Dobrý deň,\nprosím o informácie.');
  const result=emailOptions(href)!; const gmail=new URL(result.gmail);
  assert.equal(gmail.origin,'https://mail.google.com');
  assert.equal(gmail.searchParams.get('to'),'azordavapozor@gmail.com');
  assert.equal(gmail.searchParams.get('su'),subject);
  assert.equal(gmail.searchParams.get('body'),'Dobrý deň,\nprosím o informácie.');
  assert.equal(result.mailto,href);
  assert.equal(emailOptions('javascript:alert(1)'),null);
  assert.equal(emailOptions('mailto:bad%0d%0aBcc:bad@example.com'),null);
  assert.equal(emailOptions('mailto:%zz'),null);
});
