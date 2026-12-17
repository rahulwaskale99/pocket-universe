vec3 letters(vec2 p){
 vec3 c=sky(normalize(vec3(p*.178,-1.)))*.73;
 float mist=fb(p*.6+vec2(.07*time,.06*time));
 c+=mix(vec3(.032,.37,.91),vec3(.49,.088,.89),ss(-2.,2.,p.x))*
     .057*exp(-p.y*p.y*.74-p.x*p.x*.037)*sq(mist+.16);
 return c;
}
