vec3 star(vec2 p){
 float r=length(p);
 vec2 dir=p/max(.0001,r);
 vec3 limb=toWorld(vec3(dir,0.));
 float t=.065*time;
 vec3 shift=vec3(0.,t*.32,-t*.42);
 vec3 c=sky(normalize(vec3(p*.178,-1.)));
 vec3 red=vec3(1.,.018,.035);
 vec3 gold=vec3(1.,.41,.048);
 float h=r-1.;
 vec3 dlimb=limb;
 dlimb.xz=rot(-t*.57)*dlimb.xz;
 if(h>-.02){
   vec3 f=dlimb;
   float stream=fb3(f*12.+shift);
   float b=fb3(f*42.+h*4.+stream*2.+shift);
   float stria=n3(f*149.+shift+stream*4.+h*7.);
   float falloff=exp(-max(h,.0)*(2.7+5.*b));
   float ray=pow(sat(.09+stream*.55+b*.62+.23*stria),4.);
   c+=red*(.085+ray*.36)*falloff;
   c+=vec3(.85,.075,.007)*falloff*falloff*ray*.37;
   c+=red*(ray+.2)*.35*exp(-max(h,0.)*30.);
   float flame=fb3(f*59.+shift*2.-(h*24.)*f.zyx);
   c+=gold*1.4*pow(flame,3.)*exp(-max(0.,h)*44.);
   for(int j=0;j<8;j++){
    float i=float(j);
    float a=1.39+i*2.27+.18*sin(t+i);
    vec2 v=rot(a)*p;
    float size=.048+.13*sq(sin(i*41.+t*.31));
    vec2 q=(v-vec2(.963,0.))/size;
    if(length(q)>1.9)continue;
    q.x+=.135*sin(q.y+t+i);
    float az=atan(q.y,q.x);
    float turb=fb(vec2(az*3.,length(q)*3.-t*3.+i));
    float loop=length(q)+.32*(turb-.5);
    float strands=fb(vec2(loop*67.,az*1.8-t*3.));
    float arch=gauss((loop-1.)*7.)*strands*strands*(1.4+sin(i+t*2.));
    c+=(vec3(1.,.13,.023)*1.3+gold*(.15+flame))*arch;
   }
 }
 if(h<0.){
  vec3 v=toWorld(vec3(p,sqrt(1.-r*r)));
  v.xz=rot(-t*.57)*v.xz;
  vec3 q=v*4.5+shift;
  float cells=fb3(q);
  float fold=fb3(q*2.5+3.6*cells+shift);
  float twist=fb3(q*6.7+fold*5.+shift*2.);
  float arcs=1.-abs(fb3(q*12.+6.*twist+shift*2.)-.5)*2.;
  float grain=n3(v*256.+shift*5.+twist*5.);
  float plasma=.33*cells+.29*fold+.24*twist+.11*arcs+.12*grain;
  float activity=ss(.52,.77,plasma);
  float fissure=sq(sq(arcs))*ss(.44,.68,fold);
  vec3 core=mix(vec3(.37,.006,.007),vec3(1.05,.085,.007),ss(.34,.61,plasma));
  core+=vec3(1.54,.62,.15)*activity*activity;
  core+=vec3(.87,.24,.061)*fissure;
  core*=.33+twist*.48+grain*.48;
  core*=.56+.44*ss(.26,.59,cells);
  core+=vec3(1.,.38,.063)*(1.+twist)*exp(h*82.);
  c=mix(core,c,ss(-.016,0.,h+.015*(grain-.5)));
 }
 return c;
}
