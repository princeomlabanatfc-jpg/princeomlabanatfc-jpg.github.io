/* RTC • Silent, responsive film → lawn sound choice → live hero. */
(() => {
'use strict';
const body=document.body,reduce=matchMedia('(prefers-reduced-motion: reduce)');
const preview=location.protocol==='file:'||new URLSearchParams(location.search).has('preview');
if(!body)return;
const dialog=document.getElementById('rtc-entry');
const offer=document.getElementById('rtc-invite');
const voiceButton=document.getElementById('rtc-greeting');
const atHome=()=>!location.hash||location.hash==='#hero';
const nearHero=()=>atHome()&&scrollY<=32;
const read=key=>{try{return sessionStorage.getItem(key)}catch{return null}};
const store=(key,value)=>{try{sessionStorage.setItem(key,value)}catch{}};
const limit=10000;
let sound=preview?null:read('rtc-sound');
let running=false,played=false,replay,requested=false,voice,spoken=false,offerTimer;
let pageLeft=false;
const update=()=>document.dispatchEvent(new Event('rtc-served'));
// A network error on a <picture> source does not select its fallback automatically.
function recoverHero(photo){
 if(!photo?.complete||photo.naturalWidth||!photo.matches('#hero picture .hero-photo'))return;
 photo.parentElement.querySelectorAll('source[type="image/avif"]').forEach(source=>source.remove())
}
document.addEventListener('error',event=>{
 if(event.target instanceof HTMLImageElement)recoverHero(event.target)
},true);
recoverHero(document.querySelector('#hero picture .hero-photo'));
function setSound(value){
 sound=value;body.dataset.rtcSound=value;
 if(!preview)store('rtc-sound',value);
 document.dispatchEvent(new Event('rtc-sound'));
}
function stopVoice(){
 if(voice)voice.pause();
 voiceButton.hidden=true;
}
function prepareVoice(){
 if(voice||sound!=='on'||spoken)return;
 voice=new Audio();
 voice.preload='auto';voice.src='media/welcome.mp3';
 voice.addEventListener('ended',()=>{voiceButton.hidden=true;refreshControl()});
 voice.addEventListener('playing',()=>{
   if(!nearHero()||document.hidden||running||sound!=='on'){stopVoice();return}
   voiceButton.textContent='Mute welcome';
   voiceButton.hidden=false;
 });
 voice.addEventListener('error',()=>{voiceButton.hidden=true});
}
function welcome(){
 if(spoken||!nearHero()||pageLeft||running)return;
 if(!sound){
   voiceButton.textContent='Enable sound';voiceButton.hidden=false;return
 }
 if(sound!=='on')return;
 if(document.hidden){
   document.addEventListener('visibilitychange',welcome,{once:true});return
 }
 prepareVoice();spoken=true;
 voice.play().catch(error=>{
   if(error.name==='NotAllowedError'&&nearHero()&&!running&&sound==='on'){
     voiceButton.textContent='Play welcome';voiceButton.hidden=false;
   }
 });
}
voiceButton.addEventListener('click',()=>{
 if(voice&&!voice.paused){stopVoice();setSound('off')}
 else{if(sound!=='on')setSound('on');spoken=false;welcome()}
});
document.addEventListener('rtc-film-sound',()=>{
 sound=body.dataset.rtcSound;
 if(!preview)store('rtc-sound',sound);
 if(sound==='off')stopVoice()
});
function refreshControl(){
 if(replay){
   const hidden=running||!nearHero()||dialog.open||!offer.hidden||!voiceButton.hidden;
   if(replay.hidden!==hidden)replay.hidden=hidden;
   const text=played?'Replay intro':'Play intro';
   if(replay.textContent!==text)replay.textContent=text;
 }
}
function hideInvite(){
 clearTimeout(offerTimer);offerTimer=0;offer.hidden=true;refreshControl()
}
function invite(){
 if(requested||pageLeft||!nearHero()||(!preview&&read('rtc-intro-declined')))return;
 clearTimeout(offerTimer);
 offerTimer=setTimeout(()=>{
   if(!nearHero()||running||pageLeft||dialog.open)return;
   offer.hidden=false;refreshControl()
 },sound==='on'?2300:550);
}
offer.querySelector('[data-dismiss]').addEventListener('click',()=>{
 if(!preview)store('rtc-intro-declined','1');
 hideInvite()
});
offer.querySelector('[data-watch]').addEventListener('click',()=>{
 requested=true;hideInvite();play(true)
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!offer.hidden)hideInvite()
});
function leaveHero(){
 if(!nearHero()){
   hideInvite();stopVoice();
   if(!running)update();
 }
 refreshControl()
}
window.addEventListener('scroll',()=>{
 if(scrollY>32&&(!offer.hidden||offerTimer||!voiceButton.hidden||dialog.open))leaveHero();
 refreshControl()
},{passive:true});
window.addEventListener('hashchange',leaveHero);
window.addEventListener('pagehide',()=>{pageLeft=true;hideInvite();stopVoice()});
window.addEventListener('pageshow',()=>{pageLeft=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
if(preview){
 replay=document.createElement('button');replay.id='rangoli-replay';replay.type='button';
 replay.addEventListener('click',()=>{requested=true;hideInvite();play(true)});
 body.prepend(replay);
}
if(sound)body.dataset.rtcSound=sound;
if(!atHome()){refreshControl();return}
const prefersStill=()=>reduce.matches||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'');
const viewed=!!(!preview&&read('rtc-rangoli'));
const direct=()=>prefersStill()||location.hash==='#hero'||viewed||
 (!preview&&performance.getEntriesByType('navigation')[0]?.type==='back_forward');
function auto(){
 if(document.hidden){document.addEventListener('visibilitychange',auto,{once:true});return}
 if(!nearHero())return;
 if(sound)setSound(sound);
 if(!direct()){play(false);return}
 update();welcome();
 if(!viewed)invite();
 refreshControl()
}
auto();

function play(manual){
if(running)return;
running=true;stopVoice();refreshControl();
const ctrl=new AbortController(),listen=(obj,e,fn)=>obj.addEventListener(e,fn,{signal:ctrl.signal,passive:true});
const video=document.createElement('video');
video.muted=true;
video.defaultMuted=true;
video.playsInline=true;
video.preload='auto';
video.disablePictureInPicture=true;
video.disableRemotePlayback=true;
video.setAttribute('aria-hidden','true');
const layer=document.createElement('button');
layer.id='rtc-buffer';layer.type='button';
layer.setAttribute('aria-label','Skip to the RTC sound choice');
const skip=document.createElement('span');
skip.className='jump';skip.textContent='Skip to RTC  →';
const layout=()=>{
 const aspect=innerWidth/Math.max(1,innerHeight);
 return aspect<.665?'phone':aspect<1.19?'tablet':'wide'
};
const format=layout();
const net=navigator.connection;
const light=net?.saveData||/2g|3g/.test(net?.effectiveType)||
 (net?.downlink>0&&net.downlink<7.5);
const base='media/intro/';
let phase='loading',done=false,alarm,frame,ready=false,pausedAt,start;
let lawn,formatShown,center,screen,ctx;
let requesting=false,atEnd=false,photoToken=0;
let wanted=format;
const stopVideo=()=>{
 if(!video.hasAttribute('src'))return;
 video.pause();video.remove();video.removeAttribute('src');video.load()
};

const waiting=document.createElement('button');
waiting.type='button';waiting.id='rangoli-wait';waiting.setAttribute('aria-label','Loading intro. Skip to homepage');
const patience=document.createElement('span');
patience.className='rtc-loading-copy';patience.setAttribute('role','status');
const headline=document.createElement('strong');
headline.textContent='Setting the table…';
const note=document.createElement('span');
note.textContent='Thank you for your patience.';
patience.append(headline,note);waiting.append(patience);
const skipWait=skip.cloneNode(true);skipWait.textContent='Skip  →';waiting.append(skipWait);
const clamp=x=>Math.max(0,Math.min(1,x));
function ease(a,b,t){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
function exit(reason){
 if(done)return;
 done=true;ctrl.abort();clearTimeout(alarm);cancelAnimationFrame(frame);
 if(dialog.open)dialog.close();
 dialog.classList.remove('leaving');
 layer.remove();waiting.remove();body.classList.remove('rangoli','rangoli-loading','rtc-choosing');
 for(const n of ['shade','copy','ui','lift'])body.style.removeProperty('--film-'+n);
 stopVideo();
 if(screen)screen.width=screen.height=1;
 running=false;
 const missed=reason==='missed';
 if(!missed&&!preview&&!pageLeft)store('rtc-rangoli','1');
 if(!pageLeft&&nearHero()){
   welcome();
   if(missed&&!manual)invite();
   if(missed&&manual){
     offer.querySelector('p').textContent='The intro couldn’t load. Try again?';
     offer.querySelector('[data-watch]').textContent='Try again';
     offer.hidden=false;
   }
 }
 refreshControl();
 document.dispatchEvent(new Event('rtc-served'));
}
async function heroReady(){
 if(!document.querySelector('#hero .hero-photo')&&document.readyState==='loading'){
   await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true,signal:ctrl.signal}));
 }
 if(done)return;
 const photo=document.querySelector('#hero .hero-photo');
 if(!photo)throw new Error('Hero not found');
 try{await photo.decode()}catch{
   if(done)return;
   recoverHero(photo);
   // Allow picture selection to settle after a fallback or orientation change.
   await nextFrame();
   if(done)return;
   await photo.decode()
 }
 if(!photo.naturalWidth)throw new Error('Hero unavailable');
 return photo.currentSrc
}
// Only one resolution and one orientation are downloaded for a visit.
// Keep the still independent of the video decoder while the visitor decides.
async function prepareLawn(name){
 wanted=name;
 const token=++photoToken;
 const img=new Image();
 img.alt='';img.decoding='async';img.className='rtc-lawn';
 img.src=base+name+'.webp';
 await img.decode();
 if(done||token!==photoToken||phase==='zoom')return;
 if(lawn)lawn.replaceWith(img);
 else layer.insertBefore(img,skip);
 lawn=img;formatShown=name;
}
function nextFrame(){return new Promise(resolve=>{frame=requestAnimationFrame(resolve)})}
function failed(){
 if(!done)exit('missed')
}
function untilLoaded(){
 return new Promise((resolve,reject)=>{
   const check=()=>{
     if(done||video.readyState<3||!Number.isFinite(video.duration))return;
     // Require a continuous buffer through the final lawn frame.
     const ranges=video.buffered;
     if(ranges.length&&ranges.start(0)<.06&&ranges.end(0)>=video.duration-.025)resolve()
   };
   for(const key of ['loadeddata','progress','canplay','canplaythrough','suspend'])listen(video,key,check);
   listen(video,'error',reject);
   video.src=base+format+(light?'-lite':'')+'.mp4'
 })
}
async function resume(){
 if(done||!ready||document.hidden||requesting||atEnd||phase==='zoom'||phase==='choice')return;
 if(!nearHero()){exit();return}
 requesting=true;
 try{
   await video.play();
   if(done||document.hidden||phase!=='loading')return;
   clearTimeout(alarm);
   body.classList.remove('rangoli-loading');
   waiting.remove();
   layer.removeAttribute('aria-hidden');layer.tabIndex=0;
   layer.focus({preventScroll:true});
   phase='montage';played=true;
   update()
 }catch(err){
   if(done||document.hidden||atEnd)return;
   if(err.name==='NotAllowedError'&&phase==='loading'){
     clearTimeout(alarm);
     waiting.classList.add('tap-to-play');
     headline.textContent='Play intro';
     note.textContent='Tap to begin.';
     waiting.setAttribute('aria-label','Play intro');
   }else failed()
 }finally{
   requesting=false;
   if(!done&&!document.hidden&&phase==='montage')alarm=setTimeout(hold,Math.max(0,video.duration-video.currentTime)*1000+1100)
 }
}
function hold(){
 if(done||phase!=='montage'||atEnd)return;
 clearTimeout(alarm);atEnd=true;
 layer.classList.add('on-lawn');
 lawn.style.transition='none';
 stopVideo();
 phase='choice';
 body.classList.add('rtc-choosing');
 if(typeof dialog.showModal!=='function'){choose('off');return}
 dialog.showModal()
}
function choose(value){
 if(done||phase!=='choice')return;
 phase='zoom';
 setSound(value);prepareVoice();
 dialog.classList.add('leaving');
 try{
   screen=document.createElement('canvas');
   ctx=screen.getContext('2d');
   if(!ctx){exit();return}
   layer.append(screen);
   resizeZoom();
   start=performance.now();alarm=setTimeout(exit,2200);
   frame=requestAnimationFrame(tick)
 }catch{exit()}
}
function resizeZoom(){
 const w=layer.clientWidth,h=layer.clientHeight;
 const ratio=Math.min(devicePixelRatio||1,2,1600/Math.max(w,h));
 screen.width=Math.round(w*ratio);screen.height=Math.round(h*ratio);
 register()
}

function register(){
 const hero=document.querySelector('#hero .hero-photo');
 if(!hero)return;
 const b=hero.getBoundingClientRect(),ratio=hero.naturalWidth/hero.naturalHeight||16/9;
 const w=Math.max(b.width,b.height*ratio),h=w/ratio;
 const [ax,ay]=getComputedStyle(hero).objectPosition.split(' ').map(x=>parseFloat(x)*.01);
 center=[clamp((b.left+(b.width-w)*ax+w*.59)/layer.clientWidth),clamp((b.top+(b.height-h)*ay+h*.452)/layer.clientHeight)];
}
// The live hero stays under the photograph. Only this short, user-triggered
// move uses a drawing surface. The C anchors match the three exported stills.
function zoom(t){
 const w=screen.width,h=screen.height,unit=Math.min(w,h);
 const [ax,ay]=formatShown==='wide'?[.708,.475]:formatShown==='tablet'?[.754,.459]:[.802,.471];
 const ratio=lawn.naturalWidth/lawn.naturalHeight;
 const iw=Math.min(Math.max(w,h*ratio),w*(formatShown==='phone'?1.13:1.28));
 const ih=Math.max(h,w/ratio);
 const travel=ease(.26,1.25,t),z=1+3.7*travel*travel;
 const cx=(.5*w+(ax-.5)*iw)*(1-travel)+w*Math.min(formatShown==='wide'?.62:.51,Math.max(.43,center[0]))*travel;
 const yOffset=w/h>=2.2?.61:.5;
 const cy=((h-ih)*yOffset+ay*ih)*(1-travel)+h*Math.min(.62,Math.max(.31,center[1]))*travel;
 ctx.clearRect(0,0,w,h);
 ctx.save();
 ctx.translate(cx,cy);ctx.rotate(.119*travel*travel);ctx.scale(z,z);
 ctx.drawImage(lawn,-ax*iw,-ay*ih,iw,ih);
 ctx.restore();
 if(t<=.55)return;
 const f=clamp((t-.55)/.83);
 const far=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy));
 const radius=unit*.125*(1-(1-clamp(f*3))**3)+far*f**2.29;
 ctx.save();
 ctx.beginPath();ctx.arc(cx,cy,radius,0,2*Math.PI);
 ctx.globalCompositeOperation='destination-out';ctx.fill();
 ctx.globalCompositeOperation='source-over';
 ctx.strokeStyle='#fff0bf';ctx.lineWidth=Math.max(1,unit*.003);
 ctx.shadowColor='#ffbb42';ctx.shadowBlur=unit*.015;
 ctx.stroke();ctx.stroke();
 ctx.beginPath();ctx.arc(cx,cy,radius+unit*.024,f*8,f*8+4.8);
 ctx.strokeStyle='#ffdd86bb';ctx.lineWidth=Math.max(1,unit*.0016);ctx.stroke();
 ctx.restore();
 const intro=ease(1,1.46,t);
 body.style.setProperty('--film-shade',ease(.87,1.32,t));
 body.style.setProperty('--film-copy',intro);
 body.style.setProperty('--film-ui',ease(1.19,1.44,t));
 body.style.setProperty('--film-lift',14*(1-intro)+'px')
}
function tick(stamp){
 if(done||document.hidden)return;
 const t=Math.max(0,(stamp-start)/1000);
 if(t>=1.48){exit();return}
 if(t>=.22&&dialog.open){dialog.close();body.classList.remove('rtc-choosing')}
 try{
   zoom(t);
   if(t>=.25&&lawn.style.visibility!=='hidden')lawn.style.visibility='hidden';
   frame=requestAnimationFrame(tick)
 }catch{exit()}
}
function visibility(){
 if(phase==='choice')return;
 if(document.hidden){
   clearTimeout(alarm);if(phase==='zoom')cancelAnimationFrame(frame);
   pausedAt=performance.now();video.pause()
 }else if(phase==='zoom'){
   if(pausedAt!=null)start+=performance.now()-pausedAt;
   pausedAt=null;alarm=setTimeout(exit,2200);frame=requestAnimationFrame(tick)
 }else{
   if(waiting.classList.contains('tap-to-play')&&phase==='loading')return;
   if(phase==='loading')alarm=setTimeout(failed,limit);
   resume()
 }
}
function resize(){
 if(!innerHeight||!innerWidth)return;
 if(phase==='zoom'){resizeZoom();return}
 if(!ready||layout()===wanted)return;
 if(layout()===formatShown){wanted=formatShown;photoToken++;return}
 // A rotation must never crop the wordmark or restart the montage.
 prepareLawn(layout()).then(()=>{if(phase==='montage')hold()}).catch(failed)
}
async function begin(){
 body.classList.add('rangoli-loading');
 layer.append(video,skip);layer.tabIndex=-1;layer.setAttribute('aria-hidden','true');
 body.prepend(waiting,layer);update();
 waiting.focus({preventScroll:true});
 alarm=setTimeout(failed,limit);
 await Promise.all([untilLoaded(),heroReady(),prepareLawn(format)]);
 if(done)return;
 while(layout()!==formatShown&&!done)await prepareLawn(layout());
 if(done)return;
 // Lay out the hero and the first decoded frame under the opaque loader
 // before starting the playback clock, especially on lower-end devices.
 body.classList.add('rangoli','rangoli-ready');
 layer.id='rangoli';
 await nextFrame();
 if(done)return;
 await nextFrame();
 if(done)return;
 ready=true;
 await resume();
 if(!done&&formatShown!==format)hold()
}
listen(waiting,'click',e=>{
 if(!waiting.classList.contains('tap-to-play')||e.target===skipWait){exit();return}
 resume()
});
listen(layer,'click',hold);
listen(video,'timeupdate',()=>{
 if(phase==='montage'&&video.currentTime>video.duration-.28)layer.classList.add('on-lawn')
});
listen(video,'ended',hold);
listen(video,'error',()=>{if(phase==='montage')failed()});
for(const button of dialog.querySelectorAll('[data-sound]')){
 listen(button,'click',()=>choose(button.dataset.sound))
}
dialog.addEventListener('cancel',event=>{
 event.preventDefault();choose('off')
},{signal:ctrl.signal});

for(const key of ['pagehide','hashchange'])listen(window,key,exit);
listen(window,'scroll',()=>{if(scrollY>32)exit()});
listen(window,'touchmove',()=>{if(!dialog.open&&(phase==='montage'||phase==='loading'))exit()});
listen(window,'wheel',e=>{if(!dialog.open&&(phase==='montage'||phase==='loading')&&(e.deltaY||e.deltaX))exit()});
listen(window,'keydown',e=>{
 if((phase!=='montage'&&phase!=='loading')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(['Escape','Tab','ArrowDown','PageDown'].includes(e.key))exit()
});
listen(window,'resize',resize);
listen(document,'visibilitychange',visibility);
listen(reduce,'change',exit);
begin().catch(failed);
}
})();
