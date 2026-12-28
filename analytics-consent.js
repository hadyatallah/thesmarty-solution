/* Optional analytics. No analytics code or network request is started without opt-in. */
(() => {
  'use strict';
  const key = 'tss_analytics_consent_v1';
  const id = 'G-EEB0TW6TB8';
  const disabled = 'ga-disable-' + id;
  const analyticsPage = !document.currentScript?.hasAttribute('data-settings-only') &&
    ['www.thesmartysolution.com', 'thesmartysolution.com'].includes(location.hostname);
  let tagState = 'idle';
  let configured = false;
  window.__tssAnalyticsLoaded = false;
  let openedFromSettings = false;
  let choice;
  try { choice = localStorage.getItem(key); } catch (_) {}
  window[disabled] = true;

  function activateAnalytics() {
    if (!analyticsPage || tagState !== 'ready' || choice !== 'accepted') return;
    window[disabled] = false;
    if (!configured) {
      let referrer = '';
      try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch (_) {}
      window.gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
      window.gtag('js', new Date());
      window.gtag('config', id, {
        send_page_view: false,
        anonymize_ip: true,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: location.origin + location.pathname,
        page_referrer: referrer
      });
      window.gtag('event', 'page_view', {page_location: location.origin + location.pathname, page_referrer: referrer});
      configured = true;
    }
    window.__tssAnalyticsLoaded = true;
  }
  function loadAnalytics() {
    if (!analyticsPage || choice !== 'accepted') return;
    if (tagState === 'ready') { activateAnalytics(); return; }
    if (tagState === 'loading') return;
    tagState = 'loading';
    // The opt-in is already current, but event tracking remains disabled until the tag loads.
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    script.onload = () => { tagState = 'ready'; activateAnalytics(); };
    script.onerror = () => {
      tagState = 'idle';
      window[disabled] = true;
      window.__tssAnalyticsLoaded = false;
      script.remove();
    };
    document.head.append(script);
  }

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'tss-cookie-settings';
  settings.textContent = 'Cookie settings';
  const footer = document.querySelector('.footerbottom') || document.querySelector('footer.footer') || document.querySelector('footer');
  if (footer) footer.append(document.createTextNode(' · '), settings);
  else document.body.append(settings);
  const notice = document.createElement('section');
  notice.className = 'tss-consent';
  notice.id = 'tss-cookie-panel';
  notice.setAttribute('role', 'region');
  notice.setAttribute('aria-labelledby', 'tss-cookie-title');
  notice.hidden = true;
  notice.innerHTML = '<div class="tss-consent-inner"><div class="tss-consent-copy"><h2 id="tss-cookie-title">Your cookie choices</h2><p>Optional analytics cookies help us understand how the site is used. They stay off unless you accept. <a href="/privacy.html#website-cookies">Privacy notice</a></p><p class="tss-consent-current" role="status" hidden></p></div><div class="tss-consent-actions"><button type="button" class="tss-consent-accept">Accept analytics</button><button type="button" class="tss-consent-reject">Decline analytics</button><button type="button" class="tss-consent-close" hidden>Close</button></div></div>';
  const header = document.querySelector('header');
  if (header) header.after(notice);
  else document.body.prepend(notice);
  settings.setAttribute('aria-controls', notice.id);
  settings.setAttribute('aria-expanded', 'false');
  const status = notice.querySelector('.tss-consent-current');
  const closeButton = notice.querySelector('.tss-consent-close');
  const show = (manual) => {
    openedFromSettings = manual;
    notice.classList.toggle('tss-consent-settings-panel', manual);
    status.hidden = closeButton.hidden = !manual;
    status.textContent = choice === 'accepted' ? 'Current choice: allowed.' :
      choice === 'rejected' ? 'Current choice: off.' : 'Current choice: off until you accept.';
    notice.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
    if (manual) notice.querySelector('.tss-consent-accept').focus({ preventScroll: true });
  };
  const close = (focus) => {
    const restoreSettings = openedFromSettings;
    const hadFocus = notice.contains(document.activeElement);
    notice.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
    openedFromSettings = false;
    if (!focus) return;
    if (restoreSettings) settings.focus({ preventScroll: true });
    else if (hadFocus) {
      const next = document.querySelector('main, [role="main"]');
      if (next) {
        if (!next.hasAttribute('tabindex')) next.setAttribute('tabindex', '-1');
        next.focus({ preventScroll: true });
      }
    }
  };

  function apply(value, focus = true) {
    const withdrawing = value === 'rejected' && tagState !== 'idle';
    choice = value;
    window[disabled] = value !== 'accepted' || !analyticsPage || tagState !== 'ready';
    if (value === 'rejected') window.__tssAnalyticsLoaded = false;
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
  settings.addEventListener('click', () => notice.hidden || !openedFromSettings ? show(true) : close(true));
  notice.querySelector('.tss-consent-accept').addEventListener('click', () => apply('accepted'));
  notice.querySelector('.tss-consent-reject').addEventListener('click', () => apply('rejected'));
  notice.querySelector('.tss-consent-close').addEventListener('click', () => close(true));
  notice.addEventListener('keydown', e => { if (e.key === 'Escape' && openedFromSettings) close(true); });
  window.addEventListener('storage', e => {
    // A removed key or clear() withdraws the existing consent in other open tabs.
    if (e.key !== null && e.key !== key) return;
    const next = e.newValue === 'accepted' ? 'accepted' : 'rejected';
    if (choice === next) return;
    apply(next, false);
  });
  if (choice === 'accepted') loadAnalytics();
  else if (choice !== 'rejected') show(false);
})();
