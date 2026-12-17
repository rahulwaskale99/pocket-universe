const pointsShader=program(SHADERS.point,'#version 300 es\n'+SHADERS.common+'\n'+SHADERS.vertex);
const fields={};
function field(id,count,make){
 const rand=rng(771),normal=()=>rand()+rand()+rand()+rand()-2;
 const values=new Float32Array(count*8);
 for(let i=0;i<count;i++) values.set(make(rand,normal,i),i*8);
 if(!fields[id]){
  const vao=gl.createVertexArray(),vbo=gl.createBuffer();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  for(let i=0;i<2;i++){
   gl.enableVertexAttribArray(i);
   gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);
  }
  fields[id]={vao,vbo}; gl.bindVertexArray(null);
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,fields[id].vbo);
 gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW);
 fields[id].count=count;
}
field(2,95000,(random,bell,i)=>{
 let r=Math.pow(random(),1.26)*2.95+.014;
 let phase=-3.65*Math.log(.27+r)+Math.PI*(i%2);
 let a=phase+bell()*(.58/(r+.25))+.115*Math.cos(r*9.);
 let y=bell()*.132;
 let col=[.51,.68,1.32],s=random();
 if(i%7===0) a+=1.35;
 if(i%4===0){a=random()*6.283;y*=1.67;s*=.948}
 if(i%6===0)col=[1,.24,.61];
 if(i%11===0)col=[1,.88,.67];
 if(r<.44+random()*.49){col=[1,.63,.36];y*=1.48;}
 if(i%10===0){r*=1.4;y*=2.5;}
 return [Math.cos(a)*r,y,Math.sin(a)*r,s,...col,random()];
});
field('dust',775,(random,bell,i)=>{
 let s=random();
 return [(random()-.5)*12,(random()-.5)*7,bell(),s,.68,.8,1,random()];
});
const drawing=document.createElement('canvas');
drawing.width=1600; drawing.height=512;
const ink=drawing.getContext('2d',{willReadFrequently:true});
function writeText(text){
 const size=397;
 ink.clearRect(0,0,drawing.width,drawing.height);
 ink.fillStyle='#fff'; ink.font='bold '+size+'px "Segoe UI", Arial, sans-serif';
 ink.letterSpacing='0.03em';ink.textAlign='center';ink.textBaseline='middle';
 let width=ink.measureText(text).width;
 if(width>1510)ink.font='bold '+Math.floor(size*1510/width)+'px "Segoe UI", Arial, sans-serif';
 ink.fillText(text,800,236,1540);
}
function gather(){
 let px=ink.getImageData(0,0,1600,512).data;
 let mask=[],minX=1600,maxX=0,minY=512,maxY=0;
 for(let j=0;j<px.length;j+=4){
  if(px[j+3]<80)continue;
  let i=j/4,x=i%1600,y=i/1600|0;
  minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
  mask.push(i);
 }
 if(!mask.length)return false;
 let scale=Math.min(6.35/(maxX-minX+1),2.15/(maxY-minY+1));
 field(4,41000,(random,bell,i)=>{
  let v=mask[random()*mask.length|0];
  let spread=i%12===0?.38:i%3===0?.037:.008;
  let x=((v%1600)-(minX+maxX)/2)*scale+spread*bell();
  let y=((minY+maxY)/2-Math.floor(v/1600))*scale+spread*bell();
  let z=bell()*(.24+spread);
  let q=Math.min(1,Math.max(0,x/5+.5+bell()*.32));
  let c=i%11===0?[1,.66,.35]:[.21+q*.51,1.02-.77*q,1.5];
  let mag=random()*(i%14===0?1:.978);
  if(i%29===0){x=bell()*3.88;y=bell()*2.88;z*=4;mag*=1.02;}
  return [x,y,z,mag,...c,random()];
 });
 return true;
}
writeText('rahulwaskel');gather();
function renderPoints(vars,base){
 const layer=fields[vars.index]||fields.dust;
 if(!layer)return;
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 setup(pointsShader,base,{form:1,touch:[0,0],...vars});
 gl.bindVertexArray(layer.vao);
 gl.drawArrays(gl.POINTS,0,layer.count);
 gl.bindVertexArray(null);gl.disable(gl.BLEND);
}
