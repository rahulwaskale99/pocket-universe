precision highp float;
precision highp sampler2D;
uniform vec2 res, center;
uniform float time, yaw, pitch, roll, zoom, transit, wave, seed, strength;
uniform int index;
uniform vec3 theme;
uniform sampler2D noiseTex, geodesic, panorama;
const float PI=3.14159265359;
const float TAU=6.28318530718;
#define sat(x) clamp(x,0.,1.)
#define ss smoothstep
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float sq(float x){return x*x;}
float gauss(float x){return exp(-x*x);}
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
vec4 noise4(vec2 p){return textureLod(noiseTex,(p+.5)/512.,0.);}
float n(vec2 p){
 vec2 i=floor(p),f=fract(p);
 return noise4(i+f*f*(3.-2.*f)).r;
}
float n3(vec3 p){
 vec3 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 vec2 u=i.xy+f.xy+i.z*vec2(37.,17.);
 vec2 r=noise4(u).rg;
 return mix(r.x,r.y,f.z);
}
float fb(vec2 p){
 float f=0.;
 mat2 m=mat2(1.72,1.13,-1.13,1.72);
 f+=.51*n(p); p=m*p+7.3;
 f+=.25*n(p); p=m*p+15.;
 f+=.125*n(p);p=m*p+2.;
 f+=.065*n(p);p=m*p+13.;
 f+=.033*n(p);p=m*p;
 return f+.017*n(p);
}
float fb3(vec3 p){
 float f=0.;
 f+=.51*n3(p);p=p.yzx*2.04+8.;
 f+=.25*n3(p);p=p.yzx*2.04+3.;
 f+=.13*n3(p);p=p.yzx*2.04+19.;
 f+=.07*n3(p);p=p.yzx*2.04+4.;
 return f+.04*n3(p);
}
vec3 toWorld(vec3 p){
 p.yz=rot(pitch)*p.yz;
 p.xz=rot(yaw)*p.xz;
 return p;
}
vec3 toCamera(vec3 p){
 p.xz=rot(-yaw)*p.xz;
 p.yz=rot(-pitch)*p.yz;
 p.xy=rot(roll)*p.xy;
 return p;
}
