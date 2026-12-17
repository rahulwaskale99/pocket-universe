float bend(vec2 pos){
 vec2 u=textureLod(geodesic,pos,0.).rg;
 return dot(u,vec2(1.,1./255.));
}
vec3 disk(float r,vec2 v,float order){
 float t=time*.32;
 float R=r/3.;
 float l=log(R);
 float vel=t*1.4*pow(R,-1.43);
 vec2 axis=rot(vel+2.4*l)*v;
 float eddy=n3(vec3(axis*3.,l*6.+15.));
 float gas=fb3(vec3(axis*7.,l*20.+eddy*2.));
 float f=l+.023*(gas-.5)+.026*(eddy-.5);
 float cloud=fb3(vec3(axis*16.,f*92.));
 float lines=n(vec2(f*385.,gas*4.+1.8));
 float grain=n3(vec3(axis*77.,f*840.));
 float streak=fb(vec2(l*39.,3.7*axis.y+axis.x*2.));
 float heat=.32+.98*sq(cloud)+.41*lines+.34*grain+.82*streak;
 heat*=heat*.46*(.45+gas);
 heat*=.78+.35*ss(.16,.86,n(vec2(l*184.,gas*2.)));
 float inner=ss(2.82,3.44,r);
 float outer=1.-ss(8.,16.,r);
 float beam=pow(1.-.38*v.x/sqrt(max(R,1.)),2.);
 float x=inner*outer*heat*beam*pow(1./R,3.4);
 float hot=ss(.03,1.62,x);
 vec3 flame=mix(vec3(1.,.073,.009),vec3(1.,.39,.11),sat(1.18/R-.12+hot*.45));
 flame=mix(flame,vec3(1.,.87,.65),hot);
 return flame*x*1.86*(1.-.14*order);
}
vec3 hole(vec2 p){
 float b=max(.00001,length(p));
 vec2 d=p/b;
 float theta=abs(pitch);
 float flip=pitch<0.?-1.:1.;
 d.y*=flip;
 float angle=atan(sin(theta),-d.y*cos(theta));
 float u=(b*2.598076+0.)/32.;
 float bendAngle=bend(vec2(u,.5/1024.))*16.;
 vec2 skyPolar=p*.177-normalize(p+1.e-8)*min(10.,bendAngle-PI);
 vec3 ray=vec3(normalize(skyPolar+1.e-8)*sin(length(skyPolar)),-cos(length(skyPolar)));
 vec3 c=vec3(0.);
 if(b>1.) c=sky(ray);
 for(int i=1;i>=0;i--){
  float a=angle+PI*float(i);
  float w=bend(vec2(u,(1.5+1022.*a/TAU)/1024.));
  float r=1./max(w,.0001);
  if(r>2.82 && r<16.){
   vec2 v=normalize(vec2(d.x*sin(a),cos(a)/max(.001,cos(theta))));
   float alpha=ss(2.82,3.5,r)*(1.-ss(7.,15.,r));
   c=c*(1.-alpha*.95)+disk(r,v,float(i));
  }
 }
 float radius=abs(b-1.);
 float az=1.-.4*d.x;
 c+=vec3(1.,.59,.26)*az*(.85*gauss(radius*224.)+.074*exp(-radius*31.)+.011*exp(-radius*6.));
 float h=abs(p.y)/(.026+.08*b);
 c+=vec3(1.,.335,.074)*(.047*gauss(h)+.009*gauss(h*.29))*ss(.91,1.4,b)*(1.-ss(3.,6.8,b));
 return c;
}
