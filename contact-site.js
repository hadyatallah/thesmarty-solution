/* Contact page shell only: no CRM, Apps Script, submission or third-party API logic. */
(() => {
  'use strict';
  const button = document.querySelector('.menu');
  const navigation = document.querySelector('.navlinks');
  if (button && navigation) {
    const details = navigation.querySelector('details.preview-dropdown');
    button.addEventListener('click', () => {
      const open = navigation.classList.toggle('open');
      button.setAttribute('aria-expanded', String(open));
      if (!open && details) details.open = false;
    });
    navigation.addEventListener('click', event => {
      if (!event.target.closest('a')) return;
      navigation.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
      if (details) details.open = false;
    });
    document.addEventListener('click', event => {
      if (details?.open && !details.contains(event.target)) details.open = false;
    });
    navigation.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (details?.open) {
        event.preventDefault();
        details.open = false;
        if (details.contains(event.target)) details.querySelector('summary').focus();
        return;
      }
      if (navigation.classList.contains('open')) {
        event.preventDefault();
        navigation.classList.remove('open');
        button.setAttribute('aria-expanded', 'false');
        button.focus();
      }
    });
  }
  // Display the enquiry context. Google Forms owns the form submission and fields.
  const params = new URLSearchParams(window.location.search);
  const labels = Object.freeze({'customer-development':'Customer Development','market-entry':'Market Entry','partner-search':'Partner Search','commercial-readiness':'Commercial Readiness','business-systems':'Business Systems','general':'General / Other','property':'Property / Development enquiry','kiti':'Kiti Residential Development'});
  const old = Object.freeze({'business-growth':'customer-development','strategic-connections':'partner-search','opportunity-development':'commercial-readiness','buyer-interest':'property'});
  const sel = document.getElementById('tss-service-select');
  const context = document.getElementById('tssEnquiryContext');
  const property = document.getElementById('tss-property-note');
  if(sel && context) {
    const label=params.get('service');const raw=(params.get('enquiry')||'').trim().toLowerCase();
    const route=Object.keys(labels).find(k=>labels[k]===label)||old[raw]||raw;
    if(Object.hasOwn(labels,route)) sel.value=route;
    const update=()=>{const selected=sel.value;context.hidden=!selected;context.textContent=selected==='kiti'?'Your enquiry concerns the TSS-owned Kiti Residential Development project. Select Kiti in the form if offered, or start your message with “Kiti Residential Development”.':selected?'Please confirm the enquiry topic in the hosted form, or start your message with “'+labels[selected]+'”.':'';if(property)property.hidden=!['property','kiti'].includes(selected);};
    sel.addEventListener('change',update);update();
  }
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = String(new Date().getFullYear());
  });
  const footer = document.querySelector('.footer');
  if (!footer) return;
  const contactColumn = Array.from(footer.querySelectorAll('.footergrid > div')).find(col =>
    col.querySelector('h3')?.textContent.trim().toLowerCase() === 'contact'
  );
  const links = contactColumn?.querySelector('ul');
  if (!links || links.querySelector('.footer-socials')) return;
  const item = document.createElement('li');
  item.className = 'footer-socials';
  const socialLinks = [
    ['Instagram', 'https://www.instagram.com/thesmartysolution/'],
    ['Facebook', 'https://www.facebook.com/share/1U5CfVZhT1/'],
    ['LinkedIn', 'https://www.linkedin.com/company/the-smarty-solution-ltd/']
  ];
  for (const [name, url] of socialLinks) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    if (name === 'LinkedIn') {
      a.title = name;
      a.setAttribute('aria-label', 'The Smarty Solution on LinkedIn');
      const icon = document.createElement('img');
      icon.src = '/linked-in-in-bug-blue.png';
      icon.alt = '';
      icon.width = 26;
      icon.height = 22;
      a.appendChild(icon);
    } else {
      a.textContent = name;
      a.setAttribute('aria-label', name);
      a.style.marginRight = '12px';
    }
    item.appendChild(a);
  }
  links.appendChild(item);
})();
