/* Optional analytics. No analytics code or network request is started without opt-in. */
(() => {
  'use strict';
  const key = 'tss_analytics_consent_v1';
  const id = 'G-EEB0TW6TB8';
  const disabled = 'ga-disable-' + id;
  const analyticsPage = !document.currentScript?.hasAttribute('data-settings-only');
  let loaded = false;
  let choice;
  try { choice = localStorage.getItem(key); } catch (_) {}
  window[disabled] = choice !== 'accepted';

  function loadAnalytics() {
    if (!analyticsPage || loaded || choice !== 'accepted') return;
    loaded = true;
    window[disabled] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    let referrer = '';
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch (_) {}
    window.gtag('config', id, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: referrer
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(script);
  }

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'tss-cookie-settings';
  settings.textContent = 'Cookie settings';
  const footer = document.querySelector('.footerbottom, footer');
  if (footer) footer.append(document.createTextNode(' · '), settings);
  else document.body.append(settings);
  const notice = document.createElement('section');
  notice.className = 'tss-consent';
  notice.id = 'tss-cookie-panel';
  notice.setAttribute('role', 'region');
  notice.setAttribute('aria-labelledby', 'tss-cookie-title');
  notice.hidden = true;
  notice.innerHTML = '<p id="tss-cookie-title"><strong>Analytics cookies</strong></p><p>We use optional Google Analytics cookies to understand how the website is used. They are off unless you accept. <a href="/privacy.html#website-cookies">Privacy notice</a></p><p class="tss-consent-current" role="status"></p><div class="tss-consent-actions"><button type="button" class="tss-consent-accept">Accept analytics</button><button type="button" class="tss-consent-reject">Reject analytics</button><button type="button" class="tss-consent-close">Close</button></div>';
  document.body.append(notice);
  settings.setAttribute('aria-controls', notice.id);
  settings.setAttribute('aria-expanded', 'false');
  const status = notice.querySelector('.tss-consent-current');
  const show = (focus) => {
    status.textContent = choice === 'accepted' ? 'Current choice: allowed.' :
      choice === 'rejected' ? 'Current choice: off.' : 'Current choice: off until you accept.';
    notice.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
    if (focus) notice.querySelector('.tss-consent-accept').focus();
  };
  const close = (focus) => {
    notice.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
    if (focus) settings.focus();
  };

  function apply(value, focus = true) {
    const withdrawing = value === 'rejected' && loaded;
    choice = value;
    window[disabled] = value !== 'accepted';
    let saved = false;
    try { localStorage.setItem(key, value); saved = localStorage.getItem(key) === value; } catch (_) {}
    if (value === 'rejected') {
      for (const entry of document.cookie.split(';')) {
        const name = entry.trim().split('=')[0];
        if (!/^_ga(?:_[A-Z0-9]+)?$/i.test(name)) continue;
        const expiry = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        document.cookie = expiry;
        document.cookie = expiry + '; Domain=' + location.hostname;
        if (/(^|\.)thesmartysolution\.com$/.test(location.hostname)) document.cookie = expiry + '; Domain=thesmartysolution.com';
      }
      // Reload without the loaded script only when the off preference will survive it.
      if (withdrawing && saved) { location.reload(); return; }
    } else loadAnalytics();
    close(focus);
  }
  settings.addEventListener('click', () => notice.hidden ? show(true) : close(true));
  notice.querySelector('.tss-consent-accept').addEventListener('click', () => apply('accepted'));
  notice.querySelector('.tss-consent-reject').addEventListener('click', () => apply('rejected'));
  notice.querySelector('.tss-consent-close').addEventListener('click', () => close(true));
  notice.addEventListener('keydown', e => { if (e.key === 'Escape') close(true); });
  window.addEventListener('storage', e => {
    if (e.key !== key || (e.newValue !== 'accepted' && e.newValue !== 'rejected') || choice === e.newValue) return;
    apply(e.newValue, false);
  });
  if (choice === 'accepted') loadAnalytics();
  else if (choice !== 'rejected' && analyticsPage) show(false);
})();
