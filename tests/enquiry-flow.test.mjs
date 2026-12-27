import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('public Contact page has one approved Google Forms link and no old form workflow',()=>{
  const html=read('contact.html');
  assert.equal((html.match(/id="tss-load-contact"/g)||[]).length,1);
  assert.match(html,/phase1-forms\.js/);
  assert.doesNotMatch(html,/<form\b|data-tss-form|anti-spam\.js/);
});
test('old Kiti URL simply redirects to Contact with Kiti preselection',()=>{
  const html=read('kiti-enquiry.html');
  assert.match(html,/url=contact\.html/);
  assert.match(html,/enquiry=kiti/); assert.doesNotMatch(html,/data-tss-form/);
});
test('legacy enquiries and assistant are no longer bound in shared site code',()=>{
  const js=read('script.js');
  assert.doesNotMatch(js,/submitTssEnquiry_|tss-agent-launch|tssBuildCommercialEnquiryMessage_|TSS_FORM_ENDPOINT/);
});
