/* RTC Hinglish host. The intro grants the initial choice. Subsequent film
   volume changes never enable narration. No form content leaves this page. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const button = $('#voice-guide'), player = $('#host-audio');
  const body = document.body;
  const review = $('#inquiry-review'), notes = $('#fM'), form = $('#fInner');
  const sections = ['hero','events','cmpSec','packages','menu','live','chef','tasting','guarantee','custom','faq','customer-review'].map(id => document.getElementById(id));
  const films = [...document.querySelectorAll('#rtc-films video')];
  const delays = {hero:0,menu:2500,estimate:1200,tasting:2500,start:1500,review:500};
  const welcome = 'media/welcome.mp3?v=host18';
  // Buffer the small greeting while the lawn is visible. Playback requires the choice.
  const entry = $('#rtc-entry');
  function primeGreeting() {
    if (!entry.open || current || player.getAttribute('src') === welcome) return;
    player.preload = 'auto';
    player.src = welcome;
  }
  const heard = new Set(), compared = new Set();
  let lastInput = performance.now(), visibleSince = document.hidden ? 0 : lastInput;
  let visibleMs = 0, helpUsed = false, area = '', lastSpoken = -Infinity;
  const helper = id => id === 'active' || id === 'idle';
  const eligible = new Set(['packages','menu','live','custom','tasting','events','cmpSec','chef','guarantee']);
  let manualAfter = 0;
  function activity() {
    lastInput = performance.now();
    if (current === 'idle') stop();
  }
  function packageIntent(e) {
    const item = e.target.closest('.package-picker button,#packages .pkw');
    if (item && e.isTrusted) {
      const label = item.querySelector('.pkn') || item;
      compared.add(label.textContent.trim().toLowerCase());
    }
  }
  document.addEventListener('click',packageIntent,true);
  for (const event of ['pointerdown','pointermove','keydown','wheel','touchmove','input']) {
    document.addEventListener(event,activity,{passive:true,capture:true});
  }
  document.addEventListener('visibilitychange',()=>{
    const now = performance.now();
    if (document.hidden) {
      if (visibleSince) visibleMs += now-visibleSince;
      visibleSince = 0;
    } else { visibleSince = now; activity(); }
  });
  function help() {
    if (document.hidden || !document.hasFocus() || !enabled || helpUsed || current || pending) return;
    const id = target(), now = performance.now();
    if (!eligible.has(id) || !heard.has(id) || now-lastSpoken < 20000) return;
    const quiet = now-lastInput;
    const total = visibleMs + (visibleSince ? now-visibleSince : 0);
    if (total >= 90000 && compared.size >= 2 && id === 'packages' && quiet >= 3500 && quiet < 14000) {
      speak('active');
    } else if (quiet >= 60000) speak('idle');
  }
  setInterval(help,1000);
  const preview = location.protocol === 'file:' || new URLSearchParams(location.search).has('preview');
  let enabled = false, current = '', pending = '', timer, ticket = 0, frame = 0, blocked = false;
  let saved;
  try { if (!preview) saved = sessionStorage.getItem('rtc-hindi-host'); } catch {}
  enabled = saved ? saved === 'on' : !preview && body.dataset.rtcSound === 'on';

  function paint() {
    button.setAttribute('aria-pressed',String(enabled));
    button.querySelector('span').textContent = blocked ? 'Tap for voice' : enabled ? 'Voice on' : 'Voice off';
    button.title = enabled ? 'Turn off Hinglish voice guide' : 'Turn on Hinglish voice guide';
    button.setAttribute('aria-label',button.title);
    button.toggleAttribute('data-speaking', Boolean(current && !player.paused));
  }
  function cancelWait() {
    clearTimeout(timer);
    pending = '';
  }
  function stop() {
    ++ticket;
    cancelWait();
    current = '';
    player.pause();
    paint();
  }
  function choice(value) {
    stop();
    enabled = value;
    blocked = false;
    try { if (!preview) sessionStorage.setItem('rtc-hindi-host',enabled?'on':'off'); } catch {}
    paint();
    if (enabled) schedule();
  }
  function target() {
    // The lawn zoom is part of the greeting, so it needn't finish before speech.
    if (enabled && !document.hidden && body.classList.contains('rangoli') &&
        entry.classList.contains('leaving') && scrollY <= 32) return 'hero';
    if (!enabled || document.hidden || body.matches('.rangoli,.rangoli-loading,.rtc-choosing') ||
        $('dialog[open],#mm.op,#cwin.op,#rtc-invite:not([hidden])') ||
        films.some(film => !film.paused && !film.ended)) return '';
    const top = $('#nav').getBoundingClientRect().bottom;
    const bottom = innerHeight - ($('#mobCTA')?.offsetHeight || 0);
    const center = top + (bottom-top)*.48;
    const amount = r => Math.max(0, Math.min(bottom,r.bottom) - Math.max(top,r.top));
    if (!review.hidden) {
      const box = review.getBoundingClientRect();
      if (amount(box) >= Math.min(box.height*.55, (bottom-top)*.42)) return 'review';
    }
    const active = document.activeElement;
    if (active?.matches('input,textarea,select,[contenteditable=true]')) {
      const bounds = active.getBoundingClientRect();
      if (amount(bounds) > 0) return '';
    }
    if (!form.hidden) {
      const box = form.getBoundingClientRect();
      const field = notes.getBoundingClientRect();
      const first = $('#fN').getBoundingClientRect();
      if (amount(box) >= Math.min(bottom-top,box.height)*.35) {
        if (amount(first)>18 && !$('#fN').value && (!heard.has('start') || current === 'start')) return 'start';
        if (!notes.value.trim() && amount(field) >= field.height*.55 &&
            (!heard.has('start') || performance.now()>manualAfter)) return 'form';
      }
    }
    for (const section of sections) {
      const box = section.getBoundingClientRect();
      if (box.top > center || box.bottom < center || amount(box) < Math.min(bottom-top,box.height)*.52) continue;
      if (section.id === 'packages') {
        const card = section.querySelector('.centred.flipped');
        if (card) {
          const field = card.querySelector('.pkg-estimate input');
          return !field.value && amount(field.getBoundingClientRect()) > 15 ? 'estimate' : '';
        }
      }
      if (section.id === 'menu' && $('#dish-search').value.trim()) return '';
      if (section.id === 'faq' && section.querySelector('.faq-item.open')) return '';
      if (section.id === 'customer-review' && $('#event-review').value.trim()) return '';
      return section.id;
    }
    return '';
  }
  async function speak(id) {
    const where = target();
    if (!where || (!helper(id) && where !== id)) return;
    stop();
    const seq = ticket;
    area = where;
    current = id;
    const src = id === 'hero' ? welcome : 'media/guide/'+id+'.mp3';
    if (player.getAttribute('src') !== src) player.src = src;
    else if (player.currentTime) player.currentTime = 0;
    try {
      await player.play();
      if (ticket !== seq) return;
      if (target() !== area) {stop();return;}
      heard.add(id);
      lastSpoken = performance.now();
      if (helper(id)) helpUsed = true;
      if (id === 'start') manualAfter = lastSpoken + 15000;
      if (id === 'form' || id === 'review') heard.add('start');
      if (id === 'estimate') heard.add('packages');
      if (id === 'review') heard.add('form');
      paint();
    } catch (error) {
      if (seq !== ticket || error.name === 'AbortError') return;
      stop();
      enabled = false;
      blocked = true;
      paint();
    }
  }
  function check() {
    frame = 0;
    const id = target();
    if (current && id !== area) stop();
    if (pending && id !== pending) cancelWait();
    if (!id || current || pending || heard.has(id)) return;
    pending = id;
    timer = setTimeout(() => {
      pending = '';
      if (target() === id && !heard.has(id)) speak(id);
    }, delays[id] ?? 3000);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(check);
  }
  function moved() {
    activity();
    cancelWait();
    schedule();
  }
  button.addEventListener('click', () => {
    const retry = blocked;
    choice(!enabled);
    if (enabled) {
      const here = target();
      if (here) heard.delete(here);
      if (here === 'hero' || (retry && here)) speak(here);
    }
  });
  document.addEventListener('rtc-guide-choice',e => {
    choice(e.detail === 'on');
    if (enabled && target() === 'hero') speak('hero');
  });
  document.addEventListener('rtc-inquiry-ready',() => {
    stop();
    heard.add('form');
    heard.add('start');
    heard.delete('review');
    schedule();
  });
  $('#edit-inquiry').addEventListener('click',stop);
  $('#inquiry-whatsapp').addEventListener('click',stop);
  player.addEventListener('ended',stop);
  for (const film of films) {
    film.addEventListener('play',stop);
    film.addEventListener('pause',schedule);
  }
  for (const event of ['resize','scroll','hashchange']) window.addEventListener(event,moved,{passive:true});
  for (const event of ['input','focusin','focusout','rtc-served','click','change']) {
    document.addEventListener(event,schedule);
  }
  document.addEventListener('visibilitychange',()=>document.hidden ? stop() : schedule());
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',schedule);
  // Changes made by the animated intro, chat, card flips and mobile menu.
  const watch = new MutationObserver(schedule);
  for (const el of [body, $('#rtc-invite'), $('#mm'), $('#cwin'), review, ...document.querySelectorAll('#packages .pkw')]) {
    if (el) watch.observe(el,{attributes:true,attributeFilter:['hidden','class','open']});
  }
  window.addEventListener('blur',()=>{ if (helper(current)) stop() });
  window.addEventListener('focus',activity);
  new MutationObserver(primeGreeting).observe(entry, {attributes:true,attributeFilter:['open']});
  primeGreeting();
  paint();
  schedule();
})();
