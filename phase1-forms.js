/* The only production form destinations approved for Phase 1.
   Fill with verified Google Forms published respondent URLs and optional
   topic entry ID after the owner approves and independently verifies routes. */
(() => {
  'use strict';
  const destinations = Object.freeze({contact:'https://docs.google.com/forms/d/e/1FAIpQLSfVyR65puVcfbkMC1Wlh-NRTFg20AKKF70ej0oksznxUzvtMQ/viewform',network:'https://docs.google.com/forms/d/e/1FAIpQLScMKuJC3uJu-DQB56YNkiED6mW3zUOH8ywwCCP5BqKnAiQBag/viewform',contactTopicEntry:'entry.1031483136'});
  const valid = (raw) => {try {
    const u = new URL(raw);
    if(u.protocol==='https:'&&u.hostname==='docs.google.com'&&
       /^\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform$/.test(u.pathname)&&
       !u.username&&!u.password&&!u.search&&!u.hash) return u;
  }catch(_){} return null;};
  const load = (key,linkId,gateId) => {
    const link = document.getElementById(linkId), gate = document.getElementById(gateId);
    const url = valid(destinations[key]);
    if(!link||!gate||!url)return;
    const update=()=>{
      const current=new URL(url.href);
      if(key==='contact'&&/^entry\.\d+$/.test(destinations.contactTopicEntry)){
        const sel=document.getElementById('tss-service-select');
        if(sel?.value){current.searchParams.set('usp','pp_url');current.searchParams.set(destinations.contactTopicEntry,sel.selectedOptions[0].textContent);}
      }
      link.href=current.href;
    };
    const sel=document.getElementById('tss-service-select');if(key==='contact'&&sel)sel.addEventListener('change',update);
    update();link.hidden=false;gate.hidden=true;
  };
  load('contact','tss-load-contact','tss-contact-gate');
  load('network','network-load','network-form-gate');
})();
