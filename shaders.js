// GLSL used by the universe. Colors are written straight to the screen (no tone mapping).
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 R3=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=R3*p*2.03+1.7;a*=.5;}return s;}
`;
const GALAXY = `
float galaxy(vec2 p,float wind){float r=length(p);if(r>1.)return 0.;float a=atan(p.y,p.x);
 float arm=pow(.5+.5*cos(2.*a+wind*log(r+.06)),2.);
 return (exp(-r*r*60.)*1.2+exp(-r*5.)*.35+arm*exp(-r*3.4)*.75)*smoothstep(1.,.55,r);}
`;
const SH = {
  // Painted once into a cube map whenever the mood or sky seed changes.
  bakeV: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  bakeF: NOISE + `varying vec3 d;uniform vec3 deep,a,b,c;uniform vec3 seed;
void main(){vec3 p=normalize(d);vec3 q=p*1.7+seed;
 vec3 w=vec3(fbm(q),fbm(q+5.2),fbm(q+9.1))-.5;
 float n=fbm(q+w*2.4);float m=fbm(q*1.3+w.zxy*1.8+20.);
 float ridge=1.-abs(2.*fbm(q*2.3+w*2.+40.)-1.);
 float band=exp(-pow(p.y*1.5+.45*(w.x+w.y),2.)*2.2);
 float A=smoothstep(.42,.82,n)*(.35+.65*band),B=smoothstep(.4,.8,m)*(.3+.7*band);
 float lanes=smoothstep(.62,.97,ridge);
 vec3 col=deep*.75;
 col+=b*B*.62;col=mix(col,a*.85,A*.8);
 col+=c*pow(A,2.2)*lanes*.55;
 col*=1.-.5*smoothstep(.55,.85,fbm(q*3.1+w*3.+70.))*band;
 gl_FragColor=vec4(col,1.);}`,
  skyV: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  skyF: `varying vec3 d;uniform samplerCube map;uniform vec3 deep;uniform float amt;
void main(){vec3 c=textureCube(map,d).rgb;c=mix(deep*.7,c,amt);
 float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 gl_FragColor=vec4(c+(n-.5)/200.,1.);}`,

  dustV: `attribute vec4 aS;attribute vec3 aC;uniform float uT,uR,uRot,uPx,uGain,uFade;varying vec3 vC;varying float vA;
void main(){float c=cos(uRot),s=sin(uRot);vec3 p=position*uR;p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 float px=aS.x*uR*(uFade>5.?2.4:900.)/max(-mv.z,.1);
 gl_PointSize=clamp(px,1.1,7.)*uPx;
 vA=clamp(px,.12,1.)*uGain*(.7+.3*sin(uT*aS.y+aS.z))*smoothstep(.5,uFade,-mv.z);vC=aC;}`,
  dustF: `varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;
 gl_FragColor=vec4(vC*vA*(exp(-r*r*5.)+.6*exp(-r*r*30.))*step(r,1.),1.);}`,

  farV: `attribute vec4 aS;attribute vec3 aC;uniform float uT,uPx,uGain;varying vec3 vC;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aS.x*uPx;
 vC=aC*uGain*(.72+.28*sin(uT*aS.y+aS.z));}`,
  farF: `varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*exp(-r*r*5.)*step(r,1.),1.);}`,

  cosV: `attribute vec4 aS;attribute vec3 aC;uniform float uPx,uGain;varying vec3 vC;varying vec4 vS;varying float vP;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
 float px=aS.x*7.e5/max(-mv.z,1.);vP=px;gl_PointSize=clamp(px,1.6,110.)*uPx;
 vC=aC*uGain*clamp(px/2.,.25,1.)*(1.-smoothstep(70.,240.,px));vS=aS;}`,
  cosF: GALAXY + `varying vec3 vC;varying vec4 vS;varying float vP;
void main(){vec2 p=(gl_PointCoord-.5)*2.;float g;
 if(vP<5.){float r=length(p);g=exp(-r*r*4.)*step(r,1.);}
 else{float c=cos(vS.y),s=sin(vS.y);p=mat2(c,-s,s,c)*p;p.y/=vS.z;g=galaxy(p,vS.w);}
 gl_FragColor=vec4(vC*g,1.);}`,

  homeV: `varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
// A whole galaxy on one quad. uForm: loose cloud to spiral. uTight: how firmly the arms wind. uRich: how full it is. uK makes each one its own.
  homeF: NOISE + `varying vec2 v;uniform vec3 uC,uC1,uC2;uniform float uA,uT,uForm,uTight,uRich,uK,uArms;
float f3(vec3 p){return vn(p)*.55+vn(p*2.1+3.1)*.28+vn(p*4.3+7.7)*.17;}
void main(){float r=length(v);if(r>1.)discard;float th=uT*.022,c=cos(th),s=sin(th);vec2 p=mat2(c,-s,s,c)*v;
 p.y*=mix(1.4,1.,uForm);r=length(p);float edge=smoothstep(1.,.5,length(v));
 vec3 q=vec3(p*3.2,uK);float w=f3(q)-.5,dustN=f3(vec3(p*8.,uK+4.)),fine=f3(vec3(p*19.,uK+9.));
 float ph=uArms*(atan(p.y,p.x)+w*mix(2.6,.8,uTight))+uArms*mix(1.5,2.7,uTight)*log(r+.05);
 float arm=pow(.5+.5*cos(ph),mix(1.1,3.2,uTight*uForm)),in1=smoothstep(.06,.24,r);
 float lane=pow(.5+.5*cos(ph+1.05),5.)*in1*smoothstep(.25,.7,dustN+.12)*uForm;
 float disc=exp(-r*mix(4.6,2.5,uRich))*edge,cloud=.35+1.5*smoothstep(.28,.78,dustN*.65+fine*.35);
 float body=mix(cloud*(.75+w),(.16+1.15*arm)*cloud,uForm);
 float core=exp(-r*r*mix(60.,95.,uForm))*.95+exp(-r*mix(7.,10.,uForm))*.5;
 float knots=smoothstep(.6,.86,vn(vec3(p*24.,uK+2.)))*arm*uForm*in1;
 vec3 col=mix(uC,uC1,smoothstep(.04,.42,r+w*.12))*disc*body*(.85+.7*uRich);
 col+=uC2*(knots*disc*1.5+smoothstep(.5,.85,f3(vec3(p*5.,uK+13.)))*disc*(.25+.6*uRich));
 col*=1.-.78*lane;col+=mix(uC,vec3(1.),.45*exp(-r*22.))*core;
 gl_FragColor=vec4(col*uA*edge,1.);}`,
  // The stars in it, sized in pixels so they stay crisp.
  grainV: `attribute vec4 aS;attribute vec3 aC;uniform float uT,uPx,uA,uRich;varying vec3 vC;
void main(){float t=uT*.022,c=cos(t),s=sin(t);vec3 p=vec3(c*position.x-s*position.z,position.y,s*position.x+c*position.z);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=aS.x*uPx;
 vC=aC*uA*step(aS.w,uRich)*(.72+.28*sin(uT*aS.y+aS.z));}`,

  // A quad that always faces the viewer.
  billV: `uniform float uS;varying vec2 v;void main(){v=position.xy;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);mv.xy+=position.xy*uS;gl_Position=projectionMatrix*mv;}`,
  starF: `varying vec2 v;uniform vec3 uC;uniform float uA,uT,uK,uNear;
void main(){float r=length(v);if(r>1.)discard;float a=atan(v.y,v.x);
 float core=exp(-r*r*520.)*1.5+exp(-r*r*110.)*.8;
 float ray=.5+.5*sin(a*7.+uK*9.+sin(a*3.-uT*.15)*2.);ray*=.5+.5*sin(a*13.-uT*.11+uK);
 float glow=exp(-r*9.)*.95+exp(-r*3.6)*.2+ray*exp(-r*5.)*.3*uNear;
 float sp=exp(-abs(v.x)*110.)*exp(-abs(v.y)*5.5)+exp(-abs(v.y)*110.)*exp(-abs(v.x)*5.5);
 vec2 q=mat2(.7071,-.7071,.7071,.7071)*v;
 sp+=.35*(exp(-abs(q.x)*130.)*exp(-abs(q.y)*10.)+exp(-abs(q.y)*130.)*exp(-abs(q.x)*10.));
 float tw=.9+.1*sin(uT*.9+uK*40.);
 vec3 c=uC*(glow+sp*.75)*tw+mix(uC,vec3(1.),.75)*core;
 gl_FragColor=vec4(c*uA*smoothstep(1.,.6,r),1.);}`,
  moteF: `varying vec2 v;uniform vec3 uC;uniform float uA;void main(){float r=length(v);if(r>1.)discard;
 gl_FragColor=vec4((uC*exp(-r*4.5)*.8+vec3(1.)*exp(-r*r*60.))*uA*smoothstep(1.,.7,r),1.);}`,
  // A person: a round, steady glow with one thin ring, so it never reads as a memory.
  folkF: `varying vec2 v;uniform vec3 uC;uniform float uA,uT,uK;void main(){float r=length(v);if(r>1.)discard;
 float ring=exp(-pow((r-.52)*30.,2.))*(.62+.3*sin(atan(v.y,v.x)+uT*.5+uK*6.));
 gl_FragColor=vec4((uC*(exp(-r*5.)*.95+ring+exp(-r*r*5.)*.16)+vec3(1.)*exp(-r*r*70.)*1.1)*uA*smoothstep(1.,.75,r),1.);}`,
  cloudF: `varying vec2 v;uniform sampler2D map;uniform vec3 uC;uniform float uA,uK;void main(){float r=length(v);if(r>1.)discard;
 float c=cos(uK),s=sin(uK);vec2 p=mat2(c,-s,s,c)*v;float n=texture2D(map,p*.42+uK*.37).r;float f=smoothstep(1.,.05,r);
 gl_FragColor=vec4(uC*smoothstep(.3,.85,n*f+.12*f)*f*uA,1.);}`,

  // Lines with a real width in pixels, fading out near the stars they join.
  lineV: `attribute vec3 aA,aB,aC;attribute vec3 aK;uniform vec2 uV;uniform float uW;varying vec3 vC;varying vec3 vK;varying float vL;
void main(){vec4 a=projectionMatrix*modelViewMatrix*vec4(aA,1.),b=projectionMatrix*modelViewMatrix*vec4(aB,1.);
 vC=aC;vK=aK;if(a.w<.05||b.w<.05){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 d=(b.xy/b.w-a.xy/a.w)*uV;vL=length(d)*.5;d=d/max(length(d),1e-4);vec4 p=mix(a,b,aK.x);
 p.xy+=vec2(-d.y,d.x)/uV*aK.y*uW*p.w*2.;gl_Position=p;}`,
  lineF: `varying vec3 vC,vK;varying float vL;uniform float uT,uA;
void main(){float e=min(vK.x,1.-vK.x)*vL;float f=smoothstep(6.,34.,e);float s=1.-abs(vK.y);
 float pulse=exp(-pow((fract(uT*.07+vK.z*.37)*1.4-.2-vK.x)*9.,2.));
 gl_FragColor=vec4(vC*uA*f*s*(.55+.9*pulse)*min(vK.z,1.),1.);}`,
};
