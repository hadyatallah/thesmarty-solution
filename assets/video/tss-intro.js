(() => {
  const stage = document.querySelector('[data-tss-intro]');
  const playButton = stage?.querySelector('.tss-intro-play');
  const status = stage?.parentElement.querySelector('.tss-intro-status');
  if (!stage || !playButton || !status) return;
  const mediaDirectory = new URL('./', document.currentScript.src);
  const formats = [
    ['tss-homepage.webm', 'video/webm'],
    ['tss-homepage.mp4', 'video/mp4']
  ];
  playButton.hidden = false;

  playButton.addEventListener('click', () => {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.tabIndex = 0;
    video.setAttribute('aria-label', 'The Smarty Solution introduction video');
    let loading = true;
    let sourceErrors = 0;
    let observer;
    const failed = () => {
      if (!stage.contains(video)) return;
      observer?.disconnect();
      video.remove();
      stage.classList.remove('is-playing');
      playButton.hidden = false;
      status.textContent = 'The video could not load. Try playing it again.';
      playButton.focus({preventScroll:true});
    };
    for (const [name, type] of formats) {
      const source = document.createElement('source');
      source.src = new URL(name, mediaDirectory).href;
      source.type = type;
      source.addEventListener('error', () => {
        if (++sourceErrors === formats.length) failed();
      });
      video.append(source);
    }
    video.addEventListener('error', failed);
    video.addEventListener('playing', () => {
      loading = false;
      stage.classList.add('is-playing');
      status.textContent = '';
    }, {once:true});
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (!loading && !entry.isIntersecting && !video.paused) video.pause();
      });
      observer.observe(stage);
    }
    playButton.hidden = true;
    status.textContent = 'Loading video…';
    stage.append(video);
    video.focus({preventScroll:true});
    video.play().catch(error => {
      if (error.name === 'NotSupportedError') failed();
      else if (stage.contains(video)) {
        loading = false;
        stage.classList.add('is-playing');
        status.textContent = 'Use the video controls to start playback.';
      }
    });
  });
})();
