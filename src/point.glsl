in vec4 light;
out vec4 frag;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float r=dot(p,p);
 float width=3.3+6.*ss(.96,1.,light.a);
 float core=exp(-width*r);
 float shine=0.;
 if(light.a>.988)shine=exp(-48.*abs(p.x*p.y)-r*3.)*.28;
 frag=vec4(light.rgb*(core+shine),1.);
}
