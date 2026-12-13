// Local reference index. Prices, menus and inclusions come from the same records
// the customer sees on this page. No chat messages are stored or transmitted.
(() => {
  const box = document.querySelector('#cwin');
  const opener = document.querySelector('.ctog');
  const input = document.querySelector('#cinp');
  const log = document.querySelector('#cmsgs');
  const text = (el, selector) => el.querySelector(selector).textContent.trim();
  const clean = value => value.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const format = value => '₹' + value.toLocaleString('en-IN');
  const team = 'Please call RTC on +91 98250 95714 or send the event inquiry for confirmation.';
  const packages = [...document.querySelectorAll('.pkc')].map(el => ({
    name: text(el,'.pkn').toLowerCase(),
    price: Number(text(el,'.pkp').replace(/\D/g,'')),
    items: [...el.querySelectorAll('.pkl li')].map(item => item.textContent.trim())
  }));
  const records = [];
  function record(title, description, section) {
    records.push({title, description, section, key:clean(title), detail:clean(description)});
  }
  for (const item of allItems()) record(item.n, item.d, 'menu');
  // Additional named dishes in the published text menu.
  const reference = document.getElementById('listed-menu');
  reference.hidden = true;
  for (const heading of reference.querySelectorAll('h3')) {
    const category = heading.textContent.trim();
    for (const dish of heading.nextElementSibling.textContent.split(',')) {
      const name = dish.trim();
      if (!records.some(r => r.key === clean(name))) {
        record(name, name + ' is listed in the ' + category + ' menu.', 'menu');
      }
    }
  }
  document.querySelectorAll('#live .lc').forEach(el => record(text(el,'.ln'), text(el,'.ld'), 'live'));
  document.querySelectorAll('.faq-item').forEach(el => record(text(el,'.faq-q-text'), text(el,'.faq-a-inner'), 'faq'));
  const aliases = [
    [/\b(daam|kimat|kitna|kitne|ketla|bhav|kharcha|kharch|charges|costing|pricing|rates?)\b|कीमत|ભાવ|કિંમત/gu,' price '],
    [/\b(shadi|shaadi|lagan|lagna)\b|शादी|લગ્ન/gu,' wedding '],
    [/\b(mehman|mehma[a]?n|loko|logo|log|people|pax|plates|persons)\b|મહેમાન|मेहमान/gu,' guests '],
    [/જૈન|जैन/gu,' jain '], [/ટેસ્ટિંગ|टेस्टिंग/gu,' tasting '],
    [/પેકેજ|पैकेज/gu,' package '], [/ગોલ્ડ|गोल्ड/gu,' gold '],
    [/\b(swad|chakhna|taste|sample)\b/gu,' tasting '],
    [/\b(shakahari|veg)\b/gu,' vegetarian ']
  ];
  const stop = new Set('a an the is are you i want need what do does me my for we our and or your can how please with of in on to at it hai ka ki ke mujhe tell about which any available availability'.split(' '));
  let lastPackages = [];
  function reply(raw) {
    let q=raw.replace(/(\d),(?=\d)/g,'$1').toLowerCase();
    for (const [pattern,replacement] of aliases) q=q.replace(pattern,replacement);
    const words=clean(q);
    const tokens=[...new Set(words.split(' ').filter(t=>t.length>1 && !stop.has(t)))];
    const has=pattern=>pattern.test(words);
    const result=(body,section)=>({body,section});
    if (has(/\b(allerg\w*|coeliac|celiac|anaphyl\w*|nut free|gluten free|dairy free|vegan)\b/)) return result('Please give RTC the exact ingredients to avoid. The published menu does not confirm ingredient-by-ingredient suitability or cross-contact arrangements. '+team,'inquiry');
    if (has(/\b(refund|cancel\w*|deposit|gst|tax|discount|advance payment|payment terms)\b/)) return result('RTC needs to confirm those terms for your event. '+team,'inquiry');
    if (has(/\b(available|availability|free|vacant|slot|booked)\b/) && (has(/\b(date|tomorrow|today|january|february|march|april|may|june|july|august|september|october|november|december)\b/) || /\d[/-]\d/.test(q))) return result('RTC confirms availability against its booking calendar. Include your date, time of day, district and guest count in the inquiry. '+team,'inquiry');
    if (has(/\b(chicken|fish|mutton|meat|non veg|non vegetarian|seafood)\b/)) return result('RTC caters pure vegetarian menus. You can explore the vegetarian dishes and live counters here.','menu');
    if (has(/\b(address|opening hours|open now|exact location|directions)\b/)) return result('Please confirm the address and visiting time with RTC before travelling. '+team,'inquiry');
    const publishedFAQ = title => records.find(r => r.section === 'faq' && r.title === title).description;
    if (has(/how (early|soon)|in advance|weeks before|months before|pehle|pehla/) && has(/book|reserve/)) {
      return result(publishedFAQ('How far in advance should we book?'),'faq');
    }
    if (has(/guest count change|extra guests|more guests arrive|count changes/)) {
      return result(publishedFAQ('What happens if guest count changes?'),'faq');
    }
    if (has(/\bdistrict\b|\bvenue\b|\bservice area\b/) && !has(/price|cost|package/)) {
      return result('RTC takes catering inquiries across Gujarat and India. Enter the event state, district and date so the team can confirm venue logistics.','inquiry');
    }
    const named=packages.filter(p=>words.split(' ').includes(p.name));
    const guests=Number(words.match(/\b(\d{1,6})\s*(?:guests?|perso[n]?s?)\b/)?.[1] || 0);
    const budget=Number(words.match(/(?:under|below|upto|up to|max|budget(?: of)?)\s*(\d{3,7})/)?.[1] || 0);
    const priceIntent=has(/\b(prices?|cost|package[s]?|budget|quote|per plate|how much|cheapest|afford\w*)\b/);
    const dish = records.find(r => r.section === 'menu' && (' '+words+' ').includes(' '+r.key+' '));
    if (!named.length && dish && priceIntent) return result('RTC lists '+dish.title+' on its menu. Individual dish prices are quoted for your event. '+team,'inquiry');
    const exactQuestion = records.find(r => r.section === 'faq' && words === r.key);
    if (exactQuestion) return result(exactQuestion.description,'faq');
    let chosen=named;
    if (!chosen.length && lastPackages.length && (guests || has(/\b(include\w*|compare|difference|counters|that one|this one)\b/)) && !budget) chosen=lastPackages;
    if (budget && guests && !has(/per (plate|person|guest)|total|overall|entire/)) {
      return result('Is '+format(budget)+' your total event budget or your budget per plate? Please include the guest count with the amount.','packages');
    }
    if (chosen.length || priceIntent || budget) {
      if (!chosen.length) chosen=packages.filter(p=>!budget || p.price <= (guests && has(/total|overall|entire/) ? budget/guests : budget));
      lastPackages=chosen;
      if (!chosen.length) return result('The lowest listed package is '+format(packages[0].price)+' per plate. '+team,'packages');
      const lines=chosen.map(p=>{
        const title=p.name[0].toUpperCase()+p.name.slice(1);
        const sub=guests?' · '+format(p.price*guests)+' for '+guests+' guests':'';
        let detail='';
        if (has(/\b(counters?|sweets?|soups?|snacks?|salads?|breads?|desserts?)\b/)) {
          const match=words.match(/\b(counter|sweet|soup|snack|salad|bread|dessert)s?\b/)[1];
          detail=p.items.filter(x=>x.toLowerCase().includes(match)).join(', ') || 'Ask RTC about this addition.';
        } else if (named.length || has(/\binclu\w*\b/)) detail=p.items.join(', ');
        return title+' · '+format(p.price)+'/plate'+sub+(detail?'\n'+detail:'');
      });
      if (guests) lines.push('These are estimates from the listed per-plate prices. RTC confirms the final quote.');
      if (has(/\bjain\b/)) lines.push('Jain menus are offered with separate preparation. Confirm the dishes for your package with RTC.');
      return result(lines.join('\n\n'),'packages');
    }
    lastPackages=[];
    if (has(/\b(contact|phone|number|whatsapp|call)\b/)) return result('RTC’s primary number is +91 98250 95714. The alternate number is +91 98980 77416. The inquiry form lets you review your details before opening WhatsApp.','inquiry');
    if (has(/\btasting\b/)) return result('RTC offers a complimentary tasting by prior appointment for weddings, large gatherings and corporate events. Call +91 98250 95714 to arrange a time.','tasting');
    if (has(/\bjain\b|no onion|no garlic/)) return result('RTC offers separately prepared Jain menus without onion, garlic or root vegetables. Share your dish choices with the team to confirm your event menu.','menu');
    const cuisine=Object.values(MD).find(group=>group.some(item=>clean(item.c)===words || (' '+words+' ').includes(' '+clean(item.c)+' ')));
    const ranked=records.map(r=>{
      const titleTerms=r.key.split(' ');
      const hits=tokens.filter(t=>titleTerms.includes(t));
      const exact=words===r.key || (' '+words+' ').includes(' '+r.key+' ');
      const score=(exact?12:0)+hits.length*3+tokens.filter(t=>r.detail.split(' ').includes(t)).length*.3;
      return {r,score};
    }).sort((a,b)=>b.score-a.score);
    const top=ranked[0];
    if (has(/\b(counter|counters|station)\b/)) {
      const counter=records.find(r=>r.section==='live' && tokens.some(t=>!['live','counter','counters','station','food'].includes(t) && r.key.split(' ').includes(t)));
      if(counter)return result(counter.title+'\n'+counter.description,'live');
    }
    if (top.score>=12 || (top.score>=6 && !cuisine)) return result(top.r.title+'\n'+top.r.description,top.r.section);
    if (cuisine) return result('Published '+cuisine[0].c+' selections include '+cuisine.map(x=>x.n).join(', ')+'.','menu');
    if (has(/\b(live|counters?|stations?)\b/)) return result('RTC’s live counters include '+records.filter(r=>r.section==='live').map(r=>r.title).join(', ')+'.','live');
    if (has(/\b(deliver|serve|service|catering|cater)\b/) && has(/\b(ahmedabad|surat|rajkot|vadodara|mumbai|gujarat|jaipur|udaipur)\b/)) return result('RTC lists service in this area. Share your venue, date and guest count so the team can confirm arrangements.','inquiry');
    if (has(/\b(book|booking|reserve|enquiry|inquiry)\b/)) return result('Use the event inquiry to share your phone number, occasion, date, location and guest count. You can review the message before sending it to RTC.','inquiry');
    if (top.score>=3 && top.r.section==='menu') return result('Related menu selections: '+ranked.filter(x=>x.r.section==='menu' && x.score>=3).slice(0,4).map(x=>x.r.title).join(', ')+'. Which dish would you like details about?','menu');
    if (/^(hi|hello|hey|namaste|નમસ્તે|नमस्ते)$/.test(words)) return result('Welcome to RTC. Which dish, package or event are you planning?','menu');
    return result('I couldn’t confirm that from RTC’s published information. You can ask for a dish by name, compare two packages or share a guest count for a package estimate. '+team,'inquiry');
  }
  const labels={menu:'Explore the menu',inquiry:'Contact RTC',packages:'View packages',live:'Explore live counters',faq:'Read the FAQ',tasting:'View tasting details'};
  function message(body,user,section) {
    const row=document.createElement('div');row.className='cm '+(user?'usr':'bot');
    const bubble=document.createElement('div');
    bubble.className='cmb';
    if(!user && section==='packages' && body.includes('₹') && body.includes('\n\n')){
      for (const line of body.split('\n\n')) {
        const item=document.createElement('div');
        item.className='chat-price';
        item.textContent=line;
        bubble.append(item);
      }
    } else bubble.textContent=body;
    if(section){const a=document.createElement('a');a.href='#'+section;a.textContent=labels[section];a.addEventListener('click',()=>open(false,false));bubble.append(a);}
    row.append(bubble);log.append(row);
    while(log.children.length>60)log.firstElementChild.remove();
    log.scrollTop=Math.min(log.scrollHeight, row.offsetTop - log.offsetTop);
  }
  function open(value,focus=true) {
    box.classList.toggle('op',value);box.inert=!value;opener.setAttribute('aria-expanded',String(value));
    if(value && !log.children.length)message('Namaste! Ask me about a dish, a tasting appointment or a package for your guest count.',false);
    if (focus) {
      const focusTarget=value ? (matchMedia('(pointer:coarse)').matches ? box.querySelector('.chat-close') : input) : opener;
      focusTarget.focus({preventScroll:true});
    }
    if (value) log.scrollTop=log.scrollHeight;
  }
  function ask(value) {
    const query=value.trim().slice(0,500);if(!query)return;
    message(query,true);const answer=reply(query);message(answer.body,false,answer.section);input.value='';
  }
  document.querySelectorAll('[data-toggle-chat]').forEach(el=>el.addEventListener('click',()=>open(box.inert)));
  document.querySelectorAll('[data-question]').forEach(el=>el.addEventListener('click',()=>ask(el.dataset.question)));
  document.querySelector('[data-send-chat]').addEventListener('click',()=>ask(input.value));
  input.addEventListener('keydown',e=>{if(e.key==='Enter' && !e.isComposing)ask(input.value);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && !box.inert)open(false);});
})();
