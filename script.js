// Public website presentation and consent only.
// Contact and network forms are externally hosted; this script does not process submissions.
// Historical TSS CRM and API-based AI assistant transports are retired.
const menuButton = document.querySelector('.menu');
const menu = document.querySelector('.navlinks');

if (menuButton && menu) {
  menuButton.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    if (!isOpen) menu.querySelectorAll('details[open]').forEach(details => { details.open = false; });
  });

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      menu.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menu.querySelectorAll('details[open]').forEach(details => { details.open = false; });
    }
  });
}

document.querySelectorAll('[data-year]').forEach((element) => {
  element.textContent = new Date().getFullYear();
});

// Phase 1: navigation and footer are authored in each public document.
  document.querySelectorAll(".footerbottom").forEach(el=>{if(!el.querySelector(".tss-admin-login"))el.insertAdjacentHTML("beforeend",' <a class="tss-admin-login" href="/admin-login/">Admin Login</a>');});
// These are site-entry clicks only, not completed enquiries or registrations.
// Use constant route labels, never query strings, link text, form values or arbitrary data.
(() => {
  const names = new Set(['discuss_business_click', 'express_interest_click', 'join_network_click']);
  const serviceRoutes = Object.freeze({
    'Customer Development': 'customer-development', 'Market Entry': 'market-entry',
    'Partner Search': 'partner-search', 'Commercial Readiness': 'commercial-readiness',
    'Business Systems': 'business-systems'
  });
  const locations = new Set(['header','footer','body','opportunities']);
  const send = (name, {service_route, cta_location} = {}) => {
    if (!window.__tssAnalyticsLoaded || window['ga-disable-G-EEB0TW6TB8'] !== false ||
        typeof window.gtag !== 'function' || !names.has(name)) return;
    const safe = {};
    if (Object.values(serviceRoutes).includes(service_route)) safe.service_route = service_route;
    if (locations.has(cta_location)) safe.cta_location = cta_location;
    // gtag has the query-free page_location set by the consent module.
    window.gtag('event', name, safe);
  };
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    let destination;
    try { destination = new URL(anchor.href, location.href); } catch (_) { return; }
    if (destination.origin !== location.origin) return;
    const route = destination.pathname;
    let name = route === '/contact.html' ? 'discuss_business_click' :
      route === '/join-network.html' ? 'join_network_click' : '';
    if (anchor.dataset.tssEvent === 'express_interest_click' && route === '/contact.html') name = 'express_interest_click';
    if (!name) return;
    const label = destination.searchParams.get('service');
    const service = Object.hasOwn(serviceRoutes, label) ? serviceRoutes[label] : undefined;
    const area = anchor.closest('header') ? 'header' : anchor.closest('footer') ? 'footer' : 'body';
    send(name, {service_route: service, cta_location: area});
  });
})();

// Social links in the footer across all site pages.
(() => {
  const footer = document.querySelector('.footer');
  if (!footer) return;

  footer.querySelectorAll('a[href*="instagram.com/thesmartysolution"],a[href*="facebook.com/share/1U5CfVZhT1"]').forEach((link) => {
    const legacyItem = link.closest('li');
    if (legacyItem && !legacyItem.classList.contains('footer-socials')) legacyItem.remove();
  });
  if (footer.querySelector('.footer-socials')) return;

  const contactColumn = Array.from(footer.querySelectorAll('.footergrid > div')).find((column) => {
    const heading = column.querySelector('h3');
    return heading && heading.textContent.trim().toLowerCase() === 'contact';
  });
  const list = contactColumn && contactColumn.querySelector('ul');
  if (!list) return;

  const style = document.createElement('style');
  style.textContent = `
    .footer-socials{display:flex;align-items:center;gap:9px;margin-top:14px!important}
    .footer-socials a{display:inline-grid;place-items:center;width:38px;height:38px;border:1px solid rgba(255,255,255,.18);border-radius:50%;color:#dbe7ee!important;background:rgba(255,255,255,.04);transition:.2s}
    .footer-socials a:hover{color:#fff!important;border-color:rgba(92,230,223,.72);background:rgba(18,199,192,.13);transform:translateY(-2px)}
    .footer-socials svg{width:18px;height:18px;display:block}
  `;
  document.head.appendChild(style);

  const item = document.createElement('li');
  item.className = 'footer-socials';
  item.innerHTML = `
    <a href="https://www.instagram.com/thesmartysolution/" target="_blank" rel="noopener noreferrer" aria-label="The Smarty Solution on Instagram" title="Instagram">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
    </a>
    <a href="https://www.facebook.com/share/1U5CfVZhT1/" target="_blank" rel="noopener noreferrer" aria-label="The Smarty Solution on Facebook" title="Facebook">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.8 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5H17V4.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H8.2V14h2.6v8h3z"/></svg>
    </a>
    <a href="https://www.linkedin.com/company/the-smarty-solution-ltd/" target="_blank" rel="noopener noreferrer" aria-label="The Smarty Solution on LinkedIn" title="LinkedIn">
      <img src="/assets/optimized/linkedin-128-ef7d665b74.webp" alt="" width="26" height="22">
    </a>`;
  list.appendChild(item);
})();



// Keep the existing contact shortcuts consistent across branded public pages only.
(() => {
  const publicWithWhatsApp = new Set([
    '/', '/about.html', '/business-growth.html', '/business-systems.html',
    '/buyer-interest', '/buyer-interest/', '/contact.html', '/cyprus-investment-opportunities.html',
    '/development-partnerships.html', '/divisions.html', '/how-we-work.html',
    '/market-entry.html', '/opportunities.html', '/opportunity-development.html',
    '/opportunity-kiti.html', '/projects.html', '/sme-investment-partnerships-cyprus.html',
    '/strategic-connections.html'
  ]);
  const additionalPublic = new Set([
    '/insights', '/insights/', '/insights/hub-shell.html', '/privacy.html', '/join-network.html',
    '/insights/before-a-business-partnership-questions-worth-asking/',
    '/insights/buying-property-cyprus-useful-buyer-brief/',
    '/insights/entering-new-market-five-questions-before-approaching-partners/',
    '/insights/from-enquiry-to-next-step-simple-follow-up-process-small-businesses/',
    '/insights/what-makes-a-business-introduction-valuable/',
    '/insights/how-to-find-and-qualify-international-distributors/',
    '/insights/how-to-assess-a-new-market-before-expansion/'
  ]);
  const path = window.location.pathname.toLowerCase().replace(/\/index\.html$/, '/');
  const additional = additionalPublic.has(path) || additionalPublic.has(path + '/');
  if (!publicWithWhatsApp.has(path) && !additional) return;
  let whatsapp = document.querySelector('a.whatsapp[href^="https://wa.me/35799810330"]');
  if (!whatsapp && additional) {
    whatsapp = document.createElement('a');
    whatsapp.className = 'whatsapp';
    whatsapp.href = 'https://wa.me/35799810330?text=Hello%2C%20I%27d%20like%20to%20discuss%20a%20business%20objective%20with%20TSS';
    whatsapp.target = '_blank';
    whatsapp.rel = 'noopener';
    whatsapp.setAttribute('aria-label', 'Message The Smarty Solution on WhatsApp');
    const icon = document.createElement('img');
    icon.src = '/assets/optimized/whatsapp-128-62fc772683.webp';
    icon.alt = '';
    whatsapp.appendChild(icon);
    document.body.appendChild(whatsapp);
  }
})();

// One shared discovery menu for articles, confirmed partners and useful resources.
(() => {
  const nav=document.querySelector('.navlinks');

  if (nav) {
    document.addEventListener('click', event => {
      nav.querySelectorAll('details[open]').forEach(details => {
        if (!details.contains(event.target) || event.target.closest('a')) details.open = false;
      });
    });
    nav.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const details = nav.querySelector('details[open]');
      if (details) {
        event.preventDefault();
        details.open = false;
        if (details.contains(event.target)) details.querySelector('summary').focus();
        return;
      }
      if (menuButton && nav.classList.contains('open')) {
        event.preventDefault();
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.focus();
      }
    });
  }
  document.querySelectorAll('.navlinks a,.footer a').forEach(a=>{const href=a.getAttribute('href');if(href&&/^[a-z][a-z0-9-]*\.html(?:[?#].*)?$/.test(href))a.setAttribute('href','/'+href);});
  document.querySelectorAll('.footergrid').forEach(grid=>{
    const column=[...grid.children].find(el=>el.querySelector('h3')?.textContent.trim().toLowerCase()==='navigate');const list=column?.querySelector('ul');
    if(list&&!list.querySelector('a[href="/insights/"]')){const item=document.createElement('li');item.innerHTML='<a href="/insights/">Insights &amp; Resources</a>';list.appendChild(item);}
  });
})();
