const score=(()=>{
 let ctx, bus, echo, bed, hiss, delay, playing=false, scene=0, tick=0, next=0;
 const roots=[55,73.416,65.406,49,82.407];
 const scale=[1,1.125,1.2,1.5,1.78,2,2.25,2.4,3,3.56,4,4.5,4.8,6,7.12,8];
 function gain(level,to){
  let node=ctx.createGain();node.gain.value=level;node.connect(to);return node;
 }
 function init(){
  ctx=new AudioContext();
  const comp=ctx.createDynamicsCompressor();
  comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=4;
  comp.connect(ctx.destination);
  bus=gain(0,comp);
  echo=ctx.createConvolver();
  const len=ctx.sampleRate*4.5|0;
  let impulse=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let i=0;i<2;i++){
   let d=impulse.getChannelData(i);
   for(let j=0;j<len;j++)d[j]=(Math.random()*2-1)*Math.pow(1-j/len,3.2);
  }
  echo.buffer=impulse;echo.connect(gain(.55,bus));
  delay=ctx.createDelay(2);delay.delayTime.value=.49;
  delay.connect(gain(.21,bus));delay.connect(gain(.34,delay));delay.connect(echo);
  hiss=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const data=hiss.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 }
 function pan(out,x){
  let p=ctx.createStereoPanner();p.pan.value=x;p.connect(out);return p;
 }
 function tone(hz,volume,attack,duration,offset=0,x=0,destination=bus,end=hz){
  let t=ctx.currentTime+offset;
  const o=ctx.createOscillator(), amp=gain(0,pan(destination,x));
  amp.connect(echo);
  amp.gain.setValueAtTime(.000001,t);
  amp.gain.exponentialRampToValueAtTime(volume,t+attack);
  amp.gain.exponentialRampToValueAtTime(.000001,t+duration);
  o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
  o.connect(amp);o.start(t);o.stop(t+duration+.01);
  o.onended=()=>{amp.disconnect();o.disconnect()};
 }
 function chime(step,x,level=1){
  if(!playing)return;
  let hz=roots[scene]*scale[step]*2;
  tone(hz,.089*level,.036,4.4,0,x);
  tone(hz*1.002,.061*level,.072,4.9,0,x*.73,delay);
  tone(hz*2.007,.023*level,.02,2.23,.03,-x);
  tone(hz*3,.009*level,.01,1.48,0,x);
 }
 function retire(){
  if(!bed)return;
  let at=ctx.currentTime;
  bed.amp.gain.cancelScheduledValues(at);
  bed.amp.gain.setTargetAtTime(0,at,.47);
  for(let voice of bed.voices)voice.stop(at+3.);
  bed=null;
 }
 function tune(i){
  scene=i;
  if(!playing)return;
  retire();
  const root=roots[i], at=ctx.currentTime;
  const pad=gain(0,bus);pad.connect(echo);
  bed={amp:pad,voices:[]};
  pad.gain.setTargetAtTime(1,at,.85);
  let intervals=[[1,2,3,4.5],[1,2,3,5],[1,1.5,3,4.8],[1,2,2.4,4],[1,1.5,3,5]][i];
  intervals.forEach((ratio,j)=>{
   for(let side of [-1,1]){
    let v=ctx.createOscillator(), trem=ctx.createOscillator();
    let vol=[.075,.039,.031,.013][j];
    let amp=gain(vol,pan(pad,.53*side));
    v.frequency.value=root*ratio+side*(.052+j*.059);
    v.connect(amp);trem.frequency.value=.044+j*.019+side*.012;
    trem.connect(gain(vol*.67,amp.gain));v.start();trem.start();
    bed.voices.push(v,trem);
   }
  });
  next=at+1.8;tick=0;
 }
 function jump(){
  if(!playing)return;
  let at=ctx.currentTime, noise=ctx.createBufferSource(), b=ctx.createBiquadFilter();
  let g=gain(.0001,bus);g.connect(echo);
  noise.buffer=hiss;noise.connect(b);b.type='bandpass';b.Q.value=.82;b.connect(g);
  b.frequency.setValueAtTime(78,at);b.frequency.exponentialRampToValueAtTime(2350,at+.78);
  b.frequency.exponentialRampToValueAtTime(95,at+2.2);
  g.gain.exponentialRampToValueAtTime(.24,at+.75);
  g.gain.exponentialRampToValueAtTime(.0001,at+2.4);
  noise.start();noise.stop(at+2.5);
  tone(48,.14,.72,1.24,0,0,bus,311);
  tone(108,.19,.05,2.68,.75,0,bus,27);
 }
 function update(){
  if(!playing||ctx.currentTime<next)return;
  const melody=[5,8,10,12,9,8,5,3,5,6,8,10,8,3,4,5];
  chime(melody[tick%16],Math.sin(tick*1.72)*.59,.33);
  next=ctx.currentTime+[1.35,2.7,1.35,4.05][tick%4];
  tick++;
 }
 async function toggle(){
  if(!ctx)init();
  await ctx.resume();
  playing=!playing;
  bus.gain.setTargetAtTime(playing?.63:0,ctx.currentTime,.12);
  if(playing){tune(scene);chime(8,0,.67)}
  else retire();
  return playing;
 }
 document.addEventListener('visibilitychange',()=>{
  if(ctx&&playing)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{});
 });
 return {toggle,chime,tune,jump,update};
})();
