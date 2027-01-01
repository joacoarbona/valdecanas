/* ===== g3ry.js · R2: the houses with volume (only in the HD page: build_pages.py puts it after g3rx.js). Names ry*, state RY =====
   - ryBuild (end of buildBuildings): every villa gets real openings (the reveal, the sill, the glass set back in the wall), its front door, porches
     with beams and pergolas with slats. Everything matt is one material (ryWallMat): each vertex carries its colour, a material number (RYK) and two
     numbers (its shade, or the distance to the top of the wall, and the height over the floor). The glass is one more mesh for the whole island
     (ryGlassMat): the room behind each window is worked out in the pixel (no geometry), with its curtains, blinds, the patch of sun and the lamp at night.
   - ryNear: the small things (frames, sashes, sills, copings, lamps, the boards of the door) of the villas near the camera, made one per tick.
   - Inside a villa its own reveals, glass and frames are folded away (ryIn), because the interior draws its own ones in the same holes. */
const RYK={wall:0,stucco:1,stone:2,metal:3,wood:4,corten:5,lamp:6};
const RY={U:null,mat:null,gl:null,pv:null,pens:[],V:[],N:[],ch:new Map(),near:new Map(),R1:FXQ===2?125:80,inB:null,t:0,pave:[],n:0};
const RYC={wall:null}; // colours (linear), filled by ryInit
const RY_CW=300;       // the walls go in chunks of 300 m so that only the ones in view are drawn
const RY_NL=8;         // how many lamps light the walls, the terraces and the ground at a time (the nearest ones)
const RY_LP=`
uniform vec4 uLp[${RY_NL}];
vec3 ryLamps(vec3 p,vec3 n){ float s=0.0; for(int i=0;i<${RY_NL};i++){ if(uLp[i].w<=0.0) break; vec3 d=uLp[i].xyz-p; float r=dot(d,d); if(r<72.0) s+=uLp[i].w*max(0.0,dot(n,d)*inversesqrt(r+0.01)*0.72+0.28)/(0.30+r)*(1.0-smoothstep(30.0,72.0,r)); } return vec3(1.0,0.66,0.35)*s; }
`;

/* ---- mesh builder: indexed quads with colour, material and the two numbers ---- */
class RyB{
  constructor(){ this.p=[]; this.n=[]; this.c=[]; this.a=[]; this.i=[]; this.col=[1,1,1]; this.k=1; this.f0=0; this.ao=1; }
  set(k,col,ao){ this.k=k; this.col=col; this.ao=ao===undefined?1:ao; return this; }
  get nv(){ return this.p.length/3; }
  vert(x,y,z,n,a,h){ this.p.push(x,y,z); this.n.push(n[0]*127,n[1]*127,n[2]*127,0); const c=this.col; this.c.push(Math.sqrt(c[0])*255,Math.sqrt(c[1])*255,Math.sqrt(c[2])*255,this.k); this.a.push(a===undefined?this.ao:a,h===undefined?y-this.f0:h); return this.nv-1; }
  face(P,n,A,H){ const b=P.map((q,j)=>this.vert(q[0],q[1],q[2],n,A?A[j]:undefined,H===undefined||H===null?undefined:H.length?H[j]:H))[0], a=P[0], c=P[1], d=P[2]; const ux=c[0]-a[0], uy=c[1]-a[1], uz=c[2]-a[2], vx=d[0]-a[0], vy=d[1]-a[1], vz=d[2]-a[2];
    const s=(uy*vz-uz*vy)*n[0]+(uz*vx-ux*vz)*n[1]+(ux*vy-uy*vx)*n[2]; for(let k=1;k<P.length-1;k++) s>=0?this.i.push(b,b+k,b+k+1):this.i.push(b,b+k+1,b+k); }
  // the same calls as GB, so that buildBuildings can write here (the uv are not used)
  tri(a,b,c,n){ this.face([a,b,c],n); }
  quad(a,b,c,d,n){ this.face([a,b,c,d],n,n[1]<-0.5?[0.74,0.74,0.74,0.74]:null); }
  box(cx,y0,cz,sx,sy,sz,a){ this.bx(cx,y0,cz,sx,sy,sz,a||0); }
  // a box: f says which faces (x+ x- y+ y- z+ z-)
  bx(cx,y0,cz,sx,sy,sz,a,f){ const c=Math.cos(a), s=Math.sin(a), hx=sx/2, hz=sz/2, y1=y0+sy, P=(x,y,z)=>[cx+x*c-z*s,y,cz+x*s+z*c]; f=f||63;
    if(f&1) this.face([P(hx,y0,-hz),P(hx,y0,hz),P(hx,y1,hz),P(hx,y1,-hz)],[c,0,s]); if(f&2) this.face([P(-hx,y0,-hz),P(-hx,y0,hz),P(-hx,y1,hz),P(-hx,y1,-hz)],[-c,0,-s]);
    if(f&4) this.face([P(-hx,y1,-hz),P(hx,y1,-hz),P(hx,y1,hz),P(-hx,y1,hz)],[0,1,0]); if(f&8) this.face([P(-hx,y0,-hz),P(hx,y0,-hz),P(hx,y0,hz),P(-hx,y0,hz)],[0,-1,0]);
    if(f&16) this.face([P(-hx,y0,hz),P(hx,y0,hz),P(hx,y1,hz),P(-hx,y1,hz)],[-s,0,c]); if(f&32) this.face([P(-hx,y0,-hz),P(hx,y0,-hz),P(hx,y1,-hz),P(-hx,y1,-hz)],[s,0,-c]); }
  geo(){ const g=new THREE.BufferGeometry(), N=this.nv; g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3)); g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(this.n,Math.round),4,true));
    g.setAttribute('aRC',new THREE.BufferAttribute(Uint8Array.from(this.c,v=>Math.max(0,Math.min(255,Math.round(v)))),4,true)); g.setAttribute('aR',new THREE.BufferAttribute(new Float32Array(this.a),2)); g.setIndex(new THREE.BufferAttribute(N>65535?new Uint32Array(this.i):new Uint16Array(this.i),1)); return g; }
}

/* ---- the two materials ---- */
function ryInit(){ if(RY.U) return; rxInit(); const k=new THREE.Color(0.86,0.82,0.76), L=(h,m)=>{ const c=Cc(h); if(m) c.multiply(m); return [c.r,c.g,c.b]; };
  Object.assign(RYC,{wall:L('#d6ba86',k),ceil:L('#e6d8b8',k),base:L('#b79c6c',k),hwall:L('#d9c08f',new THREE.Color(0.95,0.91,0.85)),hband:L('#c4a875',new THREE.Color(0.92,0.88,0.82)),stone:L('#b7a98d'),stone2:L('#9c907a'),metal:L('#413d39'),steel:L('#a39d95'),beam:L('#7a5636'),slat:L('#8f6a44'),corten:L('#694636'),lamp:L('#a89f8c'),door:L('#6e4a2c'),door2:L('#4d4a44'),door3:L('#7d5b38'),dark:L('#1d2022')});
  RY.U={uNight:{value:0},uSunC:{value:new THREE.Color(1,1,1)},uSkyC:{value:new THREE.Color(1,1,1)},uWallC:{value:new THREE.Color(...RYC.wall)},uLp:{value:Array.from({length:RY_NL},()=>new THREE.Vector4(0,0,0,0))}}; }
function ryWallMat(){ if(RY.mat) return RY.mat; const m=envMat(new THREE.MeshStandardMaterial({color:new THREE.Color(1,1,1),roughness:1,metalness:1}),0.75), M=rxM, L=RXL;
  m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U,RY.U,{uSnow:SNOWU});
    sh.vertexShader=rxVS(sh.vertexShader).replace('#include <common>','#include <common>\nattribute vec4 aRC; attribute vec2 aR; varying vec4 vRC; varying vec2 vR;').replace('#include <uv_vertex>','#include <uv_vertex>\n vRC=aRC; vR=aR;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSnow,uNight; varying vec4 vRC; varying vec2 vR; float ryAo=1.0, rySh=1.0, ryRg=0.95, ryMt=0.0;\n'+RX_GL+RY_LP).replace('#include <map_fragment>','#include <map_fragment>\n{ '+RX_UV+`
  float id=floor(vRC.a*255.0+0.5), hh=vR.y, ns=dot(wn,uRXS); vec3 alb=vRC.rgb*vRC.rgb, k=vec3(1.0); vec4 n1=texture2D(uNz,p*0.043);
  if(id<1.5){ k=vec3(0.88+0.24*(n1.x*0.6+n1.z*0.4));
    if(nf>0.01){ vec3 D=rxC(p,gx,gy,${L.stucco}.0,2.5,${M(L.stucco)}); k*=mix(vec3(1.0),D,nf*0.72); rxK=nf; rxA=0.014; float n3=1.0-smoothstep(5.0,14.0,dc); if(n3>0.01){ float h0=rxH; vec3 E=rxC(p+0.37,gx,gy,${L.stucco}.0,0.52,${M(L.stucco)}); k*=mix(vec3(1.0),E,n3*0.75); rxH=mix(h0,h0*0.55+rxH*0.45,n3); } }
    if(id!=1.0){ float bs=smoothstep(0.35+0.75*n1.z,0.0,hh); vec4 n2=texture2D(uNz,vec2(p.x*0.12,p.y*0.010+0.2)); float st=smoothstep(0.56,0.86,n2.x)*smoothstep(1.0,3.4,hh);
      k*=mix(vec3(1.0),vec3(0.70,0.60,0.50),bs*0.62)*mix(vec3(1.0),vec3(0.80,0.73,0.66),st*0.5); }
    k*=mix(1.0,0.80+0.40*rxH,rxK);
    if(id<0.5){ float sl=0.05*uRXS.y/max(ns,0.05); rySh=mix(1.0,smoothstep(sl*0.72,sl*1.06+0.012,vR.x-0.02),nf*step(0.0,ns)*0.9); ryAo=1.0-0.22*nf*smoothstep(0.28,0.0,vR.x); }
    else ryAo=vR.x; }
  else if(id<2.5){ k=vec3(0.86+0.28*n1.z); if(nf>0.01){ vec3 D=rxC(p,gx,gy,${L.road}.0,0.9,${M(L.road)}); k*=mix(vec3(1.0),D,nf*0.6); rxK=nf; rxA=0.004; } ryRg=0.78; ryAo=vR.x; }
  else if(id<3.5){ ryRg=0.46; ryMt=0.32; ryAo=vR.x; k=vec3(0.9+0.2*n1.w); }
  else if(id<4.5){ float al,pe; if(hh>90.0){ al=p.y; pe=p.x; } else { vec2 g=vec2(cos(hh),sin(hh)); al=dot(vWP.xz,g); pe=up>0.5?dot(vWP.xz,vec2(-g.y,g.x)):vWP.y; }
    float q=texture2D(uNz,vec2(al*0.05,pe*0.9)).x, r=texture2D(uNz,vec2(al*0.22,pe*4.6)).z; k=mix(vec3(0.62,0.58,0.54),vec3(1.26,1.22,1.16),q*0.55+r*0.45); ryRg=0.68; ryAo=vR.x; rxH=r; rxK=nf*0.8; rxA=0.004; }
  else if(id<5.5){ k=mix(vec3(0.55,0.50,0.50),vec3(1.5,1.35,1.2),n1.x*0.5+texture2D(uNz,p*0.31).z*0.5); ryRg=0.86; ryAo=vR.x; }
  else { totalEmissiveRadiance+=vec3(1.0,0.70,0.40)*(uNight*5.0*vR.x); ryRg=0.5; }
  diffuseColor.rgb=alb*k; float sn=(id>5.5?0.0:uSnow)*smoothstep(0.55,0.85,wn.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.80,0.84,0.90)*(0.93+0.07*n1.w),sn*0.96); ryMt*=1.0-sn; rxRelief(); if(uNight>0.01) totalEmissiveRadiance+=diffuseColor.rgb*(ryLamps(vWP,rxBN)+vec3(0.012,0.017,0.028)*(uNight*ryAo)); }`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=ryRg;').replace('#include <metalnessmap_fragment>','float metalnessFactor=ryMt;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize((viewMatrix*vec4(rxBN,0.0)).xyz);')
      .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=rySh; reflectedLight.directSpecular*=rySh; reflectedLight.indirectDiffuse*=ryAo; reflectedLight.indirectSpecular*=ryAo;\n#include <aomap_fragment>'); };
  m.customProgramCacheKey=()=>'ryw'; return RY.mat=m; }

/* the glass. aA: metres from the left edge of the opening, height over the floor of the room, width of the opening, a number for the room;
   aB: bottom and top of the opening over that floor, what it is (1 glazing, 2 window, 3 slot, 4 hotel; +8 lights on at night, +16 no curtains), depth of the glass in the wall */
const RY_GLASS=`
float h1(float n){ return fract(sin(n*12.9898+4.1)*43758.5453); }
vec3 ryRoom(vec3 o,vec3 d,vec3 sl,float w,float vb,float vt,float sd,float lt,float ty,float rd,vec3 day,float af){
  d.xy=vec2(abs(d.x)<1e-4?(d.x<0.0?-1e-4:1e-4):d.x,abs(d.y)<1e-4?(d.y<0.0?-1e-4:1e-4):d.y);
  float xa=-0.35-1.7*h1(sd), xb=w+0.35+1.7*h1(sd+1.0), D=3.3+1.9*h1(sd+2.0), H=max(2.62,vt+0.16);
  vec3 tt=vec3(((d.x>0.0?xb:xa)-o.x)/d.x,((d.y>0.0?H:0.0)-o.y)/d.y,D/d.z); float t=min(min(tt.x,tt.y),tt.z); vec3 h=o+d*t, c, n;
  vec3 wc=mix(vec3(0.74,0.71,0.65),mix(vec3(0.66,0.58,0.46),vec3(0.60,0.66,0.66),h1(sd+9.0)),step(0.55,h1(sd+8.0)));
  if(t==tt.y){ n=vec3(0.0,d.y>0.0?-1.0:1.0,0.0); if(d.y>0.0) c=vec3(0.78,0.77,0.74); else { c=mix(vec3(0.34,0.22,0.13),vec3(0.52,0.47,0.40),step(0.5,h1(sd+7.0))); c*=0.99+(0.18*step(0.5,fract(h.x*2.2+floor(h.z*1.1)*0.37))-0.09)*af; } }
  else if(t==tt.x){ n=vec3(d.x>0.0?-1.0:1.0,0.0,0.0); c=wc; }
  else { n=vec3(0.0,0.0,-1.0); c=wc; float px=mix(xa+0.7,xb-0.7,h1(sd+3.0)); vec2 q=abs(vec2(h.x-px,h.y-1.5)), sz=vec2(0.34+0.3*h1(sd+4.0),0.26+0.16*h1(sd+5.0));
    if(q.x<sz.x&&q.y<sz.y) c=q.x>sz.x-0.03||q.y>sz.y-0.03?vec3(0.10,0.07,0.05):mix(vec3(h1(sd+6.0),h1(sd+6.3),h1(sd+6.6)),vec3(0.55,0.45,0.33),0.45)*(0.55+0.5*h.y/1.9);
    else { float dx=mix(xa+0.15,xb-1.05,step(0.5,h1(sd+3.0))<0.5?0.95:0.05); if(h1(sd+10.0)>0.45&&h.x>dx&&h.x<dx+0.9&&h.y<2.08) c=h.x<dx+0.06||h.x>dx+0.84||h.y>2.02?vec3(0.45,0.34,0.22):vec3(0.30,0.20,0.12); } }
  // one piece of furniture: a sofa with its cushions in the rooms with glazing, the headboard of a bed in the ones with a window; and a standing lamp
  float zf=D-(ty<1.5?1.25:0.7), tf=zf/d.z, xc=mix(xa+1.15,xb-1.15,0.25+0.5*h1(sd+11.0)), lx=xc+(h1(sd+12.0)>0.5?1.32:-1.32); float lamp=0.0;
  if(tf<t){ vec3 f=o+d*tf; vec2 q=vec2(abs(f.x-xc),f.y); float fq=h1(sd+13.0); vec3 fc=mix(vec3(0.62,0.57,0.48),fq<0.3?vec3(0.44,0.21,0.13):fq<0.55?vec3(0.55,0.39,0.14):fq<0.8?vec3(0.20,0.27,0.34):vec3(0.28,0.31,0.17),step(0.6,h1(sd+14.0)));
    if(q.x<1.02&&q.y<(ty<1.5?0.78:0.98)-0.05*smoothstep(0.9,1.02,q.x)){ h=f; t=tf; n=vec3(0.0,0.35,-0.94); c=fc*(0.78+0.22*smoothstep(0.02,0.05,abs(fract(q.x*1.0+0.5)-0.5)))*(q.y<0.42?0.72:1.0)*(q.y<0.08?0.25:1.0); }
    else if(abs(f.x-lx)<0.19-0.07*(f.y-1.38)&&f.y>1.36&&f.y<1.66){ h=f; t=tf; n=vec3(0.0,0.0,-1.0); c=vec3(0.80,0.74,0.62); lamp=1.0; } else if(abs(f.x-lx)<0.014&&f.y<1.4){ h=f; t=tf; n=vec3(0.0,0.0,-1.0); c=vec3(0.06); } }
  float fall=exp(-h.z*0.50); vec3 e=day*(0.10+0.62*fall)*(0.72+0.28*n.y);
  if(sl.z>0.03){ vec2 q=h.xy+sl.xy*(h.z/sl.z), r=h.xy+sl.xy*((h.z+rd)/sl.z); if(min(q.x,r.x)>0.06&&max(q.x,r.x)<w-0.06&&min(q.y,r.y)>vb+0.06&&max(q.y,r.y)<vt-0.06&&abs(q.x-w*0.5)>0.035) e+=uSunC*max(dot(n,vec3(sl.xy,-sl.z)),0.0)*0.78; }
  vec3 q=h-vec3(lx,1.5,zf-0.1); float dl=dot(q,q); e+=vec3(1.0,0.66,0.34)*(lt*uNight*(0.34+1.25/(0.9+dl)));
  return c*e+vec3(1.0,0.72,0.42)*(lamp*lt*uNight*3.2); }
`;
function ryGlassMat(){ if(RY.gl) return RY.gl; const m=envMat(new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),1); m.shadowSide=THREE.DoubleSide;
  m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U,RY.U);
    sh.vertexShader=rxVS(sh.vertexShader).replace('#include <common>','#include <common>\nattribute vec4 aA; attribute vec4 aB; varying vec4 vA; varying vec4 vB;').replace('#include <uv_vertex>','#include <uv_vertex>\n vA=aA; vB=aB;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNight; uniform vec3 uSunC,uSkyC,uWallC; varying vec4 vA; varying vec4 vB;\n'+RX_GL+RY_GLASS).replace('#include <envmap_fragment>','').replace('#include <map_fragment>',`{
  vec3 N=normalize(vRN), V=normalize(vWP-uEye), T=vec3(-N.z,0.0,N.x), d=vec3(dot(V,T),V.y,max(-dot(V,N),0.02)), sl=vec3(dot(uRXS,T),uRXS.y,dot(uRXS,N));
  float s=vA.x, y=vA.y, w=vA.z, sd=floor(vA.w*8.0+0.5)*0.125, vb=vB.x, vt=vB.y, rd=vB.w, fl=floor(vB.z+0.5), nc=step(16.0,fl); fl-=16.0*nc; float lt=step(8.0,fl); fl-=8.0*lt; float ty=fl, dc=distance(vWP,uEye);
  vec3 col, sky=uSkyC, sun=uSunC*max(sl.z,0.0); vec2 ps=max(vec2(fwidth(s),fwidth(y)),vec2(0.0004));
  if(ty==3.0){ d.xy=vec2(abs(d.x)<1e-4?(d.x<0.0?-1e-4:1e-4):d.x,abs(d.y)<1e-4?(d.y<0.0?-1e-4:1e-4):d.y); vec3 tt=vec3(((d.x>0.0?w:0.0)-s)/d.x,((d.y>0.0?vt:vb)-y)/d.y,rd/d.z); float t=min(min(tt.x,tt.y),tt.z); vec3 h=vec3(s,y,0.0)+d*t; float deep=h.z/rd;
    if(t==tt.z) col=vec3(0.020,0.026,0.030)*sky*2.0+vec3(1.0,0.66,0.34)*(lt*uNight*1.5);
    else { vec3 n=t==tt.x?vec3(d.x>0.0?-1.0:1.0,0.0,0.0):vec3(0.0,d.y>0.0?-1.0:1.0,0.0); float a=0.0; if(sl.z>0.02){ vec2 q=h.xy+sl.xy*(h.z/sl.z); a=step(0.0,q.x)*step(q.x,w)*step(vb,q.y)*step(q.y,vt); }
      col=uWallC*(sky*(0.62-0.42*deep)*(0.8+0.3*n.y)+uSunC*(a*max(dot(n,vec3(sl.xy,-sl.z)),0.0))); } }
  else { vec2 q0=vec2(s,y)+sl.xy*(rd/max(sl.z,0.02)); vec2 sa=vec2(0.012); float lit=sl.z>0.0?smoothstep(-sa.x,sa.x,q0.x)*smoothstep(-sa.x,sa.x,w-q0.x)*smoothstep(-sa.y,sa.y,q0.y-vb)*smoothstep(-sa.y,sa.y,vt-q0.y):0.0;
    vec3 day=sky*0.85+uSunC*(0.16*max(sl.z,0.0)); float af=1.0-smoothstep(0.012,0.05,max(ps.x,ps.y)), fr0=smoothstep(95.0,150.0,dc); vec3 mean=vec3(0.55,0.50,0.42)*(day*0.30+vec3(1.0,0.66,0.34)*(lt*uNight*0.62)); col=fr0<1.0?mix(ryRoom(vec3(s,y,0.0),d,sl,w,vb,vt,sd,lt,ty,rd,day,af),mean,fr0):mean;
    // curtains just behind the glass: a linen one at each side, or a thin one across
    if(nc<0.5){ float cx=s+d.x/d.z*0.13, cy=y+d.y/d.z*0.13, kd=h1(sd+20.0), cw=w*(0.09+0.16*h1(sd+21.0)), f=0.5+0.5*af*sin(cx*47.0+2.2*sin(cx*13.0)), on=0.0;
      if(kd<0.62) on=step(cx,cw)+step(w-cw*(0.7+0.6*h1(sd+22.0)),cx); else if(kd<0.82) on=0.58; on=min(on,1.0)*step(cy,vt-0.02);
      vec2 q=vec2(cx,cy)+sl.xy*((rd+0.13)/max(sl.z,0.02)); float ls=sl.z>0.0?step(0.05,q.x)*step(q.x,w-0.05)*step(vb+0.05,q.y)*step(q.y,vt-0.05):0.0;
      vec3 cc=mix(vec3(0.72,0.66,0.55),vec3(0.80,0.79,0.76),step(0.62,kd)); col=mix(col,cc*(0.55+0.45*f)*(sky*0.42+sun*(0.55*ls)+vec3(1.0,0.68,0.38)*(lt*uNight*0.55)),on); }
    // what the glass reflects: the sky, and under it a line of trees and the ground
    vec3 r=reflect(V,N), e=sky*0.8; float F=0.075+0.925*pow(1.0-d.z,5.0);
    #ifdef ENVMAP_TYPE_CUBE_UV
      e=textureCubeUV(envMap,vec3(r.x,max(r.y,0.012),r.z),0.0).rgb;
    #endif
    float az=atan(r.z,r.x), hz=0.02+0.15*texture2D(uNz,vec2(az*0.21+vWP.x*0.0021,vWP.z*0.0021)).x+0.045*texture2D(uNz,vec2(az*0.42+vWP.z*0.0011,0.37)).z; vec3 tr=vec3(0.085,0.105,0.050)*(sky*0.75+uSunC*0.30), gr=vec3(0.19,0.19,0.10)*(sky*0.8+uSunC*0.55);
    e=mix(mix(gr,tr,smoothstep(-0.10,0.0,r.y)),e,smoothstep(hz-0.018,hz+0.018,r.y)); col=col*(1.0-F)*0.92+e*F;
    col+=uSunC*(pow(max(dot(r,uRXS),0.0),900.0)*9.0*lit);
    // roller blinds half way down in some windows, and the frame (the near one in relief goes over it)
    vec3 le=sky*0.62+sun*lit; if(ty==2.0&&nc<0.5){ float a=h1(sd+30.0), dn=a<0.30?0.16+1.9*a:a>0.94?1.0:0.0, yb=vt-dn*(vt-vb); if(dn>0.0) col=mix(col,vec3(0.155,0.150,0.145)*le*(0.62+0.38*mix(0.74,smoothstep(0.1,0.35,fract(y*20.0)),af)),smoothstep(yb-ps.y,yb+ps.y,y)); }
    float ed=min(min(s,w-s),min(y-vb,vt-y)), pe=max(ps.x,ps.y), fr=1.0-smoothstep(0.052-pe,0.052+pe,ed); if(w>1.15) fr=max(fr,(1.0-smoothstep(0.030-ps.x,0.030+ps.x,abs(s-w*0.5)))*min(1.0,0.055/ps.x)); fr*=min(1.0,0.055/pe+0.35);
    col=mix(col,vec3(0.034,0.039,0.042)*le,fr); }
  diffuseColor.rgb=col; }`); };
  m.customProgramCacheKey=()=>'ryg'; return RY.gl=m; }

/* the railings of the hotel: one quad each. The bars are worked out in the pixel with the share of it that they really cover (also their thickness when seen
   from the side), so that far away they blend into an even tone instead of flickering. aA: metres from the left, height over the floor, distance between bars */
function ryRails(Q){ const N=Q.length*4, p=new Float32Array(N*3), n=new Int8Array(N*4), a=new Float32Array(N*4), ix=[]; Q.forEach(([P,e,w],j)=>{ [[-0.02,0.02],[w+0.02,0.02],[w+0.02,1.10],[-0.02,1.10]].forEach(([u,y],k)=>{ const i=j*4+k, q=P(u,y); p.set(q,i*3); n.set(e.map(v=>Math.round(v*127)),i*4); a.set([u,y,w/22,w],i*4); }); ix.push(j*4,j*4+1,j*4+2,j*4,j*4+2,j*4+3); });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('normal',new THREE.BufferAttribute(n,4,true)); g.setAttribute('aA',new THREE.BufferAttribute(a,4)); g.setIndex(ix);
  const m=new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1),transparent:true,depthWrite:false,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U,RY.U); sh.vertexShader=rxVS(sh.vertexShader).replace('#include <common>','#include <common>\nattribute vec4 aA; varying vec4 vA;').replace('#include <uv_vertex>','#include <uv_vertex>\n vA=aA;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uNight; uniform vec3 uSunC,uSkyC; varying vec4 vA;\n'+RX_GL+RY_LP+`float ryBars(float x,float p,float w){ return floor(x/p)*w+min(x-floor(x/p)*p,w); } float ryBand(float y,float h,float a,float b){ return clamp((min(y+h,b)-max(y-h,a))/(2.0*h),0.0,1.0); }`).replace('#include <map_fragment>',`{
  vec3 N=normalize(vRN), V=normalize(vWP-uEye); float cs=max(abs(dot(V,N)),0.03), w=min(vA.z,0.016*(1.0+min(length(vec2(dot(V,vec3(-N.z,0.0,N.x)),0.0))/cs,8.0))), px=max(fwidth(vA.x),0.0005)*0.5, py=max(fwidth(vA.y),0.0005)*0.5, x=vA.x+w*0.5, y=vA.y;
  float b=(ryBars(x+px,vA.z,w)-ryBars(x-px,vA.z,w))/(2.0*px)*ryBand(y,py,0.09,0.99), al=max(b,max(ryBand(y,py,0.98,1.03),ryBand(y,py,0.07,0.10)))*ryBand(vA.x,px,0.0,vA.w);
  if(al<0.004) discard; diffuseColor=vec4(vec3(0.058,0.053,0.048)*(uSkyC*0.72+uSunC*(0.55*abs(dot(uRXS,N)))+ryLamps(vWP,N)*uNight),al); }`); };
  m.customProgramCacheKey=()=>'ryr'; const o=new THREE.Mesh(g,m); scene.add(o); return o; }

/* ---- hooks of buildBuildings ---- */
function ryPen(k,c){ ryInit(); const B=new RyB(); B.set(RYK[k],RYC[c]); RY.pens.push(B); return B; }
function ryEdge(b,ring,a,c,L,n){ const e={a,c,L,n,T:[-n[2],n[0]],ps:[],ops:[],hole:ring!==b.ring}; (b.ryE||(b.ryE=[])).push(e); return e; }
// scan lines of a polygon along v at the height u of its own axes (o, U, V): pairs of crossings
function rySpans(ring,o,U,V,u){ const q=[]; for(let i=0,j=ring.length-1;i<ring.length;j=i++){ const a=ring[j], c=ring[i], ua=(a[0]-o[0])*U[0]+(a[1]-o[1])*U[1]-u, uc=(c[0]-o[0])*U[0]+(c[1]-o[1])*U[1]-u; if((ua>0)===(uc>0)) continue; const t=ua/(ua-uc), x=a[0]+(c[0]-a[0])*t, z=a[1]+(c[1]-a[1])*t; q.push((x-o[0])*V[0]+(z-o[1])*V[1]); } q.sort((a,b)=>a-b); const r=[]; for(let k=0;k+1<q.length;k+=2) r.push([q[k],q[k+1]]); return r; }
function ryAxes(ring){ let L=0,U=[1,0],o=ring[0]; for(let i=0;i<ring.length;i++){ const a=ring[i], c=ring[(i+1)%ring.length], l=Math.hypot(c[0]-a[0],c[1]-a[1]); if(l>L){ L=l; U=[(c[0]-a[0])/l,(c[1]-a[1])/l]; o=a; } } const V=[-U[1],U[0]]; let u0=1e9,u1=-1e9; for(const p of ring){ const u=(p[0]-o[0])*U[0]+(p[1]-o[1])*U[1]; u0=Math.min(u0,u); u1=Math.max(u1,u); } return {o,U,V,u0,u1}; }
// a row of beams across the short side of a porch or a pergola: every `st` metres, w wide, h high, hung from y
function ryBeams(B,ring,st,w,h,y,ins,f){ const A=ryAxes(ring), n=Math.max(1,Math.round((A.u1-A.u0-2*ins)/st)), du=(A.u1-A.u0-2*ins)/n, an=Math.atan2(A.V[1],A.V[0]), f0=B.f0;
  for(let k=0;k<=n;k++){ const u=A.u0+ins+k*du; for(const [v0,v1] of rySpans(ring,A.o,A.U,A.V,Math.min(Math.max(u,A.u0+0.02),A.u1-0.02))){ const L=v1-v0-0.06; if(L<0.3) continue; const v=(v0+v1)/2; B.f0=0; const m=B.nv; B.bx(A.o[0]+A.U[0]*u+A.V[0]*v,y-h,A.o[1]+A.U[1]*u+A.V[1]*v,L,h,w,an,f); for(let q=m;q<B.nv;q++) B.a[q*2+1]=an; } } B.f0=f0; }
// the pergola: a dark steel frame on thin posts and wooden slats, with the sky in between
function ryPergola(b,ext,top,gmin,floorY){ const B=ryPen('metal','metal'); B.f0=floorY; b.ryP=ext; const H=0.16;
  for(let i=0;i<ext.length;i++){ const a=ext[i], c=ext[(i+1)%ext.length], L=Math.hypot(c[0]-a[0],c[1]-a[1]); if(L<0.1) continue; const n=[(c[1]-a[1])/L,-(c[0]-a[0])/L]; B.bx((a[0]+c[0])/2-n[0]*0.05,top-H,(a[1]+c[1])/2-n[1]*0.05,L,H,0.08,Math.atan2(c[1]-a[1],c[0]-a[0])); }
  for(const p of insetRing(ext,0.10)) B.bx(p[0],gmin-0.3,p[1],0.09,top-H-gmin+0.3,0.09,Math.atan2(ext[1][1]-ext[0][1],ext[1][0]-ext[0][0]),51);
  B.set(RYK.wood,RYC.slat); ryBeams(B,ext,0.27,0.05,0.13,top-0.015,0.12,61); RY.pave.push({ring:insetRing(ext,-0.25),b}); }
function ryPorch(b,ext,top,th,gmin,floorY){ const B=ryPen('wood','beam'); B.f0=floorY; b.ryP=ext; ryBeams(B,insetRing(ext,0.10),0.72,0.11,0.15,top-th,0.34,59); RY.pave.push({ring:insetRing(ext,-0.25),b}); (RY.por||(RY.por=[])).push({b,ext,y:top-th}); }

/* ---- the terraces: pavers of 60 cm laid on the ground under the porches and pergolas and in front of the glazings and of the door ---- */
function ryClip(P,ax,lo,hi){ for(const [s,c] of [[1,lo],[-1,hi]]){ const o=[]; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[j], b=P[i], da=s*(a[ax]-c), db=s*(b[ax]-c); if(da>=0!==db>=0){ const t=da/(da-db); o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]); } if(db>=0) o.push(b); } P=o; if(P.length<3) return null; } return P; }
function ryPaveMat(){ const m=new THREE.MeshLambertMaterial({color:new THREE.Color(1,1,1),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}), M=rxM, L=RXL; m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U,RY.U,{uSnow:SNOWU}); sh.vertexShader=rxVS(sh.vertexShader).replace('#include <common>','#include <common>\nattribute vec2 aT; varying vec2 vT;').replace('#include <uv_vertex>','#include <uv_vertex>\n vT=aT;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSnow; varying vec2 vT;\n'+RX_GL+RY_LP).replace('#include <map_fragment>','{ '+RX_UV+`
  vec2 q=vT/0.60; q.x+=0.5*floor(q.y); vec2 c=floor(q), f=abs(fract(q)-0.5)*0.60, w=max(fwidth(vT),vec2(0.0005)); float e=0.30-max(f.x,f.y), px=max(w.x,w.y), jt=(1.0-smoothstep(0.006-px*0.5,0.006+px,e))*min(1.0,0.014/px);
  float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453); vec4 n1=texture2D(uNz,p*0.043); vec3 k=vec3(0.37,0.345,0.305)*(0.88+0.22*h)*(0.84+0.32*n1.x); k*=mix(vec3(1.0),vec3(1.06,1.0,0.90),step(0.7,h));
  if(nf>0.01){ vec3 D=rxC(p,gx,gy,${L.road}.0,1.1,${M(L.road)}); k*=mix(vec3(1.0),D,nf*0.7); rxH=rxH*0.35+0.65*smoothstep(0.0,0.016,e); rxK=nf; rxA=0.006; }
  k=mix(k,vec3(0.17,0.145,0.11),jt*0.75); k=mix(k,k*vec3(0.86,0.84,0.72),smoothstep(0.55,0.8,n1.z)*0.7); diffuseColor.rgb=mix(k,vec3(0.80,0.84,0.90),uSnow*0.97); rxRelief(); totalEmissiveRadiance+=diffuseColor.rgb*ryLamps(vWP,rxBN); }`).replace('#include <aomap_fragment>',RX_AO); };
  m.customProgramCacheKey=()=>'ryp'; return m; }
// the villa a porch or a pergola belongs to: the nearest one, better if it is of the same plot of the Catastro
function ryOwner(p){ const pre=b=>String(b.id).split('_')[0]; let be=null,bd=1e9; for(const v of RY.V){ if(v.kind!=='villa'||Math.max(v.x0-p.c[0],p.c[0]-v.x1,v.z0-p.c[1],p.c[1]-v.z1)>bd) continue; const e=nearestEdge(v,p.c[0],p.c[1])[0]+(pre(v)===pre(p)?0:3); if(e<bd){ bd=e; be=v; } } return be; }
function ryPaveBuild(){ const P=[], N=[], T=[], I=[], rings=[], ax=b=>b.ryAx||(b.ryAx=ryAxes(b.ring)), vil=RY.V.filter(b=>b.kind==='villa');
  const roof=(x,z)=>RY.pave.some(q=>x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&W.pointInPoly(x,z,q.ring)); for(const q of RY.pave){ q.v=q.b.ryO||(q.b.ryO=ryOwner(q.b)); q.x0=Math.min(...q.ring.map(p=>p[0])); q.x1=Math.max(...q.ring.map(p=>p[0])); q.z0=Math.min(...q.ring.map(p=>p[1])); q.z1=Math.max(...q.ring.map(p=>p[1])); rings.push([q.ring,q.v]); }
  for(const b of vil) for(const e of b.ryE) for(const o of e.ops){ if(o.ty!==1&&o.ty!==5) continue; const S=(u,d)=>[e.a[0]+e.T[0]*u+e.n[0]*d,e.a[1]+e.T[1]*u+e.n[2]*d], m=S((o.u0+o.u1)/2,0.8); if(roof(m[0],m[1])||bldAt(m[0],m[1])) continue; const w=o.ty===5?0.42:0.3, D=o.ty===5?1.7:1.5; rings.push([[S(o.u0-w,-0.05),S(o.u1+w,-0.05),S(o.u1+w,D),S(o.u0-w,D)],b]); }
  if(csB()) rings.push([[csW(-13.1,-10.4),csW(-9.7,-10.4),csW(-9.9,-7.1),csW(-13.1,-7.1)],csB()]); // the kitchen porch of our house, which the Catastro does not draw
  for(const [R,b] of rings){ const A=ax(b), L=R.map(p=>[(p[0]-A.o[0])*A.U[0]+(p[1]-A.o[1])*A.U[1],(p[0]-A.o[0])*A.V[0]+(p[1]-A.o[1])*A.V[1]]); let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9; for(const q of L){ u0=Math.min(u0,q[0]); u1=Math.max(u1,q[0]); v0=Math.min(v0,q[1]); v1=Math.max(v1,q[1]); } const C=1.5;
    for(let i=Math.floor(u0/C);i*C<u1;i++){ const S=ryClip(L,0,i*C,i*C+C); if(!S) continue; for(let j=Math.floor(v0/C);j*C<v1;j++){ const Q=ryClip(S,1,j*C,j*C+C); if(!Q) continue; const m=P.length/3; for(const q of Q){ const x=A.o[0]+A.U[0]*q[0]+A.V[0]*q[1], z=A.o[1]+A.U[1]*q[0]+A.V[1]*q[1]; P.push(x,W.terrain(x,z)+0.03,z); N.push(0,1,0); T.push(q[0],q[1]); }
        for(let k=1;k<Q.length-1;k++){ const s=(Q[k][0]-Q[0][0])*(Q[k+1][1]-Q[0][1])-(Q[k][1]-Q[0][1])*(Q[k+1][0]-Q[0][0]); s<0?I.push(m,m+k,m+k+1):I.push(m,m+k+1,m+k); } } } }
  W.GRASS_CLEAR=(W.GRASS_CLEAR||[]).concat(rings.map(r=>r[0])); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('aT',new THREE.Float32BufferAttribute(T,2)); g.setIndex(I.length&&P.length/3>65535?new THREE.Uint32BufferAttribute(I,1):new THREE.Uint16BufferAttribute(I,1)); g.computeVertexNormals();
  const m=new THREE.Mesh(g,ryPaveMat()); m.receiveShadow=true; scene.add(m); RY.pv=m; RY.pave=rings; }

/* ---- the villas: openings, reveals, glass and front door ---- */
function ryOps(b){ const F0=b.floorY, fl=b.ryF=interiorFloor(b); let ce=Math.min(fl+2.85,(b.walkY||b.top)-0.1); if(ce-fl<2.4) ce=fl+2.4; const g=(e,u,d)=>W.terrain(e.a[0]+e.T[0]*u+e.n[0]*d,e.a[1]+e.T[1]*u+e.n[2]*d); let q=0;
  for(const e of b.ryE) for(const [t0,pn] of e.ps){ q++; if(!pn.ty) continue; const pw=Math.hypot(pn.p1[0]-pn.p0[0],pn.p1[1]-pn.p0[1]), k=pw/3, sd=Math.round(((b.k*7.13+q*1.37)%97)*8)/8; if(pw<0.5) continue;
    if(HX.F&&ryHotDoor((pn.p0[0]+pn.p1[0])/2,(pn.p0[1]+pn.p1[1])/2)) continue;
    if(pn.ty<3){ const r=pn.ty===1?[0.34*k,2.66*k,F0+0.04,F0+2.56]:[0.8*k,2.2*k,F0+0.95,F0+2.25]; let v0=Math.max(r[2],fl+0.02); const v1=Math.min(r[3],ce-0.12); const u0=Math.max(t0+r[0],0.08), u1=Math.min(t0+r[1],e.L-0.08); if(u1-u0<0.4) continue;
      const gg=Math.max(g(e,u0,0.25),g(e,(u0+u1)/2,0.25),g(e,u1,0.25)); v0=Math.max(v0,gg+(pn.ty===1?0.03:0.25)); if(v1-v0>0.45) e.ops.push({ty:pn.ty,u0,u1,v0,v1,nc:pn.nc,lt:pn.lt,sd}); }
    else { const v0=Math.min(F0+2.0,ce-0.36), v1=Math.min(F0+2.2,ce-0.14); for(let s=0;s<5;s++){ const cu=t0+(0.62+s*0.44)*k; if(v1-v0>0.1&&cu>0.15&&cu<e.L-0.15) e.ops.push({ty:3,u0:cu-0.1,u1:cu+0.1,v0,v1,nc:0,lt:pn.lt,sd:sd+s}); } } }
  if(csIs(b)) for(const e of b.ryE) for(const o of e.ops) o.lt=(o.sd*3.7)%1<0.8; b.ryOn=b.ryE.some(e=>e.ops.some(o=>o.lt)); // ours always has somebody at home
  // the front door, where the night of Halloween and the presents of the Reyes have it; where that is a sliding glazing, the glazing is the door
  let dp=null; if(csIs(b)){ const d=csDoorOut(); dp=[d[0],d[1]]; } else if(b.kind==='villa'&&b.area>=70){ const d=hlDoorOf(b); if(d) dp=[d.mx,d.mz]; }
  if(dp){ let be=null,bd=0.5,bu=0; for(const e of b.ryE){ if(e.hole) continue; const u=(dp[0]-e.a[0])*e.T[0]+(dp[1]-e.a[1])*e.T[1], o=Math.abs((dp[0]-e.a[0])*e.n[0]+(dp[1]-e.a[1])*e.n[2]); if(u>0.6&&u<e.L-0.6&&o<bd){ bd=o; be=e; bu=u; } }
    if(be&&!be.ops.some(o=>o.ty===1&&o.u0<bu+0.7&&o.u1>bu-0.7)){ const y=g(be,bu,0.35)+0.17, t=y+2.16; if(t<b.top-0.3){ be.ops=be.ops.filter(o=>o.u0>bu+0.72||o.u1<bu-0.72); be.ops.push({ty:5,u0:bu-0.53,u1:bu+0.53,v0:y,v1:t,sd:b.k%97}); b.ryD={e:be,u:bu,y}; } } }
  const R=rng(500+b.k*3); b.ryL=[]; for(const e of b.ryE) for(const o of e.ops){ if(o.ty!==5&&!(o.ty===1&&R()<0.5)) continue; const nx=Math.min(e.L,...e.ops.filter(q=>q.ty!==3&&q.u0>o.u1).map(q=>q.u0)); let u=o.u1+0.34; if(u+0.25>nx||u>e.L-0.2) continue; const y=(o.ty===5?o.v0:b.ryF)+1.92; if(y+0.5>b.top) continue;
    b.ryL.push({e,u,y}); ryLamp(e.a[0]+e.T[0]*u+e.n[0]*0.16,y,e.a[1]+e.T[1]*u+e.n[2]*0.16,b.ryOn?0.62:0); } }
function ryLamp(x,y,z,w){ if(w>0) (RY.lp||(RY.lp=[])).push({x,y,z,w}); }
// the doors of the hotel have their own frames (g3x.js): nothing behind them
function ryHotDoor(x,z){ const F=HX.F; if(!F) return 0; const q=hxL(x,z); return Math.abs(q[1]-F.tT)<1.6&&Math.abs(q[0]-HXL.doorT)<2.8?2:Math.abs(q[1]-F.tO)<1.6&&Math.abs(q[0]-HXL.doorN)<3.0?1:0; }
// the hotel: a window in every module of 3.2 m and every floor; on the south side, glazings down to the terrace of the bar and a loggia of 1.35 m in every room
function ryHotelOps(b){ const F=HX.F, R=rng(700+b.k*3), hf=3.4; b.ryF=b.floorY; b.ryC=RYC.hwall; b.ryOn=true; b.ryL=[]; let q=0;
  for(const e of b.ryE){ const n=Math.floor((e.L-0.25)/3.2), one=n<1&&e.L>1.6, N=one?1:n, m=one?e.L:3.2, w=one?Math.min(2.6,e.L-0.7):2.6, off=(e.L-N*m)/2;
    for(let i=0;i<N;i++){ const um=off+(i+0.5)*m, x=e.a[0]+e.T[0]*um+e.n[0]*0.5, z=e.a[1]+e.T[1]*um+e.n[2]*0.5, l=F?hxL(x,z):null, hid=Math.max(-1e9,...bldsNear(x,z).filter(o=>o!==b&&o.solid&&inBld(o,x,z)).map(o=>o.top)), g=W.terrain(x,z), dr=ryHotDoor(x,z);
      const south=!!l&&Math.abs(l[1]-0.5-F.tT)<0.9&&(b.area>600||e.L>40)&&e.L>8, ter=south&&l[0]>HXL.ter0-0.9&&l[0]<HXL.ter1+0.9;
      for(let k=0;k<b.f;k++){ q++; const f=b.floorY+hf*k+0.03; let v0=f+0.87, v1=f+2.72, fl=f, bal=false, hw=w/2; if(dr===1&&k===0) continue; if(dr===2&&v0<F.deckY+3.3) continue;
        if(ter&&k===0){ fl=F.deckY; v0=fl+0.05; v1=fl+2.42; } else if(south){ v0=f+0.02; v1=f+2.52; bal=true; hw=1.37; if(k===0) v0=fl=Math.max(v0,g+0.06); } else if(k===0) v0=Math.max(v0,g+0.3);
        if(v1>b.top-0.45||v1-v0<0.6||hid>v0) continue; e.ops.push({ty:4,u0:um-hw,u1:um+hw,v0,v1,nc:0,lt:R()<0.55,sd:Math.round(((b.k*5.3+q*2.17)%97)*8)/8,f:fl,bal,rd:bal?1.35:0.19}); } } }
  // behind the two glass doors there is a lit hall
  if(F) for(const [s0,t0,h0,hw,h] of [[HXL.doorT,F.tT,F.deckY,1.2,2.55],[HXL.doorN,F.tO,null,1.5,2.65]]){ const p=hxW(s0,t0); for(const e of b.ryE){ const u=(p[0]-e.a[0])*e.T[0]+(p[1]-e.a[1])*e.T[1], d=Math.abs((p[0]-e.a[0])*e.n[0]+(p[1]-e.a[1])*e.n[2]); if(d>0.3||u<hw+0.05||u>e.L-hw-0.05) continue; const y=h0===null?Math.max(W.terrain(p[0],p[1]),F.hb.floorY-0.2):h0;
      e.ops=e.ops.filter(o=>o.u0>u+hw+0.05||o.u1<u-hw-0.05||o.v0>y+h+0.05); e.ops.push({ty:4,u0:u-hw,u1:u+hw,v0:y+0.04,v1:y+h,nc:1,lt:true,sd:s0===HXL.doorT?17.5:41.25,f:y,rd:0.12,door:true}); break; } } }
// its mouldings at every floor
function ryHotel(b,B){ const hf=3.4; B.f0=b.floorY; for(const e of b.ryE){ const an=Math.atan2(e.T[1],e.T[0]), box=(u0,u1,y0,y1,d0,d1,f)=>B.bx(e.a[0]+e.T[0]*(u0+u1)/2+e.n[0]*(d0+d1)/2,y0,e.a[1]+e.T[1]*(u0+u1)/2+e.n[2]*(d0+d1)/2,u1-u0,y1-y0,d1-d0,an,f);
    if(!e.ops.some(o=>o.bal)) for(let k=0;k<b.f;k++){ const y0=b.floorY+hf*k-0.02, y1=y0+0.30; let u=-0.05; const cut=e.ops.filter(o=>o.v0<y1&&o.v1>y0).sort((p,r)=>p.u0-r.u0); B.set(RYK.stucco,RYC.hband,0.95); for(const o of cut){ if(o.u0-0.04>u) box(u,o.u0-0.04,y0,y1,0,0.05,47); u=o.u1+0.04; } if(e.L+0.05>u) box(u,e.L+0.05,y0,y1,0,0.05,47); } } }
function ryVilla(b,B,G){ const F0=b.floorY, V2=THREE.Vector2, WC=b.ryC||RYC.wall; B.f0=F0;
  for(const e of b.ryE){ B.set(RYK.wall,WC); const y0=b.base, top=b.top, con=[new V2(0,y0),new V2(e.L,y0),new V2(e.L,top),new V2(0,top)], hs=e.ops.filter(o=>o.ty!==3).map(o=>[new V2(o.u0,o.v0),new V2(o.u0,o.v1),new V2(o.u1,o.v1),new V2(o.u1,o.v0)]), pts=con.concat(...hs), m=B.nv;
    for(const q of pts) B.vert(e.a[0]+e.T[0]*q.x,q.y,e.a[1]+e.T[1]*q.x,e.n,top-q.y);
    for(const t of THREE.ShapeUtils.triangulateShape(con,hs)){ const [p,q,r]=t.map(k=>pts[k]), s=(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x); if(Math.abs(s)<1e-9) continue; s>0?B.i.push(m+t[0],m+t[2],m+t[1]):B.i.push(m+t[0],m+t[1],m+t[2]); } }
  const i0=B.nv, g0=G.length; // from here on, what is folded away while you are inside
  for(const e of b.ryE) for(const o of e.ops){ const P=(u,y,d)=>[e.a[0]+e.T[0]*u+e.n[0]*d,y,e.a[1]+e.T[1]*u+e.n[2]*d], rd=o.rd||(o.ty===5?0.13:o.ty===3?0.2:0.17), T3=[e.T[0],0,e.T[1]], Tn=[-e.T[0],0,-e.T[1]];
    if(o.ty===3){ ryPane(G,P,e.n,o,0.008,rd,b.ryF); continue; }
    B.set(RYK.stucco,WC); B.face([P(o.u0,o.v0,0),P(o.u0,o.v1,0),P(o.u0,o.v1,-rd),P(o.u0,o.v0,-rd)],T3,[0.94,0.88,0.56,0.6]); B.face([P(o.u1,o.v0,0),P(o.u1,o.v1,0),P(o.u1,o.v1,-rd),P(o.u1,o.v0,-rd)],Tn,[0.94,0.88,0.56,0.6]);
    B.face([P(o.u0,o.v1,0),P(o.u1,o.v1,0),P(o.u1,o.v1,-rd),P(o.u0,o.v1,-rd)],[0,-1,0],[0.74,0.74,0.42,0.42]); B.set(RYK.stone,RYC.stone2); B.face([P(o.u0,o.v0,0),P(o.u1,o.v0,0),P(o.u1,o.v0,-rd),P(o.u0,o.v0,-rd)],[0,1,0],[0.95,0.95,0.6,0.6]);
    if(o.ty===5){ B.set(RYK.wood,ryDoorC(b)); B.face([P(o.u0,o.v0,-rd+0.02),P(o.u1,o.v0,-rd+0.02),P(o.u1,o.v1,-rd+0.02),P(o.u0,o.v1,-rd+0.02)],e.n,[0.8,0.8,0.62,0.62],99); } else ryPane(G,P,e.n,o,-rd,rd,b.ryF); }
  b.ryR=[i0,B.nv,g0,G.length]; }
function ryDoorC(b){ return csIs(b)?RYC.door:[RYC.door,RYC.door2,RYC.door3][(b.k*5)%3]; }
function ryPane(G,P,n,o,d,rd,f){ if(o.f!==undefined) f=o.f; const w=o.u1-o.u0, fl=o.ty+(o.lt?8:0)+(o.nc?16:0); for(const [u,v] of [[0,o.v0],[w,o.v0],[w,o.v1],[0,o.v1]]){ const q=P(o.u0+u,v,d); G.push([q[0],q[1],q[2],n[0],n[1],n[2],u,v-f,w,o.sd,o.v0-f,o.v1-f,fl,rd]); } }
function ryGlassMesh(G){ const N=G.length, p=new Float32Array(N*3), n=new Int8Array(N*4), a=new Float32Array(N*4), c=new Float32Array(N*4), ix=new (N>65535?Uint32Array:Uint16Array)(N/4*6); G.forEach((q,i)=>{ for(let k=0;k<3;k++){ p[i*3+k]=q[k]; n[i*4+k]=Math.round(q[3+k]*127); } for(let k=0;k<4;k++){ a[i*4+k]=q[6+k]; c[i*4+k]=q[10+k]; } });
  for(let i=0,j=0;i<N;i+=4){ ix[j++]=i; ix[j++]=i+2; ix[j++]=i+1; ix[j++]=i; ix[j++]=i+3; ix[j++]=i+2; } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('normal',new THREE.BufferAttribute(n,4,true)); g.setAttribute('aA',new THREE.BufferAttribute(a,4)); g.setAttribute('aB',new THREE.BufferAttribute(c,4)); g.setIndex(new THREE.BufferAttribute(ix,1));
  const m=new THREE.Mesh(g,ryGlassMat()); m.castShadow=true; scene.add(m); return m; }
function ryBuild(){ ryInit(); const t0=performance.now(); if(WP.hotel) hxFrame(); const G=[], chunk=(x,z)=>{ const k=Math.floor(x/RY_CW)+','+Math.floor(z/RY_CW); let B=RY.ch.get(k); if(!B) RY.ch.set(k,B=new RyB()); return B; };
  for(const b of BLD){ if(!b.ryE) continue; const hot=b.kind==='hotel'; hot?ryHotelOps(b):ryOps(b); const B=chunk(b.c[0],b.c[1]); if(hot) ryHotel(b,B); ryVilla(b,B,G); b.ryB=B; RY.V.push(b);
    if(!hot) RY.N.push({b,E:b.ryE,all:true,x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1,top:b.top}); else for(const e of b.ryE) for(let t=0,n=Math.max(1,Math.round(e.L/17));t<n;t++){ const r=[e.L*t/n,e.L*(t+1)/n], p=r.map(u=>[e.a[0]+e.T[0]*u,e.a[1]+e.T[1]*u]); RY.N.push({b,E:[e],r,x0:Math.min(p[0][0],p[1][0]),x1:Math.max(p[0][0],p[1][0]),z0:Math.min(p[0][1],p[1][1]),z1:Math.max(p[0][1],p[1][1]),top:b.top}); } }
  const t1=performance.now(); { const B=ryPen('lamp','lamp'); for(const q of RY.por||[]){ const v=q.b.ryO=ryOwner(q.b), on=!!(v&&v.ryOn), A=ryAxes(q.ext), n=Math.max(1,Math.round((A.u1-A.u0)/2.9)), du=(A.u1-A.u0)/n; B.ao=on?1:0; for(let k=0;k<n;k++) for(const [v0,v1] of rySpans(q.ext,A.o,A.U,A.V,A.u0+(k+0.5)*du)){ const u=A.u0+(k+0.5)*du, w=(v0+v1)/2, x=A.o[0]+A.U[0]*u+A.V[0]*w, z=A.o[1]+A.U[1]*u+A.V[1]*w; B.bx(x,q.y-0.025,z,0.14,0.02,0.14,Math.atan2(A.U[1],A.U[0]),8); ryLamp(x,q.y-0.12,z,on?0.9:0); } } }
  // what buildBuildings wrote with the pens (parapets, porches, pergolas) goes to the chunks as well
  for(const S of RY.pens) for(let t=0;t<S.i.length;){ const v0=S.i[t]; let t1=t, mn=1e9, mx=-1; const B=chunk(S.p[v0*3],S.p[v0*3+2]); const f=ryFace(S,t); t1=f[0]; mn=f[1]; mx=f[2]; const m=B.nv-mn; for(let v=mn;v<=mx;v++){ B.p.push(S.p[v*3],S.p[v*3+1],S.p[v*3+2]); for(let k=0;k<4;k++){ B.n.push(S.n[v*4+k]); B.c.push(S.c[v*4+k]); } B.a.push(S.a[v*2],S.a[v*2+1]); } for(let q=t;q<t1;q++) B.i.push(S.i[q]+m); t=t1; }
  RY.pens.length=0; const t2=performance.now(), mat=ryWallMat(); for(const B of RY.ch.values()){ const m=new THREE.Mesh(B.geo(),mat); m.castShadow=m.receiveShadow=true; scene.add(m); BLDMESH.push(m); B.mesh=m; B.p=B.n=B.c=B.a=B.i=null; }
  RY.glass=ryGlassMesh(G); BLDMESH.push(RY.glass); { const Q=[]; for(const b of RY.V) for(const e of b.ryE) for(const o of e.ops) if(o.bal) Q.push([(u,y)=>[e.a[0]+e.T[0]*(o.u0+u)-e.n[0]*0.065,o.v0+y,e.a[1]+e.T[1]*(o.u0+u)-e.n[2]*0.065],e.n,o.u1-o.u0]); if(Q.length) BLDMESH.push(RY.rail=ryRails(Q)); } const t3=performance.now(); ryPaveBuild(); RY.ms=[Math.round(t1-t0),Math.round(t2-t1),Math.round(t3-t2),Math.round(performance.now()-t3)]; }
// the triangles of one face (they share their first vertex) from index t: [end, first vertex, last vertex]
function ryFace(S,t){ const v0=S.i[t]; let e=t, mx=v0; while(e<S.i.length&&S.i[e]===v0){ mx=Math.max(mx,S.i[e+1],S.i[e+2]); e+=3; } return [e,v0,mx]; }

/* ---- the small things of a villa near the camera ---- */
function ryNear(v){ const b=v.b, hot=b.kind==='hotel', B=new RyB(), R=rng(300+b.k*3); B.f0=b.floorY; const C=RYC, K=RYK;
  // the coping of the parapets: a slab of stone that sticks out 5 cm and throws its line of shadow
  for(const r of [b.ring,...b.holesO]){ const o=insetRing(r,-0.05), i=insetRing(r,hot?0.38:0.31), y1=b.top+0.05, y0=b.top-0.02; B.set(K.stone,C.stone); for(let k=0;k<r.length;k++){ const q=(k+1)%r.length, L=Math.hypot(r[q][0]-r[k][0],r[q][1]-r[k][1]); if(L<0.03||!v.all&&v.E[0].a!==r[k]) continue; const f0=v.r?v.r[0]/L:0, f1=v.r?v.r[1]/L:1, mix=(p,z,t)=>[p[0]+(z[0]-p[0])*t,p[1]+(z[1]-p[1])*t], o0=mix(o[k],o[q],f0), o1=mix(o[k],o[q],f1), i0=mix(i[k],i[q],f0), i1=mix(i[k],i[q],f1), r0=mix(r[k],r[q],f0), r1=mix(r[k],r[q],f1), n=[(r[q][1]-r[k][1])/L,0,-(r[q][0]-r[k][0])/L];
      const Y=(p,y)=>[p[0],y,p[1]]; B.face([Y(o0,y1),Y(o1,y1),Y(i1,y1),Y(i0,y1)],[0,1,0]); B.face([Y(o0,y0),Y(o1,y0),Y(o1,y1),Y(o0,y1)],n); B.face([Y(o0,y0),Y(o1,y0),Y(r1,y0),Y(r0,y0)],[0,-1,0],[0.6,0.6,0.4,0.4]); B.face([Y(i0,y0-0.02),Y(i1,y0-0.02),Y(i1,y1),Y(i0,y1)],[-n[0],0,-n[2]]); } }
  const E=[]; for(const e of v.E){ const P=(u,y,d)=>[e.a[0]+e.T[0]*u+e.n[0]*d,y,e.a[1]+e.T[1]*u+e.n[2]*d], an=Math.atan2(e.T[1],e.T[0]);
    // f: 1 right, 2 left, 4 top, 8 under, 32 front (the wall's normal is the box's z-)
    const box=(u0,u1,y0,y1,d0,d1,f)=>{ const q=P((u0+u1)/2,0,(d0+d1)/2); B.bx(q[0],y0,q[2],u1-u0,y1-y0,d1-d0,an,f); }; E.push([e,P,box]);
    // rain spouts through the parapet, one every ten metres or so
    if(!hot&&!e.hole&&e.L>6) for(let u=3.1+R()*3;u<e.L-1.2;u+=9+R()*4){ if(e.ops.some(o=>o.ty<3&&Math.abs((o.u0+o.u1)/2-u)<0.9)) u+=1.4; if(u>e.L-0.5) break; B.set(K.metal,C.steel); box(u-0.045,u+0.045,b.walkY+0.03,b.walkY+0.10,0,0.24,47); }
    for(const l of b.ryL) if(l.e===e){ const {u,y}=l; B.set(K.metal,C.metal); box(u-0.065,u+0.065,y+0.06,y+0.17,0,0.10,47); box(u-0.065,u+0.065,y-0.17,y-0.13,0,0.10,47); for(let k=0;k<3;k++) box(u-0.065,u+0.065,y-0.105+k*0.055,y-0.088+k*0.055,0.01,0.10,47); B.set(K.lamp,C.lamp,b.ryOn?1:0); box(u-0.045,u+0.045,y-0.13,y+0.06,0,0.055,35); } }
  const i1=B.i.length; // what follows belongs to the openings (not drawn from inside)
  for(const [e,P,box] of E) for(const o of e.ops){ const {u0,u1,v0,v1}=o; if(o.ty===3||o.door||v.r&&((u0+u1)/2<v.r[0]||(u0+u1)/2>=v.r[1])) continue;
    if(o.ty===5){ const D=-0.11, c=ryDoorC(b), n=6, w=(u1-u0-0.12)/n; B.set(K.metal,C.metal); box(u0,u0+0.06,v0,v1,D,D+0.07,33); box(u1-0.06,u1,v0,v1,D,D+0.07,34); box(u0+0.06,u1-0.06,v1-0.06,v1,D,D+0.07,40);
      const wood=(a,c0,y0,y1,d)=>{ const m=B.nv; box(a,c0,y0,y1,D,D+d,47); for(let q=m;q<B.nv;q++) B.a[q*2+1]=99; }; B.set(K.wood,c); for(let k=0;k<n;k++) wood(u0+0.06+k*w+0.005,u0+0.06+(k+1)*w-0.005,v0+0.01,v1-0.06,0.028+0.006*(k%2));
      B.set(K.metal,C.steel); box(u0+0.20,u0+0.23,v0+0.65,v0+1.55,D+0.075,D+0.10,47); box(u0+0.205,u0+0.225,v0+0.72,v0+0.75,D+0.03,D+0.08,15); box(u0+0.205,u0+0.225,v0+1.45,v0+1.48,D+0.03,D+0.08,15);
      B.set(K.stone,C.stone); box(u0-0.22,u1+0.22,v0-0.30,v0,-0.02,0.46,47); continue; }
    const f=0.05, g=-(o.rd||0.17), mid=(u0+u1)/2, two=u1-u0>1.15, M=C.metal; B.set(K.metal,M); // frame fixed to the wall
    box(u0,u0+f,v0,v1,g-0.01,g+0.075,33); box(u1-f,u1,v0,v1,g-0.01,g+0.075,34); box(u0+f,u1-f,v1-f,v1,g-0.01,g+0.075,40); box(u0+f,u1-f,v0,v0+f*0.7,g-0.01,g+0.075,36);
    const sash=(a,c,d)=>{ const s=0.05; box(a,a+s,v0+0.035,v1-f,d-0.02,d+0.02,35); box(c-s,c,v0+0.035,v1-f,d-0.02,d+0.02,35); box(a+s,c-s,v1-f-s,v1-f,d-0.02,d+0.02,40); box(a+s,c-s,v0+0.035,v0+0.035+s,d-0.02,d+0.02,36); };
    if(two){ sash(u0+f,mid+0.03,g+0.005); sash(mid-0.03,u1-f,g+0.045); B.set(K.metal,C.steel); const hy=o.ty===1||o.bal?v0+1.02:(v0+v1)/2; box(u1-f-0.04,u1-f-0.018,hy-0.11,hy+0.11,g+0.065,g+0.088,47); } else sash(u0+f,u1-f,g+0.02);
    if(o.bal){ B.set(K.metal,M); box(u0,u1,v0+0.98,v0+1.03,-0.09,-0.04,45); box(u0,u1,v0+0.07,v0+0.10,-0.08,-0.05,45);
      if(R()<0.75){ const ch=(x,z)=>{ B.set(K.wood,C.slat); box(x-0.26,x+0.26,v0+0.36,v0+0.43,z-0.26,z+0.24,47); box(x-0.26,x+0.26,v0+0.43,v0+0.88,z-0.28,z-0.23,47); for(const q of [-0.26,0.22]){ box(x+q,x+q+0.04,v0,v0+0.62,z-0.02,z+0.02,47); box(x+q,x+q+0.04,v0+0.60,v0+0.64,z-0.24,z+0.22,47); } B.set(K.stucco,C.ceil); box(x-0.22,x+0.22,v0+0.43,v0+0.49,z-0.22,z+0.22,47); }; ch(mid-0.75,-0.72); if(R()<0.7){ ch(mid+0.75,-0.72); B.set(K.wood,C.slat); box(mid-0.2,mid+0.2,v0+0.46,v0+0.49,-0.85,-0.45,47); box(mid-0.02,mid+0.02,v0,v0+0.46,-0.67,-0.63,47); } } continue; }
    B.set(K.stone,C.stone); if(o.ty===1||o.v0-o.f<0.2) box(u0-0.02,u1+0.02,v0-0.07,v0+0.004,-0.05,0.07,47); else { box(u0-0.06,u1+0.06,v0-0.045,v0+0.006,-0.02,0.055,47); } }
  const geo=B.geo(), m=new THREE.Mesh(geo,ryWallMat()); m.receiveShadow=true; m.userData.i1=i1; geo.computeBoundingSphere(); scene.add(m); return m; }
function ryDist(b,c){ const dx=Math.max(b.x0-c.x,0,c.x-b.x1), dz=Math.max(b.z0-c.z,0,c.z-b.z1), dy=Math.max(0,c.y-b.top); return Math.hypot(dx,dy,dz); }
// fold or unfold the reveals and the glass of a villa (the ones of its interior take their place)
function ryFold(b,on){ const [i0,i1,g0,g1]=b.ryR, do1=(mesh,a,c,key)=>{ if(c<=a) return; const at=mesh.geometry.attributes.position, sv=b[key]; if(on){ b[key]=at.array.slice(a*3,c*3); at.array.fill(0,a*3,c*3); } else if(sv){ at.array.set(sv,a*3); b[key]=null; } at.updateRange={offset:a*3,count:(c-a)*3}; at.needsUpdate=true; }; do1(b.ryB.mesh,i0,i1,'ryS1'); do1(RY.glass,g0,g1,'ryS2'); }
function ryTick(dt){ if(!RY.mat||!RY.N.length) return; const U=RY.U; U.uNight.value=TOD.night; U.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity); U.uSkyC.value.copy(hemi.color).multiplyScalar(hemi.intensity);
  ryLampsTick(); ryPlantsTick(); const I=S.interior, ib=I&&I.b&&I.b.ryR?I.b:null; if(ib!==RY.inB){ if(RY.inB) ryFold(RY.inB,false); if(ib) ryFold(ib,true); RY.inB=ib; RY.t=0; }
  const hot=!!(I&&I.hotel); for(const [v,m] of RY.near){ m.visible=!hot; m.geometry.setDrawRange(0,v.b===ib?m.userData.i1:Infinity); }
  const c=camera.position, L=RY.cl||(RY.cl=new V3().copy(c)), sp=L.distanceTo(c)/Math.max(dt,0.004); L.copy(c);
  if((RY.t-=dt)>0) return; RY.t=0.12; let best=null,bd=sp>34&&sp<400?0:RY.R1; for(const v of RY.N){ const d=ryDist(v,c), m=RY.near.get(v); if(m){ if(d>RY.R1*1.35){ scene.remove(m); m.geometry.dispose(); RY.near.delete(v); } } else if(d<bd){ bd=d; best=v; } }
  if(best){ RY.near.set(best,ryNear(best)); RY.t=0; } }
// the lamps nearest to the point you look at, fading in and out by distance so that none pops
function ryLampsTick(){ const A=RY.U.uLp.value, n=TOD.night, c=camera.position; if(n<0.01||!RY.lp){ A[0].w=0; return; } const L=[]; for(const l of RY.lp){ const d=Math.hypot(l.x-c.x,l.y-c.y,l.z-c.z); if(d<46) L.push([d,l]); } L.sort((a,b)=>a[0]-b[0]); const lim=L.length>RY_NL?L[RY_NL][0]:46;
  for(let i=0;i<RY_NL;i++){ const q=L[i]; if(!q){ A[i].w=0; continue; } const l=q[1]; A[i].set(l.x,l.y,l.z,Math.max(1e-4,l.w*n*Math.min(1,(lim-q[0])/6))); } }
// all at once (for the pictures of the tests)
function ryAll(){ const c=camera.position; for(const v of RY.N) if(!RY.near.has(v)&&ryDist(v,c)<RY.R1) RY.near.set(v,ryNear(v)); return RY.near.size; }

/* ---- plants in beds along the walls: rosemary, a low hedge, lavender. Nothing in front of glazings and doors, on terraces, roads, golf or water ---- */
const RY_PL=[{t:0,c:['#57684c','#50614a','#61714f'],r:[0.34,0.52],h:[0.42,0.62]},{t:0,c:['#56683f','#5d6f45','#4f613b'],r:[0.40,0.50],h:[0.56,0.72]},{t:2,c:['#726c85','#7a7390','#6a735f'],r:[0.28,0.40],h:[0.34,0.48]}];
function ryPlants(){ const cells=RY.pc=new Map(), no=(W.GRASS_CLEAR||[]).map(r=>{ let a=1e9,b=-1e9,c=1e9,d=-1e9; for(const p of r){ a=Math.min(a,p[0]); b=Math.max(b,p[0]); c=Math.min(c,p[1]); d=Math.max(d,p[1]); } return [a-0.5,b+0.5,c-0.5,d+0.5,r]; }), C=new THREE.Color(); let n=0;
  const t0=performance.now(), ok=(x,z)=>{ const s=W.surfAt(x,z); if(s>2||W.poolAt(x,z)||W.terrain(x,z)<W.waterLevel(x,z)+0.3) return false; for(const q of no) if(x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]&&(W.pointInPoly(x,z,q[4])||segNear(q[4],x,z)<0.38)) return false; return !bldAt(x,z,0.22); };
  const segNear=(r,x,z)=>{ let m=1e9; for(let i=0;i<r.length;i++) m=Math.min(m,segDist(x,z,r[i],r[(i+1)%r.length])[0]); return m; };
  for(const b of RY.V){ if(b.kind==='shed') continue; const R=rng(1300+b.k*11); for(const e of b.ryE){ if(e.hole||e.L<2.4) continue; for(let u=0.5+R()*1.6;u<e.L-0.6;){ const len=2.4+R()*4.6, K=RY_PL[(R()*RY_PL.length)|0], on=R()<0.62; for(let q=u;on&&q<Math.min(u+len,e.L-0.45);q+=K===RY_PL[1]?0.60:0.62+R()*0.42){ const d=0.50+R()*(K===RY_PL[1]?0.06:0.28), x=e.a[0]+e.T[0]*q+e.n[0]*d, z=e.a[1]+e.T[1]*q+e.n[2]*d, r=K.r[0]+R()*(K.r[1]-K.r[0]), h=K.h[0]+R()*(K.h[1]-K.h[0]), ci=(R()*K.c.length)|0, tn=0.85+R()*0.35;
        if(e.ops.some(o=>o.ty!==3&&o.ty!==2&&q>o.u0-0.55&&q<o.u1+0.55&&o.v0<b.floorY+1.6)||!ok(x,z)) continue; C.copy(Cc(K.c[ci])).multiplyScalar(tn); const g=W.terrain(x,z), k=Math.floor(x/24)+','+Math.floor(z/24); let a=cells.get(k); if(!a) cells.set(k,a=[]); a.push({x,z,y:g+h*0.78,r,h:h*0.9,a:R()*6.28,t:K.t,c:[C.r,C.g,C.b]}); n++; } u+=len+0.6+R()*2.4; } } }
  RY.pl={n}; const cap=FXQ===2?[150,420]:[80,240]; for(const t of [0,2]){ const sp={b:[[0,0,0,0.92,0.86,24,0.40]]}, sf={b:[[0,0,0,0.80,0.74,7,0.66]]}; RY.pl[t]=[0,1].map(f=>{ const m=new THREE.InstancedMesh(f?rxTreeFar(sf,90+t):rxTree(sp,80+t),rxLeaf(t,!!f),cap[f]); m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap[f]*3).fill(1),3); m.frustumCulled=false; m.count=0; m.visible=false; m.castShadow=!f&&FXQ===2; m.receiveShadow=HIGH; const src=Object.values(RX.sp).find((v,i)=>RX_SP[Object.keys(RX.sp)[i]].tex===t); if(!f&&src) m.customDepthMaterial=src.a.customDepthMaterial; m.layers.set(1); scene.add(m); return m; }); } RY.pq=new V3(1e9,0,0); RY.ms.push(Math.round(performance.now()-t0)); }
function ryPlantsTick(force){ if(!RY.pl) return; const c=camera.position, L=RY.pq; if(!force&&Math.abs(c.x-L.x)+Math.abs(c.z-L.z)<1.6&&Math.abs(c.y-L.y)<3) return; L.copy(c); const far=FXQ===2?78:56, nr=FXQ===2?26:17, A=[], o=new THREE.Object3D();
  for(let i=Math.floor((c.x-far)/24);i<=Math.floor((c.x+far)/24);i++) for(let j=Math.floor((c.z-far)/24);j<=Math.floor((c.z+far)/24);j++) for(const p of RY.pc.get(i+','+j)||[]){ p.d=Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z); if(p.d<far) A.push(p); } A.sort((p,q)=>p.d-q.d);
  for(const t of [0,2]){ const M=RY.pl[t], n=[0,0]; for(const p of A){ if(p.t!==t) continue; let w=p.d<nr?0:1; if(w===0&&n[0]>=M[0].instanceMatrix.count) w=1; if(n[w]>=M[w].instanceMatrix.count) continue; const k=Math.min(1,(far-p.d)/12); o.position.set(p.x,p.y-p.h*(1-k),p.z); o.scale.set(p.r*k,p.h*k,p.r*k); o.rotation.set(0,p.a,0); o.updateMatrix(); M[w].instanceMatrix.array.set(o.matrix.elements,n[w]*16); M[w].instanceColor.array.set(p.c,n[w]*3); n[w]++; }
    for(const w of [0,1]){ const m=M[w]; m.count=n[w]; m.visible=n[w]>0; m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true; } } }

/* ---- other materials (the furniture of the terraces): the sky reflected in them by day and the light of the lamps at night ---- */
function ryLit(m,k){ if(k) envMat(m,k); m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,RX.U,RY.U); sh.vertexShader=rxVS(sh.vertexShader); sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+RX_GL+RY_LP).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*ryLamps(vWP,normalize(vRN));'); }; m.customProgramCacheKey=()=>'ryl'; return m; }
function ryTerrace(M){ for(const k of ['tile','cope','steel','dark','rattan','cush','top','canvas','corten','pot']) ryLit(M[k],0.6); M.dark.color.copy(Cc('#3d3a37')); M.dark.metalness=0.25; M.rattan.color.setRGB(1.5,1.4,1.3); M.olive.color.setRGB(1.0,1.06,0.86); M.corten.color.setRGB(0.80,0.88,0.92); M.tile.color.setRGB(0.84,0.83,0.80); M.cope.color.multiplyScalar(0.84); }

/* ---- our house (CB26), outside: the sofa under the porch, the table of the kitchen porch and the pots, in the places they already had ---- */
function ryCasa(g,fl){ const E=(m,k)=>ryLit(m,k||0.7), M={alu:E(IM({color:'#413d39',roughness:0.45,metalness:0.3})),teak:E(IM({map:woodTex('#a07a52'),roughness:0.6}),0.5),seat:E(IM({map:fabricTex('#9a968e'),roughness:1}),0.5),must:E(IM({map:fabricTex('#c9982f'),roughness:1}),0.5),stripe:E(IM({map:csStripeTex(),roughness:1}),0.5),
    pot:E(IM({color:'#96694d',roughness:0.85}),0.5),soil:IM({color:'#3a2a1e',roughness:1}),leaf:IM({map:leafTex(),alphaTest:0.5,roughness:0.75,color:new THREE.Color(1.0,1.06,0.86)}),trunk:IM({color:'#6d5b48',roughness:0.95}),brass:E(IM({color:'#c2a25a',roughness:0.35,metalness:0.6})),glow:GLOW(0.5,0.34,0.16)};
  const G={}; for(const k in M) G[k]=new IB(k==='stripe'?2.4:1.2); const a0=Math.atan2(WP.casa.u[1],WP.casa.u[0]), at=(u,v)=>csW(u,v), ty=(u,v)=>{ const p=csW(u,v); return W.terrain(p[0],p[1])+0.03; };
  // a piece in the frame of the house: o origin (u, v), r turn in the plan; B(material, x, y0, z, sx, sy, sz, radius)
  const P=(u,v,r,y)=>{ const c=Math.cos(r), s=Math.sin(r), w=(x,z)=>at(u+x*c-z*s,v+x*s+z*c); return { w, B(m,x,y0,z,sx,sy,sz,rd,tr){ const q=w(x,z); rd?G[m].rb(q[0],y+y0,q[1],sx,sy,sz,rd,a0+r+(tr||0)):G[m].bx(q[0],y+y0,q[1],sx,sy,sz,a0+r+(tr||0)); }, C(m,x,y0,z,rad,h){ const q=w(x,z); G[m].cy(q[0],y+y0,q[1],rad,h,a0); } }; };
  const sofa=(u,v,r,n)=>{ const S=P(u,v,r,ty(u,v)), L=n*0.68+0.02, e=L/2+0.07; S.B('alu',0,0.13,0,L+0.14,0.06,0.80,0.015); for(const x of [-e+0.04,e-0.04]) for(const z of [-0.34,0.34]) S.B('alu',x,0,z,0.05,0.14,0.05);
    for(const x of [-e,e]){ S.B('teak',x,0.52,0.02,0.11,0.035,0.78,0.012); S.B('alu',x,0.19,-0.33,0.05,0.34,0.05); S.B('alu',x,0.19,0.35,0.05,0.34,0.05); } for(let k=0;k<3;k++) S.B('alu',0,0.30+k*0.14,-0.38,L+0.10,0.035,0.025);
    for(let k=0;k<n;k++){ const x=(k-(n-1)/2)*0.68; S.B('seat',x,0.20,0.03,0.665,0.17,0.72,0.05); S.B('seat',x,0.37,-0.27,0.645,0.40,0.17,0.06); } return S; };
  const S=sofa(-3.0,0.62,0,3); S.B('must',-0.72,0.38,-0.10,0.40,0.38,0.14,0.055,0.25); S.B('stripe',0.70,0.38,-0.10,0.42,0.40,0.13,0.05,-0.2); S.B('must',0.40,0.38,-0.07,0.34,0.30,0.12,0.05,0.1);
  sofa(-4.62,1.72,-Math.PI/2+0.12,1).B('stripe',0,0.38,-0.10,0.38,0.36,0.13,0.05,0.1);
  { const T=P(-3.0,1.75,0,ty(-3.0,1.75)); for(let k=0;k<6;k++) T.B('teak',0,0.35,-0.25+k*0.10,1.02,0.03,0.088,0.006); for(const x of [-0.46,0.46]){ T.B('alu',x,0.32,0,0.05,0.03,0.56); for(const z of [-0.25,0.25]) T.B('alu',x,0,z,0.05,0.33,0.05); } T.B('alu',0.22,0.38,0.05,0.34,0.02,0.24,0.008); T.C('brass',0.15,0.40,0.02,0.045,0.13); T.C('glow',0.15,0.41,0.02,0.046,0.06); T.B('must',0.28,0.40,0.07,0.16,0.03,0.11,0.005,0.3); }
  { const u=-11.3, v=-8.75, T=P(u,v,0,ty(u,v)); for(let k=0;k<9;k++) T.B('teak',-0.40+k*0.10,0.71,0,0.088,0.03,1.34,0.006); T.B('alu',0,0.66,-0.56,0.80,0.05,0.05); T.B('alu',0,0.66,0.56,0.80,0.05,0.05); for(const x of [-0.38,0.38]) for(const z of [-0.58,0.58]) T.B('alu',x,0,z,0.05,0.68,0.05);
    for(const [x,z,r] of [[-0.80,-0.32,-Math.PI/2],[-0.80,0.32,-Math.PI/2],[0.80,-0.32,Math.PI/2],[0.80,0.32,Math.PI/2]]){ const q=P(u+x,v+z,r,ty(u+x,v+z)); q.B('alu',0,0.41,0,0.44,0.03,0.44,0.01); q.B('seat',0,0.44,0.01,0.42,0.045,0.42,0.02); for(const a of [-0.2,0.2]){ q.B('alu',a,0,0.2,0.03,0.42,0.03); q.B('alu',a,0,-0.2,0.03,0.88,0.03); } for(let k=0;k<4;k++) q.B('teak',0,0.52+k*0.09,-0.2,0.42,0.05,0.018,0.004); }
    for(const [x,z] of [[0.08,-0.2],[-0.1,0.25]]) T.C('pot',x,0.74,z,0.05,0.09); }
  // pots: an olive tree by the door and another at the corner of the pergola, and two low ones
  const pot=(u,v,r,h,tree)=>{ const q=at(u,v), y=ty(u,v); G.pot.cy(q[0],y,q[1],r*0.80,h*0.5,0); G.pot.cy(q[0],y+h*0.5,q[1],r*0.93,h*0.4,0); G.pot.cy(q[0],y+h*0.88,q[1],r*1.04,h*0.12,0); G.soil.cy(q[0],y+h*0.96,q[1],r*0.92,h*0.05,0);
    if(tree){ G.trunk.cy(q[0],y+h*0.9,q[1],0.035,tree); const R=rng(Math.round(u*31+v*17)+900); for(let k=0;k<13;k++){ const an=k*2.4, d=0.10+0.30*Math.sqrt(R()), yy=y+h+tree*0.72+R()*0.62; G.leaf.cards(q[0]+Math.cos(an)*d,yy,q[1]+Math.sin(an)*d,0.27,0.24,an); } } else for(let k=0;k<6;k++) G.leaf.cards(q[0]+Math.cos(k*1.3)*r*0.45,y+h+0.12+0.05*(k%3),q[1]+Math.sin(k*1.3)*r*0.45,r*0.8,0.2,k); };
  pot(1.36,-15.55,0.27,0.48,1.05); pot(-0.55,2.45,0.27,0.48,1.0); pot(-5.45,-0.05,0.2,0.3,0); pot(-10.35,-10.45,0.22,0.34,0);
  for(const k in G){ const m=G[k].mesh(M[k],g,k!=='glow'); if(m&&k==='leaf') m.material.side=THREE.FrontSide; } }
