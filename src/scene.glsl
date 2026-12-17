out vec4 frag;
uniform vec2 touch;
vec3 sky(vec3 ray){
 vec3 v=toWorld(ray);
 vec2 uv=vec2(atan(v.x,-v.z)/TAU,asin(clamp(v.y,-1.,1.))/PI)+vec2(.51,.54);
 uv=1.-abs(mod(uv,2.)-1.);
 vec3 dust=textureLod(panorama,uv,0.).rgb;
 dust=dust*dust;
 dust*=mix(vec3(1.),theme,.27);
 return dust*.31;
}
#include
void main(){
 vec2 uv=(gl_FragCoord.xy-res*center)/res.y;
 float impulse=0.;
 if(wave>0. && wave<2.7){
   vec2 d=uv-touch;
   float z=length(d)-wave*.57;
   impulse=gauss(z*37.)*(1.-ss(.0,1.48,wave));
   uv+=normalize(d+1.e-7)*(.045*impulse-.019*gauss(z*14.));
 }
 vec2 p=rot(-roll)*uv/(.176*zoom);
 vec3 rd=normalize(vec3(p*.178,-1.));
 vec3 c=RENDER;
 c+=theme*.092*impulse;
 frag=vec4(max(vec3(0.),c),1.);
}
