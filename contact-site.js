/* Contact page shell only: no CRM, Apps Script, submission or third-party API logic. */
(() => {
  'use strict';
  const button = document.querySelector('.menu');
  const navigation = document.querySelector('.navlinks');
  if (button && navigation) {
    const details = navigation.querySelector('details.insights-menu');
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
  // Display the enquiry context. HubSpot owns the form submission and fields.
  const params = new URLSearchParams(window.location.search);
  const route = (params.get('enquiry') || '').trim().toLowerCase();
  const routeLabel = {
    'kiti': 'Kiti Residential Development',
    'business-growth': 'Business Growth',
    'market-entry': 'Market Entry & Representation',
    'strategic-connections': 'Strategic Connections',
    'opportunity-development': 'Opportunity Development',
    'business-systems': 'Business Systems'
  }[route];
  const context = document.getElementById('tssEnquiryContext');
  if (context && routeLabel) {
    context.hidden = false;
    context.textContent = route === 'kiti'
      ? 'Your enquiry concerns the TSS-owned Kiti Residential Development project. Please select Kiti in the form enquiry type, if offered, or start your message with “Kiti Residential Development”.'
      : 'Enquiry topic: ' + routeLabel + '. Please confirm this topic in the form if requested.';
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

/* Render the native form only after the visitor chooses the HubSpot route. */
(() => {
  const trigger = document.getElementById('tss-load-contact');
  const slot = document.getElementById('tss-contact-slot');
  const status = document.getElementById('tss-contact-status');
  if (!trigger || !slot || !status) return;
  let loading = false;
  const ready = () => Boolean(slot.querySelector('iframe'));
  trigger.addEventListener('click', () => {
    if (loading || ready()) return;
    loading = true;
    trigger.disabled = true;
    status.textContent = 'Loading the contact form…';
    const script = document.createElement('script');
    script.src = 'https://js-eu1.hsforms.net/forms/embed/149509919.js';
    script.async = true;
    const finish = (success) => {
      if (!loading) return;
      loading = false;
      observer.disconnect();
      clearTimeout(timeout);
      if (success) {
        status.textContent = 'Contact form loaded.';
        trigger.hidden = true;
        status.focus({preventScroll:true});
      } else {
        script.remove();
        status.textContent = 'The form did not load. You can still contact us by email or WhatsApp.';
        trigger.textContent = 'Try loading the form again';
        trigger.disabled = false;
      }
    };
    const observer = new MutationObserver(() => { if (ready()) finish(true); });
    observer.observe(slot, {childList:true,subtree:true});
    const timeout = setTimeout(() => finish(ready()), 15000);
    script.onerror = () => finish(false);
    document.head.append(script);
  });
})();
