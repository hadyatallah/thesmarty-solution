import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync('phase1-forms.js','utf8');
function fixture(dest,topic='Partner Search') {
 const handlers={};
 const els={'tss-load-contact':{hidden:true},'tss-contact-gate':{hidden:false},'network-load':{hidden:true},'network-form-gate':{hidden:false},'tss-service-select':{value:'partner-search',selectedOptions:[{textContent:topic}],addEventListener:(e,f)=>{handlers[e]=f}}};
 const code=source.replace(/Object.freeze\(\{contact:[^}]+\}\)/,'Object.freeze('+JSON.stringify(dest)+')');
 vm.runInNewContext(code,{URL,document:{getElementById:id=>els[id]}});
 return {els,handlers};
}
const validContact='https://docs.google.com/forms/d/e/CONTACT_FIXTURE/viewform';
const validNetwork='https://docs.google.com/forms/d/e/NETWORK_FIXTURE/viewform';
test('gates remain closed unless verified respondent URLs provided',()=>{const {els}=fixture({contact:'',network:'',contactTopicEntry:''}); assert.equal(els['tss-load-contact'].hidden,true);assert.equal(els['network-load'].hidden,true)});
test('separate exact HTTPS respondent links, topic prefill only on contact',()=>{const {els}=fixture({contact:validContact,network:validNetwork,contactTopicEntry:'entry.12345'});assert.equal(els['tss-load-contact'].hidden,false);assert.equal(new URL(els['tss-load-contact'].href).searchParams.get('entry.12345'),'Partner Search');assert.equal(els['network-load'].href,validNetwork);assert.equal(els['network-form-gate'].hidden,true)});
test('property topic passed verbatim and no external request from adapter',()=>{const {els}=fixture({contact:validContact,network:validNetwork,contactTopicEntry:'entry.12345'},'Kiti Residential Development');assert.equal(new URL(els['tss-load-contact'].href).searchParams.get('entry.12345'),'Kiti Residential Development');assert.doesNotMatch(source,/\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|\.submit\(/)});
test('unexpected sources and edit URLs rejected',()=>{for(const u of ['http://docs.google.com/forms/d/e/FOO/viewform','https://evil.example/forms/d/e/BAR/viewform','https://docs.google.com/forms/d/FORM/edit','https://docs.google.com/forms/d/e/A/viewform?key=foo','https://docs.google.com/forms/d/e/BAR/viewform#edit']){const {els}=fixture({contact:u,network:u,contactTopicEntry:'entry.1'});assert.equal(els['tss-load-contact'].hidden,true);assert.equal(els['network-load'].hidden,true)}});
test('legacy CRM transport disabled at contact page only',()=>{const contact=fs.readFileSync('contact.html','utf8');const network=fs.readFileSync('join-network.html','utf8');assert.match(contact,/phase1-forms\.js/);assert.match(network,/phase1-forms\.js/);assert.doesNotMatch(contact+network,/data-portal-id|data-form-id|<form\b|\.hsforms\./i);assert.match(contact,/Kiti Residential Development/);assert.match(network,/only after both sides agree/);});

test('network fallback has the exact approved responder link only when scripts are disabled',()=>{
 const html=fs.readFileSync('join-network.html','utf8');
 const url=source.match(/network:'([^']+)'/)[1];
 const fallback=html.match(/<noscript>([\s\S]*?)<\/noscript>/i)?.[1];
 assert.ok(fallback);
 assert.ok(fallback.includes('href="'+url+'"'));
 assert.match(fallback,/id="network-noscript-link"/);
 assert.match(fallback,/target="_blank" rel="noopener noreferrer"/);
 assert.doesNotMatch(fallback,/<(?:iframe|img|script|link|form|object|embed|meta)\b|\b(?:src|srcset)\s*=|\bon\w+\s*=/i);
 assert.equal(html.split(url).length,2);
 assert.match(html,/If the registration button does not load, <a href="\/contact\.html">contact TSS for assistance<\/a>/);
 assert.doesNotMatch(html,/Network registration is not yet open/);
 assert.match(html,/<a id="network-load" class="btn dark" hidden target="_blank" rel="noopener noreferrer">/);
});
