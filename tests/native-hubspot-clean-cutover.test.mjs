import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const contact = read('contact.html');
const shell = read('contact-site.js');
const kiti = read('kiti-enquiry.html');
const config = JSON.parse(read('vercel.json'));

test('Contact page has exactly one approved Google Forms link', () => {
  assert.equal((contact.match(/id="tss-load-contact"/g)||[]).length,1);
  assert.match(contact,/phase1-forms\.js/);
  assert.doesNotMatch(contact+shell,/data-form-id|hsforms\.net/);
  assert.match(contact, /id="tss-load-contact"/);
  assert.match(contact, /contact-site\.js/);
  assert.doesNotMatch(contact, /src="script\.js|hubspot-native-forms\.js|anti-spam\.js|data-tss-form=|script\.google\.com|<form\b/i);
});

test('Contact page uses neither a custom submitter nor legacy CRM script', () => {
  assert.doesNotMatch(contact, /submissions\/v3\/integration\/submit|\/api\/crm|tss-hubspot-enquiry-sync/);
  assert.doesNotMatch(shell, /fetch\(|script\.google\.com|tssForm|session|crm\/|api\/crm/gi);
  assert.match(shell, /aria-expanded/);
  assert.match(shell, /data-year/);
});

test('old Kiti URL redirects to standard Contact with Kiti preselection', () => {
  assert.match(kiti, /url=contact\.html/);
  assert.match(kiti,/enquiry=kiti/); assert.doesNotMatch(kiti,/data-tss-form|data-hs-form-id/);
});

test('legacy HubSpot enquiry cron and gateway rewrite are absent', () => {
  assert.ok(!config.crons?.some(job => String(job.path).includes('tss-hubspot-enquiry-sync')));
  assert.ok(!config.rewrites?.some(item => String(item.source).includes('tss-hubspot-enquiry-sync')));
});
