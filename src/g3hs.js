/* ===== g3hs.js: more sports (S6, Casterton: WP.s6; course.json 's6'): the hub ===== */
// The places (the summer grass track painted on the school's field, the long-jump pit, the cricket squares and the indoor
// pool's hall), the houses and their tournament, the sports day, the one HUD that cricket (g3ck.js), athletics and
// swimming (g3at.js) share in the 'sx' mode, the sheet «Más deportes», the map, the legend, the guide and the glossary.
// The Epic (g3ep.js) is run on foot in the 'walk' mode. Four houses of our own (no real house names): Lune, Fell, Beck
// and Tarn, words of the valley.
var SX={clk:0,ok:false,on:false,k:'',ph:'off',E:[],view:0,tab:'atletismo',uiT:0,exitT:0,opt:{},hud:{},net:false,g:0,lobby:null,peers:{},light:null,TF:null,PF:null,CG:[],built:{}};
var HS={me:0,pts:[0,0,0,0],day:null,cups:0,rec:{},n:{}};
const HS_DEF=[{id:'lune',n:'Lune',c:'#c8312b',d:'el río Lune, que baja por el valle'},{id:'fell',n:'Fell',c:'#2e8b3d',d:'los fells, los montes de alrededor'},
  {id:'beck',n:'Beck',c:'#2a6fb0',d:'los becks, los arroyos que bajan de los fells'},{id:'tarn',n:'Tarn',c:'#e0a823',d:'los tarns, los lagos pequeños de montaña'}];
const HS_PTS=[8,6,5,4,3,2,1,0];
const HS_DAY=['run100','jump','run200','throw','swim2'];
const SX_EV={run100:{n:'100 metros',ic:'🏃',u:'s'},run200:{n:'200 metros',ic:'🏃',u:'s'},jump:{n:'Salto de longitud',ic:'🦘',u:'m'},throw:{n:'Lanzamiento de pelota',ic:'🥎',u:'m'},
  swim2:{n:'Natación: 2 largos',ic:'🏊',u:'s'},swim4:{n:'Natación: 4 largos',ic:'🏊',u:'s'},cricket:{n:'Críquet',ic:'🏏'},epic:{n:'The Epic (7 millas)',ic:'⛰️',u:'s'},mini:{n:'The Mini Epic (2 millas)',ic:'⛰️',u:'s'},
  wilson:{n:'The Wilson Run',ic:'⛰️',u:'s'},winder:{n:'Subida al Winder',ic:'⛰️',u:'s'}};
TRO.push({id:'ckwin',n:'Primera victoria en críquet',how:'Gana un partido de críquet.',m:'s',c:30,w:'s6'},
  {id:'ck6',n:'¡Seis!',how:'Manda la pelota por encima de la cuerda sin que bote.',m:'b',c:15,w:'s6'},
  {id:'atoro',n:'Campeón de pista',how:'Gana una carrera de 100 o 200 metros.',m:'s',c:25,w:'s6'},
  {id:'atsalto',n:'Saltador',how:'Salta más de 4 metros de longitud.',m:'b',c:15,w:'s6'},
  {id:'swim',n:'Pez del colegio',how:'Gana una carrera en la piscina.',m:'s',c:25,w:'s6'},
  {id:'epic',n:'The Epic',how:'Termina The Epic entera, las 7 millas.',m:'g',c:60,w:'s6'},
  {id:'wilson',n:'The Ten',how:'Termina la Wilson Run entera en Sedbergh.',m:'g',c:60,w:'s6'},
  {id:'epicoro',n:'Rey de los fells',how:'Medalla de oro en The Epic o en la Mini Epic.',m:'g',c:40,w:'s6'},
  {id:'casas',n:'Copa de las casas',how:'Gana con tu casa un día de deportes.',m:'g',c:60,w:'s6'});

function hsLoad(){ try{ const o=JSON.parse(store.get('vg_hs')||'null'); if(o){ HS.me=clamp(o.me|0,0,3); if(Array.isArray(o.pts)&&o.pts.length===4) HS.pts=o.pts.map(v=>Math.max(0,+v||0));
  HS.day=o.day&&Number.isFinite(o.day.i)?o.day:null; HS.cups=o.cups|0; if(o.rec&&typeof o.rec==='object') HS.rec=o.rec; if(o.n&&typeof o.n==='object') HS.n=o.n; } }catch(e){} }
function hsSave(){ store.set('vg_hs',JSON.stringify({me:HS.me,pts:HS.pts,day:HS.day,cups:HS.cups,rec:HS.rec,n:HS.n})); }
function hsH(i){ return HS_DEF[((i|0)%4+4)%4]; }
function hsDot(i){ return '<i class="hsdot" style="background:'+hsH(i).c+'"></i>'; }
// the houses of the lanes: yours first, then the others in turn, so that every house runs
function hsLanes(n,mine){ const a=[]; for(let i=0;i<n;i++) a.push((mine+i)%4); return a; }
// points for an event: order = the houses in finishing order (one per competitor); the season table, and the day's
function hsAward(ev,order){ const add=[0,0,0,0]; order.forEach((h,i)=>{ if(h>=0&&h<4) add[h]+=HS_PTS[Math.min(i,HS_PTS.length-1)]; });
  for(let h=0;h<4;h++) HS.pts[h]+=add[h]; const D=HS.day; let dayLine=null;
  if(SX.opt.day&&D&&HS_DAY[D.i]===ev){ D.pts=D.pts||[0,0,0,0]; for(let h=0;h<4;h++) D.pts[h]+=add[h]; D.res.push({ev,add}); D.i++; dayLine=D.i>=HS_DAY.length?'end':'next'; if(dayLine==='end') hsDayEnd(); }
  hsSave(); return {add,dayLine}; }
// a team match (S5) or a cricket match for your house: 8 a win, 4 a draw, 2 a game played
function hsTeam(r){ if(!WP.s6) return; HS.pts[HS.me]+=r===0?8:r===1?4:2; hsSave(); }
function hsDayStart(){ HS.day={i:0,pts:[0,0,0,0],res:[],t:Date.now()}; hsSave(); sxStart(HS_DAY[0],{day:true}); }
function hsDayNext(){ const D=HS.day; if(!D||D.i>=HS_DAY.length) return; sxStart(HS_DAY[D.i],{day:true}); }
function hsDayEnd(){ const D=HS.day; if(!D) return; const best=Math.max(...D.pts), win=D.pts.map((p,i)=>p===best?i:-1).filter(i=>i>=0); D.win=win;
  if(win.includes(HS.me)){ HS.cups++; prgEarn(30,'Día de deportes: gana tu casa'); prgTrophy('casas'); } else prgEarn(8,'Día de deportes terminado'); }
function hsDayTable(D){ D=D||HS.day; if(!D) return ''; const ord=[0,1,2,3].sort((a,b)=>(D.pts[b]||0)-(D.pts[a]||0));
  return '<table><tr><th>Casa</th><th>Puntos</th></tr>'+ord.map(h=>'<tr'+(h===HS.me?' class="me"':'')+'><td>'+hsDot(h)+hsH(h).n+(h===HS.me?' (la tuya)':'')+'</td><td>'+(D.pts[h]||0)+'</td></tr>').join('')+'</table>'; }

/* ---------- the places: track frame, pool frame, cricket grounds ---------- */
function sxTFrame(){ const t=W.S6&&W.S6.track; if(!t) return null; const ux=Math.cos(t.a), uz=Math.sin(t.a);
  return {cx:t.c[0],cz:t.c[1],ux,uz,vx:-uz,vz:ux,S:t.S,R:t.R,n:t.lanes,lw:t.lw,sp:t.sprint,y:W.terrain(t.c[0],t.c[1]),
    jv:-(t.R-6),ju0:-30,jb:2,jp0:3,jp1:11,tv:6,tu:-(t.S/2+t.R)+4}; }
function sxTW(F,u,v){ return [F.cx+F.ux*u+F.vx*v,F.cz+F.uz*u+F.vz*v]; }
function sxTL(F,x,z){ const dx=x-F.cx, dz=z-F.cz; return [dx*F.ux+dz*F.uz,dx*F.vx+dz*F.vz]; }
// the running line of lane i (1..n), 0.3 m out from its inner line; p runs from the start of the home straight (u = -S/2)
function sxLaneR(F,i){ return F.R+0.3+(i-1)*F.lw; }
function sxLap(F,i){ return 2*F.S+2*Math.PI*sxLaneR(F,i); }
function sxLaneUV(F,i,p){ const r=sxLaneR(F,i), S=F.S, L=sxLap(F,i); p=((p%L)+L)%L; if(p<S) return [-S/2+p,r,0];
  p-=S; const A=Math.PI*r; if(p<A){ const t=p/r; return [S/2+r*Math.sin(t),r*Math.cos(t),-t]; } p-=A; if(p<S) return [S/2-p,-r,-Math.PI];
  p-=S; const t=p/r; return [-S/2-r*Math.sin(t),-r*Math.cos(t),-Math.PI-t]; }
// a lane's place (world x, z and heading) for a race: on the 100 m straight, or round the oval
function sxLaneXZ(F,i,d,kind){ let u,v,h; if(kind==='run100'){ u=F.S/2-F.sp+d; v=F.R+(i-0.5)*F.lw; h=0; } else { const L=sxLap(F,i), p0=F.S-200; const q=sxLaneUV(F,i,p0+d); u=q[0]; v=q[1]; h=q[2]; }
  const w=sxTW(F,u,v), c=Math.cos(h), s=Math.sin(h); return [w[0],w[1],Math.atan2(F.uz*c+F.vz*s,F.ux*c+F.vx*s)]; }
function sxPFrame(){ const p=W.S6&&W.S6.pool; if(!p) return null; const ux=Math.cos(p.a), uz=Math.sin(p.a);
  let y=-1e9; for(let i=-1;i<=1;i+=0.25) for(let j=-1;j<=1;j+=0.25){ const x=p.c[0]+ux*i*p.L/2-uz*j*p.W/2, z=p.c[1]+uz*i*p.L/2+ux*j*p.W/2; y=Math.max(y,W.terrain(x,z)); }
  let lo=1e9; for(let i=-1;i<=1;i+=0.5) for(let j=-1;j<=1;j+=0.5){ const x=p.c[0]+ux*i*p.L/2-uz*j*p.W/2, z=p.c[1]+uz*i*p.L/2+ux*j*p.W/2; lo=Math.min(lo,W.terrain(x,z)); }
  return {cx:p.c[0],cz:p.c[1],ux,uz,vx:-uz,vz:ux,L:p.L,W:p.W,pl:p.pl,n:p.lanes,lw:p.lw,y:y+0.15,lo,H:6.2}; }
function sxPoolXY(F,i,d){ const v=(i-(F.n+1)/2)*F.lw, len=F.pl, k=Math.floor(d/len), r=d-k*len, u=(k%2===0?-len/2+r:len/2-r); const w=sxTW(F,u,v); return [w[0],w[1],k%2===0?0:Math.PI,u]; }
// is (x, z) on one of these places (to keep helipads off them)?
function sxPlaceAt(x,z,m){ if(!WP.s6||!W.S6) return false; m=m||0; const F=SX.TF||sxTFrame(); if(F){ const q=sxTL(F,x,z); if(q[0]>F.S/2-F.sp-6-m&&q[0]<F.S/2+F.R+F.n*F.lw+2+m&&Math.abs(q[1])<F.R+F.n*F.lw+2+m) return true; }
  const P=SX.PF||sxPFrame(); if(P){ const q=sxTL(P,x,z); if(Math.abs(q[0])<P.L/2+2+m&&Math.abs(q[1])<P.W/2+2+m) return true; }
  for(const g of (W.S6.cricket||[])) if(Math.hypot(x-g.c[0],z-g.c[1])<g.r+m) return true; return false; }

/* ---------- building the places ---------- */
function sxGroundMesh(F,u0,u1,v0,v1,tex,lift){ const L=u1-u0, Wd=v1-v0, nx=Math.max(4,Math.ceil(L/3)), ny=Math.max(3,Math.ceil(Wd/3)), pos=[], uv=[], idx=[];
  for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){ const u=u0+L*i/nx, v=v0+Wd*j/ny, p=sxTW(F,u,v); pos.push(p[0],W.terrain(p[0],p[1])+(lift||0.045),p[1]); uv.push(i/nx,1-j/ny); }
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const q=j*(nx+1)+i; idx.push(q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
  const n=g.attributes.normal; for(let i=0;i<n.count;i++){ if(n.getY(i)<0) n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i)); }
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:THREE.DoubleSide}));
  m.renderOrder=1; m.receiveShadow=true; scene.add(m); return m; }
function sxTrackBuild(){ const F=SX.TF; if(!F) return; const n=F.n, lw=F.lw, R=F.R, S=F.S, u0=S/2-F.sp-5, u1=S/2+R+n*lw+2, vm=R+n*lw+2;
  const p2=v=>{ let q=256; while(q<v&&q<2048) q*=2; return q; }, EL=u1-u0, EW=2*vm, cw=p2(EL*14), ch=p2(EW*14), sx=cw/EL, sy=ch/EW;
  const tex=canvasTex(cw,ch,c=>{ c.setTransform(sx,0,0,sy,-u0*sx,vm*sy); c.lineCap='butt';
    // the long-jump runway and pit (infield, by the back straight), then the lines
    c.fillStyle='rgba(140,104,66,0.55)'; c.fillRect(F.ju0,F.jv-0.62,F.jb-F.ju0,1.24); c.fillStyle='rgba(222,196,140,0.97)'; c.fillRect(F.jp0,F.jv-1.4,F.jp1-F.jp0,2.8);
    c.fillStyle='#fff'; c.fillRect(F.jb-0.2,F.jv-0.62,0.2,1.24); c.fillRect(F.tu-0.08,F.tv-1.5,0.08,3);
    c.strokeStyle='rgba(255,255,255,0.95)'; c.lineWidth=0.09;
    for(let k=0;k<=n;k++){ const r=R+k*lw; c.beginPath(); c.moveTo(-S/2,r); c.lineTo(S/2,r); c.arc(S/2,0,r,Math.PI/2,-Math.PI/2,true); c.lineTo(-S/2,-r); c.arc(-S/2,0,r,-Math.PI/2,Math.PI/2,true); c.stroke();
      c.beginPath(); c.moveTo(S/2-F.sp-1.5,r); c.lineTo(-S/2,r); c.stroke(); }
    c.lineWidth=0.14; c.beginPath(); c.moveTo(S/2,R); c.lineTo(S/2,R+n*lw); c.stroke(); c.beginPath(); c.moveTo(S/2-F.sp,R); c.lineTo(S/2-F.sp,R+n*lw); c.stroke();
    c.lineWidth=0.1; for(let i=1;i<=n;i++){ const L=sxLap(F,i), p=F.S-200, q0=sxLaneUV(F,i,p-0.01), q1=sxLaneUV(F,i,p+0.01), du=q1[0]-q0[0], dv=q1[1]-q0[1], d=Math.hypot(du,dv)||1, q=sxLaneUV(F,i,p);
      const nu=-dv/d, nv=du/d; c.beginPath(); c.moveTo(q[0]-nu*0.5,q[1]-nv*0.5); c.lineTo(q[0]+nu*0.5,q[1]+nv*0.5); c.stroke(); }
    c.fillStyle='#fff'; c.font='900 0.75px system-ui, sans-serif'; c.textAlign='center'; c.textBaseline='middle';
    for(let i=1;i<=n;i++){ const v=R+(i-0.5)*lw; for(const u of [S/2+1.4,S/2-F.sp-1.6]){ c.save(); c.translate(u,v); c.rotate(u>0?Math.PI/2:-Math.PI/2); c.fillText(String(i),0,0); c.restore(); } }
    c.lineWidth=0.06; for(let d=10;d<=50;d+=10){ c.beginPath(); c.arc(F.tu,F.tv,d,-0.35,0.35); c.stroke(); } });
  SX.built.track=sxGroundMesh(F,u0,u1,-vm,vm,tex);
  const cs=[[u0,-vm],[u1,-vm],[u1,vm],[u0,vm]].map(q=>sxTW(F,q[0],q[1])); TREE_EXCL.push([Math.min(...cs.map(c=>c[0])),Math.max(...cs.map(c=>c[0])),Math.min(...cs.map(c=>c[1])),Math.max(...cs.map(c=>c[1]))]);
  // finish posts and the timing clock at the end of the home straight
  const g=new THREE.Group(), pm=new THREE.MeshLambertMaterial({color:0xf4f4f0}), at=sxTW(F,S/2,R+n*lw+1.2); g.position.set(at[0],W.terrain(at[0],at[1]),at[1]); g.rotation.y=-Math.atan2(F.uz,F.ux);
  const po=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,2.4,8),pm); po.position.y=1.2; g.add(po); const po2=po.clone(); po2.position.z=-(n*lw+2.4); g.add(po2);
  const bd=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.7,1.6),new THREE.MeshLambertMaterial({map:canvasTex(256,112,(c,w,h)=>{ c.fillStyle='#16231b'; c.fillRect(0,0,w,h); c.fillStyle='#f2c230'; c.font='800 34px system-ui, sans-serif'; c.textAlign='center'; c.fillText('META',w/2,46); c.fillStyle='#fff'; c.font='700 26px system-ui, sans-serif'; c.fillText('FINISH',w/2,88); })}));
  bd.position.set(0,2.2,-0.9); g.add(bd); scene.add(g); SX.built.post=g; }
function sxStumpsMesh(){ const g=new THREE.Group(), m=new THREE.MeshLambertMaterial({color:0xe8dcc0}), st=[];
  for(const z of [-0.1,0,0.1]){ const s=new THREE.Mesh(new THREE.CylinderGeometry(0.017,0.017,0.71,6),m); s.position.set(0,0.355,z); g.add(s); st.push(s); }
  const bm=new THREE.MeshLambertMaterial({color:0xcfa25a}); for(const z of [-0.05,0.05]){ const b=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.02,0.11),bm); b.position.set(0,0.72,z); g.add(b); st.push(b); }
  g.userData.st=st; return g; }
function sxCricketBuild(G){ const ux=Math.cos(G.a), uz=Math.sin(G.a), F={cx:G.c[0],cz:G.c[1],ux,uz,vx:-uz,vz:ux}; G.F=F;
  const tex=canvasTex(512,64,(c,w,h)=>{ const gr=c.createLinearGradient(0,0,w,0); gr.addColorStop(0,'rgba(170,176,112,0.95)'); gr.addColorStop(0.5,'rgba(196,190,128,0.97)'); gr.addColorStop(1,'rgba(170,176,112,0.95)'); c.fillStyle=gr; c.fillRect(0,0,w,h);
    const k=w/24; c.strokeStyle='rgba(255,255,255,0.95)'; c.lineWidth=2.2; for(const s of [-1,1]){ const xb=w/2+s*10.06*k, xp=w/2+s*(10.06-1.22)*k; c.beginPath(); c.moveTo(xb,h*0.33); c.lineTo(xb,h*0.67); c.moveTo(xp,0); c.lineTo(xp,h); c.moveTo(xb,h*0.12); c.lineTo(xp-s*2,h*0.12); c.moveTo(xb,h*0.88); c.lineTo(xp-s*2,h*0.88); c.stroke(); } });
  G.strip=sxGroundMesh(F,-12,12,-1.6,1.6,tex,0.05); G.stumps=[];
  for(const s of [-1,1]){ const g=sxStumpsMesh(), p=sxTW(F,s*10.06,0); g.position.set(p[0],W.terrain(p[0],p[1]),p[1]); g.rotation.y=-Math.atan2(uz,ux); scene.add(g); G.stumps.push(g); }
  if(G.id!=='colegio') G.rope=sxRope(G,true); TREE_EXCL.push([G.c[0]-G.r-3,G.c[0]+G.r+3,G.c[1]-G.r-3,G.c[1]+G.r+3]); }
function sxRope(G,vis){ const pts=[]; for(let i=0;i<120;i++){ const t=i/120*Math.PI*2, x=G.c[0]+Math.cos(t)*G.r, z=G.c[1]+Math.sin(t)*G.r; pts.push(new THREE.Vector3(x,W.terrain(x,z)+0.06,z)); }
  const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),240,0.045,4,true),new THREE.MeshLambertMaterial({color:0xf4f4f0})); m.visible=vis; scene.add(m); return m; }
// the pool hall, on the indoor pool's mapped rectangle: walls with windows, a gable roof, the deck, the pool and its lanes
function sxPoolBuild(){ const F=SX.PF; if(!F) return; const g=new THREE.Group(); g.position.set(F.cx,F.y,F.cz); g.rotation.y=-Math.atan2(F.uz,F.ux); SX.built.pool=g;
  const L=F.L, Wd=F.W, H=F.H, low=F.lo-F.y-0.4, M=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c,side:THREE.DoubleSide},o||{}));
  const wallTex=canvasTex(256,128,(c,w,h)=>{ c.fillStyle='#e9e4d8'; c.fillRect(0,0,w,h); c.fillStyle='#a9c7d6'; for(let i=0;i<4;i++) c.fillRect(10+i*62,30,48,62); c.strokeStyle='#6b6f73'; c.lineWidth=4; for(let i=0;i<4;i++) c.strokeRect(10+i*62,30,48,62); c.fillStyle='#c7bfae'; c.fillRect(0,h-10,w,10); },true);
  wallTex.wrapS=THREE.RepeatWrapping; const add=(geo,mat,x,y,z,ry)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); if(ry) m.rotation.y=ry; m.castShadow=false; m.receiveShadow=true; g.add(m); return m; };
  for(const s of [-1,1]){ const t=wallTex.clone(); t.needsUpdate=true; t.repeat.set(L/8,1); add(new THREE.PlaneGeometry(L,H-low),M(0xffffff,{map:t}),0,(H+low)/2,s*Wd/2);
    const t2=wallTex.clone(); t2.needsUpdate=true; t2.repeat.set(Wd/8,1); add(new THREE.PlaneGeometry(Wd,H-low),M(0xffffff,{map:t2}),s*L/2,(H+low)/2,0,Math.PI/2);
    const gab=new THREE.Shape(); gab.moveTo(-Wd/2,0); gab.lineTo(Wd/2,0); gab.lineTo(0,2.2); gab.lineTo(-Wd/2,0); const gm=add(new THREE.ShapeGeometry(gab),M(0xe9e4d8),s*L/2,H,0,Math.PI/2); }
  const rl=Math.hypot(Wd/2+0.4,2.2), ra=Math.atan2(2.2,Wd/2+0.4); for(const s of [-1,1]){ const r=add(new THREE.PlaneGeometry(L+0.8,rl),M(0x55606b),0,H+1.1,s*(Wd/4+0.2)); r.rotation.set(-s*(Math.PI/2-ra),0,0); }
  const deckTex=canvasTex(128,128,(c,w)=>{ c.fillStyle='#d9d4c8'; c.fillRect(0,0,w,w); c.strokeStyle='#c5bfb1'; c.lineWidth=2; for(let i=0;i<=w;i+=32){ c.beginPath(); c.moveTo(i,0); c.lineTo(i,w); c.moveTo(0,i); c.lineTo(w,i); c.stroke(); } },true);
  deckTex.wrapS=deckTex.wrapT=THREE.RepeatWrapping; const pl=F.pl, pw=F.n*F.lw, pu=pl/2+0.3, pv=pw/2+0.3, dm=M(0xffffff,{map:deckTex});
  // the deck round the pool (four strips), then the water: opaque, with the lane stripes of the bottom painted in, and a little ripple that moves
  for(const r of [[-L/2,-pu,-Wd/2,Wd/2],[pu,L/2,-Wd/2,Wd/2],[-pu,pu,-Wd/2,-pv],[-pu,pu,pv,Wd/2]]){ const w=r[1]-r[0], h=r[3]-r[2], t=deckTex.clone(); t.needsUpdate=true; t.repeat.set(w/2,h/2);
    const fl=add(new THREE.PlaneGeometry(w,h),M(0xffffff,{map:t}),(r[0]+r[1])/2,0.001,(r[2]+r[3])/2); fl.rotation.x=-Math.PI/2; } const wt=canvasTex(512,256,(c,w,h)=>{ c.fillStyle='#2b8fc4'; c.fillRect(0,0,w,h); for(let i=0;i<F.n;i++){ const y=(i+0.5)/F.n*h; c.fillStyle='rgba(16,40,70,0.55)'; c.fillRect(w*0.06,y-3,w*0.88,6); c.fillRect(w*0.03,y-14,8,28); c.fillRect(w*0.97-8,y-14,8,28); }
    c.globalAlpha=0.18; c.strokeStyle='#ffffff'; c.lineWidth=2; for(let i=0;i<40;i++){ const x=(i*97)%w, y=(i*61)%h; c.beginPath(); c.arc(x,y,10+(i%5)*4,0.2,2.2); c.stroke(); } });
  SX.water=add(new THREE.PlaneGeometry(pl+0.6,pw+0.6),new THREE.MeshLambertMaterial({map:wt,emissive:0x0b3550,emissiveIntensity:0.35}),0,-0.06,0); SX.water.rotation.x=-Math.PI/2;
  const edge=M(0xf4f2ec); for(const s of [-1,1]){ add(new THREE.BoxGeometry(pl+0.6,0.12,0.3),edge,0,0.0,s*(pw/2+0.15)); add(new THREE.BoxGeometry(0.3,0.12,pw+0.6),edge,s*(pl/2+0.15),0.0,0); }
  const rope=canvasTex(512,8,(c,w,h)=>{ const n=Math.floor(pl/0.35); for(let k=0;k<n;k++){ c.fillStyle=(k<6||k>n-7)?'#d8382f':(k%2?'#f2f2f2':'#2a6fb0'); c.fillRect(k*w/n,0,w/n-1,h); } }), rm=M(0xffffff,{map:rope});
  for(let i=1;i<F.n;i++){ const v=-pw/2+i*F.lw; add(new THREE.CylinderGeometry(0.065,0.065,pl,8,1),rm,0,-0.07,v).rotation.z=Math.PI/2; }
  const bkm=M(0xf4f2ec); for(let i=0;i<F.n;i++){ const v=-pw/2+(i+0.5)*F.lw, b=add(new THREE.BoxGeometry(0.55,0.5,0.55),bkm,-pl/2-0.45,0.25,v); const nt=add(new THREE.PlaneGeometry(0.4,0.3),M(0xffffff,{map:canvasTex(64,48,(c,w,h)=>{ c.fillStyle='#16231b'; c.fillRect(0,0,w,h); c.fillStyle='#fff'; c.font='900 34px system-ui'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(String(i+1),w/2,h/2+2); })}),-pl/2-0.73,0.3,v,-Math.PI/2); }
  const fr=M(0xd8382f), fb=M(0x2a6fb0), fg=new THREE.ConeGeometry(0.09,0.18,3); for(const u of [-pl/2+5,pl/2-5]){ for(let k=0;k<=8;k++){ const fv=-pw/2-0.5+k*(pw+1)/8; add(fg,k%2?fr:fb,u,1.95,fv).rotation.x=Math.PI; } add(new THREE.CylinderGeometry(0.006,0.006,pw+1,3),M(0x333333),u,2.05,0).rotation.x=Math.PI/2; }
  for(const s of [-1,1]) add(new THREE.BoxGeometry(L*0.6,0.45,0.4),M(0x6b4428),0,0.22,s*(Wd/2-0.6));
  add(new THREE.PlaneGeometry(4,1.1),M(0xffffff,{map:canvasTex(512,140,(c,w,h)=>{ c.fillStyle='#1c2436'; c.fillRect(0,0,w,h); c.fillStyle='#f2c230'; c.font='800 64px system-ui'; c.textAlign='center'; c.fillText('PISCINA · POOL',w/2,64); c.fillStyle='#fff'; c.font='700 36px system-ui'; c.fillText('Casterton · 16,8 m',w/2,116); })}),L/2-0.02,4.2,0,-Math.PI/2);
  // the door: on the long side nearest the school's main building
  const dside=(sxTL(F,0,0)[1]>0?1:-1); SX.doorV=dside; const dr=add(new THREE.PlaneGeometry(2.2,2.6),M(0x3b4a55),L/4,1.3,dside*(Wd/2+0.02)); const dsg=add(new THREE.PlaneGeometry(2.4,0.5),M(0xffffff,{map:canvasTex(256,56,(c,w,h)=>{ c.fillStyle='#2a6fb0'; c.fillRect(0,0,w,h); c.fillStyle='#fff'; c.font='800 30px system-ui'; c.textAlign='center'; c.fillText('🏊 PISCINA',w/2,38); })}),L/4,2.95,dside*(Wd/2+0.03));
  scene.add(g);
  // collisions: the four walls; and no trees or grass inside
  if(HR&&HR.A){ const cs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>sxTW(F,q[0]*L/2,q[1]*Wd/2)); for(let i=0;i<4;i++){ const a=cs[i], b=cs[(i+1)%4]; HR.A.push(a[0],a[1],b[0],b[1],H,0.2,5,NaN); } try{ hrGridBuild(); }catch(e){} }
  const cs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>sxTW(F,q[0]*(L/2+1),q[1]*(Wd/2+1))); TREE_EXCL.push([Math.min(...cs.map(c=>c[0])),Math.max(...cs.map(c=>c[0])),Math.min(...cs.map(c=>c[1])),Math.max(...cs.map(c=>c[1]))]);
  W.GRASS_CLEAR=(W.GRASS_CLEAR||[]).concat([cs]); }
function sxBoot(){ if(!WP.s6||!W.S6) return; hsLoad(); try{ SX.TF=sxTFrame(); SX.PF=sxPFrame(); SX.CG=(W.S6.cricket||[]).map(g=>Object.assign({},g,{n:enData(g.n)}));
    if(SX.TF) sxTrackBuild(); for(const G of SX.CG) sxCricketBuild(G); if(SX.PF) sxPoolBuild(); epBoot(); SX.ok=!!(SX.TF||SX.PF||SX.CG.length||epMain()); }catch(e){ console.warn('más deportes',e); } }

/* ---------- people: rigs in the house vest, cricket whites or a swimsuit ---------- */
function sxRng(s){ return tqRng(s); }
function sxSkin(kind,house,me,rnd){ const pick=a=>a[Math.floor(rnd()*a.length)], girl=rnd()<0.5;
  let sk=me?Object.assign({},curSkin()):{n:'',skin:pick(['#f1c7a5','#e0ac83','#c58c63','#8d5a3c','#f3d2b8','#e8b996']),hair:pick(['#2d1e17','#5a3b26','#a4673a','#d9b86a','#1f1a17','#7a4a2a','#c98d4a']),
    hs:girl?pick(['largo','largo','corto','rizado']):pick(['corto','corto','rapado','rizado']),H:0.8+rnd()*0.08,W:0.86}; delete sk.cos; delete sk.uni; sk.cap=null; sk.pack=null; sk.hat=''; sk.n='';
  const hc=house>=0?hsH(house).c:'#ffffff';
  if(kind==='run') Object.assign(sk,{shirt:hc,top:'polo',pants:'#1c2436',pt:'corto',shoe:'#f4f4f0'});
  else if(kind==='swim') Object.assign(sk,{shirt:'#1c2436',top:'polo',pants:'#1c2436',pt:'corto',shoe:sk.skin});
  else if(kind==='white') Object.assign(sk,{shirt:'#f6f4ee',top:'polo',pants:'#f6f4ee',pt:'largo',shoe:'#f6f4ee'});
  else if(kind==='ump') Object.assign(sk,{shirt:'#f6f4ee',top:'manga',pants:'#2b2f36',pt:'largo',shoe:'#1d1d1d',H:0.98,W:0.95});
  return sk; }
function sxMake(kind,house,me,rnd,o){ const sk=sxSkin(kind,house,me,rnd), R=buildRig(sk); R.club.visible=false; R.root.traverse(x=>{ if(x.isMesh) x.castShadow=false; });
  for(const c of R.torso.children) if(c.isGroup&&Math.abs(c.position.x+0.29)<0.01) c.visible=false; scene.add(R.root);
  const e=Object.assign({R,sk,house,me:!!me,x:0,y:0,z:0,yaw:0,v:0,d:0,st:'idle',anT:rnd()*3,k:0,sh:tqBlob(),fin:0,name:''},o||{});
  if(kind==='swim'){ const cap=new THREE.Mesh(new THREE.SphereGeometry(0.15,12,8,0,Math.PI*2,0,Math.PI*0.62),new THREE.MeshLambertMaterial({color:house>=0?hsH(house).c:0xffffff})); cap.position.y=0.04; R.headG.add(cap); e.capM=cap; }
  SX.E.push(e); return e; }
function sxClear(){ for(const e of SX.E){ scene.remove(e.R.root); try{ mpDispose(e.R.root); }catch(x){} if(e.sh) scene.remove(e.sh); if(e.extra) for(const m of e.extra) scene.remove(m); } SX.E=[];
  for(const m of (SX.tmp||[])){ scene.remove(m); try{ mpDispose(m); }catch(x){} } SX.tmp=[]; }
function sxTmp(m){ scene.add(m); (SX.tmp=SX.tmp||[]).push(m); return m; }
function sxPlace(e){ e.R.root.position.set(e.x,e.y,e.z); e.R.root.rotation.set(0,-e.yaw,0); if(e.sh){ e.sh.position.set(e.x,e.y+0.04,e.z); e.sh.visible=!e.noSh; } }

/* ---------- one session of a sport in the 'sx' mode ---------- */
function sxCanStart(){ return ['walk','drive','ride','jet','bike','menu','drone','fly','kick','pow','sx'].includes(S.mode)&&!TQ.on&&!EP.on; }
function sxStart(k,opt){ if(!SX.ok){ toast('Más deportes','No hay sitios para estos deportes en este mundo'); return false; } if(!sxCanStart()){ toast('Más deportes','Termina antes lo que estás haciendo'); return false; }
  if(EP.R[k]){ epStart(k,opt); return true; } const isCk=k==='cricket';
  if(isCk&&!SX.CG.length||(/^run|jump|throw/.test(k)&&!SX.TF)||(/^swim/.test(k)&&!SX.PF)){ toast(SX_EV[k].n,'No hay sitio para esta prueba en este mundo'); return false; }
  sxHideSheets(); fadeTo(()=>{ if(SX.on) sxEnd(true); tqLeaveOthers(); SX.opt=opt||{}; SX.k=k; SX.on=true; SX.ph='ready'; SX.view=0; SX.hud={}; SX.exitT=0; SX.peers={};
    setMode('sx'); S.snap=true; if(rig) rig.root.visible=false; document.body.classList.add('sxon');
    try{ if(isCk) ckStart(SX.opt); else atStart(k,SX.opt); }catch(e){ console.warn(e); sxEnd(true); } sxUI(true); }); return true; }
function sxHideSheets(){ tqHideSheets(); const el=$('sxSheet'); if(el) el.hidden=true; }
function sxEnd(quiet){ if(!SX.on) return; if(SX.k==='cricket') ckClear(); else atClear(); if(SX.net&&!quiet) mpSend({t:'sxx',g:SX.g}); SX.on=false; SX.net=false; SX.ph='off'; sxClear(); sxLight(false);
  if(SX.ropeOn){ SX.ropeOn.visible=false; SX.ropeOn=null; } const end=$('sxEnd'); if(end) end.hidden=true;
  if(S.mode==='sx'){ setMode('walk'); P.vx=P.vy=P.vz=0; P.onGround=true; P.swim=false; if(rig) rig.root.visible=true; camS.yaw=P.yaw; } $('sxHud').hidden=true; document.body.classList.remove('sxon'); }
function sxExit(now){ if(S.mode!=='sx') return; const t=tqNow(); if(!now&&SX.ph!=='end'&&t-SX.exitT>2.5){ SX.exitT=t; toast('¿Dejar la prueba?','Toca «Salir» otra vez'); return; }
  const k=SX.k; sxEnd(); if(k==='swim2'||k==='swim4') sxOutOfPool(); tip('Has dejado la prueba. Vuelve cuando quieras: «Más deportes» en el menú',3200); }
// after swimming you come out by the pool's door
function sxOutOfPool(){ const F=SX.PF; if(!F) return; const p=sxTW(F,F.L/4,SX.doorV*(F.W/2+2.2)); P.x=p[0]; P.z=p[1]; P.y=W.terrain(p[0],p[1])+0.1; P.yaw=Math.atan2(SX.doorV*F.vz,SX.doorV*F.vx); camS.yaw=P.yaw; S.snap=true; }
function sxLight(on){ if(on&&!SX.light){ SX.light=new THREE.HemisphereLight(0xffffff,0xb9c4c9,0.75); scene.add(SX.light); } else if(!on&&SX.light){ scene.remove(SX.light); SX.light=null; } }
function sxNow(){ return SX.clk; }
function sxStep(dt){ if(!SX.on) return; if(SX.k==='cricket') ckStep(dt); else atStep(dt); for(const e of SX.E) sxPlace(e); }
function sxTick(dt){ SX.clk+=dt; atLobbyTick(); epLobbyTick(); if(!SX.on) return; if(S.mode!=='sx'){ if(S.mode!=='photo') sxEnd(); return; } if(rig&&rig.root.visible) rig.root.visible=false; SX.uiT-=dt; if(SX.uiT<=0){ SX.uiT=0.1; sxUI(); }
  if(SX.water){ const t=SX.water.material.map; t.offset.x=(T*0.01)%1; } }
function sxCam(){ return SX.k==='cricket'?ckCam():atCam(); }
function sxStatus(){ const D=SX_EV[SX.k]||{n:'',ic:''}; return [D.ic+' '+D.n,SX.hud.hint||'']; }
function sxViewT(){ SX.view=(SX.view+1)%2; S.snap=true; sxUI(true); }

/* ---------- the HUD: a board, a meter, a hint and up to three buttons ---------- */
function sxUI(full){ const h=$('sxHud'); if(!h) return; const on=S.mode==='sx'&&SX.on; h.hidden=!on; document.body.classList.toggle('sxon',on); if(!on) return; const U=SX.hud;
  $('sxTitle').textContent=U.title||''; $('sxMain').textContent=U.main||''; $('sxSub').textContent=U.sub||''; $('sxHint').textContent=U.hint||''; $('sxView').textContent=SX.view?'Vista: 2':'Vista: 1';
  const btn=(id,o)=>{ const b=$(id); if(!o){ b.hidden=true; return; } b.hidden=false; b.textContent=o.t||''; b.classList.toggle('on',!!o.on); };
  btn('sxB',U.B); btn('sxC',U.C); const A=U.A, aw=$('sxAW'); aw.style.visibility=A?'':'hidden'; if(A){ $('sxAT').textContent=A.t||''; $('sxAS').textContent=A.s||''; const a=$('sxA'); a.classList.toggle('off',!!A.off); a.classList.toggle('go',!!A.go); }
  $('sxBtns').style.visibility=SX.ph==='end'?'hidden':''; const M=U.meter, me=$('sxMeter'); me.hidden=!M;
  if(M){ $('sxMeterL').textContent=M.l||''; const f=$('sxMeterF'); f.style.width=Math.round(clamp(M.f,0,1)*100)+'%'; f.style.background=M.c||'#2e8b3d'; const k=$('sxMeterK'); k.style.display=M.k!==undefined?'block':'none'; if(M.k!==undefined) k.style.left=Math.round(clamp(M.k,0,1)*100)+'%'; }
  const c=2*Math.PI*48, p=clamp(U.ring||0,0,1), rf=$('sxRingFill'); rf.setAttribute('stroke-dasharray',(c*p)+' '+c); rf.setAttribute('stroke',U.ringC||(p>0.9?'#d6442a':'#255d3c')); }
function sxBtn(b,down){ if(!SX.on||SX.ph==='end') return; if(SX.k==='cricket') ckBtn(b,down); else atBtn(b,down); }
function sxKey(e,down){ const c=e.code; let b=null;
  if(c==='Space'||c==='KeyJ'||c==='Enter'||c==='KeyX') b='A'; else if(c==='KeyK'||c==='KeyZ') b='B'; else if(c==='KeyL'||c==='KeyC') b='C';
  else if(/^run|swim/.test(SX.k)&&(c==='ArrowLeft'||c==='ArrowRight')) b=c==='ArrowLeft'?'B':'A';
  if(b){ if(!e.repeat) sxBtn(b,down); e.preventDefault(); return true; } if(down&&c==='KeyV'){ sxViewT(); return true; } if(down&&c==='Escape'){ sxExit(); return true; } return false; }
function sxGamepad(g){ if(g.down(GPB.A)) sxBtn('A',true); if(g.up(GPB.A)) sxBtn('A',false); if(g.down(GPB.X)) sxBtn('B',true); if(g.up(GPB.X)) sxBtn('B',false);
  if(g.down(GPB.RB)||g.down(GPB.LB)) sxBtn(g.down(GPB.RB)?'A':'B',true); if(g.up(GPB.RB)) sxBtn('A',false); if(g.up(GPB.LB)) sxBtn('B',false);
  if(g.down(GPB.RT)) sxBtn('C',true); if(g.up(GPB.RT)) sxBtn('C',false); if(g.down(GPB.Y)) sxViewT(); if(g.down(GPB.B)) sxExit(); }
function sxEndCard(html,btns){ const el=$('sxEnd'); if(!el) return; let h=html+'<div class="row">';
  const D=HS.day; if(SX.opt.day&&D&&D.i<HS_DAY.length) btns=[['sxNext','Siguiente prueba: '+SX_EV[HS_DAY[D.i]].n,'primary',()=>{ el.hidden=true; hsDayNext(); }]].concat(btns.filter(b=>b[0]!=='sxAgain'));
  for(const b of btns) h+='<button class="btn '+(b[2]||'small')+'" id="'+b[0]+'">'+b[1]+'</button>'; h+='<button class="btn small" id="sxEndSheet">'+'Más deportes'+'</button><button class="btn small" id="sxEndOut">'+'Salir'+'</button></div>';
  el.innerHTML=h; el.hidden=false; for(const b of btns) $(b[0]).onclick=b[3]; const k=SX.k;
  $('sxEndSheet').onclick=()=>{ el.hidden=true; sxEnd(); if(/^swim/.test(k)) sxOutOfPool(); sxSheet(); }; $('sxEndOut').onclick=()=>{ el.hidden=true; sxEnd(); if(/^swim/.test(k)) sxOutOfPool(); }; }
// a line about the day after an event, for the end card
function hsDayHTML(r){ if(!r||!r.dayLine) return ''; const D=HS.day; if(r.dayLine==='end'){ const w=(D.win||[]).map(i=>hsDot(i)+hsH(i).n).join(' y ');
  return '<h3>'+'Día de deportes: ¡terminado!'+'</h3>'+hsDayTable(D)+'<p class="note">'+(D.win&&D.win.includes(HS.me)?`¡Gana tu casa, ${hsH(HS.me).n}! Copa de las casas y +30 monedas.`:`Gana ${w}. Tu casa, ${hsH(HS.me).n}, lo intentará en el próximo.`)+'</p>'; }
  return '<p class="note">'+`Día de deportes: prueba ${D.i} de ${HS_DAY.length} hecha.`+'</p>'+hsDayTable(D); }

/* ---------- the action button near the places ---------- */
function sxActNear(){ if(!WP.s6||!SX.ok||SX.on||EP.on||S.mode!=='walk') return null; const F=SX.TF;
  if(F){ const q=sxTL(F,P.x,P.z); if(q[0]>F.S/2-F.sp-4&&q[0]<F.S/2+F.R+F.n*F.lw+1&&Math.abs(q[1])<F.R+F.n*F.lw+1) return {k:'sxgo',label:'🏃 Atletismo',ref:'atletismo'}; }
  const PF=SX.PF; if(PF){ const q=sxTL(PF,P.x,P.z); if(Math.abs(q[0]-PF.L/4)<3&&Math.abs(q[1]-SX.doorV*(PF.W/2+1.2))<2.4) return {k:'sxgo',label:'🏊 Entrar en la piscina',ref:'natacion'}; }
  for(const G of SX.CG) if(Math.hypot(P.x-G.c[0],P.z-G.c[1])<14) return {k:'sxgo',label:'🏏 Jugar al críquet',ref:'criquet'};
  const s=epStartNear(); if(s) return {k:'sxgo',label:'⛰️ '+epTitle()+': '+'la salida',ref:'epic'}; return null; }
function sxDo(k,ref){ if(k==='sxgo') sxSheet(ref); }
function sxGoTo(where){ if(!sxCanStart()){ toast('Más deportes','Termina antes lo que estás haciendo'); return; } sxHideSheets();
  fadeTo(()=>{ tqLeaveOthers(); let p=null, look=null; if(where==='atletismo'&&SX.TF){ const F=SX.TF; p=sxTW(F,F.S/2+2,F.R+F.n*F.lw+3); look=sxTW(F,0,F.R); }
    else if(where==='natacion'&&SX.PF){ const F=SX.PF; p=sxTW(F,F.L/4,SX.doorV*(F.W/2+2.5)); look=sxTW(F,F.L/4,0); }
    else if(where==='criquet'&&SX.CG.length){ const G=SX.CG[ckGround()]; p=[G.c[0]-G.F.vx*8,G.c[1]-G.F.vz*8]; look=G.c; }
    else if(where==='epic'){ const s=epStartXZ(); if(s){ p=s[0]; look=s[1]; } }
    if(!p) return; P.x=p[0]; P.z=p[1]; P.y=W.terrain(p[0],p[1])+0.1; P.vx=P.vy=P.vz=0; P.onGround=true; P.yaw=Math.atan2(look[1]-p[1],look[0]-p[0]); camS.yaw=P.yaw; setMode('walk'); if(rig) rig.root.visible=true; }); }

/* ---------- the sheet ---------- */
const SX_TABS=[['criquet','🏏 Críquet'],['atletismo','🏃 Atletismo'],['natacion','🏊 Natación'],['epic','⛰️ The Epic'],['casas','🏆 Casas'],['como','❓ Cómo se juega']];
function sxOpt(id,lab,vals,cur){ return '<div class="tqopt"><span>'+lab+'</span>'+vals.map(v=>'<button class="btn small'+(v[0]===cur?' on':'')+'" data-sx'+id+'="'+v[0]+'">'+v[1]+'</button>').join('')+'</div>'; }
function sxRoom(){ return !!(MP.code&&MP.peers&&MP.peers.size); }
function sxRecTxt(k){ const r=HS.rec[k]; if(r===undefined) return 'sin récord todavía'; return SX_EV[k].u==='m'?fmtM(r):fmtSecs(r); }
// numbers: a decimal comma in Spanish, a point in English; and the place in a race (1.º, or 1st in English)
function sxDec(x,d){ const t=(+x).toFixed(d); return VG_EN?t:t.replace('.',','); }
function sxOrd(n){ if(!VG_EN) return n+'.º'; const a=n%10, b=n%100; return n+(a===1&&b!==11?'st':a===2&&b!==12?'nd':a===3&&b!==13?'rd':'th'); }
function fmtSecs(s){ if(!Number.isFinite(s)) return '–'; if(s>=60){ const m=Math.floor(s/60), r=s-m*60; return m+':'+(r<10?'0':'')+sxDec(r,1); } return sxDec(s,2)+' s'; }
function fmtM(m){ return Number.isFinite(m)?sxDec(m,2)+' m':'–'; }
function sxHouseHTML(){ return '<div class="tqopt"><span>'+'Tu casa'+'</span>'+HS_DEF.map((h,i)=>'<button class="btn small'+(i===HS.me?' on':'')+'" data-sxh="'+i+'">'+hsDot(i)+h.n+'</button>').join('')+'</div>'; }
function sxTabHTML(T){ const room=sxRoom();
  if(T==='criquet') return ckSheetHTML(room);
  if(T==='atletismo'){ if(!SX.TF) return '<p>No hay pista en este mundo.</p>'; let h='<p>'+'Pista de hierba de 200 m con 6 calles pintada en el campo del colegio, como en los días de deportes de verano, con la recta de 100 m, el foso de salto de longitud y la zona de lanzamiento.'+'</p>'+sxHouseHTML();
    h+='<table><tr><th>'+'Prueba'+'</th><th>'+'Tu récord'+'</th><th></th></tr>'+['run100','run200','jump','throw'].map(k=>'<tr><td>'+SX_EV[k].ic+' '+SX_EV[k].n+'</td><td>'+sxRecTxt(k)+'</td><td><button class="btn small primary" data-sxgo="'+k+'">'+'Jugar'+'</button>'+(room&&/^run/.test(k)?' <button class="btn small" data-sxinv="'+k+'">'+'Con la sala'+'</button>':'')+'</td></tr>').join('')+'</table>';
    h+=sxOpt('auto','Ayuda',[['0','No'],['1','Correr solo']],ATL.auto?'1':'0')+atLobbyHTML()+'<div class="row"><button class="btn small" id="sxGoTrack">'+'Ir a la pista'+'</button></div>'+atRulesHTML('run'); return h; }
  if(T==='natacion'){ if(!SX.PF) return '<p>No hay piscina en este mundo.</p>'; let h='<p>'+`La piscina cubierta del colegio: ${sxDec(SX.PF.pl,1)} m y 4 calles. Carreras de 2 o 4 largos, en crol, braza o espalda.`+'</p>'+sxHouseHTML();
    h+=sxOpt('st','Estilo',[['crol','Crol'],['braza','Braza'],['espalda','Espalda']],ATL.style);
    h+='<table><tr><th>'+'Prueba'+'</th><th>'+'Tu récord'+'</th><th></th></tr>'+['swim2','swim4'].map(k=>'<tr><td>'+SX_EV[k].ic+' '+SX_EV[k].n+'</td><td>'+sxRecTxt(k)+'</td><td><button class="btn small primary" data-sxgo="'+k+'">'+'Nadar'+'</button>'+(room?' <button class="btn small" data-sxinv="'+k+'">'+'Con la sala'+'</button>':'')+'</td></tr>').join('')+'</table>';
    h+=atLobbyHTML()+'<div class="row"><button class="btn small" id="sxGoPool">'+'Ir a la piscina'+'</button></div>'+atRulesHTML('swim'); return h; }
  if(T==='epic') return epSheetHTML(room);
  if(T==='casas'){ let h='<p>'+'Cuatro casas inventadas con nombres del valle. Cada prueba da puntos a la casa de cada participante: 8 al primero, 6 al segundo, 5, 4, 3, 2 y 1. Ganar un partido de críquet o de un deporte de equipo da 8 a tu casa (4 un empate y 2 jugar).'+'</p>'+sxHouseHTML();
    h+='<h3>'+'Copa de la temporada'+'</h3>'+hsDayTable({pts:HS.pts})+'<p class="note">'+`Copas ganadas por tu casa en días de deportes: ${HS.cups}.`+' <button class="btn small" id="sxReset">'+'Empezar otra temporada'+'</button></p>';
    const D=SX.TF?HS.day:null; if(SX.TF) h+='<h3>'+'Día de deportes'+'</h3><p>'+'Cinco pruebas seguidas: 100 metros, salto de longitud, 200 metros, lanzamiento de pelota y natación (2 largos). Gana la casa con más puntos al final; si es la tuya, Copa de las casas.'+'</p>';
    if(D&&D.i<HS_DAY.length) h+='<p class="note">'+`En marcha: prueba ${D.i+1} de ${HS_DAY.length}, ${SX_EV[HS_DAY[D.i]].n}.`+'</p>'+hsDayTable(D)+'<div class="row"><button class="btn primary" id="sxDayGo">'+'Seguir: '+SX_EV[HS_DAY[D.i]].n+'</button><button class="btn small" id="sxDayNew">'+'Empezar otro'+'</button></div>';
    else if(SX.TF) h+=(D&&D.win?'<p class="note">'+'El último día de deportes:'+'</p>'+hsDayTable(D):'')+'<div class="row"><button class="btn primary" id="sxDayNew">'+'Empezar el día de deportes'+'</button></div>';
    h+='<h3>'+'Las casas'+'</h3><ul>'+HS_DEF.map((x,i)=>'<li>'+hsDot(i)+'<b>'+x.n+'</b>: '+x.d+'.</li>').join('')+'</ul>'; return h; }
  return sxHowHTML(); }
// S7: only the tabs of what this zone has (Sedbergh: the Wilson Run and the houses)
function sxTabs(){ return SX_TABS.filter(t=>t[0]==='criquet'?SX.CG.length:t[0]==='atletismo'?!!SX.TF:t[0]==='natacion'?!!SX.PF:t[0]==='epic'?!!epMain():true).map(t=>t[0]==='epic'?[t[0],'⛰️ '+epTitle()]:t); }
function sxSheet(tab){ if(!WP.s6) return; closeModal(); if(tab) SX.tab=tab; const TS=sxTabs(); if(!TS.some(t=>t[0]===SX.tab)) SX.tab=TS[0][0]; const T=SX.tab, B=$('sxBody');
  let h='<h2>'+'Más deportes'+'</h2><div class="tabs">'+TS.map(t=>'<button data-sxt="'+t[0]+'" class="'+(T===t[0]?'on':'')+'">'+t[1]+'</button>').join('')+'</div>'+sxTabHTML(T);
  h+='<div class="row" style="margin-top:12px"><button class="btn small" id="sxClose">'+'Cerrar'+'</button></div>'; B.innerHTML=h; $('sxSheet').hidden=false; $('sxSheet').scrollTop=0;
  B.querySelectorAll('[data-sxt]').forEach(b=>b.onclick=()=>sxSheet(b.dataset.sxt)); $('sxClose').onclick=()=>{ $('sxSheet').hidden=true; };
  const on=(sel,f)=>B.querySelectorAll('['+sel+']').forEach(b=>b.onclick=()=>f(b.getAttribute(sel)));
  on('data-sxh',v=>{ HS.me=+v; hsSave(); sxSheet(T); }); on('data-sxgo',v=>sxStart(v,{})); on('data-sxinv',v=>atInvite(v)); on('data-sxauto',v=>{ ATL.auto=v==='1'; atSave(); sxSheet(T); });
  on('data-sxst',v=>{ ATL.style=v; atSave(); sxSheet(T); }); ckSheetWire(B,T); epSheetWire(B,T);
  const w=(id,f)=>{ const b=$(id); if(b) b.onclick=f; }; w('sxGoTrack',()=>sxGoTo('atletismo')); w('sxGoPool',()=>sxGoTo('natacion'));
  w('sxDayGo',()=>hsDayNext()); w('sxDayNew',()=>hsDayStart()); w('sxReset',()=>{ if(!SX.rs){ SX.rs=1; toast('¿Otra temporada?','Toca otra vez para poner la tabla a cero'); setTimeout(()=>SX.rs=0,3000); return; } HS.pts=[0,0,0,0]; hsSave(); sxSheet(T); });
  w('sxNowB',()=>{ if(SX.lobby) SX.lobby.go=Date.now(); $('sxSheet').hidden=true; }); }
function sxHowHTML(){ if(WP.s6&&WP.s6.how) return WP.s6.how; return '<h3>Cómo se juega</h3><ul><li><b>Críquet</b>: <b>Batear</b> en el momento justo, cuando la pelota llega al bate (antes la mandas a tu izquierda, tarde a tu derecha; el joystick también apunta). <b>Alto</b> la levanta: seis si pasa la cuerda sin botar, pero te la pueden cazar. <b>Correr</b> hace una carrera entre los palos. Al lanzar, el joystick mueve la marca del bote y <b>Lanzar</b>, mantenido, elige la velocidad.</li>'+
  '<li><b>Carreras</b> (atletismo y natación): espera al «¡Ya!» y toca <b>Izq.</b> y <b>Dcha.</b> por turnos, cuanto más rápido mejor (alternar corre más que tocar siempre el mismo). En la piscina, toca <b>Volteo</b> al llegar a la pared. Si sales antes del «¡Ya!» es salida nula.</li>'+
  '<li><b>Salto y lanzamiento</b>: coge carrerilla tocando, pulsa <b>Saltar</b> (o <b>Lanzar</b>) antes de la tabla blanca, mantén para subir el ángulo y suelta en la raya: el mejor está entre 20 y 25° en el salto y cerca de 40° en el lanzamiento. Tres intentos; vale el mejor.</li>'+
  '<li><b>The Epic</b>: se corre a pie de verdad por los caminos, con el joystick y Esprint. Esprintar y subir cuestas gastan resistencia (la barra); en los puestos de agua la recuperas. Sigue la línea amarilla y pasa por los controles.</li>'+
  '<li><b>Teclado</b>: Espacio o J el botón grande, K o Z el segundo, L el tercero; en las carreras, ← y → por turnos; V vista, Esc salir. <b>Mando</b>: ✕ el grande, □ el segundo, R2 el tercero (L1 y R1 también para correr), △ vista, ○ salir.</li></ul>'+
  '<h3>Cómo se lee la pantalla</h3><ul><li><b>Arriba</b>: la prueba, el marcador o el tiempo y, debajo, la casa o la tirada. La barra del medio es la velocidad, la resistencia o el ángulo, según la prueba; la raya negra marca lo bueno.</li><li><b>Abajo</b>: lo que toca hacer ahora. En el mapa: la pista (blanco), la piscina (azul), los campos de críquet (verde) y la línea de The Epic (amarillo).</li><li><b>Colores de las casas</b>: '+HS_DEF.map((x,i)=>hsDot(i)+x.n).join(', ')+'. Tú vas con el de tu casa.</li></ul>'+
  '<h3>Glosario</h3><dl class="gloss">'+sxGlossHTML()+'</dl>'; }

/* ---------- map, legend, guide and glossary ---------- */
function sxDrawMap(g,m2c,s,big){ if(!WP.s6||!SX.ok) return; g.save(); const lab=(x,z,t)=>{ if(!big) return; const c=m2c(x,z); g.fillStyle='#16231b'; g.font='800 '+(6*s)+'px system-ui, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,c[0],c[1]); };
  const F=SX.TF; if(F){ g.strokeStyle='#ffffff'; g.lineWidth=(big?2:1.3)*s; for(const r of [F.R,F.R+F.n*F.lw]){ g.beginPath(); for(let i=0;i<=48;i++){ const q=sxLaneUV({S:F.S,R:r-0.3,lw:F.lw},1,i/48*(2*F.S+2*Math.PI*r)), w=sxTW(F,q[0],q[1]), c=m2c(w[0],w[1]); i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]); } g.stroke(); } lab(F.cx,F.cz,'🏃 Pista'); }
  const P2=SX.PF; if(P2){ const cs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>m2c(...sxTW(P2,q[0]*P2.L/2,q[1]*P2.W/2))); g.fillStyle='#2a8fc4'; g.strokeStyle='#ffffff'; g.lineWidth=1*s; g.beginPath(); cs.forEach((c,i)=>i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1])); g.closePath(); g.fill(); g.stroke(); lab(P2.cx,P2.cz-10,'🏊'); }
  for(const G of SX.CG){ const c=m2c(G.c[0],G.c[1]), c2=m2c(G.c[0]+G.r,G.c[1]); g.strokeStyle='#2e8b3d'; g.lineWidth=(big?1.6:1)*s; g.beginPath(); g.arc(c[0],c[1],Math.abs(c2[0]-c[0]),0,7); g.stroke(); lab(G.c[0],G.c[1],'🏏'); }
  epDrawMap(g,m2c,s,big); g.restore(); }
function sxLegend(){ if(!WP.s6||!SX.ok) return ''; return (SX.TF?'<div><i style="background:#fff;border:2px solid #9aa1a8;border-radius:40%"></i>Pista de atletismo; azul, la piscina; círculo verde, los campos de críquet</div>':'')+epLegend(); }
function sxGuideHTML(){ if(!WP.s6) return ''; if(WP.s6.guide) return WP.s6.guide; return '<li><b>Más deportes</b> (botón <b>Más deportes</b> del inicio o del menú, o el botón de acción en la pista, la piscina o los campos): críquet contra un colegio inventado, atletismo (100 y 200 metros, salto de longitud y lanzamiento de pelota) en la pista de hierba del colegio, natación en su piscina cubierta, The Epic (la carrera de 7 millas por los montes) y el torneo entre casas, con su día de deportes, monedas y trofeos.</li>'; }
function sxGlossHTML(){ const T=sxTabs().map(t=>t[0]); return '<dt>Casa</dt><dd>En los colegios británicos, cada alumno es de una casa, y las casas compiten entre ellas todo el año. En el juego hay cuatro inventadas: '+HS_DEF.map(x=>x.n).join(', ')+(SX.TF?'.</dd><dt>Día de deportes</dt><dd>El <i>Sports Day</i>: un día de pruebas de atletismo (y aquí también natación) en el que suman puntos las casas.</dd>':'.</dd>')+
  (T.includes('criquet')?'<dt>Wicket</dt><dd>Los tres palos (<i>stumps</i>) con dos travesaños encima (<i>bails</i>) a cada lado del pitch; también se llama así a cada eliminación.</dd><dt>Pitch</dt><dd>La franja de 20 m de hierba muy corta en el medio del campo de críquet, entre los dos wickets.</dd><dt>Over</dt><dd>Seis lanzamientos seguidos del mismo lanzador.</dd><dt>Carrera (críquet)</dt><dd>Cada vez que los dos bateadores cambian de lado corriendo: un punto.</dd><dt>Cuatro y seis</dt><dd>Si la pelota pasa la cuerda del borde rodando o tras botar, 4 carreras; si la pasa por el aire, 6.</dd><dt>Bowled</dt><dd>Eliminado porque la pelota da en los palos.</dd><dt>Cazado</dt><dd>Eliminado porque un rival coge la pelota bateada antes de que bote.</dd><dt>Run out</dt><dd>Eliminado porque la pelota llega a los palos antes que el bateador que corre hacia ellos.</dd>':'')+
  (T.includes('atletismo')||T.includes('natacion')?'<dt>Calle</dt><dd>Cada una de las franjas de la pista (o de la piscina) por las que va un solo corredor o nadador.</dd><dt>Escalonada</dt><dd>En los 200 metros, las calles de fuera salen más adelantadas porque su curva es más larga; todos corren lo mismo.</dd><dt>Salida nula</dt><dd>Salir antes del «¡Ya!».</dd><dt>Tabla de batida</dt><dd>La tabla blanca desde la que se salta: pisar más allá es nulo.</dd><dt>Volteo</dt><dd>El giro bajo el agua al llegar a la pared de la piscina para empezar el largo siguiente.</dd><dt>Largo</dt><dd>Un recorrido de la piscina de un lado al otro.</dd>':'')+
  (T.includes('epic')?'<dt>The Epic</dt><dd>La carrera de 7 millas por los montes que corren los de Year 7 y Year 8 de Sedbergh Prep, antesala de la Wilson Run de Sedbergh. En el juego, un recorrido de 11,4 km por los caminos de verdad, del colegio a los fells y vuelta.</dd><dt>Fell</dt><dd>Monte de pasto y brezo del norte de Inglaterra; el fell running es correr por ellos.</dd><dt>Resistencia</dt><dd>La barra de The Epic: baja al esprintar y al subir, y sube andando, bajando y en los puestos de agua.</dd>':''); }
{ const m=$('mSports'); if(m){ m.hidden=!WP.s6; m.onclick=()=>{ saveName(); ensureAudio(); sxSheet(); }; } }
{ const a=$('sxA'); if(a){ const hook=(id,b)=>{ const el=$(id); el.addEventListener('pointerdown',e=>{ e.preventDefault(); try{ el.setPointerCapture(e.pointerId); }catch(x){} sxBtn(b,true); }); el.addEventListener('pointerup',e=>{ e.preventDefault(); sxBtn(b,false); }); el.addEventListener('pointercancel',()=>sxBtn(b,false)); };
    hook('sxA','A'); hook('sxB','B'); hook('sxC','C'); $('sxView').onclick=sxViewT; $('sxExit').onclick=()=>sxExit(); } }
