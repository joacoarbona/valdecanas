
/* ================= RX · the «HD» look (only in the pages built with VG_CFG.hd: joaco.org/valdecanas-hd) =================
   Same island, same engine and same data; what changes is how it is drawn:
   - materials made here, with no downloads (rxKit): turf, dry grass, soil, pebbles, sand, stucco, bark and asphalt in one texture
     array; each one keeps its colour and, in alpha, its height;
   - ground (rxGround): the aerial photo still gives the colour; near you, the material of each place gives the grain and the relief;
   - walls (rxWall, rxPlain): stucco by world position, with a dirty base, rain streaks and the shadow of the lintel on the glass;
   - trees (rxTree, rxTreesTick): crowns of leaf cards that cast real shadows, in three rings around the camera; farther away, the usual
     crown (rxBlob), which hides itself inside the rings with uCut, so the matrices of g3a.js and g3lv.js are never touched;
   - light: more sky and more bounce from the ground (TODC and LIGHTK in g3a.js) and a tighter, steady shadow box (rxSnap);
   - to pay for it: what is smaller than a pixel and a half is not drawn (rxCullInit) and the noise of the sky, the ground and the
     crowns is read from a small texture (rxNoise) instead of being computed for every pixel.
   The hooks in the other modules are always «if(RXON)»: without VG_CFG.hd nothing changes. ?hd=0 shows the HD page without the new look. */
const RXN=512, RXL={turf:0,dry:1,soil:2,stone:3,sand:4,stucco:5,bark:6,road:7};
const RX={U:null,kit:null,nz:null,M:[],on:false,eye:new V3(),k:0,thr:FXQ===2?1.5:3,cells:new Map(),sp:null,cut:{value:new V3(0,0,-1)},last:new V3(1e9,0,0),cnt:{a:0,b:0,c:0},ring:HIGH?[56,130,240]:[36,95,170],fps:{on:store.get('vg_fps')==='1',n:0,t:0}};
function rxInit(){ if(!RXON||RX.U) return; rxKit(); rxNoise(); RX.U={uKit:{value:RX.kit},uNz:{value:RX.nz},uRXS:{value:sunDir},uEye:{value:RX.eye}}; rxSky(); rxCullInit(); }

/* ---- the materials ---- */
function rxNoiseA(n,f,seed){ const a=new Float32Array(n*n), g=new Float32Array(f*f); for(let i=0;i<f*f;i++) g[i]=hsh(i%f+seed*131,((i/f)|0)+seed*977);
  const ix=new Int32Array(n), jx=new Int32Array(n), w=new Float32Array(n); for(let x=0;x<n;x++){ const u=x/n*f, i=u|0, t=u-i; ix[x]=i%f; jx[x]=(i+1)%f; w[x]=t*t*(3-2*t); }
  for(let y=0,o=0;y<n;y++){ const r0=ix[y]*f, r1=jx[y]*f, v=w[y]; for(let x=0;x<n;x++,o++){ const A=g[r0+ix[x]], B=g[r0+jx[x]], C=g[r1+ix[x]], D=g[r1+jx[x]], u=w[x]; a[o]=A+(B-A)*u+(C-A)*v+(A-B-C+D)*u*v; } } return a; }
function rxFbm(n,f,oc,seed){ const r=new Float32Array(n*n); let a=0.5, s=0; for(let i=0;i<oc&&f<=n;i++,f*=2){ const p=rxNoiseA(n,f,seed+i*7); for(let q=0;q<r.length;q++) r[q]+=p[q]*a; s+=a; a*=0.5; } for(let q=0;q<r.length;q++) r[q]/=s; return r; }
// periodic cells: e distance to the edge, id of the cell, d distance to its centre
function rxCells(n,c,seed,jit,cy){ cy=cy||c; const e=new Float32Array(n*n), id=new Float32Array(n*n), d1=new Float32Array(n*n), px=[], py=[];
  for(let j=0;j<cy;j++) for(let i=0;i<c;i++){ px.push(i+0.5+(hsh(i+seed*53,j+seed)-0.5)*jit); py.push(j+0.5+(hsh(i+seed*17,j+seed*29+1)-0.5)*jit); }
  for(let y=0,o=0;y<n;y++){ const v=y/n*cy, cj=v|0; for(let x=0;x<n;x++,o++){ const u=x/n*c, ci=u|0; let a=9, b=9, k=0;
    for(let j=-1;j<2;j++) for(let i=-1;i<2;i++){ const ii=(ci+i+c)%c, jj=(cj+j+cy)%cy, q=jj*c+ii; const dx=px[q]+(ci+i-ii)-u, dy=py[q]+(cj+j-jj)-v, d=dx*dx+dy*dy; if(d<a){ b=a; a=d; k=q; } else if(d<b) b=d; }
    a=Math.sqrt(a); e[o]=Math.sqrt(b)-a; d1[o]=a; id[o]=hsh(k+seed*7,k*3+5); } } return {e,id,d:d1}; }
// blades seen from above, later strokes on top and lighter: the brightness is also the height
function rxStrokes(seed,N,len,wid){ const n=RXN, cv=document.createElement('canvas'); cv.width=cv.height=n; const g=cv.getContext('2d',{willReadFrequently:true}), R=rng(seed); g.fillStyle='rgb(66,68,56)'; g.fillRect(0,0,n,n); g.lineCap='round';
  for(let i=0;i<N;i++){ const v=74+150*(0.25+0.75*i/N)*(0.74+R()*0.46), h=R(), x=R()*n, y=R()*n, a=R()*6.283, L=len*(0.45+R()*0.9), b=(R()-0.5)*1.1;
    g.strokeStyle='rgb('+(v*(0.93+h*0.13)|0)+','+(v|0)+','+(v*(0.76+(1-h)*0.10)|0)+')'; g.lineWidth=wid*(0.6+R()*0.8); const x1=Math.cos(a+b)*L*0.5, y1=Math.sin(a+b)*L*0.5, x2=Math.cos(a)*L, y2=Math.sin(a)*L;
    for(const dx of (x<L?[0,n]:x>n-L?[0,-n]:[0])) for(const dy of (y<L?[0,n]:y>n-L?[0,-n]:[0])){ g.beginPath(); g.moveTo(x+dx,y+dy); g.quadraticCurveTo(x+dx+x1,y+dy+y1,x+dx+x2,y+dy+y2); g.stroke(); } }
  return g.getImageData(0,0,n,n).data; }
function rxKit(){ const n=RXN, L=8, buf=new Uint8Array(n*n*4*L), N1=rxFbm(n,4,6,1), N2=rxFbm(n,16,5,2), N3=rxFbm(n,64,3,3);
  const pick=(a,x,y)=>a[((y%n+n)%n)*n+((x%n+n)%n)], mix=(a,b,t)=>a+(b-a)*t;
  const put=(l,f)=>{ let o=l*n*n*4; const c=[0,0,0,0], s=[0,0,0]; for(let y=0,q=0;y<n;y++) for(let x=0;x<n;x++,q++,o+=4){ f(x,y,q,c); for(let k=0;k<3;k++){ const v=clamp(c[k],0,255)|0; buf[o+k]=v; s[k]+=v*v; } buf[o+3]=clamp(c[3]*255,1,255); } RX.M[l]=s.map(v=>v/(n*n*65025)); };
  for(const [l,d] of [[RXL.turf,rxStrokes(311,19000,15,2.0)],[RXL.dry,rxStrokes(312,8200,40,2.2)]]) put(l,(x,y,q,c)=>{ const k=0.90+(N2[q]-0.5)*0.5, v=d[q*4+1]; c[0]=d[q*4]*k; c[1]=v*k; c[2]=d[q*4+2]*k; c[3]=v/255; });
  { const V=rxCells(n,30,91,0.95); put(RXL.soil,(x,y,q,c)=>{ const id=V.id[q], s=id>0.80?sstep(0.40,0.22,V.d[q]+(N3[q]-0.5)*0.22):0, t=0.84+(N2[q]-0.5)*0.34+(N3[q]-0.5)*0.20-sstep(0.60,0.74,N3[q])*0.14, g=0.72+((id*37.7)%1)*0.34;
      c[0]=mix(232*t,226*g,s); c[1]=mix(206*t,214*g,s); c[2]=mix(164*t,196*g,s); c[3]=N2[q]*0.42+N3[q]*0.26+s*0.34; }); }
  { const V=rxCells(n,23,171,1), V2=rxCells(n,57,173,1); put(RXL.stone,(x,y,q,c)=>{ const big=V.id[q], r1=0.20+((big*53.1)%1)*0.26, a=big>0.42?sstep(r1+0.06,r1-0.07,V.d[q]+(N3[q]-0.5)*0.16):0, b=V2.id[q]>0.5?sstep(0.42,0.26,V2.d[q]+(N3[q]-0.5)*0.14):0, st=Math.max(a,b*0.85), id=a>b?big:V2.id[q], g=(0.74+((id*37.7)%1)*0.36)*(1+(N3[q]-0.5)*0.18), e=0.78+(N2[q]-0.5)*0.34+(N3[q]-0.5)*0.22, h=(id*91.3)%1;
      c[0]=mix(214*e,(h<0.5?206:222)*g,st); c[1]=mix(190*e,204*g,st); c[2]=mix(152*e,(h<0.5?196:182)*g,st); c[3]=0.16+N2[q]*0.16+N3[q]*0.12+st*(a>b?0.52*(1.25-V.d[q]):0.30); }); }
  put(RXL.sand,(x,y,q,c)=>{ const rk=0.5+0.5*Math.sin((y+N1[q]*44)/n*6.2832*26), t=0.88+(N2[q]-0.5)*0.13+(rk-0.5)*0.09+(N1[q]-0.5)*0.12+(N3[q]-0.5)*0.08; c[0]=240*t; c[1]=216*t; c[2]=172*t; c[3]=rk*0.55+N2[q]*0.3+N3[q]*0.15; });
  put(RXL.stucco,(x,y,q,c)=>{ const s=sstep(0.50,0.78,N1[q])*0.035, w=pick(N2,(x*1.7)|0,(y*0.8)|0), t=0.86+(w-0.5)*0.10+(N3[q]-0.5)*0.12-s; c[0]=252*t; c[1]=(250-s*40)*t; c[2]=(244-s*90)*t; c[3]=0.30+w*0.36+N3[q]*0.26; });
  { const V=rxCells(n,17,131,1,5), V2=rxCells(n,43,135,1,15), S=rxFbm(n,32,3,133); put(RXL.bark,(x,y,q,c)=>{ const f=pick(S,x*2,y>>1)-0.5, m=sstep(0.02,0.24,V.e[q]+f*0.34), m2=sstep(0,0.30,V2.e[q]+f*0.25), t=0.70+V.id[q]*0.14+V2.id[q]*0.10+f*0.50+(N2[q]-0.5)*0.22, w=t*(0.60+0.40*m)*(0.80+0.20*m2); c[0]=196*w; c[1]=(168+V.id[q]*10)*w; c[2]=(146+V2.id[q]*14)*w; c[3]=clamp(m*0.52+m2*0.22+f*0.45+0.05,0,1); }); }
  put(RXL.road,(x,y,q,c)=>{ const t=0.84+(N3[q]-0.5)*0.42+(N1[q]-0.5)*0.24; c[0]=226*t; c[1]=222*t; c[2]=214*t; c[3]=N3[q]; });
  const T=new THREE.DataTexture2DArray(buf,n,n,L); T.format=THREE.RGBAFormat; T.type=THREE.UnsignedByteType; T.wrapS=T.wrapT=THREE.RepeatWrapping; T.minFilter=THREE.LinearMipmapLinearFilter; T.magFilter=THREE.LinearFilter; T.generateMipmaps=true; T.anisotropy=Math.min(HIGH?8:4,MAXANI); T.needsUpdate=true; RX.kit=T; }
// smooth noise in a 256 px tile: r and g with 16 cells, b and a with 64
function rxNoise(){ const n=256, a=new Uint8Array(n*n*4); [[16,11],[16,12],[64,13],[64,14]].forEach(([f,s],k)=>{ const N=rxNoiseA(n,f,s); for(let q=0;q<N.length;q++) a[q*4+k]=N[q]*255; });
  const T=new THREE.DataTexture(a,n,n,THREE.RGBAFormat); T.wrapS=T.wrapT=THREE.RepeatWrapping; T.minFilter=THREE.LinearMipmapLinearFilter; T.magFilter=THREE.LinearFilter; T.generateMipmaps=true; T.needsUpdate=true; RX.nz=T; }

/* ---- shader pieces ---- */
// uEye: three r128 does not send cameraPosition to the Lambert materials (it stays at 0,0,0), so the distance to the camera comes from here (rxPass)
const rxM=l=>'vec3('+RX.M[l].map(v=>v.toFixed(4)).join(',')+')';
function rxVS(s){ return s.replace('#include <common>','#include <common>\nvarying vec3 vWP; varying vec3 vRN;').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz; vRN=mat3(modelMatrix)*(mat3(instanceMatrix)*normal);
#else
 vWP=(modelMatrix*vec4(transformed,1.0)).xyz; vRN=mat3(modelMatrix)*normal;
#endif`); }
// rxC: colour of a material over its mean (so it only adds grain) and its height in rxH; rxRelief: what that height does to the light of the sun and of the sky
const RX_GL=`
uniform highp sampler2DArray uKit; uniform sampler2D uNz; uniform vec3 uRXS,uEye; varying vec3 vWP; varying vec3 vRN;
float rxH=0.5, rxK=0.0, rxA=0.0, rxSun=1.0, rxSky=1.0; vec3 rxBN;
vec3 rxC(vec2 p,vec2 gx,vec2 gy,float l,float s,vec3 m){ vec4 t=textureGrad(uKit,vec3(p/s,l),gx/s,gy/s); rxH=t.a; return t.rgb*t.rgb/m; }
void rxRelief(){ vec3 N=normalize(vRN), a=dFdx(vWP), b=dFdy(vWP); float e=max(length(a),length(b)), hx=clamp(dFdx(rxH)*rxA,-e,e), hy=clamp(dFdy(rxH)*rxA,-e,e);
  vec3 r1=cross(b,N), r2=cross(N,a); float d=dot(a,r1); rxBN=normalize(mix(N,normalize(abs(d)*N-sign(d)*(hx*r1+hy*r2)),rxK));
  rxSun=min(max(dot(rxBN,uRXS),0.0)/max(dot(N,uRXS),0.06),2.2); rxSky=(0.55+0.45*rxBN.y)/(0.55+0.45*N.y)*mix(1.0,0.70+0.60*rxH,rxK); }
`;
const RX_AO='reflectedLight.directDiffuse*=rxSun; reflectedLight.indirectDiffuse*=rxSky;\n#include <aomap_fragment>';

/* ---- the ground ---- */
// rxCode: what is on the ground here. The map of surfaces has cells of a couple of metres: near you wins the kind that weighs most among
// the four cells around (rounded edges) and the edge has a fringe of a few centimetres
const RX_CODE=`uniform float uSurfN;
float rxTap(vec2 i){ return floor(texture2D(tSurf,(i+0.5)/uSurfN).r*255.0+0.5); }
float rxCode(vec2 p,vec2 p0,float dc){ vec2 f=(p-uSurfB.xy)/uSurfB.z*uSurfN; if(dc>160.0) return rxTap(floor(f));
  if(dc<60.0) f+=(texture2D(uNz,p0*0.35).zw-0.5)*0.34*uSurfN/uSurfB.z; f-=0.5; vec2 i=floor(f), t=f-i; vec4 C=vec4(rxTap(i),rxTap(i+vec2(1.0,0.0)),rxTap(i+vec2(0.0,1.0)),rxTap(i+1.0)); if(C.x==C.y&&C.x==C.z&&C.x==C.w) return C.x;
  vec4 W=vec4((1.0-t.x)*(1.0-t.y),t.x*(1.0-t.y),(1.0-t.x)*t.y,t.x*t.y), T=vec4(dot(vec4(equal(C,C.xxxx)),W),dot(vec4(equal(C,C.yyyy)),W),dot(vec4(equal(C,C.zzzz)),W),dot(vec4(equal(C,C.wwww)),W)); float m=max(max(T.x,T.y),max(T.z,T.w));
  return T.x==m?C.x:T.y==m?C.y:T.z==m?C.z:C.w; }
`;
function rxGroundGL(){ const M=rxM, L=RXL; return `
{ vec2 p=vWP.xz, gx=dFdx(p), gy=dFdy(p); float dc=distance(vWP,uEye);
  vec4 n1=texture2D(uNz,p*0.0371), n2=texture2D(uNz,p*0.0061+0.31); vec2 j=(n1.xy-0.5)*1.2+(n1.zw-0.5)*0.64;
  float code=rxCode(p+(n1.xy-0.5)*0.9+(n1.zw-0.5)*0.34,p,dc);
  vec2 q=(p+j*(1.0-smoothstep(45.0,140.0,dc))-uMapB.xy)/uMapB.z, hx=vec2(gx.x,-gx.y)/uMapB.z, hy=vec2(gy.x,-gy.y)/uMapB.z;
  vec3 c=mapTexelToLinear(textureGrad(map,vec2(q.x,1.0-q.y),hx,hy)).rgb*diffuseColor.rgb*0.74; float l=dot(c,vec3(0.299,0.587,0.114)); { float k=(l+0.045*exp(-l*20.0))/max(l,2e-3); c*=min(k,4.0); l*=min(k,4.0); } c=max(mix(vec3(l),c,${(WP.coreSat||1.2).toFixed(2)}),0.0);
  float v=smoothstep(0.03,0.24,(c.g-max(c.r,c.b))/max(c.g,1e-3)); bool golf=code>2.5&&code<6.5, grn=code>4.5&&code<5.5, sand=(code>6.5&&code<7.5)||(code>8.5&&code<9.5), road=code>7.5&&code<8.5;
  if(golf){ float st=dot(p,vec2(0.6,0.8))/(grn?4.2:12.0); st=smoothstep(0.44,0.56,abs(fract(st)-0.5)*2.0); float k=grn?0.72:0.62; c=mix(c,grn?vec3(0.100,0.222,0.060):vec3(0.100,0.200,0.048),k)*mix(grn?0.95:0.90,grn?1.05:1.09,st); v=0.62; }
  else if(code>1.5&&code<2.5) c=mix(c,vec3(0.11,0.205,0.055),0.28);
  else if(code>6.5&&code<7.5){ c=mix(c,vec3(0.80,0.69,0.49),0.78); v=0.0; }
  else if(sand) c=mix(c,vec3(0.72,0.62,0.46),0.32);
  else if(road) c=mix(c,vec3(l)*1.06,0.45);
  float nf=1.0-smoothstep(25.0,125.0,dc);
  if(nf>0.01){ vec3 D; rxK=nf;
    if(golf){ D=rxC(p,gx,gy,${L.turf}.0,grn?0.85:1.35,${M(L.turf)}); D=mix(vec3(1.0),D,grn?0.42:0.66); rxA=grn?0.004:0.011; }
    else if(sand){ D=rxC(p,gx,gy,${L.sand}.0,2.4,${M(L.sand)}); rxA=0.030; }
    else if(road){ D=rxC(p,gx,gy,${L.road}.0,2.1,${M(L.road)}); D=mix(vec3(1.0),D,0.75); rxA=0.006; }
    else { float t=clamp(v*1.35-0.16+(n1.z-0.5)*0.55+(n2.y-0.5)*0.35,0.0,1.0), h=0.5, a=0.0; vec3 A=vec3(1.0);
      if(t<0.97){ if(n2.x*0.6+n1.x*0.4<0.60){ A=rxC(p,gx,gy,${L.soil}.0,2.3,${M(L.soil)}); a=0.050; } else { A=rxC(p,gx,gy,${L.stone}.0,1.5,${M(L.stone)}); a=0.032; } h=rxH; }
      D=A; rxH=h; rxA=a;
      if(t>0.03){ bool lawn=code>1.5; vec3 B=lawn?rxC(p,gx,gy,${L.turf}.0,1.5,${M(L.turf)}):rxC(p,gx,gy,${L.dry}.0,1.9,${M(L.dry)}); D=mix(A,B,t); rxH=mix(h,rxH,t); rxA=mix(a,lawn?0.018:0.030,t); } }
    c*=mix(vec3(1.0),D,nf*0.95); }
  float mid=1.0-smoothstep(80.0,900.0,dc); c*=mix(1.0,0.88+0.24*n2.w,mid*(golf?0.35:1.0))*(0.93+0.14*n2.x);
  c.b=min(c.b,max(c.r,c.g)*mix(road?1.0:0.84,0.56,v)); c.r=mix(c.r,max(c.r,c.g*0.52),v); float l2=dot(c,vec3(0.3,0.59,0.11)); c=max(mix(vec3(l2),c,1.0+0.40*v),0.0)*(road?vec3(1.04,1.0,0.92):mix(vec3(1.07,1.0,0.87),vec3(1.11,1.08,0.82),v));
  diffuseColor.rgb=c; rxRelief(); }`; }
function rxGround(mat){ mat.onBeforeCompile=function(sh){ Object.assign(sh.uniforms,RX.U,{tSurf:{value:surfTex},uSurfB:{value:CT.surfB},uSurfN:{value:W.surf.w},uMapB:{value:this.userData.mapB},uSnow:SNOWU}); sh.vertexShader=rxVS(sh.vertexShader);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+RX_GL+'uniform sampler2D tSurf; uniform vec3 uSurfB,uMapB; uniform float uSnow;\n'+RX_CODE+NOISE_GLSL).replace('#include <map_fragment>',rxGroundGL()+SNOW_GLSL).replace('#include <aomap_fragment>',RX_AO); };
  mat.customProgramCacheKey=()=>'rxg'; return mat; }

/* ---- walls, parapets, concrete and roofs ---- */
// p: metres along the wall and up (or x, z on a flat face); pl: how the piece starts
const RX_UV='vec3 wn=normalize(vRN); float up=step(0.7,abs(wn.y)); vec2 wt=normalize(vec2(-wn.z,wn.x)+vec2(1e-5,0.0)), p=mix(vec2(dot(vWP.xz,wt),vWP.y),vWP.xz,up), gx=dFdx(p), gy=dFdy(p); float dc=distance(vWP,uEye), nf=1.0-smoothstep(25.0,110.0,dc);';
// o.h: metres that one unit of uv.y stands for (the height over the floor of the house), 0 without map; the glass is the metal part of the atlas
function rxWall(m,o){ const h=(o&&o.h)||0, H=h.toFixed(2); m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U); sh.vertexShader=rxVS(sh.vertexShader);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+RX_GL).replace('#include <map_fragment>','#include <map_fragment>\n{ '+RX_UV+`
  float gl=0.0; ${h?'gl=smoothstep(0.2,0.5,texture2D(metalnessMap,vUv).b);':''} vec4 n1=texture2D(uNz,p*0.043); vec3 k=vec3(0.88+0.24*(n1.x*0.6+n1.z*0.4));
  if(nf>0.01){ vec3 D=rxC(p,gx,gy,${RXL.stucco}.0,2.5,${rxM(RXL.stucco)}); k*=mix(vec3(1.0),D,nf); rxK=nf*(1.0-gl); rxA=0.014; }
  ${h?`float hh=vUv.y*${H}, bs=smoothstep(0.35+0.75*n1.z,0.0,hh); vec4 n2=texture2D(uNz,vec2(p.x*0.12,p.y*0.010+0.2)); float st=smoothstep(0.56,0.86,n2.x)*smoothstep(1.0,3.4,hh);
  k*=mix(vec3(1.0),vec3(0.70,0.60,0.50),bs*0.62)*mix(vec3(1.0),vec3(0.80,0.73,0.66),st*0.5);
  if(nf>0.01&&gl>0.01){ float w=1.0-smoothstep(0.2,0.5,texture2D(metalnessMap,vUv+vec2(0.0,0.16/${H})).b); diffuseColor.rgb*=1.0-0.62*w*nf; }`:''}
  diffuseColor.rgb*=mix(k,vec3(1.0),gl)*mix(1.0,0.80+0.40*rxH,rxK); rxRelief(); }`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize((viewMatrix*vec4(rxBN,0.0)).xyz);'); };
  m.customProgramCacheKey=()=>'rxw'+H; return m; }
// any matte material (Lambert) gets a grain and a relief: l layer, s metres per tile, a metres of relief, d how much dirt, sn a transparent layer that the snow hides
function rxPlain(m,o){ o=Object.assign({l:RXL.stucco,s:2.5,a:0.012,d:0.24},o||{}); m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U,{uSnow:SNOWU}); sh.vertexShader=rxVS(sh.vertexShader);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSnow;\n'+RX_GL).replace('#include <map_fragment>','#include <map_fragment>\n{ '+RX_UV+`
  vec4 n1=texture2D(uNz,p*0.043); vec3 k=vec3(${(1-o.d/2).toFixed(3)}+${o.d.toFixed(3)}*(n1.x*0.6+n1.z*0.4)); if(nf>0.01){ vec3 D=rxC(p,gx,gy,${o.l}.0,${o.s.toFixed(2)},${rxM(o.l)}); k*=mix(vec3(1.0),D,nf); rxK=nf; rxA=${o.a.toFixed(4)}; } diffuseColor.rgb*=k;${o.sn?' diffuseColor.a*=1.0-0.94*uSnow;':''} rxRelief(); }`).replace('#include <aomap_fragment>',RX_AO); };
  m.customProgramCacheKey=()=>'rxp'+o.l+'/'+o.s+'/'+o.a+'/'+o.d+(o.sn?'n':''); return m; }

/* ---- the sky: the same clouds, with their noise read from the texture ---- */
function rxSky(){ const m=sky.material; m.fragmentShader=m.fragmentShader.replace(/float fbm\(vec2 p\)\{[\s\S]*?return s; \}/,'uniform sampler2D uNz;\nfloat fbm(vec2 p){ vec4 a=texture2D(uNz,p*0.0625), b=texture2D(uNz,p*0.127+vec2(0.37,0.11)); return 0.5*a.r+0.25*b.g+0.125*a.b+0.0625*b.a+0.03; }'); m.uniforms.uNz={value:RX.nz}; m.needsUpdate=true; }

/* ---- trees ---- */
// species, with the crown centred on the origin and the size (R, Ry) they are drawn for; u<0 in a vertex marks the wood
const RX_SP={
  oak:{tex:0,R:3.5,Ry:2.17,hi:{b:[[0,0.35,0,2.95,1.5,120,0.74],[1.5,-0.3,0.8,1.75,1.05,46,0.68],[-1.5,-0.25,-0.7,1.75,1.1,46,0.68],[-0.5,-0.2,1.6,1.6,1.0,40,0.68],[0.6,-0.2,-1.6,1.6,1.0,40,0.68]],t:[[-2.1,0.5,0.17,1.7,0.8],[-2.1,0.4,0.17,-1.6,-0.7],[-2.0,0.5,0.14,-0.5,1.6],[-2.0,0.4,0.14,0.7,-1.7]]},
    lo:{b:[[0,0.25,0,2.8,1.45,20,1.28],[1.4,-0.3,0.8,1.7,1.0,5,1.2],[-1.4,-0.25,-0.7,1.7,1.0,5,1.2],[0,-0.25,1.5,1.6,0.9,4,1.2],[0.2,-0.25,-1.5,1.6,0.9,4,1.2]]},far:{b:[[0,0.15,0,2.75,1.35,13,1.62]]}},
  pine:{tex:1,R:3.5,Ry:1.26,hi:{b:[[0,0.18,0,3.15,0.86,112,0.80],[1.6,-0.22,0.9,1.65,0.58,36,0.70],[-1.6,-0.2,-0.6,1.65,0.58,36,0.70],[-0.4,-0.22,1.8,1.5,0.52,30,0.70],[0.5,-0.22,-1.8,1.5,0.52,30,0.70]],t:[[-1.8,0.1,0.12,2.0,0.9],[-1.9,0.1,0.12,-1.9,-0.7],[-1.7,0.1,0.11,-0.5,2.0],[-1.7,0.1,0.11,0.6,-2.0]]},
    lo:{b:[[0,0.1,0,3.0,0.78,22,1.25],[1.5,-0.2,0.9,1.6,0.5,4,1.1],[-1.5,-0.2,-0.7,1.6,0.5,4,1.1],[0,-0.2,1.7,1.5,0.45,3,1.1],[0.2,-0.2,-1.7,1.5,0.45,3,1.1]]},far:{b:[[0,0.02,0,2.95,0.62,13,1.42]]}},
  cypress:{tex:2,R:1.15,Ry:5.1,hi:{b:[[0,0,0,1.0,4.9,96,0.60,1]]},lo:{b:[[0,0,0,0.95,4.8,22,1.1,1]]},far:{b:[[0,-0.2,0,0.8,4.5,10,1.5,1]]}},
  poplar:{tex:3,R:1.8,Ry:6.9,hi:{b:[[0,0.2,0,1.5,6.4,120,0.74]],t:[[-6.6,3.0,0.13,0.2,0.1]]},lo:{b:[[0,0.2,0,1.45,6.2,26,1.3]]},far:{b:[[0,0.2,0,1.3,5.9,12,1.75]]}}
};
// in the two far rings (the second one with fewer and bigger clusters, and no shadow: it is beyond the shadow box) the clusters always face the camera (and the sun, in the shadow pass): all the vertices of a card sit on its centre and aC (corner and half size) opens it in rxFace
function rxTreeFar(spec,seed){ const R=rng(seed), P=[], N=[], U=[], C=[], A=[], I=[], TAU=6.2832;
  for(const [bx,by,bz,rx,ry,n,s,cone] of spec.b) for(let i=0;i<n;i++){ const u=R()*2-1, a=R()*TAU, q=Math.sqrt(1-u*u), rr=0.60+0.34*Math.cbrt(R()), nx=Math.cos(a)*q, nz=Math.sin(a)*q, tp=cone?clamp(1-(u+1)/2*0.92,0.08,1):1, hh=(u*rr+1)/2, z=s*(0.78+R()*0.4)*(cone?0.5+0.5*tp:1), sh=(0.56+0.54*hh)*(0.86+R()*0.28), t=R()*TAU, c=Math.cos(t)*z, d=Math.sin(t)*z, o=P.length/3;
    for(const [p,w] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ P.push(bx+nx*rx*rr*tp,by+u*ry*rr,bz+nz*rx*rr*tp); N.push(nx,u*0.8+0.25,nz); U.push((p+1)/2,(w+1)/2); C.push(sh,sh,sh); A.push(p*c-w*d,p*d+w*c,z); } I.push(o,o+1,o+2,o,o+2,o+3); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setAttribute('aC',new THREE.Float32BufferAttribute(A,3)); g.setIndex(I); return g; }
function rxFace(v,lit){ return v.replace('#include <common>','#include <common>\nattribute vec3 aC;').replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n transformedNormal=normalize(normalize(transformedNormal)+vec3(aC.xy/aC.z*0.42,0.12));')
  .replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*(instanceMatrix*vec4(transformed,1.0)); mvPosition.xy+=aC.xy*(length(instanceMatrix[0].xyz)*0.65+length(instanceMatrix[1].xyz)*0.35); gl_Position=projectionMatrix*mvPosition;'+(lit?' vRN=normalize(vRN)+vec3(0.0,aC.y/aC.z*0.62,0.0);':'')); }
function rxTree(spec,seed,few){ const R=rng(seed), P=[], N=[], U=[], C=[], I=[], TAU=6.2832;
  const card=(x,y,z,s,nx,ny,nz,sh)=>{ const a=R()*TAU, t=(R()-0.5)*1.7; let ux=Math.cos(a), uy=Math.sin(t)*0.5, uz=Math.sin(a); const l=Math.hypot(ux,uy,uz); ux/=l; uy/=l; uz/=l; let vx=-uz*Math.sin(t)*0.6+nx*0.2, vy=0.9, vz=ux*Math.sin(t)*0.6+nz*0.2; const m=Math.hypot(vx,vy,vz); vx/=m; vy/=m; vz/=m; const o=P.length/3;
    for(const [p,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ P.push(x+(ux*p+vx*q)*s,y+(uy*p+vy*q)*s,z+(uz*p+vz*q)*s); const X=nx+(ux*p+vx*q)*0.45, Y=ny+(uy*p+vy*q)*0.45, Z=nz+(uz*p+vz*q)*0.45, L=Math.hypot(X,Y,Z)||1; N.push(X/L,Y/L,Z/L); U.push((p+1)/2,(q+1)/2); C.push(sh,sh,sh); } I.push(o,o+1,o+2,o,o+2,o+3); };
  for(const [bx,by,bz,rx,ry,n0,s0,cone] of spec.b) for(let i=0,n=few?n0*0.72:n0,s=few?s0*1.13:s0;i<n;i++){ const u=R()*2-1, a=R()*TAU, q=Math.sqrt(1-u*u), rr=0.62+0.38*Math.cbrt(R()), nx=Math.cos(a)*q, nz=Math.sin(a)*q, tp=cone?clamp(1-(u+1)/2*0.92,0.08,1):1, hh=(u*rr+1)/2;
    card(bx+nx*rx*rr*tp,by+u*ry*rr,bz+nz*rx*rr*tp,s*(0.8+R()*0.45)*(cone?0.55+0.45*tp:1),nx,u*0.8+0.25,nz,(0.50+0.58*hh)*(0.84+R()*0.30)); }
  for(const [y0,y1,r,dx,dz] of spec.t||[]){ const n=5, o=P.length/3; for(let i=0;i<=n;i++){ const a=i/n*TAU, c=Math.cos(a), s=Math.sin(a); for(const e of [0,1]){ const k=r*(e?0.35:1); P.push((e?dx:0)+c*k,e?y1:y0,(e?dz:0)+s*k); N.push(c,0.1,s); U.push(-1-i/n*2,e); C.push(1,1,1); } } for(let i=0;i<n;i++){ const a=o+i*2; I.push(a,a+1,a+2,a+2,a+1,a+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); return g; }
// a cluster of leaves per card: 0 holm oak, 1 tufts of pine needles, 2 cypress sprays, 3 poplar leaves
function rxLeafTex(k4){ const k=k4%4, far=k4>3, fs=far?0.58:1, fn=far?2.3:1, W_=k===1&&!far?512:256, h=W_/2, cv=document.createElement('canvas'); cv.width=cv.height=W_; const g0=cv.getContext('2d',{willReadFrequently:true}); ((g,w)=>{ const R=rng(k4*41+7); g.clearRect(0,0,w,w); g.lineCap='round';
    if(k===1){ for(let i=0;i<(far?330:215);i++){ const a=R()*6.283, d=Math.pow(R(),0.58)*h*0.84, x=h+Math.cos(a)*d, y=h+Math.sin(a)*d, l=0.50+R()*0.50, L=(22+R()*22)*(far?0.42:1), t0=R()*6.283; for(let q=0;q<17;q++){ const b=t0+(q/16-0.5)*3.6+(R()-0.5)*0.2, v=l*(0.8+R()*0.3)*255|0, z=L*(0.75+R()*0.35); g.strokeStyle='rgb('+v+','+v+','+(v*0.86|0)+')'; g.lineWidth=far?1.5:2.2; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+Math.cos(b)*z*0.6,y+Math.sin(b)*z*0.6,x+Math.cos(b+0.14)*z,y+Math.sin(b+0.14)*z); g.stroke(); } } return; }
    const n=(k===0?190:k===2?240:130)*fn; for(let i=0;i<n;i++){ const a=R()*6.283, d=Math.pow(R(),0.62)*106, x=h+Math.cos(a)*d, y=h+Math.sin(a)*d, s=(0.55+R()*0.6)*fs, v=(0.60+R()*0.40)*255|0; g.fillStyle=g.strokeStyle='rgb('+v+','+v+','+(v*0.90|0)+')'; g.save(); g.translate(x,y); g.rotate(R()*6.283); g.beginPath();
      if(k===2){ g.lineWidth=2.6; for(let q=-3;q<4;q++){ g.moveTo(0,0); g.lineTo(q*4.5,24*s); } g.stroke(); } else { g.ellipse(0,0,(k===0?13:19)*s,(k===0?5.2:12)*s,0,0,7); g.fill(); } g.restore(); } })(g0,W_);
  // outside the leaves the colour is their mean one: with black there, the small copies of the texture would darken the crown
  const im=g0.getImageData(0,0,W_,W_), d=im.data; for(let q=0;q<d.length;q+=4) if(d[q+3]<8){ d[q]=d[q+1]=204; d[q+2]=184; d[q+3]=0; }
  const t=new THREE.DataTexture(new Uint8Array(d.buffer),W_,W_,THREE.RGBAFormat); t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; t.generateMipmaps=true; t.needsUpdate=true; return t; }
function rxLeaf(k,far){ const tk=far?k+4:k, t=RX['lt'+tk]||(RX['lt'+tk]=rxLeafTex(tk)), W_=t.image.width.toFixed(1); const m=new THREE.MeshLambertMaterial({map:t,vertexColors:true,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U,{uTime:GLOBU.uTime,uFill:FOLIAGE_FILL,uSnow:SNOWU,uSC:sky.material.uniforms.uSunCol,uNt:sky.material.uniforms.uNight});
    sh.vertexShader=rxVS(sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n float ph=instanceMatrix[3][0]*0.21+instanceMatrix[3][2]*0.17; transformed.x+=(sin(uTime*1.3+ph)*0.5+sin(uTime*2.9+position.x*0.7+position.y)*0.22)*0.045*(position.y+2.5);\n#endif')); if(far) sh.vertexShader=rxFace(sh.vertexShader,true);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uFill,uSC; uniform float uSnow,uNt; uniform highp sampler2DArray uKit; uniform sampler2D uNz; uniform vec3 uRXS,uEye; varying vec3 vWP; varying vec3 vRN;').replace('#include <map_fragment>','').replace('#include <color_fragment>',`
 vec4 lt=texture2D(map,max(vUv,vec2(0.0))); vec2 dd=fwidth(vUv)*${W_}; float lod=max(0.0,0.5*log2(max(dot(dd,dd),1e-6)));
 if(vUv.x>-0.5){ ${far?'':'if(abs(dot(normalize(cross(dFdx(vWP),dFdy(vWP))),normalize(vWP-uEye)))<0.20) discard;'} if(lt.a*(1.0+lod*0.28)<0.42) discard; vec3 lc=lt.rgb; diffuseColor.rgb*=vColor*lc*lc*1.55; if(uSnow>0.001) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.78,0.82,0.88),uSnow*smoothstep(0.1,0.6,normalize(vRN).y)*(0.35+0.65*lc.r)); }
 else { vec2 wp=vec2((-1.0-vUv.x)*0.6,vUv.y*2.2); vec4 wt=texture(uKit,vec3(wp,${RXL.bark}.0)); diffuseColor.rgb=vec3(${(c=>[c.r,c.g,c.b].map(x=>x.toFixed(3)).join(','))(Cc(Object.values(RXWOOD)[k]))})*mix(vec3(1.0),wt.rgb*wt.rgb/${rxM(RXL.bark)},0.62)*mix(1.0,0.74,vUv.y); }`)
      .replace(/\( gl_FrontFacing \) \?/g,'true ?').replace('#include <emissivemap_fragment>','if(vUv.x>-0.5) totalEmissiveRadiance+=diffuseColor.rgb*(uFill*0.85+uSC*(pow(max(dot(normalize(vWP-uEye),uRXS),0.0),4.0)*0.55*(1.0-uNt)));'); };
  m.customProgramCacheKey=()=>'rxl'+tk; return m; }
// the usual crown, for the trees beyond the rings: same look, with its noise from the texture, and out of the way inside the ring (uCut: x, z and radius)
function rxBlob(mat){ mat.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U,{uFill:FOLIAGE_FILL,uSnow:SNOWU,uCut:RX.cut});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uCut; varying vec3 vLoc; varying vec3 vNv; varying vec3 vVp; varying float vUp;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n vec3 ip=(modelMatrix*vec4(instanceMatrix[3].xyz,1.0)).xyz; if(distance(ip.xz,uCut.xy)<uCut.z) transformed*=0.0; vLoc=position+fract(ip.x*0.37+ip.z*0.61)*7.0; vUp=normal.y;')
      .replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n vNv=normalize(transformedNormal);').replace('#include <project_vertex>','#include <project_vertex>\n vVp=-mvPosition.xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uFill; uniform float uSnow; uniform sampler2D uNz; varying vec3 vLoc; varying vec3 vNv; varying vec3 vVp; varying float vUp;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*uFill*0.8;')
      .replace('#include <color_fragment>','#include <color_fragment>\n vec4 nl=texture2D(uNz,vLoc.xz*0.41+vLoc.y*0.23); float ln=nl.r*0.55+nl.b*0.45; diffuseColor.rgb*=0.64+0.86*ln; if(uSnow>0.001) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.78,0.82,0.88),uSnow*smoothstep(0.15,0.65,vUp)*(0.55+0.45*ln)); float rim=1.0-abs(dot(normalize(vNv),normalize(vVp))); if(rim>0.4&&ln<(rim-0.4)*1.85) discard;'); };
  mat.customProgramCacheKey=()=>'rxblob'; return mat; }
// the trunk opens at the foot and thins out inside the crown, where the branches start
function rxTrunkGeo(){ const g=new THREE.CylinderGeometry(1,1,1,6,2,true).translate(0,0.5,0), p=g.attributes.position, K=[[0,1.5],[0.08,1.06],[1,0.42]]; for(let i=0;i<p.count;i++){ const [y,r]=K[Math.round(p.getY(i)*2)]; p.setXYZ(i,p.getX(i)*r,y,p.getZ(i)*r); } return g; }
function rxTrunk(type){ const m=new THREE.MeshLambertMaterial({color:Cc(RXWOOD[type]||RXWOOD.oak)}); m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U); sh.vertexShader=rxVS(sh.vertexShader).replace('#include <common>','#include <common>\nvarying float vRU;').replace('#include <begin_vertex>','#include <begin_vertex>\n vRU=uv.x;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vRU;\n'+RX_GL).replace('#include <map_fragment>',`{ float dc=distance(vWP,uEye), nf=1.0-smoothstep(25.0,90.0,dc); vec2 p=vec2(vRU*1.5,vWP.y*0.9), gx=dFdx(p), gy=dFdy(p); gx.x=clamp(gx.x,-0.2,0.2); gy.x=clamp(gy.x,-0.2,0.2);
 if(nf>0.01){ vec3 D=rxC(p,gx,gy,${RXL.bark}.0,1.0,${rxM(RXL.bark)}); diffuseColor.rgb*=mix(vec3(1.0),D,0.62*nf); rxK=nf; rxA=0.020; } rxRelief(); }`).replace('#include <aomap_fragment>',RX_AO); }; m.customProgramCacheKey=()=>'rxt'; return m; }
const RXC0=64, RXWOOD={oak:'#7d7263',pine:'#8c7361',cypress:'#7a6c5c',poplar:'#a09a86'}, RXCOL={oak:['#556143','#5e6a49','#4c583b','#656f4d','#586446'],pine:['#547045','#5e7a4e','#4b653c'],cypress:['#415a3c','#4a6443','#3b5236'],poplar:null};
// called by buildTrees for every tree; the matrix and the colour of its leafy version are worked out the first time it is near
function rxTreeAdd(t){ const k=Math.floor(t.x/RXC0)+','+Math.floor(t.z/RXC0); let a=RX.cells.get(k); if(!a){ a=[]; RX.cells.set(k,a); } a.push(t); }
function rxTreePrep(t){ const S=RX_SP[t.type], m=new THREE.Matrix4(), o=new THREE.Object3D(); o.position.set(t.x,t.cy,t.z); o.scale.set(t.R/S.R*1.03,t.Ry/S.Ry*1.03,t.R/S.R*1.03); o.rotation.set(0,(t.x*13.1+t.z*7.7)%6.28,0); o.updateMatrix(); t.rm=Float32Array.from(o.matrix.elements); const c=rxTreeCol(t); t.rc=[c.r,c.g,c.b]; }
function rxTreeCol(t){ const L=RXCOL[t.type]||TREEM.T[t.type].cols; return Cc(L[t.ci%L.length]).multiplyScalar(t.k*1.12); }
function rxTreesInit(){ RX.sp={}; let s=11; for(const k in RX_SP){ const S=RX_SP[k];
    const mk=(sp,far,cap)=>{ const mat=rxLeaf(S.tex,far), dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:RX['lt'+(S.tex+(far?4:0))],alphaTest:0.42,side:THREE.DoubleSide}); dep.onBeforeCompile=q=>{ q.fragmentShader=q.fragmentShader.replace('#include <alphatest_fragment>','if(vUv.x>-0.5&&diffuseColor.a<0.42) discard;'); if(far) q.vertexShader=rxFace(q.vertexShader); }; dep.customProgramCacheKey=()=>'rxd'+(far?1:0);
      const m=new THREE.InstancedMesh(far?rxTreeFar(sp,s+=12):rxTree(sp,s+=12,FXQ!==2),mat,cap); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3); m.frustumCulled=false; m.castShadow=sp!==S.far; m.receiveShadow=HIGH; m.layers.set(1); m.count=0; m.visible=false; m.customDepthMaterial=dep; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
    const big=k==='oak'||k==='pine'; RX.sp[k]={a:mk(S.hi,false,big?150:70),b:mk(S.lo,true,big?420:160),c:mk(S.far,true,big?700:200)}; } rxTreesTick(true); }
// true when the camera has jumped somewhere else (then the chunks of g3a.js have to be looked at as well)
function rxTreesTick(force){ if(!RX.sp) return false; const c=camera.position, L=RX.last, mv=Math.abs(c.x-L.x)+Math.abs(c.z-L.z); if(!force&&!RX.dirty&&mv<4&&Math.abs(c.y-L.y)<12) return false; L.copy(c); RX.dirty=false;
  const hi=Math.max(0,c.y-Math.max(0,W.terrain(c.x,c.z))), Q=RX.ring, lim=[Math.max(0,Q[0]-hi*0.5),Math.max(0,Q[1]-hi*0.3),hi>260?0:Q[2]], rb=lim[2]; const A=RX.ca||(RX.ca=[]); A.length=0;
  if(rb>0) for(let i=Math.floor((c.x-rb)/RXC0);i<=Math.floor((c.x+rb)/RXC0);i++) for(let j=Math.floor((c.z-rb)/RXC0);j<=Math.floor((c.z+rb)/RXC0);j++){ const a=RX.cells.get(i+','+j); if(a) for(const t of a){ if(t.off) continue; const dx=t.x-c.x, dz=t.z-c.z; t.rd=Math.sqrt(dx*dx+dz*dz); if(t.rd<rb) A.push(t); } }
  A.sort((p,q)=>p.rd-q.rd);   // front to back, so that the near crowns spare the graphics chip the ones behind
  // too many of one kind (a dense pine wood): shorter rings, never a missing tree
  const lv=d=>d<lim[0]?0:d<lim[1]?1:2, L3=['a','b','c'];
  for(let it=0;it<14;it++){ const n={}, over=[false,false,false]; for(const t of A){ if(t.rd>=lim[2]) break; const q=n[t.type]||(n[t.type]=[0,0,0]); q[lv(t.rd)]++; } for(const k in n) for(const w of [0,1,2]) if(n[k][w]>RX.sp[k][L3[w]].instanceMatrix.count) over[w]=true; if(!over[0]&&!over[1]&&!over[2]) break; if(over[0]) lim[0]*=0.86; if(over[1]) lim[1]=Math.max(lim[0],lim[1]*0.9); if(over[2]) lim[2]=Math.max(lim[1],lim[2]*0.92); }
  RX.cut.value.set(c.x,c.z,lim[2]); const n={}; for(const k in RX.sp) n[k]=[0,0,0]; RX.cnt.a=RX.cnt.b=RX.cnt.c=0;
  for(const t of A){ if(t.rd>=lim[2]) break; if(!t.rm) rxTreePrep(t); const w=lv(t.rd), m=RX.sp[t.type][L3[w]], i=n[t.type][w]++; if(i>=m.instanceMatrix.count) continue; m.instanceMatrix.array.set(t.rm,i*16); m.instanceColor.array.set(t.rc,i*3); RX.cnt[L3[w]]++; }
  for(const k in RX.sp) for(const w of [0,1,2]){ const m=RX.sp[k][L3[w]]; m.count=Math.min(n[k][w],m.instanceMatrix.count); m.visible=m.count>0; if(m.count){ m.instanceMatrix.updateRange.count=m.count*16; m.instanceColor.updateRange.count=m.count*3; m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true; } } return mv>60; }
// a tree pulled out of the ground (g3lv.js): out of the rings; in the hands of the hero it keeps its leaves
function rxTreeGone(t){ t.off=true; RX.dirty=true; rxTreesTick(true); }
function rxTreeMesh(t){ const S=RX_SP[t.type]; if(!S||!RX.sp) return null; const m=RX['lm'+S.tex]||(RX['lm'+S.tex]={}), key=t.ci; const mat=m[key]||(m[key]=rxLeaf(S.tex)); mat.color.copy(rxTreeCol(t)); const c=new THREE.Mesh(RX.sp[t.type].a.geometry,mat); c.customDepthMaterial=RX.sp[t.type].a.customDepthMaterial; c.position.y=t.cy-t.g; c.scale.set(t.R/S.R,t.Ry/S.Ry,t.R/S.R); c.rotation.y=(t.x*13.1+t.z*7.7)%6.28; return c; }

/* ---- shadows: the box moves in steps of one texel, so the edges do not crawl when you walk ---- */
const _rxa=new V3(), _rxb=new V3(), _rxd=new V3();
function rxSnap(sc){ const k=2*sc/sun.shadow.mapSize.x, T_=sun.target.position; _rxd.copy(sunDir).normalize(); _rxa.set(0,1,0).cross(_rxd).normalize(); _rxb.copy(_rxd).cross(_rxa); const a=T_.dot(_rxa), b=T_.dot(_rxb), da=Math.round(a/k)*k-a, db=Math.round(b/k)*k-b; for(const o of [T_,sun.position]) o.addScaledVector(_rxa,da).addScaledVector(_rxb,db); }

/* ---- what would take less than a pixel and a half (three in «Medios») is not drawn, neither in the picture nor in the shadows ---- */
function rxCullInit(){ const F=THREE.Frustum.prototype, old=F.intersectsObject, B=new THREE.Sphere(); ballMesh.geometry.userData.rxKeep=true;
  F.intersectsObject=function(o){ if(!RX.on||o.isInstancedMesh) return old.call(this,o); const g=o.geometry; if(g.boundingSphere===null) g.computeBoundingSphere(); B.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if(B.radius<B.center.distanceTo(RX.eye)*RX.k&&!g.userData.rxKeep) return false; return this.intersectsSphere(B); }; }
function rxPass(on){ RX.on=on; if(on){ RX.eye.setFromMatrixPosition(camera.matrixWorld); RX.k=RX.thr*Math.tan(camera.fov*Math.PI/360)/Math.max(200,PP.h); } }

/* ---- frames per second on the screen (menu: «Fluidez») ---- */
function rxFps(raw){ const f=RX.fps; if(!f.on||raw>0.5) return; f.n++; f.t+=raw; if(f.t<0.6) return; const e=$('rxFps'); if(e) e.textContent=Math.round(f.n/f.t)+' fps · '+fmt(renderer.getPixelRatio(),2)+'x'; f.n=0; f.t=0; }
function rxFpsSet(on){ RX.fps.on=on; store.set('vg_fps',on?'1':'0'); let e=$('rxFps'); if(!e&&on){ e=document.createElement('div'); e.id='rxFps'; e.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(3px + var(--sb)*.5);z-index:60;padding:1px 8px;border-radius:8px;background:rgba(255,255,255,.82);color:#17323f;font:700 11px/1.35 Figtree,system-ui,sans-serif;pointer-events:none'; e.textContent='…'; document.body.appendChild(e); } if(e) e.hidden=!on; }
function rxMenuHTML(){ return '<button class="btn small" id="mFps" title="Enseña abajo los fotogramas por segundo: 60 es lo más suave, por debajo de 30 va a tirones">Fluidez: '+(RX.fps.on?'sí':'no')+'</button>'; }
function rxMenuBind(){ const b=$('mFps'); if(b) b.onclick=()=>{ rxFpsSet(!RX.fps.on); b.textContent='Fluidez: '+(RX.fps.on?'sí':'no'); }; }
function rxGuideHTML(){ return '<li><b>Versión HD:</b> es el mismo juego, con las mismas salas, monedas y récords, y otra forma de pintarlo: el suelo y las paredes tienen relieve de cerca (césped, tierra, piedras, arena y revoco), los árboles son de hojas y dan sombra de verdad, y la luz llega mejor a las zonas de sombra. Con <b>Fluidez</b> (en el menú) ves abajo los <b>fotogramas por segundo</b> y la resolución a la que se pinta: 60 es lo más suave, 30 se juega bien y por debajo va a tirones. Si va justo, elige gráficos <b>Medios</b> o <b>Auto</b>, que baja la resolución solo.</li>'; }
function rxGlossHTML(){ return '<dt>Fotogramas por segundo (fps)</dt><dd>Cuántas imágenes dibuja el juego en un segundo. Con 60 el movimiento es suave; con menos de 30 se nota a saltos.</dd><dt>Relieve</dt><dd>Cada material guarda la altura de cada punto (una piedra, una brizna, una grieta del revoco) y la luz del sol la tiene en cuenta: los lados que miran al sol brillan y los otros quedan en sombra, aunque la superficie sea plana.</dd>'; }
