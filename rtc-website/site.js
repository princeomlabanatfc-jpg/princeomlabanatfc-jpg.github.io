document.getElementById('copyright-year').textContent = new Date().getFullYear();

/* ═══ SHOW SCROLL ARROW ON MOBILE ═══ */
(function(){
  function checkArrow(){
    var arrow=document.getElementById('lsScrollArrow');
    if(!arrow)return;
    if(window.innerWidth<=640){arrow.classList.add('show');}
    else{arrow.classList.remove('show');}
  }
  checkArrow();
  window.addEventListener('resize',checkArrow);
})();




'use strict';
/* ═══════════════════════════════════════
   MENU DATA
═══════════════════════════════════════ */
const MD={
  bev:[{n:'Fresh Juices (20+ Varieties)',img:'images/menu/fresh-juices-20-varieties.webp',d:'Orange, Pineapple, Watermelon, Mango, Pomegranate + 15 more',c:'Beverages',i:'🥤'},{n:'Traditional Indian Drinks',img:'images/menu/traditional-indian-drinks.webp',d:'Lassi, Chaas, Thandai, Aam Panna, Jaljeera',c:'Beverages',i:'🥛'},{n:'Premium Mocktails (40+)',img:'images/menu/premium-mocktails-40.webp',d:'Virgin Mojito, Blue Lagoon, Passion Fruit + more',c:'Beverages',i:'🍹'},{n:'Cold Coffee & Shakes',img:'images/menu/cold-coffee-shakes.webp',d:'Chocolate, Vanilla, Hazelnut, Caramel, Oreo',c:'Beverages',i:'☕'}],
  soup:[{n:'Classic Indian Soups',img:'images/menu/classic-indian-soups.webp',d:'Tomato, Sweet Corn, Manchow, Hot & Sour, Coriander',c:'Soups',i:'🥣'},{n:'Cream Soups',img:'images/menu/cream-soups.webp',d:'Mushroom, Broccoli, Spinach, Almond, Pumpkin',c:'Soups',i:'🍲'},{n:'Asian & Continental Soups',img:'images/menu/asian-continental-soups.webp',d:'Thai Coconut, Minestrone, Schezwan Noodle, Dal Shorba',c:'Soups',i:'🥘'}],
  start:[{n:'Paneer Tikka',img:'images/menu/paneer-tikka.webp',d:'Smoky tandoor-grilled cottage cheese with mint chutney',c:'Starters',i:'🔥'},{n:'Hara Bhara Kabab',img:'images/menu/hara-bhara-kabab.webp',d:'Fresh spinach & green pea patties, crispy and flavourful',c:'Starters',i:'🌿'},{n:'Chaat Counter',img:'images/menu/chaat-counter.webp',d:'Dahi puri, pani puri, bhel, sev puri, papdi chaat',c:'Starters',i:'🫙'},{n:'Crispy Spring Rolls',img:'images/menu/crispy-spring-rolls.webp',d:'Golden-fried rolls filled with spiced fresh vegetables',c:'Starters',i:'🥢'},{n:'Veg Momos',img:'images/menu/veg-momos.webp',d:'Steamed & fried dumplings with spicy tomato sauce',c:'Starters',i:'🥟'}],
  salad:[{n:'Fresh Garden Salads',img:'images/menu/fresh-garden-salads.webp',d:'Green, Greek, Caesar Veg, Waldorf, Coleslaw + 15 more',c:'Salads',i:'🥗'},{n:'Indian Chaat Salads',img:'images/menu/indian-chaat-salads.webp',d:'Chana Chaat, Sprout Chaat, Bhel Salad, Corn Salad',c:'Salads',i:'🫙'},{n:'International Salads',img:'images/menu/international-salads.webp',d:'Quinoa, Couscous, Mexican Corn, Thai Papaya',c:'Salads',i:'🌍'}],
  north:[{n:'Paneer Butter Masala',img:'images/menu/paneer-butter-masala.webp',d:'Creamy tomato gravy with fresh cottage cheese',c:'North Indian',i:'🍛'},{n:'Dal Makhani',img:'images/menu/dal-makhani.webp',d:'Slow-cooked black lentils in rich buttery gravy',c:'North Indian',i:'🫕'},{n:'Shahi Paneer',img:'images/menu/shahi-paneer.webp',d:'Royal Mughlai paneer in cashew-onion cream gravy',c:'North Indian',i:'👑'},{n:'Chole Masala',img:'images/menu/chole-masala.webp',d:'Amritsari-style spiced chickpea curry',c:'North Indian',i:'🟡'},{n:'Palak Paneer',img:'images/menu/palak-paneer.webp',d:'Fresh spinach puree with soft cottage cheese',c:'North Indian',i:'🥬'},{n:'Navratan Korma',img:'images/menu/navratan-korma.webp',d:'9 jewels of vegetables in aromatic nutty gravy',c:'North Indian',i:'💎'}],
  guj:[{n:'Undhiyu',img:'images/menu/undhiyu.webp',d:'Traditional Gujarati winter mixed vegetable specialty',c:'Gujarati',i:'🟡'},{n:'Dhokla & Khaman',img:'images/menu/dhokla-khaman.webp',d:'Steamed gram flour delicacies with chutney',c:'Gujarati',i:'🫓'},{n:'Gujarati Thali',img:'images/menu/gujarati-thali.webp',d:'Dal, Kadhi, Shaak, Rotla, Khichdi, Rice, Papad & Dessert',c:'Gujarati',i:'🍽️'}],
  raj:[{n:'Dal Baati Churma',img:'images/menu/dal-baati-churma.webp',d:'Baked wheat balls with 5-lentil dal & sweet churma',c:'Rajasthani',i:'🔴'},{n:'Gatte Ki Sabzi',img:'images/menu/gatte-ki-sabzi.webp',d:'Besan dumplings in spiced yogurt masala gravy',c:'Rajasthani',i:'🫙'},{n:'Kathiyawadi Thali',img:'images/menu/kathiyawadi-thali.webp',d:'Ringan Bateta, Kadhi, Rotla, Khichdi & specials',c:'Rajasthani',i:'🍽️'}],
  south:[{n:'Masala Dosa',img:'images/menu/masala-dosa.webp',d:'Crispy rice crepe with spiced potato filling & chutneys',c:'South Indian',i:'🟢'},{n:'Idli & Medu Vada',img:'images/menu/idli-medu-vada.webp',d:'Steamed rice cakes & crispy lentil donuts with sambar',c:'South Indian',i:'⚪'},{n:'South Indian Thali',img:'images/menu/south-indian-thali.webp',d:'Sambar, rasam, avial, poriyal, rice, chutneys',c:'South Indian',i:'🍽️'}],
  chin:[{n:'Veg Manchurian Gravy',img:'images/menu/veg-manchurian-gravy.webp',d:'Crispy veg balls in tangy Indo-Chinese manchurian sauce',c:'Chinese',i:'🟣'},{n:'Hakka Noodles',img:'images/menu/hakka-noodles.webp',d:'Stir-fried noodles with fresh vegetables',c:'Chinese',i:'🍜'},{n:'Schezwan Fried Rice',img:'images/menu/schezwan-fried-rice.webp',d:'Spicy Sichuan-style rice with colourful vegetables',c:'Chinese',i:'🍚'}],
  cont:[{n:'Live Pasta Station',img:'images/menu/live-pasta-station.webp',d:'Alfredo, Arrabiata, Pesto, Bechamel — all vegetarian',c:'Continental',i:'🍝'},{n:'Mexican Counter',img:'images/menu/mexican-counter.webp',d:'Tacos, Burritos, Nachos, Quesadilla, Falafel Wraps',c:'Continental',i:'🌮'},{n:'Italian Starters',img:'images/menu/italian-starters.webp',d:'Garlic bread, Bruschetta, Stuffed Mushrooms',c:'Continental',i:'🍕'}],
  rice:[{n:'Veg Dum Biryani',img:'images/menu/veg-dum-biryani.webp',d:'Hyderabadi-style aromatic rice with saffron & spices',c:'Rice',i:'🍚'},{n:'Paneer Biryani',img:'images/menu/paneer-biryani.webp',d:'Fragrant basmati rice with cottage cheese & spices',c:'Rice',i:'🫕'},{n:'Kashmiri Pulao',img:'images/menu/kashmiri-pulao.webp',d:'Sweet saffron rice with dry fruits & rose petals',c:'Rice',i:'🌸'}],
  bread:[{n:'Tandoori Breads',img:'images/menu/tandoori-breads.webp',d:'Naan, Garlic Naan, Cheese Naan, Kulcha, Rumali Roti',c:'Breads',i:'🫓'},{n:'Stuffed Parathas',img:'images/menu/stuffed-parathas.webp',d:'Aloo, Paneer, Methi, Cheese, Pudina Paratha & more',c:'Breads',i:'🥙'},{n:'Regional Breads',img:'images/menu/regional-breads.webp',d:'Makki Roti, Bajra Roti, Thepla, Missi Roti, Rotla',c:'Breads',i:'🌾'}],
  des:[{n:'Gulab Jamun',img:'images/menu/gulab-jamun.webp',d:'Soft milk-solid dumplings in rose-saffron sugar syrup',c:'Desserts',i:'🟤'},{n:'Live Jalebi Counter',img:'images/menu/live-jalebi-counter.webp',d:'Crispy spirals fried live & dipped in saffron syrup',c:'Desserts',i:'🔶'},{n:'Rasmalai',img:'images/menu/rasmalai.webp',d:'Soft paneer discs in sweetened saffron-cardamom milk',c:'Desserts',i:'🍮'},{n:'Ice Cream Station',img:'images/menu/ice-cream-station.webp',d:'7 flavours including Kesar Pista, Chocolate & more',c:'Desserts',i:'🍦'},{n:'Chocolate Fountain',img:'images/menu/chocolate-fountain.webp',d:'Premium chocolate cascade with fruits & marshmallows',c:'Desserts',i:'🍫'},{n:'Gajar Halwa',img:'images/menu/gajar-halwa.webp',d:'Slow-cooked carrot pudding with ghee & dry fruits',c:'Desserts',i:'🥕'}]
};
function allItems(){return Object.values(MD).flat();}
const dishSearch = document.getElementById('dish-search');
let menuCategory = 'all';


function renderMenu() {
  const query = dishSearch.value.trim().toLowerCase();
  const categoryItems = menuCategory === 'all' ? allItems() : MD[menuCategory];
  const items = categoryItems.filter(item => [item.n, item.c, item.d].join(' ').toLowerCase().includes(query));
  document.getElementById('menu-count').textContent = items.length
    ? items.length + (items.length === 1 ? ' menu selection' : ' menu selections')
    : 'No matching dishes. Try another search or choose All Items.';
  const grid = document.getElementById('mGrid');
  grid.dispatchEvent(new Event('menu-replacing'));
  const template = document.getElementById('dish-card');
  const cards = items.map(item => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector('.dish-symbol').textContent = item.i;
    card.querySelector('img').dataset.photo = item.img;
    card.querySelector('.dish-copy p').textContent = item.c;
    card.querySelector('h3').textContent = item.n;
    card.querySelector('.dish-copy span').textContent = item.d;
    return card;
  });
  grid.replaceChildren(...cards);
  grid.dispatchEvent(new Event('menu-rendered'));
}

function swTab(category, button) {
  const changed = category !== menuCategory;
  menuCategory = category;
  document.querySelectorAll('#mts button').forEach(tab => {
    tab.classList.toggle('ac', tab === button);
    tab.setAttribute('aria-pressed', String(tab === button));
  });
  renderMenu();
  if (changed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.getElementById('mGrid').animate([{opacity:0.72}, {opacity:1}], {duration:160});
  }
}
dishSearch.addEventListener('input', renderMenu);
swTab('all', document.querySelector('#mts button'));

/* ═══════════════════════════════════════
   TYPEWRITER
═══════════════════════════════════════ */
const TW=['100% Pure Vegetarian · Pan India','1900+ Events · 700+ Menu Items','670K+ Guests Served · Free Tasting Available'];
let twI=0,twC=0,twD=true;
function startTW(){
  const el=document.getElementById('twT');if(!el)return;
  function tick(){
    const l=TW[twI];
    if(twD){if(twC<l.length){el.textContent=l.slice(0,++twC);setTimeout(tick,52);}else{twD=false;setTimeout(tick,2100);}}
    else{if(twC>0){el.textContent=l.slice(0,--twC);setTimeout(tick,27);}else{twD=true;twI=(twI+1)%TW.length;setTimeout(tick,380);}}
  }tick();
}

/* ═══════════════════════════════════════
   HERO SLIDER
═══════════════════════════════════════ */


/* ═══════════════════════════════════════
   CLICK RIPPLE
═══════════════════════════════════════ */
document.addEventListener('click',e=>{
  const r=document.createElement('div');r.className='rip';r.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;width:16px;height:16px`;document.body.appendChild(r);setTimeout(()=>r.remove(),750);
});

/* ═══════════════════════════════════════
   SCROLL
═══════════════════════════════════════ */
const CIRC=2*Math.PI*22;
window.addEventListener('scroll',()=>{
  const pct=scrollY/(document.body.scrollHeight-innerHeight)||0;
  const spb=document.getElementById('spb');if(spb)spb.style.width=(pct*100)+'%';
  const nav=document.getElementById('nav');if(nav)nav.classList.toggle('sc',scrollY>50);

  document.querySelectorAll('.sd').forEach(dot=>{
    const sec=document.getElementById(dot.dataset.s);
    if(sec){const r=sec.getBoundingClientRect();dot.classList.toggle('ac',r.top<innerHeight*.6&&r.bottom>innerHeight*.4);}
  });
  // Stats ring + scramble
  const statsEl=document.getElementById('stats');
  if(statsEl){const r=statsEl.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){statsEl.querySelectorAll('.pfg[data-p]').forEach(el=>{if(!el.dataset.done){el.dataset.done='1';const p=+el.dataset.p/100;setTimeout(()=>el.style.strokeDashoffset=CIRC*(1-p),100);}});statsEl.querySelectorAll('.stn.scr[data-t]').forEach(el=>{if(!el.dataset.done){el.dataset.done='1';scramble(el,+el.dataset.t);}});}}
});

/* NUMBER SCRAMBLE - slow version */

/* ═══════════════════════════════════════
   REVEAL OBSERVER
═══════════════════════════════════════ */
const ro=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');ro.unobserve(e.target);}});},{threshold:.08});
document.querySelectorAll('.rv,.rvl,.rvr,.stg').forEach(el=>ro.observe(el));

/* ═══════════════════════════════════════
   3D TILT PACKAGES
═══════════════════════════════════════ */

/* ═══════════════════════════════════════
   WHY RTC AUTO-SLIDE
═══════════════════════════════════════ */

/* ═══════════════════════════════════════
   TASTING SLIDESHOW
═══════════════════════════════════════ */

/* ═══════════════════════════════════════
   GALLERY FILTER
═══════════════════════════════════════ */


/* ═══════════════════════════════════════
   NAV / MOBILE / THEME
═══════════════════════════════════════ */
const mobileNav = document.getElementById('mm');
const menuButton = document.getElementById('burg');
function setMobileNav(open) {
  mobileNav.inert = !open;
  mobileNav.classList.toggle('op', open);
  menuButton.classList.toggle('op', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
for (const link of document.querySelectorAll('#mm a[href^="#"], #nav a[href^="#"], #sn a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;
    event.preventDefault();
    closeMob();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    section.tabIndex = -1;
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start', behavior:'instant'});
  });
}
function toggleMob() { setMobileNav(mobileNav.inert); }
function closeMob() { setMobileNav(false); }
mobileNav.addEventListener('keydown', event => {
  if (event.key === 'Escape') menuButton.focus();
});
document.addEventListener('focusin', event => {
  if (!mobileNav.inert && !mobileNav.contains(event.target) && event.target !== menuButton) closeMob();
});
matchMedia('(max-width: 768px)').addEventListener('change', closeMob);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMob();}});

/* ═══════════════════════════════════════
   AUDIO TOGGLE
═══════════════════════════════════════ */
/* toggleAudio removed v19 */

/* ═══════════════════════════════════════
   CHATBOT
═══════════════════════════════════════ */
/* ═══════════════════════════════════════
   CHATBOT – exact V4 Ultimate
═══════════════════════════════════════ */
/* ═══════════════════════════════════════
   TOAST
═══════════════════════════════════════ */
function showToast(msg,dur=4000){const t=document.getElementById('tst'),m=document.getElementById('tstM');if(!t||!m)return;m.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),dur);}

/* ═══════════════════════════════════════
   CONFETTI
═══════════════════════════════════════ */
function launchConfetti(count=70){
  const colors=['#D4AA50','#FFE980','#9A7420','#F5D878','#fff'];
  for(let i=0;i<count;i++){
    const c=document.createElement('div');c.className='cf';
    c.style.cssText=`left:${Math.random()*100}vw;top:-10px;width:${6+Math.random()*6}px;height:${6+Math.random()*6}px;background:${colors[i%colors.length]};border-radius:${Math.random()>.5?'50%':'2px'};transform:rotate(${Math.random()*360}deg);animation-delay:${Math.random()*.8}s;animation-duration:${2.5+Math.random()*1.5}s`;
    document.body.appendChild(c);setTimeout(()=>c.remove(),4500);
  }
}

/* ═══════════════════════════════════════
   FORM UTILS
═══════════════════════════════════════ */
function shakeEl(el){el.classList.remove('ie');void el.offsetWidth;el.classList.add('ie');setTimeout(()=>el.classList.remove('ie'),600);}

const inquiryForm = document.getElementById('fInner');
const inquiryReview = document.getElementById('inquiry-review');
const whatsAppLink = document.getElementById('inquiry-whatsapp');
const inquiryValue = id => document.getElementById(id).value.trim();


inquiryForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('fN');
  const phone = document.getElementById('fP');
  name.setCustomValidity(name.value.trim() ? '' : 'Enter your name.');
  const digits = phone.value.replace(/[\s().+-]/g, '');
  phone.setCustomValidity(/^\d{7,15}$/.test(digits) ? '' : 'Enter a phone number with 7 to 15 digits.');
  if (!inquiryForm.reportValidity()) return;

  const notes = inquiryValue('fM');

  const details = [
    ['Name', inquiryValue('fN')], ['Phone', inquiryValue('fP')], ['Email', inquiryValue('fE')],
    ['Event', inquiryValue('fEv')], ['Guests', inquiryValue('fG')], ['Date', inquiryValue('fD')], ['Time of day', inquiryValue('fTime')],
    ['State / UT', inquiryValue('fState')], ['District', inquiryValue('fDistrict')],
    ['Package', inquiryValue('fPk')], ['Notes', notes]
  ];
  const message = ['RTC catering inquiry', ...details.filter(([,value]) => value).map(([label,value]) => label + ': ' + value)].join('\n');

  document.getElementById('inquiry-summary').textContent = message;
  whatsAppLink.href = 'https://wa.me/919825095714?text=' + encodeURIComponent(message);
  inquiryForm.hidden = true;
  inquiryReview.hidden = false;
  document.getElementById('edit-inquiry').hidden = false;
  document.getElementById('review-title').focus();
});

for (const id of ['fN', 'fP']) {
  const input = document.getElementById(id);
  input.addEventListener('input', () => input.setCustomValidity(''));
}
function clearPreview() {
  document.getElementById('inquiry-summary').textContent = '';
  whatsAppLink.removeAttribute('href');
}
function editInquiry() {
  clearPreview();
  inquiryReview.hidden = true;
  inquiryForm.hidden = false;
  document.getElementById('fN').focus();
}
document.getElementById('edit-inquiry').addEventListener('click', editInquiry);
const invitation = document.querySelector('.tasting-invite');
const inviteToggle = invitation.querySelector('.invite-toggle');
const inviteInside = document.getElementById('invite-inside');
inviteInside.inert = true;
invitation.querySelector('.invite-cover').hidden = false;
inviteToggle.hidden = false;
inviteToggle.addEventListener('click', () => {
  const open = invitation.classList.toggle('is-open');
  inviteToggle.setAttribute('aria-expanded', String(open));
  inviteToggle.textContent = open ? 'Close invitation' : 'Open invitation';
  inviteInside.inert = !open;
  if (open) inviteInside.querySelector('a').focus({preventScroll:true});
});
document.querySelectorAll('[data-request-tasting]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (inquiryForm.hidden) editInquiry();
    document.getElementById('fEv').value = 'Free Tasting Request';
    document.getElementById('fN').focus({preventScroll:true});
  });
});
window.addEventListener('pagehide', () => {
  clearPreview();
  inquiryReview.hidden = true;
  inquiryForm.hidden = false;
  inquiryForm.reset();
});

function selPkg(pkg){if(inquiryForm.hidden) editInquiry();const el=document.getElementById('fPk');if(el)el.value=pkg;document.getElementById('inquiry').scrollIntoView({behavior:'smooth'});showToast(`${pkg.split(' ')[0]} package selected! ✦`);}



/* ═══════════════════════════════════════
   MAGNETIC BUTTONS
════════════════════════════
/* FIX 11: EMOJI CYCLING IN EVENTS */
(function(){
  const wraps=document.querySelectorAll('.fci-wrap[data-emojis]');
  wraps.forEach(w=>{
    try{
      const emojis=JSON.parse(w.dataset.emojis);let idx=0;
      setInterval(()=>{idx=(idx+1)%emojis.length;w.textContent=emojis[idx];},1800);
    }catch(e){}
  });
})();

/* FIX 8b: SLOW SCRAMBLE – longer duration */
function scramble(el,target){
  let f=0;const frames=110;
  const iv=setInterval(()=>{
    f++;
    if(f<frames){el.textContent=Math.floor((f/frames)*target);}
    else{el.textContent=target;clearInterval(iv);}
  },28);
}

/* FAQ ACCORDION */
function setFAQOpen(item, open) {
  item.classList.toggle('open', open);
  item.querySelector('.faq-q').setAttribute('aria-expanded', String(open));
  item.querySelector('.faq-a').inert = !open;
}
function toggleFAQ(btn) {
  const item = btn.parentElement;
  const previous = document.querySelector('.faq-item.open');
  if (previous) setFAQOpen(previous, false);
  if (previous !== item) setFAQOpen(item, true);
}
function filterFAQ(cat,btn){
  document.querySelectorAll('.faqc').forEach(b=>b.classList.remove('ac'));btn.classList.add('ac');
  document.querySelectorAll('.faq-item').forEach(item=>{
    if(cat==='all'||item.dataset.cat===cat)item.classList.remove('faq-hidden');
    else item.classList.add('faq-hidden');
    if (item.classList.contains('open')) setFAQOpen(item, false);
  });
}
/* MAGNETIC BUTTONS */
document.querySelectorAll('.bg,.bo').forEach(btn=>{
  btn.addEventListener('mousemove',e=>{
    const r=btn.getBoundingClientRect();
    const x=(e.clientX-r.left-r.width/2)*.25;
    const y=(e.clientY-r.top-r.height/2)*.25;
    btn.style.transform=`translate(${x}px,${y}px)`;
  });
  btn.addEventListener('mouseleave',()=>btn.style.transform='');
});

/* PACKAGE HOVER MOUSE SPOTLIGHT */

/* STATS SCRAMBLE – fix scroll trigger */
(function(){
  const CIRC=2*Math.PI*22;
  window.addEventListener('scroll',()=>{
    const statsEl=document.getElementById('stats');
    if(statsEl){
      const r=statsEl.getBoundingClientRect();
      if(r.top<innerHeight&&r.bottom>0){
        statsEl.querySelectorAll('.pfg[data-p]').forEach(el=>{
          if(!el.dataset.done){el.dataset.done='1';const p=+el.dataset.p/100;setTimeout(()=>el.style.strokeDashoffset=CIRC*(1-p),100);}
        });
        statsEl.querySelectorAll('.stn.scr[data-t]').forEach(el=>{
          if(!el.dataset.done){el.dataset.done='1';scramble(el,+el.dataset.t);}
        });
      }
    }
  });
})();

/* ═══════════════════════════════════════════════
   V21 — COMPLETE JS UPGRADE
═══════════════════════════════════════════════ */

/* ── SCROLL PROGRESS BAR ── */
(function(){
  var bar=document.getElementById('scrollProg');
  if(!bar)return;
  window.addEventListener('scroll',function(){
    var h=document.documentElement,b=document.body;
    var st=h.scrollTop||b.scrollTop;
    var sh=(h.scrollHeight||b.scrollHeight)-h.clientHeight;
    bar.style.width=(sh>0?(st/sh*100):0)+'%';
  },{passive:true});
})();

/* ── INTERSECTION OBSERVER — section reveal + shimmer + line draw ── */
(function(){
  if(!window.IntersectionObserver)return;
  var revObs=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){
        e.target.classList.add('vis');
        revObs.unobserve(e.target);
      }
    });
  },{threshold:0.12});

  var shimObs=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('shimmer');}
      else{e.target.classList.remove('shimmer');}
    });
  },{threshold:0.1});

  var lineObs=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){
        e.target.classList.add('drawn');
        lineObs.unobserve(e.target);
      }
    });
  },{threshold:0.3});

  document.querySelectorAll('.rv,.rvl,.rvr').forEach(function(el){revObs.observe(el);});
  document.querySelectorAll('.sec').forEach(function(el){shimObs.observe(el);});
  document.querySelectorAll('.gold-line-draw').forEach(function(el){lineObs.observe(el);});
})();

/* ── CUSTOM 404 CHECK ── */
(function(){
  var path=window.location.pathname;
  var validPaths=['/','/index.html','/rtc-website/','/rtc-website/index.html'];
  if(path&&validPaths.indexOf(path)<0&&path.indexOf('.html')<0&&path.length>1){
    var p=document.getElementById('p404');
    if(p)p.classList.add('show');
  }
})();

function openSEOPage(){ location.href='about.html'; }
function closeSEOPage(){
  var p=document.getElementById('seoPage');
  if(p){p.style.display='none';document.body.style.overflow='';}
}


document.querySelectorAll('.faq-q').forEach((question, index) => {
  question.tabIndex = 0;
  question.setAttribute('role', 'button');
  const item = question.parentElement;
  const answer = item.querySelector('.faq-a');
  answer.id = 'faq-answer-' + index;
  question.setAttribute('aria-controls', answer.id);
  setFAQOpen(item, item.classList.contains('open'));
  question.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); question.click(); }
  });
});

document.querySelector('[data-toggle-menu]').addEventListener('click', toggleMob);
document.querySelectorAll('[data-close-menu]').forEach(el => el.addEventListener('click', closeMob));
document.querySelectorAll('[data-menu-category]').forEach(el => el.addEventListener('click', () => swTab(el.dataset.menuCategory, el)));
document.querySelectorAll('[data-faq-category]').forEach(el => el.addEventListener('click', () => filterFAQ(el.dataset.faqCategory, el)));
document.querySelectorAll('[data-toggle-faq]').forEach(el => el.addEventListener('click', () => toggleFAQ(el)));
document.querySelectorAll('[data-package]').forEach(el => el.addEventListener('click', () => selPkg(el.dataset.package)));
document.querySelector('[data-close-404]')?.addEventListener('click', () => document.getElementById('p404').classList.remove('show'));
