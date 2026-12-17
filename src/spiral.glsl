vec3 spiral(vec2 p){
 vec3 c=sky(normalize(vec3(p*.178,-1.)))*.78;
 vec3 V=toWorld(vec3(0.,0.,1.));
 vec3 pos=toWorld(vec3(p,0.));
 float dist=length(p);
 float thickness=ss(.005,.135,abs(V.y));
 float z=-pos.y/(abs(V.y)<.01?.01:V.y);
 vec2 q=(pos+z*V).xz;
 float r=length(q);
 if(r<4.){
  float roll=.113*time;
  q=rot(-roll)*q;
  float phase=-3.65*log(.27+r);
  vec2 b=rot(-phase)*q;
  float grain=fb(q*8.6);
  float warp=fb(q*3.4+.41*grain);
  float dust=fb(17.*q+warp*3.);
  float a=atan(b.y,b.x)+.64*(warp-.5);
  float strands=.5+.5*cos(2.*a+.25*(dust-.5));
  float arms=pow(strands,5.)+.25*pow(.5-.5*cos(2.*a+.82),8.);
  float h=fb(q*6.+warp*1.7);
  float cloud=pow(.96*max(.08,h+.29*grain+.21*warp-.08),3.);
  float lane=ss(.34,.7,dust+.23*(grain-.5));
  vec3 blue=mix(vec3(.27,.27,1.),vec3(.75,.19,.73),ss(.32,.69,grain));
  vec3 base=mix(vec3(.96,.61,.38),blue,ss(.36,1.17,r));
  vec3 gas=base*(.103+.99*arms)*cloud*(.28+lane*.93);
  gas+=vec3(.25,.42,1.)*pow(strands,12.)*lane*h*.14;
  gas+=vec3(1.,.094,.163)*ss(.6,.8,grain)*arms*.46*lane;
  gas*=exp(-r*.86)*(1.-ss(2.25,3.78,r));
  c+=gas*thickness*1.7;
 }
 c+=vec3(.21,.24,.78)*.033*gauss(dist*.51);
 c+=vec3(1.,.52,.3)*(.48*gauss(dist*2.7)+.092*gauss(dist*1.09));
 c+=vec3(1.,.85,.62)*3.2*gauss(dist*6.);
 c+=vec3(1.,.9,.8)*3.8*gauss(dist*14.);
 return c;
}
