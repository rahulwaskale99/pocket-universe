out vec4 frag;
vec3 stars(vec2 p,float scale,float threshold){
 vec2 q=p*scale;
 vec2 id=floor(q), d=fract(q)-.5;
 vec4 h=noise4(id);
 d-=.73*(h.gb-.5);
 float mag=ss(threshold,1.,h.x);
 float size=(.39+.6*h.a*h.a)*scale;
 float t=length(d)/size;
 float point=.94*gauss(t)+.18*gauss(t*.36)+.022*gauss(t*.11);
 if(h.a>.93 && mag>.7){
  d/=size;
  point+=.21*exp(-abs(d.x*d.y)*1.9-length(d)*.25);
 }
 vec3 c=mix(vec3(.54,.74,1.),vec3(1.,.74,.48),ss(.25,.75,h.g));
 return c*point*mag*mag*(.62+1.35*h.a);
}
void main(){
 vec2 px=gl_FragCoord.xy;
 vec2 p=px/vec2(4096.,2048.);
 vec2 q=(p-.5)*vec2(9.,5.3);
 q=rot(.39)*q+vec2(6.,17.);
 vec2 w=vec2(fb(q*1.4),fb(q+4.));
 vec2 r=q+1.37*(w-.5);
 float dust=fb(r*1.7+fb(r*3.)*.46);
 float veil=fb(q*vec2(.85,1.6)+w*1.5);
 float cloud=fb(r*3.+4.7);
 float fil=fb(q*11.+w*3.);
 float lanes=pow(sat(1.27-1.24*cloud),3.);
 float a=pow(sat(dust*.52+veil*.65-.16),3.)*1.7;
 vec3 col=vec3(.0013,.00172,.0035);
 col+=mix(vec3(.035,.048,.102),vec3(.152,.087,.068),ss(.32,.68,w.x))*a*(.12+2.8*lanes);
 col+=vec3(.08,.105,.18)*pow(veil,4.)*(1.-dust)*fil;
 col+=vec3(.16,.126,.13)*max(0.,dust-.53)*fil*fil*(.15+lanes);
 col*=.6+fil*.8;
 vec3 star=stars(px,.025,.70)+stars(px+44.,.066,.84)*.35+stars(px+18.,.149,.87)*.13;
 star+=stars(px+166.,.254,.89)*.115*sat(a*5.);
 col+=star*(.26+.74*ss(.24,.64,cloud));
 frag=vec4(sqrt(col),1.);
}
