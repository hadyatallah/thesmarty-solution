(() => {
  const stage = document.querySelector('[data-tss-intro]');
  const button = stage?.querySelector('.tss-intro-play');
  const status = stage?.parentElement.querySelector('.tss-intro-status');
  if (!stage || !button || !status) return;
  const dir = new URL('./', document.currentScript.src);
  const compact = new URL('tss-homepage-compact.mp4', dir);
  const webm = new URL('tss-homepage.webm', dir);
  button.hidden = false;

  button.addEventListener('click', () => {
    const video = document.createElement('video');
    const backup = new AbortController();
    let mode = 'native';
    let startup;
    let objectUrl;
    let observer;
    video.controls = true;
    video.playsInline = true;
    video.tabIndex = 0;
    video.setAttribute('aria-label', 'The Smarty Solution introduction video');

    const fail = () => {
      if (mode === 'failed') return;
      mode = 'failed';
      clearTimeout(startup);
      backup.abort();
      observer?.disconnect();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      video.remove();
      stage.classList.remove('is-playing');
      button.hidden = false;
      status.replaceChildren('Could not load the video. ');
      const link = document.createElement('a');
      link.href = compact.href;
      link.textContent = 'Open the MP4 directly';
      status.append(link, '.');
      button.focus({ preventScroll: true });
    };

    const reveal = () => {
      stage.classList.add('is-playing');
      status.textContent = '';
    };

    const attemptPlay = () => {
      video.play().catch(error => {
        if (error.name === 'NotAllowedError') {
          if (video.readyState >= 2) reveal();
          status.textContent = 'Press play in the video controls to start.';
        } else if (error.name !== 'AbortError') {
          if (mode === 'native') void useBackup();
          else if (mode === 'backup') fail();
        }
      });
    };

    async function useBackup() {
      if (mode !== 'native') return;
      mode = 'fetching';
      clearTimeout(startup);
      video.pause();
      video.replaceChildren();
      video.load();
      status.textContent = 'Loading a backup copy…';
      startup = setTimeout(fail, 18000);
      try {
        // A normal download also works on connections that drop media range requests.
        const response = await fetch(compact, { signal: backup.signal });
        if (!response.ok || !response.headers.get('content-type')?.startsWith('video/mp4')) {
          throw new Error('Video response unavailable');
        }
        const data = await response.blob();
        if (mode !== 'fetching' || !data.size) return;
        objectUrl = URL.createObjectURL(data);
        mode = 'backup';
        video.src = objectUrl;
        attemptPlay();
      } catch {
        fail();
      }
    }

    video.addEventListener('playing', () => {
      clearTimeout(startup);
      reveal();
    });
    video.addEventListener('loadeddata', () => {
      clearTimeout(startup);
      reveal();
    });
    video.addEventListener('error', () => {
      if (mode === 'native') void useBackup();
      else if (mode === 'backup') fail();
    });
    let errors = 0;
    for (const [url, type] of [[compact, 'video/mp4'], [webm, 'video/webm']]) {
      const source = document.createElement('source');
      source.src = url.href;
      source.type = type;
      source.addEventListener('error', () => {
        if (++errors === 2) void useBackup();
      });
      video.append(source);
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting && video.readyState >= 2 && !video.paused) video.pause();
      });
      observer.observe(stage);
    }
    button.hidden = true;
    status.textContent = 'Loading video…';
    stage.append(video);
    video.focus({ preventScroll: true });
    startup = setTimeout(useBackup, 9000);
    attemptPlay();
  });
})();
