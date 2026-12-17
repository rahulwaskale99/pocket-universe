'use strict';
const $=id=>document.getElementById(id);
const canvas=$('universe');
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,preserveDrawingBuffer:false,powerPreference:"high-performance"});
if(!gl) throw Error("Open in Chrome or Edge with WebGL 2 and hardware acceleration.");
const hdr=!!gl.getExtension("EXT_color_buffer_float");
const SHADERS=__SHADERS__;
const uniformCache=new Map(), programs=new Map();
const triangle=`#version 300 es
void main(){
 vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(a*2.-1.,0.,1.);
}`;
function shader(kind,code){
 const object=gl.createShader(kind);
 gl.shaderSource(object,code);gl.compileShader(object);
 if(!gl.getShaderParameter(object,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(object));
 return object;
}
function program(code,vertex=triangle){
 let pr=gl.createProgram();
 for(let sh of [shader(gl.VERTEX_SHADER,vertex),shader(gl.FRAGMENT_SHADER,"#version 300 es\n"+SHADERS.common+"\n"+code)]){
  gl.attachShader(pr,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
 const map={};
 for(let i=0;i<gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);i++){
  const {name,type}=gl.getActiveUniform(pr,i);
  map[name]=[gl.getUniformLocation(pr,name),type];
 }
 uniformCache.set(pr,map);
 return pr;
}
function rng(start){
 let i=start;
 return ()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296);
}
function texture(w,h,pixels,repeat=false,light=false){
 const floating=light && hdr;
 const tex=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,floating?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,floating?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,pixels);
 const edge=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,edge);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,edge);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 return tex;
}
function target(w,h,light=true,repeat=false){
 const tex=texture(w,h,null,repeat,light);
 const fbo=gl.createFramebuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Unable to create image buffer.");
 return {tex,fbo,w,h};
}
function fillNoise(){
 const side=512,rand=rng(974), arr=new Uint8Array(side*side*4);
 for(let i=0;i<arr.length;i++)arr[i]=rand()*256;
 for(let i=0;i<side*side;i++){
  let x=(i%512+37)%512,y=((i>>9)+17)%512;
  arr[i*4+1]=arr[4*(x+y*512)];
 }
 return texture(side,side,arr,true);
}
// Integrate the Schwarzschild null orbit in inverse radius u, in units of the horizon.
// Rows encode u(phi) along each ray. Row zero records its escape direction.
function lightPaths(){
 const W=4096,H=1024, table=new Uint8Array(W*H*4),dt=2*Math.PI/(H-2);
 function pack(x,y,v){
  let o=(x+W*y)*4, m=Math.min(65025,Math.round(v*65025));
  table[o]=Math.floor(m/255);table[o+1]=m%255;
 }
 for(let x=0;x<W;x++){
  let u=0,v=W/((x+.5)*32),a=0;
  for(let j=1;j<H;j++){
   pack(x,j,u);
   if(u===1)continue;
   v+=dt*.5*u*(1.5*u-1);
   u+=dt*v;
   a+=dt;
   if(u<0){a-=u/v;break}
   if(u>1){u=1;continue}
   v+=dt*.5*u*(1.5*u-1);
  }
  pack(x,0,a/16);
 }
 return texture(W,H,table);
}
function setup(pr,target,params){
 gl.bindFramebuffer(gl.FRAMEBUFFER,target?target.fbo:null);
 gl.viewport(0,0,target?target.w:canvas.width,target?target.h:canvas.height);
 gl.useProgram(pr);
 let unit=0;
 for(let [name,[loc,type]] of Object.entries(uniformCache.get(pr))){
  const x=params[name];
  if(x===undefined)continue;
  if(type===gl.SAMPLER_2D){
   gl.activeTexture(gl.TEXTURE0+unit);
   gl.bindTexture(gl.TEXTURE_2D,x);
   gl.uniform1i(loc,unit++);
  }else if(type===gl.FLOAT)gl.uniform1f(loc,x);
  else if(type===gl.FLOAT_VEC2)gl.uniform2fv(loc,x);
  else if(type===gl.FLOAT_VEC3)gl.uniform3fv(loc,x);
  else gl.uniform1i(loc,x);
 }
}
function pass(pr,target,params){
 setup(pr,target,params);gl.drawArrays(gl.TRIANGLES,0,3);
}
const noiseTex=fillNoise(), geodesic=lightPaths(), skyBuffer=target(4096,2048,false,true);
pass(program(SHADERS.sky),skyBuffer,{noiseTex});
const panorama=skyBuffer.tex;
const blur=program(SHADERS.blur), finish=program(SHADERS.post);
const scenes=[
 {key:'hole',name:'Black Hole',pitch:.105,yaw:0,roll:.21,zoom:1,theme:[1,.55,.23]},
 {key:'planet',name:'Ringed Planet',pitch:-.31,yaw:.1,roll:-.3,zoom:1.38,theme:[.25,.75,1]},
 {key:'spiral',name:'Spiral Galaxy',pitch:-.63,yaw:.4,roll:.23,zoom:.89,theme:[.62,.46,1]},
 {key:'star',name:'Red Giant',pitch:.3,yaw:0,roll:-.22,zoom:1.43,theme:[1,.19,.067]},
 {key:'letters',name:'Stardust',pitch:0,yaw:0,roll:0,zoom:1,theme:[.42,.88,1]}
];
const buffers=[];
function resize(w,h){
 if(w===canvas.width && h===canvas.height && buffers.length)return;
 canvas.width=w;canvas.height=h;
 for(let {tex,fbo} of buffers){gl.deleteTexture(tex);gl.deleteFramebuffer(fbo)}
 buffers.length=0;
 for(let i=0;i<7;i++){
  buffers.push(target(w,h));
  w=Math.max(1,w>>1);h=Math.max(1,h>>1);
 }
}
function buildScene(i){
 if(!programs.has(i)){
  let key=scenes[i].key;
  programs.set(i,program(SHADERS.scene.replace('#include',SHADERS[key]).replace('RENDER',key+'(p)')));
 }
 return programs.get(i);
}
function render(state){
 let base=buffers[0];
 let pr=buildScene(state.index);
 const vars={geodesic,noiseTex,panorama,res:[base.w,base.h],transit:0,strength:0,wave:0,seed:0,...scenes[state.index],...state};
 gl.disable(gl.BLEND);
 pass(pr,base,vars);
 if(typeof renderPoints==='function')renderPoints(vars,base);
 for(let j=1;j<buffers.length;j++){
  const b=buffers[j];
  pass(blur,b,{src:buffers[j-1].tex, size:[b.w,b.h],stepSize:.92});
 }
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 for(let j=buffers.length-2;j>0;j--){
  const b=buffers[j];
  pass(blur,b,{src:buffers[j+1].tex, size:[b.w,b.h],stepSize:.81});
 }
 gl.disable(gl.BLEND);
 pass(finish,null,{...vars,base:base.tex,bloom:buffers[1].tex});
}
