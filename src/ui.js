const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=t=>t*t*(3-2*t);
const shades=['#ffc18a','#89d9ff','#d2b2ff','#ff9c76','#a2e9ff'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const view={index:0,yaw:0,pitch:.105,roll:.21,zoom:1,time:3,center:[.53,.56],wave:10,touch:[0,0],form:1};
let goal={...view},last=0,elapsed=0,dirty=true,step=1,paused=reduced,warp=null,quality=1,dragging=false;
let toastTimer,saveLock=false;
const chips=[],worlds=$('worlds'),speed=$('speed'),creator=$('creator'),guide=$('guide');
const modal=()=>creator.open||guide.open;
const coarse=matchMedia('(pointer:coarse)').matches;
if(coarse){$('tapTip').textContent='Tap to ripple';$('zoomTip').textContent='Pinch to zoom'}
function say(message){
 clearTimeout(toastTimer);$('toast').textContent=message;$('toast').classList.add('on');
 toastTimer=setTimeout(()=>$('toast').classList.remove('on'),1850);
}
function thumbnails(){
 resize(260,260);
 for(let i=0;i<scenes.length;i++){
  const btn=document.createElement('button');
  btn.className='world';btn.type='button';
  btn.dataset.tip=scenes[i].name+' · '+(i+1);
  btn.setAttribute('aria-label',scenes[i].name);
  btn.onclick=()=>visit(i);
  if(i===4){writeText('✦');gather()}
  render({index:i,zoom:[1.22,1.49,.76,1.91,1.74][i],center:[.5,.5],time:3});
  btn.style.backgroundImage='url('+canvas.toDataURL('image/jpeg',.93)+')';
  if(i===4){writeText('rahulwaskel');gather()}
  worlds.append(btn);chips.push(btn);
 }
}
function label(){
 let i=view.index;
 $('name').textContent=scenes[i].name;
 $('number').textContent='0'+(i+1);
 document.documentElement.style.setProperty('--accent',shades[i]);
 document.querySelector('.dash').style.background='linear-gradient(90deg, var(--accent) '+20*(i+1)+'%, #ffffff43 '+20*(i+1)+'%)';
 chips.forEach((b,k)=>b.setAttribute('aria-current',k===i?'true':'false'));
}
function screen(centered=false){
 const aspect=innerWidth/innerHeight;
 const compact=innerWidth<=805&&!(innerHeight<=530&&aspect>1);
 let center=centered?[.5,.5]:compact?[.5,clamp(.5+115/innerHeight,.61,.69)]:[.536,.556];
 const width=[1.26,1.41,1.10,.78,1.38][view.index];
 const limit=compact&&innerHeight<690?.58:compact?.74:1;
 return {center,fit:Math.min(centered?1.12:limit,aspect/width)};
}
function resetView(instant){
 const s=scenes[view.index];
 for(let key of ['yaw','pitch','roll','zoom']){
  goal[key]=s[key];if(instant)view[key]=s[key];
 }
 dirty=true;
}
function setScene(i){
 view.index=i;view.time=3;view.wave=10;
 view.form=reduced?1:0;
 resetView(true);label();score.tune(i);
}
function visit(i,fast=false,force=false){
 i=(i+scenes.length)%scenes.length;
 if(i===view.index&&!force&&!warp){resetView(false);return}
 if(warp && warp.to===i&&!force)return;
 if(reduced){setScene(i);return}
 warp={to:i,start:performance.now(),length:fast?1280:2050,done:false};
 document.body.classList.add('travel');score.jump();
 dirty=true;
}
function advance(dir,fast=false){visit((warp?warp.to:view.index)+dir,fast)}
$('next').onclick=()=>advance(1,true);
$('prev').onclick=()=>advance(-1,true);
$('warp').onclick=()=>advance(1);
function setRate(rate){
 step=rate;
 $('rate').textContent=rate+'×';speed.value=rate;
 speed.setAttribute('aria-valuetext',rate+' times normal speed');
}
function pause(state){
 paused=state;
 const text=paused?'Resume':'Pause';
 $('pause').setAttribute('aria-label',text+' time');
 $('pause').dataset.tip=text+' · P';
 $('pause').querySelector('use').setAttribute('href',paused?'#playIcon':'#pauseIcon');
 if(!paused && !step)setRate(1);
 dirty=true;
}
$('pause').onclick=()=>pause(!paused);
$('rate').onclick=()=>{setRate(1);pause(false)};
speed.oninput=()=>{setRate(+speed.value);pause(step===0)};
pause(reduced);
$('sound').onclick=async()=>{
 try{
  const enabled=await score.toggle();
  $('sound').setAttribute('aria-pressed',enabled);
  $('soundText').textContent=enabled?'Sound on':'Sound off';
 }catch{say('Audio is unavailable in this browser.')}
};
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{say('Use your browser’s fullscreen option.')}
}
$('fullscreen').onclick=full;
document.onfullscreenchange=()=>{
 const enabled=!!document.fullscreenElement;
 $('fullscreen').querySelector('use').setAttribute('href',enabled?'#shrink':'#expand');
 $('fullscreen').dataset.tip=enabled?'Exit fullscreen · F':'Fullscreen · F';
};
function clean(){
 document.body.classList.toggle('clean');dirty=true;
}
$('reveal').onclick=clean;
$('help').onclick=()=>guide.showModal();
document.querySelectorAll('.dismiss').forEach(b=>b.onclick=()=>b.closest('dialog').close());
for(const dialog of [guide,creator]){
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
 });
}
let drawMode=false;
const phrase=$('phrase'),sketch=$('sketch'),brush=sketch.getContext('2d');
function edit(draw){
 drawMode=draw;
 $('typeTab').setAttribute('aria-pressed',!draw);$('drawTab').setAttribute('aria-pressed',draw);
 $('typeBox').hidden=draw;$('drawBox').hidden=!draw;
 $('creatorError').textContent='';
 if(!draw){phrase.focus();phrase.select()}
}
$('make').onclick=()=>{creator.showModal();edit(drawMode)};
$('typeTab').onclick=()=>edit(false);
$('drawTab').onclick=()=>edit(true);
$('clear').onclick=()=>brush.clearRect(0,0,1600,512);
function sketchPoint(e){
 let rect=sketch.getBoundingClientRect();
 return [(e.clientX-rect.left)*1600/rect.width,(e.clientY-rect.top)*512/rect.height];
}
sketch.onpointerdown=e=>{
 if(!e.isPrimary)return;
 sketch.setPointerCapture(e.pointerId);
 brush.beginPath();brush.strokeStyle='#ffffff';brush.lineWidth=34;
 brush.lineJoin=brush.lineCap='round';
 let [x,y]=sketchPoint(e);brush.moveTo(x,y);brush.lineTo(x+.1,y);brush.stroke();
 $('creatorError').textContent='';
};
sketch.onpointermove=e=>{
 if(!sketch.hasPointerCapture(e.pointerId))return;
 brush.lineTo(...sketchPoint(e));brush.stroke();
};
function createStars(){
 if(drawMode){ink.clearRect(0,0,1600,512);ink.drawImage(sketch,0,0)}
 else writeText(phrase.value.trim());
 if(!gather()){
  $('creatorError').textContent=drawMode?'Draw something first.':'Type something first.';
  return;
 }
 creator.close();$('make').blur();visit(4,false,true);
}
$('cast').onclick=createStars;
phrase.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();createStars()}};
const contacts=new Map();
let start,pinch,lastTap=0,lastSpot=[-1,-1];
function distance(){
 let [a,b]=[...contacts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);
}
function zoomBy(mult){
 goal.zoom=clamp(goal.zoom*mult,.48*scenes[view.index].zoom,scenes[view.index].zoom*3.8);dirty=true;
}
canvas.onwheel=e=>{
 e.preventDefault();if(!warp)zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode?18:1),-200,200)*.0015));
};
canvas.onpointerdown=e=>{
 if(warp||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);
 contacts.set(e.pointerId,[e.clientX,e.clientY]);
 if(contacts.size===1){start=[e.clientX,e.clientY];dragging=false}
 if(contacts.size===2){pinch=distance();dragging=true}
};
canvas.onpointermove=e=>{
 let old=contacts.get(e.pointerId);if(!old||warp)return;
 contacts.set(e.pointerId,[e.clientX,e.clientY]);
 if(contacts.size>1){
  let d=distance();if(pinch>0)zoomBy(d/pinch);pinch=d;return;
 }
 if(!dragging&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<4)return;
 dragging=true;
 let dx=(e.clientX-old[0])*4.32/innerHeight;
 let dy=(e.clientY-old[1])*3.2/innerHeight;
 const i=view.index;
 goal.yaw+=dx;
 goal.pitch=clamp(goal.pitch-dy,-1.56,1.56);
 if(i===0||i===3)goal.roll+=dx*.54;
 dirty=true;
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>contacts.delete(e.pointerId);
canvas.onpointerup=e=>{
 if(!contacts.has(e.pointerId))return;
 contacts.delete(e.pointerId);
 if(dragging||warp)return;
 const now=performance.now();
 const x=e.clientX/innerWidth, y=e.clientY/innerHeight;
 if(now-lastTap<310&&Math.hypot(x-lastSpot[0],y-lastSpot[1])<.063){
  lastTap=0;view.wave=10;resetView(false);say('View reset');return;
 }
 lastTap=now;lastSpot=[x,y];
 view.touch=[(x-view.center[0])*innerWidth/innerHeight,1-y-view.center[1]];
 if(!reduced)view.wave=.001;
 score.chime(Math.min(15,Math.floor(4+x*12)),x*1.8-.9);
 dirty=true;
};
function save(){
 if(saveLock||warp)return;
 saveLock=true;
 try{
  const aspect=innerWidth/innerHeight;
  const longSide=2560;
  const w=Math.round(Math.min(1,aspect)*longSide),h=Math.round(Math.min(1,1/aspect)*longSide);
  const s=screen(true);
  resize(w,h);
  render({...view,zoom:view.zoom*s.fit,center:s.center,form:1,wave:10});
  canvas.toBlob(blob=>{
   if(!blob){say('Could not save the view.');return}
   let link=document.createElement('a');link.href=URL.createObjectURL(blob);
   link.download='Pocket Universe - '+scenes[view.index].name+'.png';link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   say('Wallpaper saved · '+w+' × '+h);
  },'image/png');
 }finally{dirty=true;saveLock=false;draw(performance.now(),true)}
}
$('capture').onclick=save;
window.addEventListener('keydown',e=>{
 if(modal()||e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented)return;
 if(e.target===speed&&e.key.startsWith('Arrow'))return;
 if(e.repeat && !e.key.startsWith('Arrow')){if(e.key===' ')e.preventDefault();return}
 if(e.key===' '&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;
 const key=e.key.toLowerCase();
 const commands={
  ' ':()=>advance(1),arrowright:()=>advance(1,true),arrowleft:()=>advance(-1,true),
  m:()=>$('sound').click(),f:full,s:save,p:()=>pause(!paused),c:()=>$('make').click(),
  r:()=>resetView(false),h:clean,'?':()=>$('help').click(),
  escape:()=>{if(document.body.classList.contains('clean'))clean()}
 };
 if(/^[1-5]$/.test(key)){e.preventDefault();visit(+key-1,true)}
 else if(commands[key]){e.preventDefault();commands[key]()}
});
document.querySelectorAll('button').forEach(b=>b.addEventListener('click',e=>{if(e.detail>0)b.blur()}));
window.addEventListener('resize',()=>{quality=1;dirty=true});
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();$('failure').hidden=false;$('error').textContent='The graphics connection was interrupted. Reload to reconnect.';
});
let count=0,total=0;
function draw(now,forced=false){
 let dt=last?clamp((now-last)/1000,0,.12):.016;
 last=now;
 if(!document.hidden)score.update();
 const moving=!paused || warp || view.wave<2.72 || view.form<1;
 if((!moving||modal())&&!dirty&&!forced)return;
 elapsed+=dt;
 if(!paused&&!modal())view.time+=dt*step;
 if(view.wave<2.72)view.wave+=dt;
 if(view.form<1)view.form=Math.min(1,view.form+dt*.63);
 let strength=0,transit=0,boost=1;
 if(warp){
  transit=clamp((now-warp.start)/warp.length,0,1);
  if(transit>=.5&&!warp.done){setScene(warp.to);warp.done=true}
  const phase=1-Math.abs(transit*2-1);
  strength=ease(phase);
  boost=transit<.5?1+phase**4*3.8:1-.94*strength;
  if(transit>.78)document.body.classList.remove('travel');
  if(transit>=1){warp=null;transit=0;strength=0}
 }
 dirty=false;
 for(let key of ['zoom','yaw','pitch','roll']){
  let diff=goal[key]-view[key];
  if(Math.abs(diff)>.0001){view[key]+=diff*(1-Math.exp(-dt*13.2));dirty=true}
  else view[key]=goal[key];
 }
 const pixels=innerWidth*innerHeight;
 const cap=Math.min(devicePixelRatio,Math.sqrt(2300000/pixels))*quality;
 resize(Math.max(1,Math.round(innerWidth*cap)),Math.max(1,Math.round(innerHeight*cap)));
 const {center,fit}=screen(document.body.classList.contains('clean'));
 view.center=center;
 render({...view,transit,strength,zoom:view.zoom*fit*boost});
 if(!warp && !paused && !modal() && !forced && elapsed>1.8 && !document.hidden){
  count++;total+=dt;
  if(count>=60){
   const hz=count/total;
   if(hz<31)quality=Math.max(.67,quality*.88);
   else if(hz>54)quality=Math.min(1,quality*1.045);
   count=total=0;
  }
 }
}
function animate(now){
 if(!document.hidden)draw(now);
 requestAnimationFrame(animate);
}
thumbnails();
chips.forEach(b=>b.addEventListener('click',e=>{if(e.detail>0)b.blur()}));
label();draw(performance.now(),true);
document.body.classList.remove('booting');
requestAnimationFrame(animate);
