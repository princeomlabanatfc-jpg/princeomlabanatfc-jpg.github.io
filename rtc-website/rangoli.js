/* RTC • Rangoli. A single WebGL pass composites eight photo planes, an
   opening rosette and an overhead garden view over the original homepage. */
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
const layer=document.createElement('button');
let screen=document.createElement('canvas'),ctx=null;
layer.id='rangoli';layer.type='button';layer.setAttribute('aria-label','Skip to the RTC sound choice');
const skip=document.createElement('span');
skip.className='jump';skip.textContent='Skip to RTC  →';
layer.append(screen,skip);
let gl=null;
let portrait=innerWidth/innerHeight<1.06;
let lawnName=portrait?'lawn-tall':'lawn';
const dispose=[],uniform={},images=[];
let sheet,tileW,tileH;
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
listen(waiting,'click',exit);
// Stop at the wide lawn, before the C move begins at 4.98 seconds.
const holdAt=4.72;
let phase='montage';
let start=0,frame=0,alarm,done=false,ar=1,center=[.59,.46];
const clamp=x=>Math.max(0,Math.min(1,x));
function ease(a,b,t){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
function exit(reason){
 if(done)return;
 done=true;ctrl.abort();clearTimeout(alarm);cancelAnimationFrame(frame);
 if(dialog.open)dialog.close();
 dialog.classList.remove('leaving');
 layer.remove();waiting.remove();body.classList.remove('rangoli','rangoli-loading','rtc-choosing');
 for(const n of ['shade','copy','ui','lift'])body.style.removeProperty('--film-'+n);
 // Release the single-use context as a unit, including any pending shader compilation.
 const release=gl&&!gl.isContextLost()&&gl.getExtension('WEBGL_lose_context');
 if(release)release.loseContext();
 else if(gl&&!gl.isContextLost())for(const fn of dispose)fn();
 screen.width=screen.height=1;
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
async function decode(name){
 const base='images/rangoli/'+name;
 const img=new Image();
 img.decoding='async';img.fetchPriority='high';
 img.src=base+'.avif';
 try{await img.decode()}catch{
   if(done)return;
   img.src=base+'.webp';await img.decode();
 }
 return img;
}
// The eight images share a request so late arrivals cannot interrupt a cut.
async function loadMenu(){
 sheet=await decode('menu');
 if(done)return;
 tileW=sheet.naturalWidth/2;tileH=sheet.naturalHeight/4;
 if(!tileW||!tileH)throw new Error('Invalid photo sheet');
}
// The same decoded source feeds both renderers. No eight extra full-size canvases.
function paintTile(context,i,x,y,w,h){
 context.drawImage(sheet,(i%2)*tileW,Math.floor(i/2)*tileH,tileW,tileH,x,y,w,h)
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
let reel,grass;
function uploadLawn(){
 gl.activeTexture(gl.TEXTURE1);
 gl.bindTexture(gl.TEXTURE_2D,grass);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[8]);
 gl.generateMipmap(gl.TEXTURE_2D);
}
function uploadPhotos(){
 const frame=document.createElement('canvas');
 frame.width=816;frame.height=544;
 const paper=frame.getContext('2d',{alpha:false});
 function bind(unit,type){
   const tex=gl.createTexture();dispose.push(()=>gl.deleteTexture(tex));
   gl.activeTexture(unit);gl.bindTexture(type,tex);
   gl.texParameteri(type,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);
   gl.texParameteri(type,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);
   gl.texParameteri(type,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(type,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   return tex
 }
 // One array sample replaces eight conditional sampler branches per lookup.
 const type=gl.TEXTURE_2D_ARRAY;
 reel=bind(gl.TEXTURE0,type);
 gl.texStorage3D(type,10,gl.RGBA8,816,544,8);
 for(let i=0;i<8;i++){
   paintTile(paper,i,0,0,816,544);
   gl.texSubImage3D(type,0,0,0,i,816,544,1,gl.RGBA,gl.UNSIGNED_BYTE,frame);
 }
 gl.generateMipmap(type);frame.width=frame.height=1;
 grass=bind(gl.TEXTURE1,gl.TEXTURE_2D);
 uploadLawn();
}
const vs=`#version 300 es
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const fs=`#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2DArray reel;
uniform sampler2D lawn;
uniform float time,aspect,portrait,progress;
uniform int scene;
uniform vec2 viewport,hero;
out vec4 color;
const float PI=3.14159265;
const vec3 gold=vec3(1.,.595,.168),ivory=vec3(1.,.93,.69);
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float ease(float a,float b,float t){float x=sat((t-a)/(b-a));return x*x*(3.-2.*x);}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float bell(float d,float w){return exp(-sq(d/w));}
vec3 light(vec3 col,vec3 glow){return col+glow*(1.-col*.58);}
vec3 rim(float d,vec3 hue,float px){
 d=abs(d);
 return ivory*.93*bell(d,px*1.34)+hue*(.61*exp(-d/.009)+.22*exp(-d/.052));
}
// All photo sampling is explicit to keep mip levels stable across the moving seams.
vec3 photo(int n,vec2 v,float lod){
 return textureLod(reel,vec3(v,float(n)),lod).rgb;
}
vec2 aim(int n){
 if(n==0)return vec2(.52,.53);
 if(n==1)return vec2(.445,.63);
 if(n==2)return vec2(.56,.52);
 if(n==3)return vec2(.392,.55);
 if(n==4)return vec2(.54,.354);
 if(n==5)return vec2(.455,.54);
 if(n==6)return vec2(.545,.57);
 return vec2(.407,.55);
}
vec3 plate(int n,vec2 q,float edge,float direction){
 const float beat[8]=float[8](.23,.68,1.09,1.45,1.78,2.1,2.44,2.83);
 float t=time-beat[n],signX=n%2==0?1.:-1.;
 float ratio=n<5?1.5:1.77778;
 float z=1.158+signX*t*.34+.08*edge;
 if(n==0)z+=.24*(1.-ease(0.,.34,time));
 if(n==7)z=1.17-.13*ease(2.65,3.3,time);
 float angle=(n==4?-.48:.136*signX)*t;
 vec2 pos=rot(angle)*q;
 vec2 camera=vec2(signX*t*.173,t*.058);
 pos/=1.+dot(pos,vec2(.046,-.054))*t;
 vec2 field=vec2(ratio,1.)*max(1.,aspect/ratio)*z;
 vec2 margin=max(vec2(0.),.5-vec2(aspect,1.)*.513/field);
 vec2 offset=clamp(aim(n)-.5+camera,-margin,margin);
 vec2 v=.5+offset+pos/field;
 float lod=clamp(log2((n==1?1024.:580.)/(field.y*viewport.y)),0.,1.)+edge*1.02;
 vec3 col=photo(n,v,lod);
 if(edge>.02){
   vec2 d=(vec2(.003,.001)*direction+(v-.5)*.014)*edge;
   col=(col*2.+photo(n,v+d,lod)+photo(n,v-d,lod))*.25;
 }
 float lights=smoothstep(.77,1.,col.r)*smoothstep(.46,.88,col.g);
 col+=gold*lights*.19*bell(v.x-.4-t*2.,.142);
 return col;
}
// The bright skewer / rim / petal moves between the two images on each beat.
vec3 beatCut(vec2 q,float px){
 if(progress<0.)return plate(scene,q,0.,0.);
 float u=progress,peak=4.*u*(1.-u);
 float r=length(q),a=atan(q.y,q.x),d,g=0.;
 float farEdge=length(vec2(aspect,1.))*.5;
 vec3 tint=gold;
 if(scene==0){
   float reach=(.5*aspect+.185);
   d=q.x+.32*q.y-mix(-reach,reach,u);
   g=bell(d-.041,.0024)+.45*bell(d+.076,.004);
   tint=vec3(1.,.32,.056);
 }else if(scene==1){
   d=r-mix(-.025,farEdge+.045,u);
   g=bell(d+.029,.0023)+.65*bell(d+.045,.0016);
   tint=vec3(1.,.73,.26);
 }else if(scene==2){
   float k=abs(q.x)+.72*abs(q.y);
   d=k-mix(-.02,.5*aspect+.39,u);
   g=bell(d-.062,.0035);
   tint=vec3(.45,.96,.65);
 }else if(scene==3){
   float wave=sin(a*3.-r*12.+u*3.);
   d=r*(1.+.29*wave)-mix(-.024,farEdge*1.30+.02,u);
   g=bell(d-.03,.003);
   tint=vec3(1.,.38,.08);
 }else if(scene==4){
   vec2 b=vec2(abs(q.x),q.y);
   d=b.x+.26*b.y-mix(-.156,aspect*.5+.156,u);
   g=bell(d-.037,.0025);
   tint=vec3(1.,.56,.4);
 }else if(scene==5){
   d=r*(1.-.122*cos(8.*a+1.6*u))-mix(-.02,farEdge*1.14+.02,u);
   tint=vec3(1.,.52,.2);g=bell(d+.037,.002);
 }else{
   d=q.y+.24*q.x*q.x-mix(-.55,.53+.061*aspect*aspect,u);
   g=bell(d+.052,.002);tint=vec3(1.,.81,.44);
 }
 float f=1.-smoothstep(-px*2.,px*2.,d);
 vec3 col=plate(scene+(f>.5?1:0),q,peak*.72,f>.5?-1.:1.);
 float sparkle=bell(sin(a*2.+u*4.+float(scene)),.18);
 vec3 shine=rim(d,tint,px)+tint*(g*.71+bell(d,.078)*sparkle*.72);
 return light(col,shine*smoothstep(0.,.26,peak));
}
// Eight individual picture planes arranged like a rangoli. As the petals
// unfold, the camera sees the lawn through the opening in the centre.
vec3 rosette(vec2 q,float px,vec3 lawn){
 float turn=.44*ease(2.88,3.57,time)+.52*ease(3.41,4.03,time);
 float t=ease(2.90,3.36,time),open=ease(3.39,4.01,time);
 float radius=length(q),wide=.5*length(vec2(aspect,1.)),unit=min(1.,aspect);
 float angle=atan(q.y,q.x)+PI*.5+turn-.39;
 float slice=PI*.25;
 float id=floor(angle/slice+.5);
 float theta=angle-id*slice;
 float petal=cos(8.*theta),contour=1.-.117*petal;
 float outer=radius*contour;
 float inner=(1.-t)*(wide*1.19)+.058*unit;
 float front=outer-inner;
 float aperture=(.078*unit*ease(3.39,3.58,time)+wide*1.16*open*open);
 float back=outer-aperture;
 vec3 col;
 if(front<0.)col=plate(7,q,0.,0.);
 else{
   int n=int(mod(id+8.,8.));
   float axis=id*slice-PI*.5-turn+.39;
   vec2 basis=vec2(cos(axis),sin(axis));
   float mid=(.282+.045*portrait)*unit+.072*(wide-.6)+.25*aperture;
   vec2 local=rot(.21*sin(axis)+.17-turn*.45)*(q-basis*mid);
   float z=(.69+.17*portrait)*unit+.29*(wide-.6);
   // A shallow tilt about each radial hinge catches a travelling reflection.
   float hinge=dot(local,vec2(basis.y,-basis.x))/z;
   vec2 v=aim(n)+local/vec2(n<5?1.5:1.778,1.)/z/(1.+.21*hinge);
   float fade=ease(.42,.65,(radius-.5*aperture)/unit);
   float lod=clamp(log2(635./(z*viewport.y)),.0,1.5)+4.*fade;
   col=photo(n,v,lod);
   float seam=radius*sin(.5*slice-abs(theta));
   float tip=radius*(1.-.134*petal);
   float arc=tip-unit*(.327+.015*t+.048*portrait)-aperture*.41;
   float bead=abs(theta)*radius+abs(arc);
   float facets=1.-.34*ease(.27,.56,radius/unit)-.35*exp(-seam/.032);
   col=mix(col*facets,vec3(.044,.063,.047),fade*.91);
   col+=vec3(.22,.14,.044)*bell(hinge+.2*sin(3.*turn+axis),.066);
   vec3 metal=rim(seam,gold,px)*.84+gold*.27*bell(seam-.013,px);
   metal+=rim(arc,gold,px)*.55+gold*.57*bell(arc+.012*unit,px);
   metal+=ivory*bell(bead,.015*unit);
   float lace=radius-unit*(.56+.064*petal+.042*cos(16.*theta))-.42*aperture;
   metal+=gold*(.41*bell(lace,px)+.2*bell(lace+.018*unit,px));
   col=light(col,metal*(1.-.63*fade));
 }
 vec3 trace=rim(front,gold,px)+.76*rim(front+.018*unit,gold,px);
 if(time>3.39){
   col=mix(lawn,col,smoothstep(-px,px,back));
   trace*=smoothstep(-px,px,back);
   trace+=rim(back,ivory,px)+rim(back-.024*unit,gold,px)*.64;
 }
 float gleam=bell(sin(4.*angle),.26);
 float glow=bell(radius,.131*unit)*bell(time-3.45,.135);
 return light(col,trace*(.83+.45*gleam)+glow*vec3(1.3,.85,.3));
}
// Top-down camera. The final orbit is tied to the C in each source aspect
// and lands on the actual dessert plate under the transparent canvas.
vec4 overhead(vec2 q,float px){
 float mob=portrait;
 float ar=mix(1.5,941./1672.,mob);
 float cover=max(1.,aspect/ar);
 float base=mob>.5?min(cover*1.024,max(.89,aspect/.444)):cover*1.058;
 float arrive=pow(1.-ease(3.41,4.38-.14*mob,time),1.94);
 float move=ease(4.98,5.97,time),dive=move*move;
 float zoom=base*(1.+1.66*arrive)*(1.-.024*ease(3.89,5.17,time))*(1.+3.7*dive);
 float angle=-.121*arrive+.008*(4.5-time)+.119*dive;
 vec2 metric=vec2(aspect,1.);
 vec2 uvC=mix(vec2(.701,.455),vec2(.753,.465),mob);
 vec2 focus=(uvC-.5)*vec2(ar,1.);
 // Interpolate in screen space so the zoom never pushes the C past the right edge.
 vec2 origin=vec2(-.025*arrive,mix(-.021,-.006,mob));
 vec2 target=clamp(hero,vec2(.43,.31),vec2(mix(.62,.51,mob),.62));
 vec2 axis=focus-((focus-origin)*(1.-move)/(1.+3.7*dive)+rot(-angle)*((target-.5)*metric)*move/zoom);
 vec2 pos=rot(-angle)*q/zoom+axis;
 vec2 v=.5+pos/vec2(ar,1.);
 float rail=smoothstep(.35,.55,length(pos*vec2(.71,1.)));
 v+=pos*rail*.021*arrive;
 float lod=max(0.,log2(mix(1024.,1672.,mob)/(zoom*viewport.y)));
 vec3 col=textureLod(lawn,v,lod).rgb;
 if(arrive>.01||move>.02){
   vec2 d=(v-mix(vec2(.5),uvC,move))*(arrive*.029+dive*.034);
   col=(col*2.+textureLod(lawn,v+d,lod+.61).rgb+textureLod(lawn,v-d,lod+.61).rgb)*.25;
 }
 // Light travels over the real highlights in the lawn photograph.
 float hot=smoothstep(.37,.98,col.r)*smoothstep(.23,.95,col.g);
 float chase=bell(v.x+.22*(v.y-.45)-(time-3.70)*.93,.082);
 float flicker=sin(dot(v,vec2(167.,397.))+time*9.);
 col*=vec3(.965,.99,1.08);
 col=light(col,hot*gold*(chase*.93+.095*(1.+flicker)));
 float bottom=ease(.11,.26,q.y)*(1.-ease(4.94,5.28,time));
 col*=1.-.49*bottom;
 float alpha=1.;
 if(time>5.12){
   vec2 c=rot(angle)*(focus-axis)*zoom;
   vec2 d=q-c;
   float a=atan(d.y,d.x),r=length(d),unit=min(aspect,1.);
   float progress=ease(5.12,6.08,time);
   float spark=ease(5.12,5.36,time);
   float iris=sat((time-5.27)/.83);
   float farthest=length(abs(c)+metric*.5);
   float radius=unit*.125*(1.-pow(1.-sat(iris*3.),3.))+farthest*pow(iris,2.29);
   float edge=r-radius;
   float offset=unit*(.035+.023*sin(a*2.+progress*7.))*spark;
   vec3 ring=rim(edge,gold,px)*spark;
   ring+=rim(edge-offset,gold,px)*(.45+.36*cos(a+progress*11.))*spark;
   ring+=rim(edge-offset*.46,ivory,px)*(.3+.29*sin(3.*a-progress*14.))*spark;
   float head=a-progress*8.7;
   float arc=exp(-sq(sin(head*.5)*3.))*bell(edge,.026);
   float flare=bell(length(d-radius*vec2(cos(progress*8.7),sin(progress*8.7))),.045*unit);
   col=light(col,ring+ivory*arc*1.8*spark+gold*flare*spark*1.4);
   alpha=smoothstep(-px*2.,0.,edge);
 }
 return vec4(col,alpha);
}
// A few out-of-focus pin lights on different focal planes.
vec3 pinlights(vec2 q,float px){
 vec3 glow=vec3(0.);
 float intensity=(1.-ease(4.45,5.28,time))*(1.-.74*ease(2.93,3.46,time));
 for(int j=0;j<3;j++){
   float k=float(j);
   vec2 grid=q*(5.+k*2.5);
   grid+=vec2(.6*sin(time*.77+k)+k*12.,time*(1.02+.39*k));
   vec2 cell=floor(grid);
   float seed=hash(cell+vec2(k+.17,k));
   if(seed>.78){
     vec2 at=fract(grid)-.18-.64*vec2(hash(cell+1.08),hash(cell+.385));
     float b=bell(length(at),.028+.034*seed)*.49+bell(length(at),.136)*.14;
     float blink=.55+.45*sin(29.*seed+time*(2.+k));
     glow+=b*blink*mix(gold,ivory,seed)*intensity*.75;
   }
 }
 return glow;
}
void main(){
 vec2 p=vec2(gl_FragCoord.x/viewport.x,1.-gl_FragCoord.y/viewport.y);
 vec2 q=(p-.5)*vec2(aspect,1.);
 float px=1./viewport.y;
 vec4 result=vec4(0.,0.,0.,1.);
 if(time<2.90)result.rgb=beatCut(q,px);
 else{
   if(time>=3.39)result=overhead(q,px);
   if(time<4.01)result.rgb=rosette(q,px,result.rgb);
 }
 vec3 rgb=result.rgb;
 if(time<5.28)rgb=light(rgb,pinlights(q,px));
 float vig=dot(p-.5,p-.5);
 rgb*=1.-.76*vig;
 rgb+=vec3((hash(gl_FragCoord.xy+floor(time*25.))-.5)*.009);
 color=vec4(clamp(rgb,0.,1.)*result.a,result.a);
}`;
async function build(){
 const parallel=gl.getExtension('KHR_parallel_shader_compile');
 if(!parallel){useCanvas();return}
 const program=gl.createProgram();dispose.push(()=>gl.deleteProgram(program));
 for(const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
   gl.attachShader(program,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(program);gl.flush();
 const deadline=performance.now()+600;
 while(true){
   if(done||ctx)return;
   if(gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR))break;
   if(performance.now()>deadline){useCanvas();return}
   await new Promise(resolve=>setTimeout(resolve,16));
 }
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 for(const key of ['time','aspect','portrait','viewport','hero','scene','progress'])uniform[key]=gl.getUniformLocation(program,key);
 gl.uniform1i(gl.getUniformLocation(program,'reel'),0);
 gl.uniform1i(gl.getUniformLocation(program,'lawn'),1);
}
// Use the same local photos on devices without WebGL and when opened from disk.
function useCanvas(){
 if(ctx)return;
 const next=document.createElement('canvas');
 screen.replaceWith(next);screen=next;ctx=screen.getContext('2d');
 if(!ctx)throw new Error('Canvas unavailable');
 if(layer.isConnected)size();
}
function drawCanvas(t,n,u){
 const c=ctx,w=screen.width,h=screen.height,x=w/2,y=h/2;
 const radius=Math.hypot(x,y),unit=Math.min(w,h),tau=Math.PI*2;
 function cover(i,zoom=1,dx=x,dy=y,scale=1){
   const height=i<5?tileH:Math.round(tileW*9/16);
   const s=zoom*scale*Math.max(w/tileW,h/height);
   const fx=[.52,.445,.56,.39,.54,.455,.545,.407,.5][i];
   paintTile(c,i,dx-w*scale/2+(w*scale-tileW*s)*fx,dy-height*s/2,tileW*s,height*s);
 }
 function stroke(p,shade='#ffbd54'){
   c.save();c.strokeStyle='#fff1c4';c.lineWidth=Math.max(1,unit*.003);c.shadowBlur=unit*.018;
   c.shadowColor=shade;c.stroke(p);c.stroke(p);c.restore();
 }
 function bloom(r,petals,turn=0){
   const p=new Path2D();
   for(let j=0;j<=160;j++){
     const a=tau*j/160,d=r*(1+.118*Math.cos(a*petals+turn));
     p.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);
   }
   p.closePath();return p;
 }
 function inside(p,paint,shade){
   c.save();c.clip(p);paint();c.restore();stroke(p,shade);
 }
 c.clearRect(0,0,w,h);
 if(t<2.9){
   const shot=i=>cover(i,1.09+.065*Math.sin(t*5+i));
   shot(n);
   if(u<0)return;
   let p=new Path2D();
   if(n===0||n===4||n===6){
     const d=(w+.32*h)*u;
     if(n===6)p.rect(0,0,w,h*u);
     else{p.moveTo(0,0);p.lineTo(d,0);p.lineTo(d-.32*h,h);p.lineTo(-h,h);p.closePath()}
   }else if(n===2){
     const a=(x+y)*u;p.moveTo(x-a,y);p.lineTo(x,y-a);p.lineTo(x+a,y);p.lineTo(x,y+a);p.closePath();
   }else if(n===1)p.arc(x,y,radius*u,0,tau);
   else p=bloom(radius*u*1.15,n===3?3:8,6*u);
   inside(p,()=>shot(n+1),n===2?'#6effb5':'#ffb045');return;
 }
 const garden=()=>{
   const img=images[8],s=Math.max(w/img.width,h/img.height)*(portrait?1.01:1.04);
   const travel=ease(4.98,5.97,t),z=(1+1.66*Math.pow(1-ease(3.41,4.3,t),2))*(1+3.7*travel*travel);
   const ax=(portrait?.753:.701)*img.width,ay=(portrait?.465:.455)*img.height;
   const cx=x+(ax-img.width/2)*s*(1-travel),cy=y+(ay-img.height/2)*s*(1-travel);
   c.drawImage(img,cx-ax*s*z,cy-ay*s*z,img.width*s*z,img.height*s*z);
   if(t>5.27){
     const f=clamp((t-5.27)/.83),p=new Path2D();
     const r=unit*.125*(1-(1-clamp(f*3))**3)+Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))*f**2.29;
     p.arc(cx,cy,r,0,tau);
     c.save();c.globalCompositeOperation='destination-out';c.fill(p);c.restore();stroke(p);
   }
 };
 if(t>=4.01){garden();return}
 const turn=.44*ease(2.9,3.57,t)+.52*ease(3.41,4.01,t);
 for(let i=0;i<8;i++){
   const a=(i-2)*tau/8-turn+.39,p=new Path2D();
   p.moveTo(x,y);p.arc(x,y,radius+2,a-tau/16,a+tau/16);p.closePath();
   inside(p,()=>cover(i,1.06,x+Math.cos(a)*unit*.24,y+Math.sin(a)*unit*.24,.99));
 }
 stroke(bloom(unit*.35,8,8*turn));
 if(t<3.45)inside(bloom((1-ease(2.90,3.45,t))*radius*1.16,8,8*turn),()=>cover(7,1.12));
 if(t>3.4)inside(bloom(ease(3.4,4.01,t)**2*radius*1.17,8,8*turn),garden);
}
function register(){
 const hero=document.querySelector('#hero .hero-photo');
 if(!hero)return;
 const b=hero.getBoundingClientRect(),ratio=hero.naturalWidth/hero.naturalHeight||16/9;
 const w=Math.max(b.width,b.height*ratio),h=w/ratio;
 const [ax,ay]=getComputedStyle(hero).objectPosition.split(' ').map(x=>parseFloat(x)*.01);
 center=[clamp((b.left+(b.width-w)*ax+w*.59)/layer.clientWidth),clamp((b.top+(b.height-h)*ay+h*.452)/layer.clientHeight)];
}
function size(){
 const host=layer.isConnected?layer:waiting;
 const w=host.clientWidth,h=host.clientHeight;
 if(!w||!h){exit('missed');return}
 ar=w/h;
 const scale=Math.min(2,devicePixelRatio||1,1750/Math.max(w,h));
 const width=Math.round(w*scale),height=Math.round(h*scale);
 if(screen.width!==width)screen.width=width;
 if(screen.height!==height)screen.height=height;
 if(ctx){if(layer.isConnected)register();return}
 gl.viewport(0,0,screen.width,screen.height);
 gl.uniform2f(uniform.viewport,screen.width,screen.height);
 gl.uniform1f(uniform.aspect,ar);gl.uniform1f(uniform.portrait,+portrait);if(layer.isConnected)register();
}
const cuts=[.46,.9,1.28,1.62,1.94,2.26,2.62],widths=[.135,.14,.123,.12,.116,.127,.14];
function draw(t){
 let scene=0;
 while(scene<7&&t>cuts[scene]+widths[scene])scene++;
 const progress=scene===7||t<cuts[scene]-widths[scene]?-1:ease(cuts[scene]-widths[scene],cuts[scene]+widths[scene],t);
 if(!images[8])return false;
 if(ctx)drawCanvas(t,scene,progress);
 else{
   gl.uniform1f(uniform.time,t);gl.uniform1i(uniform.scene,scene);
   gl.uniform1f(uniform.progress,progress);gl.uniform2fv(uniform.hero,center);
   gl.drawArrays(gl.TRIANGLES,0,3);
 }
 skip.style.opacity=.95*(1-ease(4.15,4.55,t));
 if(t>5.27){
   const intro=ease(5.72,6.18,t);
   body.style.setProperty('--film-shade',ease(5.59,6.04,t));
   body.style.setProperty('--film-copy',intro);
   body.style.setProperty('--film-ui',ease(5.91,6.16,t));
   body.style.setProperty('--film-lift',14*(1-intro)+'px')
 }
 return true
}
let started=false,ready=false,pauseAt=null,previousFrame=-100;
function hold(){
 if(done||phase!=='montage')return;
 clearTimeout(alarm);cancelAnimationFrame(frame);
 phase='choice';
 if(!draw(holdAt)){exit('missed');return}
 body.classList.add('rtc-choosing');
 if(typeof dialog.showModal!=='function'){choose('off');return}
 dialog.showModal();
}
function choose(value){
 if(done||phase!=='choice')return;
 phase='zoom';
 setSound(value);prepareVoice();
 dialog.classList.add('leaving');
 register();
 start=performance.now()-holdAt*1000;
 previousFrame=-100;
 alarm=setTimeout(exit,2200);
 frame=requestAnimationFrame(tick)
}
for(const button of dialog.querySelectorAll('[data-sound]')){
 listen(button,'click',()=>choose(button.dataset.sound))
}
dialog.addEventListener('cancel',event=>{
 event.preventDefault();choose('off')
},{signal:ctrl.signal});
function watchdog(){
 if(phase==='montage'){try{hold()}catch(err){failed(err)}}
 else if(phase==='zoom')exit()
}
function tick(stamp){
 if(done||pauseAt!==null||phase==='choice')return;
 try{
   if(!start){
     start=stamp;clearTimeout(alarm);alarm=setTimeout(watchdog,5400)
   }
   const t=Math.max(phase==='zoom'?holdAt:0,(stamp-start)/1000);
   if(scrollY>32){exit();return}
   if(phase==='montage'&&t>=holdAt){hold();return}
   if(phase==='zoom'&&dialog.open&&t>=4.94){
     dialog.close();body.classList.remove('rtc-choosing')
   }
   if(t>=6.2){exit();return}
   if(stamp-previousFrame<12){frame=requestAnimationFrame(tick);return}
   previousFrame=stamp;
   if(!draw(t)){exit('missed');return}
   frame=requestAnimationFrame(tick)
 }catch(err){failed(err)}
}
function failed(err){
 if(done)return;
 console.warn('RTC intro unavailable',err.message);
 exit('missed');
}
function refreshSize(){
 size();
 if(!done&&phase==='choice')draw(holdAt)
}
function resize(){
 const tall=innerWidth/innerHeight<1.06;
 const next=tall?'lawn-tall':'lawn';
 if(next!==lawnName){
   lawnName=next;
   decode(next).then(img=>{
     if(done||next!==lawnName)return;
     images[8]=img;portrait=tall;
     if(!ctx)uploadLawn();
     refreshSize();
   }).catch(failed);
 }
 if(layer.isConnected)refreshSize();
}
function startVisible(){
 if(done||!ready||started||document.hidden||!innerWidth||!innerHeight)return;
 if(!nearHero()){exit();return}
 started=true;played=true;clearTimeout(alarm);
 waiting.replaceWith(layer);body.classList.remove('rangoli-loading');
 body.classList.add('rangoli','rangoli-ready');
 document.dispatchEvent(new Event('rtc-served'));
 resize();
 if(done)return;

 listen(layer,'click',()=>{if(phase==='montage')hold()});
 if(manual||document.activeElement===body)layer.focus({preventScroll:true});
 start=0;
 alarm=setTimeout(watchdog,5700);
 draw(0);frame=requestAnimationFrame(tick)
}
function visibility(){
 if(phase==='choice')return;
 if(document.hidden){
   clearTimeout(alarm);
   if(started&&pauseAt===null){pauseAt=performance.now();cancelAnimationFrame(frame)}
 }else if(!started){
   alarm=setTimeout(()=>exit('missed'),limit);startVisible();
 }else if(pauseAt!==null){
   const now=performance.now();
   if(start)start+=now-pauseAt;
   pauseAt=null;
   alarm=setTimeout(watchdog,start?Math.max(400,(phase==='zoom'?6700:5400)-(now-start)):5700);
   frame=requestAnimationFrame(tick);
 }
}
// Keep the loading screen until a real full-size draw has completed.
// Poll the GPU without a synchronous readPixels or finish on the main thread.
function nextFrame(){
 return new Promise(resolve=>{frame=requestAnimationFrame(resolve)})
}
async function prime(){
 size();
 if(done)return;
 if(!draw(0))throw new Error('Opening frame unavailable');
 if(!ctx){
   const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   gl.flush();
   if(sync){
     let result;
     do{
       await nextFrame();
       if(done||ctx)return;
       result=gl.clientWaitSync(sync,0,0)
     }while(result===gl.TIMEOUT_EXPIRED);
     gl.deleteSync(sync);
     if(result===gl.WAIT_FAILED||gl.getError()!==gl.NO_ERROR){
       useCanvas();size();draw(0)
     }
   }
 }
 await nextFrame();
 if(!done)await nextFrame()
}
// The wait screen gets a paint opportunity before a cold GPU start.
async function prepareRenderer(){
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 if(done)return;
 if(location.protocol!=='file:'){
   try{gl=screen.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'})}catch{}
 }
 if(gl)await build().catch(()=>{if(!done)useCanvas()});
 else useCanvas()
}
async function begin(){
 body.classList.add('rangoli-loading');
 body.prepend(waiting);update();
 waiting.focus({preventScroll:true});
 alarm=setTimeout(()=>exit('missed'),limit);
 const menu=loadMenu(),hero=heroReady();
 const garden=decode(lawnName).then(img=>{if(!done)images[8]=img});
 let [heroSrc]=await Promise.all([hero,menu,garden,prepareRenderer()]);
 if(done)return;
 await nextFrame();
 if(done)return;
 if(!ctx){try{uploadPhotos()}catch{useCanvas()}}
 while(!done){
   const tall=innerWidth/innerHeight<1.06;
   if(tall!==portrait){
     const name=tall?'lawn-tall':'lawn';
     const photo=await decode(name);
     if(done)return;
     images[8]=photo;portrait=tall;lawnName=name;
     if(!ctx)uploadLawn()
   }
   if(heroSrc!==document.querySelector('#hero .hero-photo').currentSrc)heroSrc=await heroReady();
   if(done)return;
   await prime();
   if(done)return;
   if(portrait===(innerWidth/innerHeight<1.06)&&heroSrc===document.querySelector('#hero .hero-photo').currentSrc)break;
 }
 ready=true;startVisible();
}
for(const key of ['pagehide','hashchange'])listen(window,key,exit);
listen(window,'scroll',()=>{if(scrollY>32)exit()});
listen(window,'touchmove',()=>{if(!dialog.open&&phase==='montage')exit()});
listen(window,'wheel',e=>{if(!dialog.open&&phase==='montage'&&(e.deltaY||e.deltaX))exit()});
listen(window,'keydown',e=>{
 if(phase!=='montage'||e.ctrlKey||e.metaKey||e.altKey)return;
 if(['Escape','Tab','ArrowDown','PageDown'].includes(e.key))exit()
});
listen(window,'resize',()=>{if(!started)startVisible();else if(innerHeight&&innerWidth)resize()});
listen(document,'visibilitychange',visibility);
listen(document,'DOMContentLoaded',register);
listen(screen,'webglcontextlost',()=>{useCanvas();if(phase==='choice')draw(holdAt)});
listen(reduce,'change',exit);
begin().catch(failed);
}
})();
