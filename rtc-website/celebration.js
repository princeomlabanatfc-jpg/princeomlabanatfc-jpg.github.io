(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const story = document.querySelector('#about');
  const pictures = [...story.querySelectorAll('.ai')];
  const chapters = [...story.querySelectorAll('.ap')];
  const hero = document.querySelector('#hero');
  const watch = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('in-view', entry.isIntersecting);
      if (entry.target === story && entry.isIntersecting) scheduleHighlight();
      if (entry.isIntersecting) entry.target.classList.add('visited');
    }
  }, {threshold:[0,0.001]});
  document.querySelectorAll('main > section, .ribbon, .ap, footer').forEach(el => watch.observe(el));

  // Large sections can stay in view long after their heading has scrolled away.
  const accents = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('accent-visible', entry.intersectionRatio > 0);
    }
  }, {threshold:[0,.001]});
  document.querySelectorAll('.ribbon,.gt,.vdot,.tg3-ico,.lic,.faq-live-dot').forEach(el => accents.observe(el));

  // One lightweight particle layer per section, animated only in view.
  for (const host of document.querySelectorAll('#hero,#events,#cmpSec,#live,#tasting,#inquiry')) {
    const dust = document.createElement('div');
    dust.className = 'gold-dust';
    dust.setAttribute('aria-hidden','true');
    host.append(dust);
  }

  const marks = new IntersectionObserver(entries => {
    const rows = entries.filter(entry => entry.isIntersecting);
    rows.forEach(({target}, i) => {
      marks.unobserve(target);
      if (target.matches('.sti')) target.classList.add('visited-ring');
      else {
        target.querySelector('.cmp-yes').style.animationDelay = i * .1 + 's';
        target.classList.add('checked');
      }
    });
  }, {threshold:.35});
  document.querySelectorAll('#cmpSec tbody tr, #stats .sti').forEach(el => marks.observe(el));

  // Use the centre of the reading area below the sticky photo strip on small screens.
  let pending = false;
  function highlightChapter() {
    pending = false;
    const baseline = innerHeight * (innerWidth <= 768 ? .6 : .51);
    const current = chapters.findIndex(chapter => chapter.getBoundingClientRect().bottom > baseline);
    chapters.forEach((chapter,index) => chapter.classList.toggle('reading', index === current));
    pictures.forEach((picture,index) => picture.classList.toggle('ac', index === current || current === 3));
  }
  function scheduleHighlight() {
    if (!pending && story.classList.contains('in-view')) {
      pending = true;
      requestAnimationFrame(highlightChapter);
    }
  }
  addEventListener('scroll', scheduleHighlight, {passive:true});
  addEventListener('resize', scheduleHighlight);
  new ResizeObserver(scheduleHighlight).observe(story);

  let lookFrame = 0, lookX;
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduce.matches || document.body.classList.contains('motion-paused')) return;
    lookX = event.clientX;
    if (!lookFrame) lookFrame = requestAnimationFrame(() => {
      lookFrame = 0;
      hero.style.setProperty('--look', (lookX / innerWidth - .5) * 18 + 'px');
    });
  });
  hero.addEventListener('pointerleave', () => {
    cancelAnimationFrame(lookFrame);
    lookFrame = 0;
    hero.style.removeProperty('--look');
  });

  // Each sequence owns a single timer, including across tab switches and motion changes.
  function autoAdvance(element, delay, advance, blocked = () => false) {
    let visible = false;
    let timer;
    function reschedule() {
      clearTimeout(timer);
      if (!visible || document.hidden || reduce.matches || navigator.connection?.saveData ||
          document.body.classList.contains('motion-paused') || blocked()) return;
      timer = setTimeout(() => {
        if (!blocked()) advance();
        reschedule();
      },delay);
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .4;
      reschedule();
    },{threshold:.4}).observe(element);
    document.addEventListener('rtc-motion',reschedule);
    document.addEventListener('visibilitychange',reschedule);
    reduce.addEventListener('change',reschedule);
    navigator.connection?.addEventListener('change',reschedule);
    return reschedule;
  }

  // The FAQ index and the chat use the same HTML. Move answers only after indexing.
  const questions = document.querySelector('#faqList');
  const answers = document.createElement('div');
  answers.className = 'faq-answers';
  questions.after(answers);
  questions.querySelectorAll('.faq-a').forEach(answer => answers.append(answer));
  document.querySelectorAll('.faqc').forEach(button => button.setAttribute('aria-pressed', String(button.classList.contains('ac'))));

  const picker = document.querySelector('.package-picker');
  const packageDeck = document.querySelector('#packages .pgrid');
  const guests = document.getElementById('fG');
  const guestFormatter = new Intl.NumberFormat('en-IN');
  let estimateGuests = '';
  guests.addEventListener('input', () => { estimateGuests = guests.value; });
  window.addEventListener('pagehide', () => {
    estimateGuests = '';
    packageDeck.querySelectorAll('input,output').forEach(el => { el.value = ''; });
  });
  function setupEstimate(card) {
    const name = card.querySelector('.pkn').textContent.toLowerCase();
    const price = Number(card.querySelector('.pkp').textContent.replace(/\D/g, ''));
    const face = card.querySelector('.pkg-estimate');
    const heading = document.createElement('strong');
    heading.textContent = name;
    const rate = document.createElement('p');
    rate.textContent = '₹' + guestFormatter.format(price) + ' per plate';
    const label = document.createElement('label');
    label.textContent = 'How many guests?';
    const field = document.createElement('input');
    field.type = 'number';
    field.inputMode = 'numeric';
    field.min = '1';
    field.step = '1';
    field.placeholder = 'Guest count';
    label.append(field);
    const total = document.createElement('output');
    const note = document.createElement('p');
    note.textContent = 'An estimate based on the listed price. RTC confirms the final quote.';
    const back = document.createElement('button');
    back.type = 'button';
    back.textContent = 'View inclusions';
    face.append(heading,rate,label,total,note,back);
    function calculate() {
      const valid = Number.isSafeInteger(field.valueAsNumber * price) && field.valueAsNumber > 0 && field.validity.valid;
      estimateGuests = valid ? field.value : '';
      total.textContent = valid ? '₹' + guestFormatter.format(field.valueAsNumber * price) :
        field.value ? 'Enter a whole guest count' : 'Estimated total';
    }
    field.addEventListener('input',calculate);
    card.querySelector('[data-package]').addEventListener('click', () => {
      if (card.classList.contains('flipped') && estimateGuests) guests.value = estimateGuests;
    }, {capture:true});
    return () => {
      field.value = estimateGuests || guests.value;
      calculate();
    };
  }

  function createDeck(deck, packages = false) {
    const cards = [...deck.children];
    const count = cards.length;
    const wrap = n => (n % count + count) % count;
    const estimates = packages ? cards.map(setupEstimate) : [];
    const chips = packages ? cards.map((card,i) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.textContent = card.querySelector('.pkn').textContent.toLowerCase();
      chip.addEventListener('click', () => choose(i));
      picker.append(chip);
      return chip;
    }) : [];
    let index = packages ? 2 : 0;
    let drag;
    let suppressClick = false;
    let reading = false;
    const restartDeck = autoAdvance(deck, packages ? 7800 : 5600, () => choose(index+1), () =>
      drag || reading || cards[index].classList.contains('flipped') ||
      (packages ? deck.contains(document.activeElement) || picker.contains(document.activeElement) :
        cards[index].matches(':focus-visible')));
    deck.addEventListener('focusin', restartDeck);
    deck.addEventListener('focusout', () => requestAnimationFrame(restartDeck));
    if (packages) {
      picker.addEventListener('focusout', () => requestAnimationFrame(restartDeck));
      deck.addEventListener('pointerenter', event => {reading = event.pointerType === 'mouse'; restartDeck();});
      deck.addEventListener('pointerleave', () => {reading = false; restartDeck();});
    }

    function positionCards(offset = 0) {
      cards.forEach((card,i) => {
        let distance = wrap(i - index + Math.floor(count/2)) - Math.floor(count/2);
        distance -= offset;
        const size = Math.abs(distance);
        card.classList.toggle('nearby', size < 1.96);
        card.style.setProperty('--travel', distance * (packages ? 98 : 103) + '%');
        card.style.setProperty('--angle', distance * (packages ? 24 : 36) + 'deg');
        card.style.setProperty('--depth', String(Math.max(.62,1 - size * (packages ? .115 : .19))));
        card.style.setProperty('--light', String(Math.max(.4,1 - size * (packages ? .23 : .35))));
        card.style.zIndex = String(10 - Math.round(size * 3));
      });
    }
    function setDetails(card, open, interactive = false) {
      card.classList.toggle('flipped',open);
      if (packages) {
        const front = card.querySelector('.pkc');
        const back = card.querySelector('.pkg-estimate');
        if (open) estimates[cards.indexOf(card)]();
        front.inert = open;
        back.inert = !open;
        if (interactive) (open ? back : front).querySelector('button').focus({preventScroll:true});
      } else {
        card.setAttribute('aria-expanded',String(open));
        card.querySelector('.ff').setAttribute('aria-hidden',String(open));
        card.querySelector('.fb').setAttribute('aria-hidden',String(!open));
      }
    }
    function choose(next, focus = false) {
      index = wrap(next);
      cards.forEach((card,i) => {
        const active = i === index;
        const visible = active || wrap(i - index) === 1 || wrap(index - i) === 1;
        card.classList.toggle('centred',active);
        if (packages) {
          chips[i].setAttribute('aria-pressed',String(active));
          card.querySelector('.pkw-in').inert = !active;
        } else card.tabIndex = active ? 0 : -1;
        card.setAttribute('aria-hidden',String(!visible));
        if (!active) setDetails(card,false);
      });
      positionCards();
      restartDeck();
      if (focus) (packages ? cards[index].querySelector('.estimate-show') : cards[index]).focus({preventScroll:true});
    }
    cards.forEach((card,i) => {
      if (!packages) {
        card.setAttribute('role','button');
        card.setAttribute('aria-roledescription','occasion card');
        card.querySelector('img').draggable = false;
      }
      setDetails(card,false);
      card.addEventListener('click',event => {
        if (event.detail && suppressClick) return;
        if (index !== i) choose(i,event.detail === 0);
        else if (!packages || event.target.closest('.estimate-show,.pkg-estimate button') ||
            !card.classList.contains('flipped') && !event.target.closest('[data-package]')) {
          setDetails(card,!card.classList.contains('flipped'),packages);
        }
        restartDeck();
      });
    });
    deck.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        setDetails(cards[index],false,packages);
        restartDeck();
      }
      if (!packages && ['Enter',' '].includes(event.key)) {
        event.preventDefault();
        cards[index].click();
      }
    });
    deck.addEventListener('pointerdown', event => {
      if (event.target.closest('input') || event.button !== 0 || !event.isPrimary) return;
      suppressClick = false;
      drag = {x:event.clientX,id:event.pointerId,width:cards[index].offsetWidth};
      restartDeck();
    });
    deck.addEventListener('pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      const delta = drag.x - event.clientX;
      if (!suppressClick && Math.abs(delta) < 7) return;
      suppressClick = true;
      deck.setPointerCapture(event.pointerId);
      deck.classList.add('dragging');
      if (!reduce.matches) positionCards(Math.max(-1,Math.min(1,delta/drag.width)));
    });
    function release(event) {
      if (event.pointerId !== drag?.id) return;
      const delta = drag.x - event.clientX;
      drag = null;
      deck.classList.remove('dragging');
      restartDeck();
      if (!suppressClick) return;
      const move = event.type === 'pointerup' && Math.abs(delta) > 34;
      choose(index + (move ? Math.sign(delta) : 0),cards[index].matches(':focus-visible'));
    }
    deck.addEventListener('pointerup', release);
    deck.addEventListener('pointercancel', release);
    // Touch starts with implicit capture on a child, then transfers to the deck.
    deck.addEventListener('lostpointercapture', event => {
      if (event.target === deck) release(event);
    });
    deck.addEventListener('pointerleave', () => {
      if (drag && !suppressClick) {
        drag = null;
        restartDeck();
      }
    });
    deck.classList.add('ready');
    choose(index);

    let wheelDistance = 0;
    let lastWheel = 0;
    let lastMove = -Infinity;
    deck.addEventListener('wheel', event => {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 160) wheelDistance = 0;
      lastWheel = now;
      if (now - lastMove < 800) return;
      wheelDistance += event.deltaX * (event.deltaMode === 1 ? 16 : 1);
      if (Math.abs(wheelDistance) >= 36) {
        choose(index+Math.sign(wheelDistance));
        lastMove = now;
        wheelDistance = 0;
      }
    },{passive:false});

    return step => choose(index+step,deck.contains(document.activeElement));
  }
  const deck = document.querySelector('#events .eg');
  const browseEvent = createDeck(deck);
  const browsePackage = createDeck(packageDeck,true);

  const counter = document.querySelector('.counter-view');
  const frames = [...counter.querySelectorAll('.counter-frame')];
  const small = matchMedia('(max-width: 680px)');
  const singles = [...counter.querySelectorAll('img')];
  let photo = 0;

  function showCounter(step) {
    const slides = small.matches ? singles : frames;
    photo = (photo + step + slides.length) % slides.length;
    const active = slides[photo];
    for (const frame of frames) {
      const current = frame.contains(active);
      frame.classList.toggle('active',current);
      frame.setAttribute('aria-hidden',String(!current));
    }
    for (const image of singles) {
      image.classList.toggle('show', image === active);
      image.setAttribute('aria-hidden',String(!active.contains(image)));
    }
  }
  showCounter(0);
  const restartCounter = autoAdvance(counter, 3300, () => showCounter(1));
  small.addEventListener('change', () => {
    photo = 0;
    showCounter(0);
    restartCounter();
  });

  // Native vertical scrolling takes priority over horizontal gestures.
  function swipable(element, advance) {
    let origin;
    element.addEventListener('touchstart', event => {
      origin = event.touches.length === 1 ? event.touches[0] : null;
    },{passive:true});
    element.addEventListener('touchcancel', () => { origin = null; });
    element.addEventListener('touchend', event => {
      if (!origin) return;
      const end = event.changedTouches[0];
      const dx = origin.clientX - end.clientX;
      const dy = origin.clientY - end.clientY;
      if (Math.abs(dx) > Math.max(40, Math.abs(dy)*1.5)) advance(Math.sign(dx));
      origin = null;
    },{passive:true});
  }
  const browseHero = step => hero.dispatchEvent(new CustomEvent('rtc-browse',{detail:step}));
  const browseCounter = step => { showCounter(step); restartCounter(); };
  swipable(hero,browseHero);
  swipable(counter,browseCounter);

  document.addEventListener('keydown',event => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey ||
        !['ArrowLeft','ArrowRight'].includes(event.key) ||
        event.target.closest('input,textarea,select,video,[contenteditable],dialog,.cwin,.film-rail') ||
        document.querySelector('#mm.op, .cwin.op')) return;
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const isReading = element => {
      const rect = element.getBoundingClientRect();
      const visible = Math.min(innerHeight,rect.bottom) - Math.max(76,rect.top);
      return visible > .48 * Math.min(rect.height,innerHeight);
    };
    if (isReading(deck)) browseEvent(step);
    else if (isReading(packageDeck)) browsePackage(step);
    else if (isReading(counter)) browseCounter(step);
    else if (isReading(hero)) browseHero(step);
    else return;
    event.preventDefault();
  });
})();
