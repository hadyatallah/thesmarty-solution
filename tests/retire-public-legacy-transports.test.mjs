import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = name => readFileSync(new URL('../' + name, import.meta.url),'utf8');

test('all public pages using shared script are free of old Apps Script and agent transports', () => {
  const script=read('script.js');
  for(const term of ['script.google.com','TSS_FORM_ENDPOINT','submitTssEnquiry_','/api/tss-agent','data-tss-form','tss-agent-launch']){
    assert.equal(script.includes(term),false,term);
  }
  assert.equal(existsSync(new URL('../api/tss-agent.js', import.meta.url)),false);
  assert.match(script, /window\.tssTrackEvent_/);
  assert.match(read('analytics-consent.js'), /tss_analytics_consent_v1/);
  assert.match(script, /footer-socials/);
  assert.match(script, /menuButton/);
});

test('new contact intake uses approved Google Forms, without old shared JS', () => {
 const html=read('contact.html');
 assert.match(html,/id="tss-load-contact"/);
 assert.match(html,/phase1-forms\.js/);
 assert.doesNotMatch(html+read("contact-site.js"),/data-form-id|hsforms\.net/);
 assert.doesNotMatch(html,/src="script\.js|script\.google\.com|data-tss-form/);
});
test('no obsolete CRM cron, gateway, Outlook capture route, or rewrite remains', () => {
 const config=JSON.parse(read('vercel.json'));
 assert.ok(!config.crons?.some(j=>/hubspot|enquiry|crm/i.test(j.path)));
 assert.ok(!config.rewrites?.some(j=>/hubspot|enquiry|crm/i.test(j.source)));
 assert.equal(existsSync(new URL('../api/crm.js',import.meta.url)),false);
 assert.equal(existsSync(new URL('../api/outlook/_lib.js',import.meta.url)),false);
 assert.equal(existsSync(new URL('../api/outlook/status.js',import.meta.url)),false);
 assert.equal(existsSync(new URL('../lib/tssHubspotEnquiryHandler.mjs',import.meta.url)),false);
 assert.equal(existsSync(new URL('../lib/tssHubspotEnquirySync.mjs',import.meta.url)),false);
});
