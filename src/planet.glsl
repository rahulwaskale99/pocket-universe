vec2 rings(float r){
 float band=ss(1.19,1.57,r)*(1.-ss(2.49,2.52,r));
 float thin=ss(2.55,2.558,r)*(1.-ss(2.57,2.574,r));
 float wide=ss(1.59,1.61,r)*(1.-ss(2.09,2.13,r));
 float div=ss(2.1,2.112,r)*(1.-ss(2.194,2.2,r))+.8*gauss((r-2.42)*360.);
 float x=n(vec2(176.*r,4.));
 float f=n(vec2(516.*r,15.));
 float gr=.43*x+.32*f+.25*n(vec2(52.*r,55.));
 float alpha=(band*(.38+wide*.42)*(1.-.91*div)+thin*.6)*(.44+gr);
 return vec2(sat(alpha),.36+.62*gr+.23*wide+.15*sin(r*44.));
}
vec3 giant(vec3 N,vec3 L){
 vec3 v=N;
 v.xz=rot(-time*.052)*v.xz;
 float lat=v.y;
 vec3 q=v*vec3(5.,23.,5.);
 q.xz=rot(.12*sin(lat*17.)+lat*3.)*q.xz;
 float swirl=fb3(q*.8)-.5;
 float temp=fb3(q*2.+swirl*1.9);
 float h=lat+.046*swirl+.015*(temp-.5);
 float ribbon=fb(vec2(h*32.,2.));
 float zone=.45+.17*sin(h*11.)+.07*cos(h*24.)+.36*(ribbon-.53);
 float stripes=fb(vec2(h*146.,2.2+swirl))-.5;
 float gas=zone+stripes*.28+(temp-.5)*.27;
 vec3 c=mix(vec3(.014,.045,.14),vec3(.061,.32,.54),ss(.22,.54,gas));
 c=mix(c,vec3(.44,.77,.79),ss(.46,.79,gas));
 c+=vec3(.86,.85,.76)*.47*ss(.56,.88,gas+.13*temp);
 c*=.85+.27*temp+.26*stripes;
 float sun=dot(N,L);
 float t=-N.y/L.y;
 float shadow=0.;
 if(t>0.)shadow=rings(length(N+t*L)).x;
 vec3 V=toWorld(vec3(0.,0.,1.));
 float mu=sat(dot(V,N));
 float rim=pow(1.-mu,3.5);
 vec3 haze=vec3(.057,.48,1.);
 vec3 lit=c*(1.34*pow(sat(sun+.034),.78))*(1.-shadow*.9);
 lit+=c*vec3(.013,.022,.036)*(.22+rim);
 lit+=haze*rim*(.05+2.3*ss(-.45,.82,sun));
 lit+=haze*.013*exp(-22.*abs(sun));
 return lit;
}
vec3 planet(vec2 p){
 float r=length(p);
 vec3 L=normalize(vec3(-.91,.51,.12));
 vec3 V=toWorld(vec3(0.,0.,1.));
 vec3 o=toWorld(vec3(p,0.));
 float z=sqrt(max(0.,1.-r*r));
 vec3 c=sky(normalize(vec3(p*.178,-1.)));
 float lit=ss(-.52,.76,dot(o/max(.001,r),L));
 c+=vec3(.043,.37,1.)*((.08+.74*lit)*exp(-abs(r-1.)*64.)+.068*lit*exp(-abs(r-1.)*5.));
 float depth=-40.;
 if(r<1.){
  c=giant(o+V*z,L);depth=z;
 }
 float t=-o.y/(abs(V.y)<.001?.001:V.y);
 vec3 b=o+t*V;
 float rb=length(b);
 if(t>depth&&rb<2.58&&rb>1.18){
  vec2 data=rings(rb);
  float shade=length(b-L*min(dot(b,L),0.));
  float shadow=ss(.95,1.045,shade);
  float forward=pow(sat(-dot(L,V)),3.);
  vec3 ice=mix(vec3(.26,.38,.53),vec3(.85,.8,.69),data.y);
  vec3 rc=ice*data.y*(.032+shadow*(.56+forward*1.4));
  rc+=vec3(.18,.39,.67)*.017;
  c=mix(c,rc,data.x);
  if(data.x>.2)depth=t;
 }
 for(int i=0;i<2;i++){
  float m=float(i);
  float a=.066*time*(1.-.48*m)+.43+m*3.2;
  vec3 moon=vec3((2.82+.46*m)*cos(a),.92-m*1.6,2.95*sin(a));
  float rad=.107+.047*m;
  float along=dot(moon,V);
  vec3 q=(o+V*along-moon)/rad;
  float md=length(q);
  if(md<1.&&depth<along){
   vec3 normal=q+sqrt(1.-md*md)*V;
   float craters=fb3(normal*6.);
   float sun=sat(dot(normal,L));
   c=vec3(.66,.71,.76)*pow(craters,1.5)*(.015+sun);
   c+=vec3(.03,.088,.21)*pow(md,10.)*(.2+sun);
  }
 }
 return c;
}
