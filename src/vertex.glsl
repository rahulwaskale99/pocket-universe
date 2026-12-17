layout(location=0) in vec4 particle;
layout(location=1) in vec4 tint;
out vec4 light;
uniform float form;
uniform vec2 touch;
void main(){
 vec3 q=particle.xyz;
 float s=particle.w;
 float v=tint.w;
 vec3 col=tint.xyz;
 float flicker=.73+.27*sin(v*534.2+time*(.81+1.1*s));
 if(index==2){
   q.xz=rot(.113*time)*q.xz;
   q=toCamera(q);
   col*=.52;
 }else if(index==4){
   float a=time*.39+v*437.;
   q+=.008*vec3(sin(a),cos(a*1.3),sin(a*.7));
   q.xy+=.065*pow(s,10.)*vec2(cos(a),sin(a));
   q.z+=sin(time*.71+q.x*1.12)*.14;
   q=toCamera(q);
   float fly=ss(0.,1.,sat(form*1.38-.38*v));
   float t=(1.-fly);
   q*=1.+t*(.5+4.*v);
   q.xy=rot(t*4.)*q.xy+vec2(cos(v*336.),sin(v*336.))*t*3.;
   col*=1.65;
 }else{
   q=toCamera(q);q.xy+=vec2(.012*time,.006*time)*v;
   q.xy=mod(q.xy+vec2(6.,3.5),vec2(12.,7.))-vec2(6.,3.5);
 }
 vec2 scr=q.xy*.176*(index==4||index==2?zoom:1.);
 float pulse=0.;
 if(wave>0. && wave<2.7){
   vec2 dir=scr-touch;
   float r=length(dir);
   pulse=gauss(8.*(r-.57*wave))*(1.-ss(.2,2.,wave));
   vec2 scatter=vec2(sin(v*777.),cos(v*777.));
   scr+=pulse*((.07+v*.19)*normalize(dir+.00001)+scatter*.132);
   col+=theme*.66*pulse;
 }
 if(index==0||index==1||index==3){
   col*=ss(.95,1.26,length(scr)/(.176*zoom));
 }
 vec2 position=center+scr*vec2(res.y/res.x,1.);
 gl_Position=vec4(2.*position-1.,0.,1.);
 float sparkle=pow(s,8.);
 float size=1.18+sparkle*1.78+pow(s,75.)*5.;
 float scale=pow(zoom,.69)*res.y/710.;
 gl_PointSize=clamp(size*scale,1.35,38.);
 float density=min(1.,sq(size*scale/1.35));
 light=vec4(col*flicker*density*(.18+sparkle*1.23+.4*pulse),s);
}
