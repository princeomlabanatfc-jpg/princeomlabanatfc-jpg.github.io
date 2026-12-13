(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  // Retire credentials created by earlier browser-only accounts on this device.
  try {
    localStorage.removeItem('rtcSession');
    localStorage.removeItem('rtcUsers');
  } catch {}
  const draft = document.getElementById('event-review');
  document.getElementById('copy-review').addEventListener('click', async () => {
    const status = document.getElementById('copy-status');
    if (!draft.value.trim()) { draft.focus(); status.textContent = 'Enter your review first.'; return; }
    try {
      await navigator.clipboard.writeText(draft.value.trim());
      status.textContent = 'Copied. Open Google, choose your stars and paste your review.';
    } catch { draft.select(); status.textContent = 'Your review is selected. Use Copy on your device.'; }
  });
  const photos = [...document.querySelectorAll('.hero-photo')];
  const toggle = document.querySelector('.hero-toggle');
  let photoIndex = 0;
  let heroVisible = false;
  let timer;
  let revision = 0;
  function schedulePhoto() {
    clearTimeout(timer);
    const ticket = ++revision;
    toggle.hidden = motion.matches;
    if (motion.matches || navigator.connection?.saveData || document.body.classList.contains('motion-paused') ||
        !heroVisible || document.hidden || document.body.classList.contains("rangoli")) return;
    timer = setTimeout(() => changePhoto(photoIndex + 1, ticket), 4600);
  }
  async function changePhoto(target, ticket) {
    const index = (target + photos.length) % photos.length;
    const next = photos[index];
    if (!next.srcset && !next.src) {
      if (next.dataset.mobile && matchMedia('(max-width: 600px)').matches) {
        next.addEventListener('error', () => { next.srcset = next.dataset.srcset; }, {once:true});
        next.src = next.dataset.mobile;
      } else next.srcset = next.dataset.srcset;
    }
    try { await next.decode(); } catch {
      if (ticket === revision) schedulePhoto();
      return;
    }
    if (ticket !== revision) return;
    photos[photoIndex].classList.remove('active');
    next.classList.add('active');
    photoIndex = index;
    schedulePhoto();
  }
  toggle.addEventListener('click', () => {
    const paused = document.body.classList.toggle('motion-paused');
    toggle.textContent = paused ? 'Resume animations' : 'Pause animations';
    document.dispatchEvent(new Event('rtc-motion'));
    schedulePhoto();
  });
  const hero = document.getElementById('hero');
  hero.addEventListener('rtc-browse', e => changePhoto(photoIndex + e.detail, ++revision));
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    schedulePhoto();
  }).observe(hero);
  document.addEventListener('visibilitychange', schedulePhoto);
  document.addEventListener('rtc-served', () => {
    if (document.body.classList.contains('rangoli') && photoIndex !== 0) {
      photos[photoIndex].classList.remove('active');
      photoIndex = 0;
      photos[0].classList.add('active');
    }
    schedulePhoto();
  });
  motion.addEventListener('change', schedulePhoto);
  navigator.connection?.addEventListener('change', schedulePhoto);

  const tracks = '.mg,.lg,.tg3-grid,.cg,.mts,.faq-cats,.faq-list';
  for (const track of document.querySelectorAll(tracks)) {
    const compact = track.matches('.mts,.faq-cats,.faq-list');
    track.classList.add(compact ? 'chip-track' : 'card-track');
    let drag = null;
    let suppressClick = false;
    track.addEventListener('pointerdown', e => {
      suppressClick = false;
      if (e.pointerType === 'mouse' && e.button === 0) drag = {x:e.clientX, left:track.scrollLeft};
    });
    track.addEventListener('pointermove', e => {
      if (!drag || !e.buttons) { drag = null; return; }
      const dx = e.clientX - drag.x;
      if (!suppressClick && Math.abs(dx) < 6) return;
      suppressClick = true;
      track.setPointerCapture(e.pointerId);
      track.style.scrollSnapType = 'none';
      track.scrollLeft = drag.left - dx;
    });
    const finishDrag = () => { drag = null; track.style.scrollSnapType = ''; };
    track.addEventListener('pointerup', finishDrag);
    track.addEventListener('pointercancel', finishDrag);
    track.addEventListener('click', e => {
      if (suppressClick) { suppressClick = false; e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    track.addEventListener('keydown', event => {
      if (track.id === 'faqList' && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
        event.preventDefault();
        const choices = [...track.querySelectorAll('.faq-item:not(.faq-hidden) .faq-q')];
        const current = choices.indexOf(event.target);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length-1 :
          Math.max(0,Math.min(choices.length-1,current+(event.key==='ArrowRight'?1:-1)));
        choices[next]?.focus({preventScroll:true});
        choices[next]?.scrollIntoView({block:'nearest', inline:'center', behavior:motion.matches?'instant':'smooth'});
        return;
      }
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const amount = (track.firstElementChild?.offsetWidth || track.clientWidth) + parseFloat(getComputedStyle(track).columnGap);
      track.scrollBy({left:event.key === 'ArrowRight' ? amount : -amount, behavior:motion.matches ? 'instant' : 'smooth'});
    });
    track.tabIndex = 0;
    track.setAttribute('role', 'group');
    if (!track.hasAttribute('aria-label')) {
      const label = track.matches('.faq-cats') ? 'Question categories' :
        track.matches('.faq-list') ? 'Frequently asked questions' :
        track.matches('.mg') ? 'Menu selections' : track.closest('section').querySelector('h2').textContent;
      track.setAttribute('aria-label', label);
    }
  }
})();

(() => {
  const rail = document.querySelector('.film-rail');
  const cards = [...rail.querySelectorAll('.event-film')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function move(direction) {
    const left = rail.getBoundingClientRect().left;
    const offsets = cards.map(card => card.getBoundingClientRect().left - left);
    const delta = direction > 0 ? offsets.find(x => x > 3) : offsets.reverse().find(x => x < -3);
    if (delta !== undefined) rail.scrollBy({left:delta, behavior:reduceMotion.matches ? 'instant' : 'smooth'});
  }
  // Swipe natively on touch. Drag only from the film caption or gutter on desktop.
  let dragStart;
  rail.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button,video')) return;
    dragStart = e.clientX;
    rail.setPointerCapture(e.pointerId);
  });
  rail.addEventListener('pointerup', e => {
    if (dragStart != null && Math.abs(e.clientX - dragStart) > 24) move(Math.sign(dragStart - e.clientX));
    dragStart = null;
  });
  rail.addEventListener('pointercancel', () => { dragStart = null; });
  rail.addEventListener('keydown', event => {
    if (event.target !== rail || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
  const videos = cards.map(card => card.querySelector('video'));
  const connection = navigator.connection;
  const limitedBandwidth = connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType)
    || (connection?.downlink > 0 && connection.downlink < 1.5);
  if (limitedBandwidth) {
    for (const video of videos) {
      const src = video.getAttribute('src');
      video.src = src.replace('media/events/', 'media/events/lite/');
      video.addEventListener('error', () => { video.src = src; }, {once:true});
    }
  }
  const soundDialog = document.getElementById('event-sound-choice');
  // Ask once on entering the film gallery on each page load. Always start muted.
  let eventSound = false;
  let promptPending = true;
  const settings = document.querySelector(".sound-settings");
  const policyMuted = new WeakSet();
  function rememberSound(enabled) {
    promptPending = false;
    eventSound = enabled;
    settings.textContent = enabled ? 'Sound on' : 'Sound off';
  }
  function chooseSound(enabled) {
    rememberSound(enabled);
    videos.forEach(video => { video.muted = !enabled; });
    if (typeof soundDialog.close === 'function') soundDialog.close();
    else soundDialog.removeAttribute('open');
    selectFilm();
  }
  videos.forEach(video => { video.muted = !eventSound; });
  function askSound() {
    promptPending = false;
    if (soundDialog.open) return;
    if (typeof soundDialog.showModal === 'function') soundDialog.showModal();
    else soundDialog.setAttribute('open', '');
  }
  soundDialog.querySelectorAll('[data-sound]').forEach(button => {
    button.addEventListener('click', () => chooseSound(button.dataset.sound === 'on'));
  });
  soundDialog.addEventListener('cancel', event => { event.preventDefault(); chooseSound(false); });
  settings.addEventListener('click', askSound);
  // Let anchor navigation and form validation finish before asking for sound.
  let promptTimer;
  let inView = false;
  let near = false;
  let current = null;
  let userPaused = null;
  let generation = 0;
  let settleTimer;
  // Keep all native play controls available. Only warm the next film.
  let prepared = null;
  function release(video) {
    if (!video || video === current || video === prepared) return;
    video.preload = 'none';
    video.load();
  }
  function prepareNext() {
    const index = current ? videos.indexOf(current) + 1 : 0;
    const upcoming = near && !document.hidden && !navigator.connection?.saveData
      ? videos[index] : null;
    if (upcoming === prepared) {
      if (prepared && current && !limitedBandwidth && !current.paused &&
          current.duration - current.currentTime < 6 && prepared.preload !== 'auto') prepared.preload = 'auto';
      return;
    }
    const old = prepared;
    prepared = upcoming;
    release(old);
    if (prepared && prepared.paused) prepared.preload = 'metadata';
  }
  function activate(video) {
    const old = current;
    current = video;
    ++generation;
    if (old && old !== video) {
      old.pause();
      release(old);
    }
    prepareNext();
  }
  function selectedVideo() {
    const left = rail.getBoundingClientRect().left;
    return videos.reduce((best, video) => Math.abs(video.getBoundingClientRect().left-left)
      < Math.abs(best.getBoundingClientRect().left-left) ? video : best);
  }
  function start(video) {
    activate(video);
    const token = generation;
    policyMuted.delete(video);
    video.muted = !eventSound;
    video.play().catch(error => {
      if (error.name !== 'NotAllowedError' || generation !== token || video.muted) return;
      policyMuted.add(video);
      video.muted = true;
      video.play().catch(() => {});
    });
  }
  function selectFilm(fromScroll = false) {
    if (!inView || document.hidden) {
      if (current) activate(null);
      return;
    }
    if (promptPending || soundDialog.open || reduceMotion.matches || (current && !fromScroll)) return;
    const video = selectedVideo();
    if (video === current || video === userPaused) return;
    userPaused = null;
    start(video);
  }
  videos.forEach((video, index) => {
    const card = cards[index];
    video.addEventListener('timeupdate', () => {
      if (current === video && current.duration - current.currentTime < 6) prepareNext();
    });
    const playButton = document.createElement('button');
    playButton.type = 'button';
    playButton.className = 'film-play';
    playButton.textContent = 'Play';
    playButton.setAttribute('aria-label', 'Play event film ' + (index + 1));
    card.insertBefore(playButton, video);
    video.addEventListener('volumechange', () => {
      if (video !== current || (video.muted && policyMuted.has(video))) return;
      policyMuted.delete(video);
      if (eventSound === video.muted) rememberSound(!video.muted);
    });
    playButton.addEventListener('click', () => {
      if (promptPending) { askSound(); return; }
      clearTimeout(settleTimer);
      userPaused = null;
      start(video);
    });
    video.addEventListener('play', () => { playButton.hidden = !video.paused; });
    for (const event of ['pause','emptied','ended']) {
      video.addEventListener(event, () => { playButton.hidden = !video.paused; });
    }
    video.addEventListener('pause', () => {
      if (current === video && video.paused && !video.ended) userPaused = video;
    });
    video.addEventListener('play', () => {
      if (video.paused) return;
      clearTimeout(settleTimer);
      if (current !== video) {
        video.muted = !eventSound;
        activate(video);
      }
      userPaused = null;
    });
    video.addEventListener('ended', () => {
      const following = videos[index + 1];
      if (reduceMotion.matches || current !== video || !following || document.hidden || !inView) return;
      const box = following.getBoundingClientRect();
      const viewport = rail.getBoundingClientRect();
      if (box.left < viewport.left || box.right > viewport.right + 1) {
        rail.scrollBy({left:box.left - viewport.left, behavior:'instant'});
      }
      start(following);
    });
  });
  rail.addEventListener('scroll', () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => selectFilm(true), 150);
  }, {passive:true});
  function schedulePrompt() {
    clearTimeout(promptTimer);
    if (inView && promptPending && !document.hidden) {
      promptTimer = setTimeout(() => {
        if (inView && promptPending && !document.hidden) askSound();
      }, 300);
    }
  }
  new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    inView = entry.isIntersecting && entry.intersectionRatio >= .25;
    schedulePrompt();
    selectFilm();
  }, {threshold:0.25}).observe(rail);
  new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting;
    prepareNext();
  }, {rootMargin:'350px 0px'}).observe(rail);
  document.addEventListener('visibilitychange', () => { schedulePrompt(); selectFilm(); prepareNext(); });
  // Observe individual cards so a jump or filter change immediately promotes its photos.
  const mediaObserver = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      if (target.dataset.photo) {
        const picture = document.createElement('picture');
        picture.className = 'section-photo';
        const compact = document.createElement('source');
        compact.type = 'image/avif';
        compact.srcset = target.dataset.photo.replace(/\.webp$/, '.avif');
        if (target.closest('#about')) {
          const phone = document.createElement('source');
          phone.type = 'image/avif';
          phone.media = '(max-width: 600px)';
          phone.srcset = target.dataset.photo.replace('.webp', '-mobile.avif');
          picture.append(phone);
        }
        picture.append(compact);
        target.replaceWith(picture);
        picture.append(target);
        target.src = target.dataset.photo;
        target.removeAttribute('data-photo');
      } else if (target.dataset.poster) {
        target.poster = target.dataset.poster;
        target.removeAttribute('data-poster');
      }
      mediaObserver.unobserve(target);
    }
  }, {rootMargin:'420px 0px', scrollMargin:'0px 320px'});
  function observeMedia(container) {
    container.querySelectorAll('img[data-photo],video[data-poster]').forEach(el => mediaObserver.observe(el));
  }
  const menu = document.getElementById('mGrid');
  menu.addEventListener('menu-replacing', () => {
    menu.querySelectorAll('img[data-photo]').forEach(el => mediaObserver.unobserve(el));
  });
  menu.addEventListener('menu-rendered', () => observeMedia(menu));
  observeMedia(document);

})();
