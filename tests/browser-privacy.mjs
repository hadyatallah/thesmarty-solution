import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';

const {chromium}=createRequire(import.meta.url)('playwright');
const root=process.cwd();
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const server=createServer(async (req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const path=resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
  if (req.method!=='GET'||!path.startsWith(root+'/')) {res.writeHead(400).end();return;}
  try {const data=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]??'application/octet-stream'}).end(data);}
  catch {res.writeHead(404).end();}
});
await new Promise(f=>server.listen(0,'127.0.0.1',f));
const base='http://127.0.0.1:'+server.address().port;
const launch={args:['--no-sandbox']};
if (process.env.CHROMIUM_PATH) launch.executablePath=process.env.CHROMIUM_PATH;
const browser=await chromium.launch(launch);
const embed='https://js-eu1.hsforms.net/forms/embed/149509919.js';
const ga='https://www.googletagmanager.com/gtag/js?id=G-EEB0TW6TB8';
const fontLoads=[];
async function fixture(width,fail=false){
 const context=await browser.newContext({viewport:{width,height:850},serviceWorkers:'block'});
 const hits={ga:0, hs:0, external:[], errors:[]};
 await context.route('**/*',async r=>{
    const url=r.request().url();
    if (url===ga) {hits.ga++;return r.fulfill({contentType:'application/javascript',body:'document.cookie="_ga_TEST=fixture; Path=/";'});}
    if (url===embed) {
      hits.hs++;
      if(fail)return r.abort();
      return r.fulfill({contentType:'application/javascript',body:`const frame=document.createElement('iframe'); frame.title='Synthetic form'; frame.srcdoc='<p>Form fixture</p>'; document.querySelector('.hs-form-frame').append(frame);`});
    }
    if(url.startsWith(base+'/')&&r.request().method()==='GET'){
      if(url.endsWith('.woff2'))fontLoads.push(url);
      return r.continue();
    }
    hits.external.push(url);return r.abort();
 });
 const page=await context.newPage();
 page.on('pageerror',err=>hits.errors.push(String(err)));
 return {context,page,hits};
}
try{
 for (const width of [320,390,1280]){
   const {context,page,hits}=await fixture(width);
   await page.goto(base+'/');
   await page.getByRole('button',{name:'Decline analytics'}).waitFor();
   const decline = page.getByRole('button',{name:'Decline analytics'});
   const accept = page.getByRole('button',{name:'Accept analytics'});
   for(const button of [decline,accept]){
     const box=await button.boundingBox();
     assert.ok(box && box.x>=0 && box.y>=0 && box.x+box.width<=width+1 && box.y+box.height<=850 && box.height>=44);
   }
   assert.equal(hits.ga,0);
   await page.getByRole('button',{name:'Decline analytics'}).click();
   assert.equal(await page.evaluate(()=>window.scrollY),0);
   await page.reload();
   assert.equal(await page.getByRole('button',{name:'Decline analytics'}).isVisible(),false);
   assert.equal(hits.ga,0);
   await page.getByRole('button',{name:'Cookie settings'}).click();
   await page.getByText('Current choice: off.',{exact:true}).waitFor();
   await page.getByRole('button',{name:'Accept analytics'}).click();
   await page.waitForFunction(()=>document.cookie.includes('_ga_TEST'));
   assert.equal(hits.ga,1);
   await page.getByRole('button',{name:'Cookie settings'}).click();
   await Promise.all([page.waitForEvent('load'),page.getByRole('button',{name:'Decline analytics'}).click()]);
   assert.equal(hits.ga,1);
   assert.equal(await page.evaluate(()=>document.cookie.includes('_ga_TEST')),false);
   await page.goto(base+'/contact.html?enquiry=kiti');
   await page.getByText(/Your enquiry concerns/).waitFor();
   assert.equal(hits.hs,0);
   assert.equal(await page.locator('iframe').count(),0);
   assert.ok(await page.locator('a[href^="mailto:"]').count()>=1);
   assert.ok(await page.locator('a[href^="https://wa.me/"]').count()>=1);
   await page.getByRole('button',{name:'Open contact form'}).click();
   await page.locator('iframe[title="Synthetic form"]').waitFor();
   await page.getByText('Contact form loaded.',{exact:true}).waitFor();
   assert.equal(hits.hs,1);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
   assert.deepEqual(hits.external,[]);
   assert.deepEqual(hits.errors,[]);
   await context.close();
   console.log('PASS '+width+': opt-in, rejection, persistence, withdrawal, loaded fonts, and click-to-load form');
 }
 assert.ok(fontLoads.some(x=>x.includes('inter-'))&&fontLoads.some(x=>x.includes('manrope-')));
 const {context,page,hits}=await fixture(390,true);
 await page.goto(base+'/contact.html');
 await page.getByRole('button',{name:'Decline analytics'}).waitFor();
 await page.getByRole('button',{name:'Accept analytics'}).click();
 assert.equal(hits.ga,0); // Contact has settings but does not run Google Analytics itself.
 await page.getByRole('button',{name:'Open contact form'}).click();
 await page.getByText(/The form did not load/).waitFor();
 assert.equal(await page.getByRole('button',{name:'Try loading the form again'}).isEnabled(),true);
 assert.equal(hits.hs,1);
 assert.ok(await page.locator('a[href^="mailto:"]').count());
 assert.deepEqual(hits.external,[]);
 await context.close();
 console.log('PASS: form failure leaves email and WhatsApp available');
}finally{await browser.close();server.close();}
