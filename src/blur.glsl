uniform sampler2D src;
uniform vec2 size;
uniform float stepSize;
out vec4 frag;
void main(){
 vec2 p=gl_FragCoord.xy/size;
 vec2 d=stepSize/vec2(textureSize(src,0));
 vec3 c=texture(src,p).rgb*4.;
 c+=texture(src,p+d).rgb+texture(src,p-d).rgb;
 c+=texture(src,p+vec2(d.x,-d.y)).rgb+texture(src,p+vec2(-d.x,d.y)).rgb;
 frag=vec4(c*.125,1.);
}
