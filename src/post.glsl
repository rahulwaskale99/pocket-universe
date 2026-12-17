uniform sampler2D base, bloom;
out vec4 frag;
vec3 aces(vec3 c){
 return sat((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14));
}
vec3 tunnel(vec2 p,float progress){
 float a=atan(p.y,p.x);
 float r=length(p);
 vec3 c=vec3(0.);
 float t=progress*2.7;
 for(int i=0;i<4;i++){
  float fi=float(i);
  float N=290.+fi*203.;
  float x=a/TAU*N+fi;
  vec3 h=noise4(vec2(floor(x),fi*3.)).rgb;
  float z=fract(h.r-t*(.51+.28*h.g));
  float dest=.021+(1.-z)*(.12+.89*(1.-z));
  float w=(fract(x)-.5)*max(.041,r)*min(13.,5.7+fi*2.1);
  float g=gauss(w)*gauss((dest-r)/(.001+.5*dest*progress));
  vec3 st=mix(vec3(.21,.47,1.),theme,h.g);
  c+=st*g*h.b*h.b*1.84;
 }
 c+=(theme*.8+vec3(.32,.47,.75))*.012/(.00064+sq(r));
 return c*strength*strength;
}
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec2 p=(uv-center)*vec2(res.x/res.y,1.);
 vec3 glow=texture(bloom,uv).rgb;
 vec3 col=texture(base,uv).rgb+glow*.067;
 if(strength>.001) {
   col=col*(1.-ss(.65,1.,strength))+tunnel(p,transit);
   col+=vec3(.45,.62,.93)*gauss((transit-.5)*13.)*1.8;
 }
 col*=1.-.46*ss(.24,.82,length(uv-.5));
 col=pow(aces(col*1.07),vec3(.454545));
 col+=(hash(gl_FragCoord.xy)-.5)*.016;
 frag=vec4(col,1.);
}
