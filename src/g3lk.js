/* ===== g3lk.js: the lake (S8, Windermere: WP.lake and course.json lake). Wooden piers you walk on; rowing boats, motor
   launches held to the lake's 10 mph limit and windsurf boards (the craft of g3s.js, plus the rowing boat 'row'); the lake
   steamer, which sails from Bowness pier round the island and back; the car ferry, which shuttles across the lake on a
   fixed timetable (the same for everybody: it comes from the clock); both carry you on their deck ('deck' mode: you walk
   in the boat's own frame, u along it and v across); and the regatta round the island (gates of buoys, clock, medals and
   records). In the other zones and worlds nothing of this exists. ===== */
var LK={toff:0,ok:false,D:null,L:0,cr:null,fy:null,on:'',u:0,v:0,yl:0,veh:null,vu:0,vyaw:0,from:'',off:0,said:{},race:null,st:{cr:0,fy:0,rec:{}},horn:0,bob:0,hudK:''};
const LK_MPH=4.47, LK_CRV=11, LK_CRA=0.45, LK_FYD=25, LK_FYC=60, LK_FYH=16, LK_RAMP=3.2, LK_CRY=1.65, LK_FYY=1.15, LK_WAIT=20000;
WCR.row={n:'Barca de remos',act:'Coger una barca de remos',max:2.5,acc:1.2,brake:2.4,turn:0.75,cam:7.2,ch:2.2,len:1.9,eng:0,oar:true};
TRO.push({id:'regata',n:'Regata del lago',how:'Termina la regata de la bahía de Bowness (Windermere), en barca, lancha o windsurf.',m:'s',c:25,w:'lago'},
  {id:'regataoro',n:'Oro en el lago',how:'Medalla de oro en la regata del lago.',m:'g',c:40,w:'lago'},
  {id:'marinero',n:'Marinero de Windermere',how:'Da la vuelta entera en el barco del lago y cruza el lago en el ferry.',m:'b',c:15,w:'lago'});
function lkLoad(){ try{ const o=JSON.parse(store.get('vg_lk')||'null'); if(o&&typeof o==='object'){ LK.st.cr=o.cr|0; LK.st.fy=o.fy|0; if(o.rec&&typeof o.rec==='object') LK.st.rec=o.rec; } }catch(e){} }
function lkSave(){ store.set('vg_lk',JSON.stringify(LK.st)); }
function lkMat(c,o){ return new THREE.MeshLambertMaterial(Object.assign({color:Cc(c)},o||{})); }
function lkW(B,u,v){ const c=Math.cos(B.yaw), s=Math.sin(B.yaw); return [B.x+u*c-v*s,B.z+u*s+v*c]; }
function lkLoc(B,x,z){ const c=Math.cos(B.yaw), s=Math.sin(B.yaw), dx=x-B.x, dz=z-B.z; return [dx*c+dz*s,-dx*s+dz*c]; }
function lkIsle(){ return (LK.D&&LK.D.isle&&LK.D.isle.n)||'la isla'; }
function lkNow(){ return Date.now()+LK.toff; }   // the shared clock (tests move it with LK.toff)
function lkMS(sec){ sec=Math.max(0,Math.ceil(sec)); return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'); }
// a mesh built with GB in a boat's own frame, taken out of the scene and hung from the boat's group
function lkPut(G,gb,mat,sh){ const m=gb.mesh(mat,sh); if(m){ scene.remove(m); G.add(m); } return m; }
// an outline (u, v) extruded upwards from y0 to y1
function lkExtrude(pts,y0,y1){ const sh=new THREE.Shape(); pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1])); const g=new THREE.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false}); g.rotateX(Math.PI/2); g.translate(0,y1,0); return g; }

/* ---------- the piers of Bowness: wooden decks on posts, walkable (platforms) ---------- */
function lkPiers(){ const gD=new GB(false), gP=new GB(false), y=LK.L+0.95;
  for(const p of LK.D.piers||[]){ const w=p.w||3;
    for(let i=0;i+1<p.p.length;i++){ const a=p.p[i], b=p.p[i+1], dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz); if(l<0.5) continue; const an=Math.atan2(dz,dx), cx=(a[0]+b[0])/2, cz=(a[1]+b[1])/2;
      gD.box(cx,y-0.24,cz,l+0.4,0.24,w,an); addPlat(cx,cz,an,l+0.4,w,y,0.4);
      const ux=dx/l, uz=dz/l, px=-uz, pz=ux; for(let s=0;s<=l;s+=4){ const x=a[0]+ux*s, z=a[1]+uz*s; for(const k of [-1,1]){ const qx=x+px*k*(w/2-0.2), qz=z+pz*k*(w/2-0.2), g=W.terrain(qx,qz); if(g>y-0.4) continue; gP.box(qx,g,qz,0.26,y-0.24-g,0.26,an); } } } }
  gD.mesh(lkMat('#8a6f52'),true); gP.mesh(lkMat('#4b3b2c'),false); }

/* ---------- the craft: rowing boats, launches and windsurf boards at Bowness ---------- */
function lkRowMesh(col){ const g=new THREE.Group(); const O=[[-1.75,-0.56],[0.9,-0.7],[1.55,-0.45],[1.98,0],[1.55,0.45],[0.9,0.7],[-1.75,0.56]], I=O.map(p=>[p[0]*0.93-0.04,p[1]*0.84]);
  const ring=(o,i,y0,y1)=>{ const sh=new THREE.Shape(); o.forEach((p,k)=>k?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1])); const h=new THREE.Path(); i.slice().reverse().forEach((p,k)=>k?h.lineTo(p[0],p[1]):h.moveTo(p[0],p[1])); sh.holes.push(h);
    const geo=new THREE.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false}); geo.rotateX(Math.PI/2); geo.translate(0,y1,0); return geo; };
  const add=(geo,c,sh)=>{ const m=new THREE.Mesh(geo,lkMat(c)); m.castShadow=sh!==false; g.add(m); return m; };
  add(ring(O,I,-0.12,0.42),col); add(ring(O.map(p=>[p[0]*1.01,p[1]*1.04]),O,0.36,0.47),'#e8dcc2');
  add(lkExtrude(I,-0.02,0.06),'#8c6b48',false);
  for(const u of [-1.25,0.05,1.05]){ const t=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.05,u>0.6?0.9:1.08),lkMat('#c9a77a')); t.position.set(u,0.3,0); g.add(t); }
  const oars=[]; for(const sd of [-1,1]){ const piv=new THREE.Group(); piv.position.set(0.05,0.5,sd*0.68); const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,2.7,6),lkMat('#d9c39a')); sh.rotation.x=Math.PI/2; sh.position.z=sd*0.85; piv.add(sh);
    const bl=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.025,0.62),lkMat('#d9c39a')); bl.position.z=sd*1.95; piv.add(bl); g.add(piv); oars.push(piv); }
  g.userData.oars=oars; g.userData.ph=0; return g; }
function lkCraft(){ const B=LK.D.boats||{}; let n=JET.list.length;
  const add=(type,col,s)=>{ const x=s[0], z=s[1], yaw=s[2]||0; const g=type==='row'?lkRowMesh(col):type==='boat'?makeBoat(col):makeWindsurf(col); scene.add(g);
    const J={g,i:n++,type,col,x,z,y:LK.L+0.04,yaw,v:0,pitch:0,roll:0,home:[x,z,yaw]}; J.h0=[x,z]; JET.list.push(J); jetPlace(J,0); };
  (B.row||[]).forEach((s,k)=>add('row',['#2f6b3a','#2a5f86','#a8473a','#6b5a3a','#2f6b3a','#2a5f86'][k%6],s));
  (B.boat||[]).forEach((s,k)=>add('boat',['#2a6f87','#d6442a','#2f6b3a'][k%3],s));
  (B.wind||[]).forEach((s,k)=>add('wind',['#e8742c','#8b6fd6'][k%2],s)); }
// rowing: the oars sweep and dip with the stroke; the rower sits on the middle seat facing the stern and swings with it
function lkOars(J,dt,pull){ const O=J.g.userData.oars; if(!O) return; const ud=J.g.userData;
  if(pull>0.05){ ud.ph=(ud.ph+dt*(2.1+pull*2.4))%(Math.PI*2); ud.rest=0; } else ud.rest=Math.min(1,(ud.rest||0)+dt*1.5);
  const k=1-(ud.rest||0), sw=0.55*Math.cos(ud.ph)*k, dip=(0.17*Math.sin(ud.ph))*k-0.06*(1-k);
  O.forEach((o,i)=>{ const sd=i?1:-1; o.rotation.set(sd*dip,sd*sw,0); }); }
function lkRowPose(R,J,T){ poseRig(R,'drive',T,0); const c=Math.cos(J.yaw), s=Math.sin(J.yaw), ud=J.g.userData, k=1-(ud.rest||0);
  R.root.rotation.order='YXZ'; R.root.rotation.set(0,-(J.yaw+Math.PI),(-0.04-0.24*Math.cos(ud.ph||0))*k); R.root.position.set(J.x-c*0.05,J.y-0.27,J.z-s*0.05); }
// getting off: onto a pier or the shore when there is one at hand, else into the water (dismountJet)
function lkDismount(J){ if(!LK.ok) return false; const c=Math.cos(J.yaw), s=Math.sin(J.yaw);
  for(const p of platsNear(J.x,J.z).concat(platsNear(J.x+3,J.z),platsNear(J.x-3,J.z),platsNear(J.x,J.z+3),platsNear(J.x,J.z-3))){ if(p.top<LK.L+0.4||p.top>LK.L+2) continue;
    for(const d of [1.6,2.4,3.2,4.2]) for(const sd of [1,-1]){ const x=J.x-s*d*sd, z=J.z+c*d*sd; if(insidePlat(p,x,z,-0.3)){ P.x=x; P.z=z; P.y=p.top; P.swim=false; return true; } } }
  for(const d of [1.5,2.5,3.5,4.5,6,8,10]) for(const a of [Math.PI/2,-Math.PI/2,0,Math.PI,Math.PI*0.75,-Math.PI*0.75]){ const x=J.x+Math.cos(J.yaw+a)*d, z=J.z+Math.sin(J.yaw+a)*d; if(W.terrain(x,z)>W.waterLevel(x,z)+0.12&&!bldAt(x,z,0.4)){ P.x=x; P.z=z; P.y=W.terrain(x,z); P.swim=false; return true; } }
  return false; }

/* ---------- the lake steamer: from Bowness pier round the island and back ---------- */
function lkSteamerMesh(){ const G=new THREE.Group(); const navy='#1f3550', wht='#f2efe6', wood='#a88a63';
  const hull=[[-15,-3.6],[9,-3.6],[13,-2.8],[17,0],[13,2.8],[9,3.6],[-15,3.6],[-16.3,2.3],[-16.7,0],[-16.3,-2.3]];
  const add=(geo,c)=>{ const m=new THREE.Mesh(geo,lkMat(c)); m.castShadow=true; m.receiveShadow=true; G.add(m); return m; };
  add(lkExtrude(hull,-1.0,1.05),navy); add(lkExtrude(hull.map(p=>[p[0]*1.004,p[1]*1.01]),1.05,1.5),wht); add(lkExtrude(hull.map(p=>[p[0]*0.99,p[1]*0.97]),1.5,1.6),wood);
  const gb=new GB(false), gw=new GB(false), gr=new GB(false), gk=new GB(false);
  gb.box(-2.2,1.6,0,19.6,2.45,4.6,0); gw.box(-2.2,2.5,0,19.7,0.85,4.66,0);   // the saloon and its windows
  gb.box(-2.2,4.05,0,20.4,0.14,5.4,0);                                     // the top deck
  gb.box(6.2,4.2,0,3.0,2.0,3.8,0); gw.box(6.2,5.05,0,3.06,0.8,3.86,0);       // the wheelhouse
  for(let i=0;i<hull.length;i++){ const a=hull[i], b=hull[(i+1)%hull.length], l=Math.hypot(b[0]-a[0],b[1]-a[1]), an=Math.atan2(b[1]-a[1],b[0]-a[0]); gr.box((a[0]+b[0])/2*0.985,2.5,(a[1]+b[1])/2*0.96,l,0.07,0.07,an); for(let s=0;s<l;s+=1.6) gr.box(a[0]*0.985+(b[0]-a[0])*s/l,1.6,(a[1]*0.96+(b[1]-a[1])*s/l),0.05,0.9,0.05,0); }
  for(const sd of [-1,1]){ gr.box(-2.2,5.0,sd*2.65,20.4,0.06,0.06,0); for(let u=-12;u<=8;u+=1.8) gr.box(u,4.19,sd*2.65,0.05,0.85,0.05,0); }
  for(const u of [-14.2,11.2]) for(const sd of [-1,1]) gk.box(u,1.6,sd*1.2,0.5,0.45,1.6,0); for(const u of [-9,-5,-1,3]) for(const sd of [-1,1]) gk.box(u,4.19,sd*1.4,1.2,0.45,0.45,0);
  lkPut(G,gb,lkMat(wht)); lkPut(G,gw,lkMat('#2d3a46')); lkPut(G,gr,lkMat('#e8e4da'),false); lkPut(G,gk,lkMat('#7a5a3a'));
  const fun=add(new THREE.CylinderGeometry(0.7,0.75,3.0,14),'#e6d7a8'); fun.position.set(1.2,5.65,0); const top=add(new THREE.CylinderGeometry(0.72,0.72,0.7,14),'#1d1d1d'); top.position.set(1.2,7.45,0);
  const mast=add(new THREE.CylinderGeometry(0.05,0.06,4.5,6),'#e8e4da'); mast.position.set(-15.4,3.8,0); const fl=add(new THREE.BoxGeometry(0.9,0.55,0.02),'#2a5f86'); fl.position.set(-15.85,5.7,0);
  for(const [u,sd] of [[-7,1],[2,-1]]){ const r=add(new THREE.TorusGeometry(0.32,0.08,6,14),'#ef7f22'); r.position.set(u,3.1,sd*2.34); }
  return G; }
// the steamer's path: from the berth out round the island and back to the berth, resampled every 4 m
function lkCrBuild(){ const D=LK.D, b=D.berth; const raw=D.cruise; const pts=[raw[0]]; for(let i=1;i<raw.length;i++){ const a=pts[pts.length-1], q=raw[i], l=Math.hypot(q[0]-a[0],q[1]-a[1]), n=Math.max(1,Math.round(l/4)); for(let k=1;k<=n;k++) pts.push([a[0]+(q[0]-a[0])*k/n,a[1]+(q[1]-a[1])*k/n]); }
  const cum=[0]; for(let i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const len=cum[cum.length-1], rev=Math.min(len*0.5,D.crRev||0);
  // two legs, each from standing still to standing still: astern out of the berth, then ahead round the island and back in
  const legs=(rev>1?[{s0:0,l:rev,v:2.6,a:0.3}]:[]).concat([{s0:rev,l:len-rev,v:LK_CRV,a:LK_CRA}]); let t0=0; for(const g of legs){ g.t0=t0; const ta=g.v/g.a, da=g.v*g.v/(2*g.a); g.dur=g.l>2*da?2*ta+(g.l-2*da)/g.v:2*Math.sqrt(g.l/g.a); t0+=g.dur; }
  const g=lkSteamerMesh(); scene.add(g); LK.cr={g,pts,cum,len,rev,legs,dur:t0,berth:b,x:b[0],z:b[1],yaw:b[2],t0:null,s:0,beam:3.6}; lkCrPlace(0); }
function lkCrAt(s){ const C=LK.cr, P_=C.pts, cu=C.cum; s=clamp(s,0,C.len); let lo=0, hi=cu.length-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(cu[m]<=s) lo=m; else hi=m; } const f=(s-cu[lo])/((cu[hi]-cu[lo])||1); return [P_[lo][0]+(P_[hi][0]-P_[lo][0])*f,P_[lo][1]+(P_[hi][1]-P_[lo][1])*f]; }
function lkCrDist(t){ const C=LK.cr; if(t<=0) return 0; if(t>=C.dur) return C.len; let g=C.legs[C.legs.length-1]; for(const q of C.legs) if(t<q.t0+q.dur){ g=q; break; }
  const u=t-g.t0, ta=g.v/g.a, da=g.v*g.v/(2*g.a); let d;
  if(g.l<=2*da){ const h=g.dur/2; d=u<h?0.5*g.a*u*u:g.l-0.5*g.a*(g.dur-u)*(g.dur-u); } else if(u<ta) d=0.5*g.a*u*u; else if(u>g.dur-ta){ const r=g.dur-u; d=g.l-0.5*g.a*r*r; } else d=da+(u-ta)*g.v;
  return g.s0+clamp(d,0,g.l); }
function lkCrPhase(){ const C=LK.cr; if(!C||!C.t0) return {st:'idle',left:0}; const t=(lkNow()-C.t0)/1000; if(t<0) return {st:'wait',left:-t}; if(t>=C.dur) return {st:'done',left:0}; return {st:'go',t,left:C.dur-t}; }
function lkCrPlace(T){ const C=LK.cr; if(!C) return; const ph=lkCrPhase(); let x,z,yaw;
  if(ph.st==='go'){ const s=lkCrDist(ph.t); C.s=s; const p=lkCrAt(s); x=p[0]; z=p[1];
    if(s<C.rev-0.5){ yaw=C.berth[2]; }   // astern: the bow still to the shore
    else { const a=lkCrAt(Math.max(C.rev,s-6)), b=lkCrAt(s+6); yaw=Math.atan2(b[1]-a[1],b[0]-a[0]); if(C.len-s<8) yaw=C.berth[2]; } }
  else { x=C.berth[0]; z=C.berth[1]; yaw=C.berth[2]; C.s=0; }
  const dy=yaw-C.yaw; C.turn=Math.atan2(Math.sin(dy),Math.cos(dy)); C.x=x; C.z=z; C.yaw=yaw; C.y=LK.L+Math.sin(T*0.9)*0.05;
  C.g.position.set(x,C.y,z); C.g.rotation.order='YXZ'; C.g.rotation.set(Math.sin(T*0.7)*0.008,-yaw,Math.sin(T*0.55)*0.006); }
// where you walk on its deck: round the saloon on the main deck (the top deck has no stairs in the game)
function lkCrHalf(u){ if(u<-16.6||u>16.8) return 0; if(u<-15) return 2.2+1.4*Math.sqrt(Math.max(0,1-((u+15)/1.7)**2)); if(u<9) return 3.6; return 3.6*(17-u)/8; }
function lkCrIn(u,v){ const h=lkCrHalf(u)-0.55; if(Math.abs(v)>h) return false; if(u>-12.3&&u<7.9&&Math.abs(v)<2.6) return false; return true; }
function lkCrStart(t0,net,who){ const C=LK.cr; if(!C) return; C.t0=t0; LK.said={}; if(!net) mpSend({t:'lkc',t0:t0-LK.toff}); lkHudSet(); }
function lkCrSkip(){ const C=LK.cr, ph=lkCrPhase(); if(!C||ph.st!=='go'&&ph.st!=='wait') return; const t0=lkNow()-Math.max(0,C.dur-4)*1000; C.t0=t0; mpSend({t:'lkc',t0:t0-LK.toff,sk:1}); }
// the guide on board: a few words when leaving, passing the island and coming back
function lkCrTalk(){ const C=LK.cr; if(LK.on!=='cr'||!C) return; const ph=lkCrPhase(); if(ph.st!=='go') return; const f=C.s/C.len, say=(k,a,b)=>{ if(LK.said[k]) return; LK.said[k]=1; toast(a,b); };
  if(f>0.03) say('out','Saliendo de Bowness','Detrás queda la bahía de Bowness, con sus muelles y las barcas de alquiler');
  const I=LK.D.isle; if(I&&I.c&&Math.hypot(C.x-I.c[0],C.z-I.c[1])<(I.r||300)+160&&f>0.15) say('isle',lkIsle(),I.d||'La isla más grande del lago');
  if(f>0.62) say('half','Windermere','El lago más grande de Inglaterra: unos 18 km de norte a sur, y en algunos sitios más de 60 m de hondo');
  if(f>0.9) say('back','Volviendo a Bowness','El barco atraca en el mismo muelle'); }

/* ---------- the car ferry: a timetable from the clock, the same on every device ---------- */
function lkFerryMesh(){ const G=new THREE.Group(); const gd=new GB(false), gh=new GB(false), gy=new GB(false), gc=new GB(false), gw=new GB(false), gr=new GB(false);
  gh.box(0,-0.55,0,32,1.2,10.4,0); gd.box(0,0.65,0,32,0.5,10,0); for(const v of [-1.6,1.6]) gy.box(0,1.151,v,30,0.02,0.14,0);
  gc.box(0,1.15,4.35,10,3.0,1.6,0); gw.box(0,2.6,4.35,10.06,0.9,1.66,0); gc.box(0,4.15,4.35,10.6,0.18,2.0,0);
  for(const v of [-5.05,5.05]) gr.box(0,1.15,v,32,1.0,0.12,0);
  lkPut(G,gh,lkMat('#24473a')); lkPut(G,gd,lkMat('#8f9498')); lkPut(G,gy,lkMat('#e6c63a'),false); lkPut(G,gc,lkMat('#f2efe6')); lkPut(G,gw,lkMat('#2d3a46')); lkPut(G,gr,lkMat('#c9cdd0'));
  const ramps=[]; for(const sd of [-1,1]){ const piv=new THREE.Group(); piv.position.set(sd*LK_FYH,1.15,0); const r=new THREE.Mesh(new THREE.BoxGeometry(LK_RAMP,0.22,9.4),lkMat('#7b8084')); r.position.set(sd*LK_RAMP/2,-0.11,0); r.castShadow=true; piv.add(r); G.add(piv); ramps.push(piv); }
  G.userData.ramps=ramps; return G; }
function lkFyBuild(){ const F=LK.D.ferry; const ax=F.a[0], az=F.a[1], bx=F.b[0], bz=F.b[1], l=Math.hypot(bx-ax,bz-az)||1, ux=(bx-ax)/l, uz=(bz-az)/l, e=LK_FYH+LK_RAMP-2.6;
  const g=lkFerryMesh(); scene.add(g); LK.fy={g,A:[ax+ux*e,az+uz*e],B:[bx-ux*e,bz-uz*e],yaw:Math.atan2(uz,ux),x:ax,z:az,ra:F.ra||F.a,rb:F.rb||F.b,sa:F.a,sb:F.b,na:F.na||'',nb:F.nb||''}; }
function lkFyPer(){ return 2*(LK_FYD+LK_FYC); }
function lkFyState(){ const n=lkFyPer(), p=((((lkNow()+LK.off)/1000)%n)+n)%n, D=LK_FYD, C=LK_FYC, ss=t=>t*t*(3-2*t);
  if(p<D) return {st:'A',f:0,left:D-p}; if(p<D+C) return {st:'AB',f:ss((p-D)/C),left:D+C-p}; if(p<2*D+C) return {st:'B',f:1,left:2*D+C-p}; return {st:'BA',f:1-ss((p-2*D-C)/C),left:n-p}; }
function lkFyPlace(T){ const F=LK.fy; if(!F) return; const q=lkFyState(); F.q=q; F.x=F.A[0]+(F.B[0]-F.A[0])*q.f; F.z=F.A[1]+(F.B[1]-F.A[1])*q.f; F.y=LK.L+Math.sin(T*0.8)*0.03;
  F.g.position.set(F.x,F.y,F.z); F.g.rotation.order='YXZ'; F.g.rotation.set(0,-F.yaw,0);
  F.g.userData.ramps.forEach((r,i)=>{ const sd=i?1:-1, down=(q.st==='A'&&sd<0)||(q.st==='B'&&sd>0); let ang=-0.32;
    if(down){ const w=lkW(F,sd*(LK_FYH+LK_RAMP),0), g=terrainAt(w[0],w[1]); ang=Math.atan2(F.y+LK_FYY-g,LK_RAMP); } r.rotation.z=-sd*clamp(ang,-0.4,0.5); F['ramp'+i]=down; }); }
// time until the ferry is ready on a side (0 if it is there now)
function lkFyWait(side){ const q=lkFyState(); if(q.st===side) return 0; const n=lkFyPer(), D=LK_FYD, C=LK_FYC, p=n-((((lkNow()+LK.off)/1000)%n)+n)%n; return side==='A'?p%n:(p+D+C)%n; }
// alone (no room), waiting for the ferry can be skipped: the timetable moves (with friends it is the same for everybody)
function lkFyCall(side){ if(MP.code){ toast('Ferry','Con la sala el ferry es el mismo para todos: espera a que llegue'); return; } const w=lkFyWait(side); if(w>2) LK.off+=(w-2)*1000; }
function lkFySkip(){ const q=lkFyState(); if(q.st!=='AB'&&q.st!=='BA') return; if(MP.code){ toast('Ferry','Con la sala el ferry es el mismo para todos'); return; } LK.off+=Math.max(0,q.left-0.5)*1000; }

/* ---------- on a deck: you walk in the boat's own frame; in a car on the ferry you just ride ---------- */
function lkB(){ return LK.on==='cr'?LK.cr:LK.on==='fy'?LK.fy:null; }
function lkFyIn(u,v){ const F=LK.fy, q=F.q||lkFyState(); if(v<-4.5||v>3.25) return false; if(u>=-LK_FYH+0.4&&u<=LK_FYH-0.4) return true; return (u<0?q.st==='A':q.st==='B')&&Math.abs(u)<LK_FYH+LK_RAMP+0.6&&Math.abs(v)<4.4; }
function lkIn(u,v){ return LK.on==='cr'?lkCrIn(u,v):lkFyIn(u,v); }
function lkDeckY(u){ const B=lkB(); if(!B) return 0; if(LK.on==='cr') return B.y+LK_CRY; const y=B.y+LK_FYY, q=B.q||lkFyState(); if(Math.abs(u)<=LK_FYH||!(u<0?q.st==='A':q.st==='B')) return y; const sd=Math.sign(u), w=lkW(B,sd*(LK_FYH+LK_RAMP),0), g=terrainAt(w[0],w[1]); return y+(g-y)*clamp((Math.abs(u)-LK_FYH)/LK_RAMP,0,1); }
function lkEnter(k,u,v,yl){ LK.on=k; LK.u=u; LK.v=v; LK.yl=yl||0; P.swim=false; P.vx=P.vz=P.vy=0; setMode('deck'); lkPlaceP(); lkHudSet();
  if(k==='fy') tip(LK.veh?'En el ferry con el vehículo: cruza solo y al llegar bajas conduciendo':'En el ferry: anda por la cubierta; al llegar, baja por la rampa',4600);
  else tip('En el barco del lago: anda por la cubierta, mira el lago y toca la bocina. «Bajar al muelle» cuando esté atracado',4800); }
function lkLeave(to){ const was=LK.on; LK.on=''; const V=LK.veh; LK.veh=null; lkHudSet(); if(V){ P.buggy=V; setMode('drive'); return; } setMode(to||'walk'); if(was) P.onGround=true; }
function lkPlaceP(){ const B=lkB(); if(!B) return; if(LK.veh){ const V=LK.veh, w=lkW(B,LK.vu,0), y=B.y+LK_FYY; V.x=w[0]; V.z=w[1]; V.y=y; V.yaw=B.yaw+LK.vyaw; V.pitch=0; V.roll=0; V.air=false;
    V.g.position.set(V.x,V.y,V.z); V.g.rotation.order='YXZ'; V.g.rotation.set(0,-V.yaw,0); const sp=seatPos(V); P.x=sp[0]; P.y=sp[1]; P.z=sp[2]; P.yaw=V.yaw; P.vx=P.vz=0; return; }
  const w=lkW(B,LK.u,LK.v); P.x=w[0]; P.z=w[1]; P.y=lkDeckY(LK.u); P.yaw=B.yaw+LK.yl; P.onGround=true; P.swim=false; }
function lkStep(dt){ const B=lkB(); if(!B){ lkLeave(); return; } if(LK.veh){ inp.jumpQ=false; return; }
  const f=[Math.cos(camS.yaw),Math.sin(camS.yaw)], r=[-Math.sin(camS.yaw),Math.cos(camS.yaw)], mx=inp.mx, my=inp.my, mag=Math.min(1,Math.hypot(mx,my)), sp=mag>0.08?3.8*mag:0;
  const wx=f[0]*my+r[0]*mx, wz=f[1]*my+r[1]*mx, c=Math.cos(B.yaw), s=Math.sin(B.yaw), lu=wx*c+wz*s, lv=-wx*s+wz*c, l=Math.hypot(lu,lv)||1;
  let nu=LK.u+lu/l*sp*dt, nv=LK.v+lv/l*sp*dt; if(!lkIn(nu,LK.v)) nu=LK.u; if(!lkIn(nu,nv)) nv=LK.v; LK.u=nu; LK.v=nv; if(sp>0.1) LK.yl=Math.atan2(lv,lu);
  P.vx=lu/l*sp; P.vz=lv/l*sp;
  if(LK.on==='fy'){ const q=B.q||lkFyState(); if((q.st==='A'&&LK.u<-LK_FYH-LK_RAMP)||(q.st==='B'&&LK.u>LK_FYH+LK_RAMP)){ lkPlaceP(); lkLeave(); return; } }
  if(inp.jumpQ){ inp.jumpQ=false; lkJump(B); } }
// over the rail into the lake (or a little hop)
function lkJump(B){ const h=LK.on==='cr'?lkCrHalf(LK.u)-0.55:LK.v<0?4.5:3.25; const edge=LK.on==='cr'?(Math.abs(LK.v)>h-0.7||LK.u>12.5||LK.u<-14.8):(Math.abs(LK.v)>h-0.7);
  if(!edge){ P.vy=0; return; } const sd=LK.on==='cr'?(Math.abs(LK.v)>h-0.7?Math.sign(LK.v)||1:0):Math.sign(LK.v)||1; const ou=sd?LK.u:(LK.u>0?LK.u+3:LK.u-3), ov=sd?LK.v+sd*2.2:LK.v;
  const w=lkW(B,ou,ov); lkLeave(); P.x=w[0]; P.z=w[1]; P.y=Math.max(P.y,B.y+LK_CRY)+0.3; const c=Math.cos(B.yaw), s=Math.sin(B.yaw); P.vx=-s*sd*2.5; P.vz=c*sd*2.5; P.vy=3.2; P.onGround=false; blip('jump'); }
function lkRider(R){ if(LK.veh){ poseRig(R,'drive',T,0); const sp=seatPos(LK.veh); R.root.position.set(sp[0],sp[1],sp[2]); R.root.rotation.set(0,-LK.veh.yaw,0); P.anim='drive'; } }
function lkCam(){ if(LK.veh) thirdPerson(8.5,Math.max(0.12,camS.pitch),1.8,0); else if(LK.on==='cr') thirdPerson(7.5,Math.max(0.4,camS.pitch),2.1,0); else thirdPerson(6,Math.max(0.18,camS.pitch),1.7,0.3); return LK.veh?8:10; }

/* ---------- getting on: the steamer at its pier; the ferry from its slipway, on foot or in a car ---------- */
function lkGang(){ const C=LK.cr; if(!C) return null; const g=LK.D.gang; return g?g:lkW(C,-2,(LK.D.berthSide||1)*(C.beam+1.2)); }
function lkCrBoard(net){ const C=LK.cr; if(!C) return; const go=()=>{ if(P.jet) dismountJet(); if(P.buggy) exitBuggy(); if(P.horse) dismountHorse(); if(BK.b) bkUnmount({stay:true}); if(S.mode==='pow') pwExit('walk',0); cirLand();
    lkEnter('cr',-2,(LK.D.berthSide||1)*2.95,(LK.D.berthSide||1)*Math.PI/2); const ph=lkCrPhase(); if(ph.st==='idle'||ph.st==='done') lkCrStart(lkNow()+LK_WAIT); };
  if(net){ fadeTo(go); return; } go(); }
function lkFyBoard(side,withVeh){ const F=LK.fy; if(!F) return; const sd=side==='A'?-1:1;
  if(withVeh&&P.buggy){ const V=P.buggy; fadeTo(()=>{ if(P.buggy!==V) return; LK.veh=V; P.buggy=null; LK.vu=sd*-6; LK.vyaw=side==='A'?0:Math.PI; V.speed=0; V.vx=V.vz=0; LK.from=side; lkEnter('fy',sd*(LK_FYH-2),-2.5,sd<0?0:Math.PI); }); return; }
  LK.from=side; lkEnter('fy',sd*(LK_FYH-1),-1.5,sd<0?0:Math.PI); }
// driving off at the other side: on the road past the slipway, facing inland
function lkFyDriveOff(side){ const F=LK.fy, V=LK.veh; if(!V) return; const r=side==='A'?F.ra:F.rb, s0=side==='A'?F.sa:F.sb, a=Math.atan2(r[1]-s0[1],r[0]-s0[0]);
  fadeTo(()=>{ V.x=r[0]; V.z=r[1]; V.yaw=a; V.vx=V.vz=0; V.speed=0; LK.on=''; LK.veh=null; P.buggy=V; placeBuggyMesh(V); setMode('drive'); camS.yaw=a; lkHudSet(); LK.st.fy=1; lkSave(); lkMedal(); toast('Ferry','Al otro lado del lago'); }); }
function lkMedal(){ if(LK.st.cr&&LK.st.fy) prgTrophy('marinero'); }

/* ---------- every frame: the boats move, the deck carries you, the oars, the race ---------- */
function lkTick(dt){ if(!LK.ok) return; lkCrPlace(T); lkFyPlace(T); const m=S.mode;
  for(const J of JET.list) if(J.type==='row'){ const mine=J===P.jet&&m==='jet'; lkOars(J,dt,mine?Math.max(Math.abs(inp.my),Math.abs(inp.mx)*0.7):(J.remoteBy&&Math.abs(J.v||0)>0.2?0.7:0)); }
  if(m==='deck'){ const B=lkB(); if(!B){ lkLeave(); }
    else { if(LK.on==='fy'&&!LK.veh){ const q=LK.fy.q; if(Math.abs(LK.u)>LK_FYH-0.4&&!(LK.u<0?q.st==='A':q.st==='B')) LK.u=Math.sign(LK.u)*(LK_FYH-0.5); }
      lkPlaceP(); if(LK.on==='cr'){ lkCrTalk(); const ph=lkCrPhase(); if(ph.st==='done'){ LK.cr.t0=null; LK.st.cr=1; lkSave(); lkMedal(); toast('Barco del lago','De vuelta en Bowness: «Bajar al muelle»'); } }
      if(LK.on==='fy'&&LK.veh){ const q=LK.fy.q; if((q.st==='A'||q.st==='B')&&q.st!==LK.from&&q.left<LK_FYD-1.5) lkFyDriveOff(q.st); } } }
  else if(LK.cr){ const ph=lkCrPhase(); if(ph.st==='done') LK.cr.t0=null; }
  // walking up the ramp onto the docked ferry
  if(m==='walk'&&LK.fy&&!P.swim&&!S.interior){ const q=LK.fy.q; if(q&&(q.st==='A'||q.st==='B')){ const l=lkLoc(LK.fy,P.x,P.z); if(Math.abs(l[0])<LK_FYH+LK_RAMP-0.2&&l[1]>-4.4&&l[1]<3.2&&(l[0]<0?q.st==='A':q.st==='B')&&P.y>LK.L+0.3){ LK.from=q.st; LK.on='fy'; LK.u=l[0]; LK.v=l[1]; LK.yl=P.yaw-LK.fy.yaw; setMode('deck'); lkHudSet(); } } }
  if(LK.race) lkRaceTick(dt);
  LK.hudT=(LK.hudT||0)-dt; if(LK.hudT<=0){ LK.hudT=0.25; lkHudTick(); } }

/* ---------- what the action button offers by the lake ---------- */
function lkAct(){ if(!LK.ok) return null; const m=S.mode;
  if(m==='deck'){ if(LK.veh) return null; const B=lkB(); if(LK.on==='cr'){ const ph=lkCrPhase(); if((ph.st==='idle'||ph.st==='wait')&&LK.v*(LK.D.berthSide||1)>1.9&&LK.u>-7&&LK.u<3) return {k:'lkoff',label:'Bajar al muelle'}; return {k:'lkhorn',label:'📯 Tocar la bocina'}; }
    return null; }
  if(m==='walk'&&!P.swim&&LK.cr){ const g=lkGang(); if(g&&Math.hypot(P.x-g[0],P.z-g[1])<7){ const ph=lkCrPhase(); if(ph.st==='go') return {k:'lkinfo',label:'⛴️ El barco vuelve en '+lkMS(ph.left)}; return {k:'lkcr',label:'⛴️ Subir al barco del lago'+(ph.st==='wait'?' · sale en '+lkMS(ph.left):'')}; } }
  if((m==='walk'&&!P.swim)||m==='drive'){ const F=LK.fy; if(F){ for(const side of ['A','B']){ const s0=side==='A'?F.sa:F.sb; if(Math.hypot(P.x-s0[0],P.z-s0[1])>(m==='drive'?26:16)) continue; const w=lkFyWait(side);
        if(w<=0.5){ if(m==='drive'&&P.buggy) return {k:'lkfy',ref:side,label:'⛴️ Subir al ferry con el '+(P.buggy.type?'coche':'buggy')}; return {k:'lkfy',ref:side,label:'⛴️ Subir al ferry'}; }
        return {k:'lkcall',ref:side,label:'⛴️ Ferry: llega en '+lkMS(w)+(MP.code?'':' · Llamarlo')}; } } }
  if(m==='jet'&&P.jet&&LK.D.race&&!LK.race){ const g=LK.D.race.gates[0]; if(Math.hypot(P.x-g[0],P.z-g[1])<25&&['row','boat','wind'].includes(P.jet.type)) return {k:'lkrace',label:'🏁 Regata de la bahía'}; }
  return null; }
function lkDo(k,ref){ if(k==='lkcr') lkCrBoard(false); else if(k==='lkoff'){ const g=lkGang(); lkLeave(); if(g){ P.x=g[0]; P.z=g[1]; P.y=groundAt(g[0],g[1],LK.L+3); } }
  else if(k==='lkhorn') lkHorn(true); else if(k==='lkfy') lkFyBoard(ref,S.mode==='drive'); else if(k==='lkcall') lkFyCall(ref); else if(k==='lkrace') lkRaceGo(P.jet.type,true);
  else if(k==='lkinfo') toast('Barco del lago','Está dando la vuelta a '+lkIsle()+'; vuelve en '+lkMS(lkCrPhase().left)); }
function lkStatus(){ if(LK.on==='cr') return ['En el barco del lago','Windermere · '+lkIsle()]; if(LK.on==='fy') return ['En el ferry',LK.veh?'Con tu vehículo':'A pie']; return ['','']; }

/* ---------- the steamer's horn (friends hear it too, quieter the further away) ---------- */
function lkHorn(mine,vol){ ensureAudio(); if(!AC||!master) return; if(mine){ if(performance.now()-LK.horn<2500) return; LK.horn=performance.now(); mpSend({t:'lkh'}); }
  try{ const t=AC.currentTime, g=AC.createGain(), f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=700; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.13*(vol==null?1:vol),t+0.08); g.gain.setValueAtTime(0.13*(vol==null?1:vol),t+1.3); g.gain.linearRampToValueAtTime(0,t+1.7); f.connect(g); g.connect(master);
    for(const fr of [138,174]){ const o=AC.createOscillator(); o.type='sawtooth'; o.frequency.value=fr; o.connect(f); o.start(t); o.stop(t+1.75); } }catch(e){} }

/* ---------- the regatta: round the island through the gates of buoys ---------- */
function lkRaceMeshes(on){ const R=LK.D.race; if(!R) return; if(!LK.rm){ const G=new THREE.Group(); scene.add(G); const bu=[]; const geo=new THREE.CylinderGeometry(0.55,0.7,1.3,10), cone=new THREE.ConeGeometry(0.5,0.8,10);
    R.gates.forEach((g,i)=>{ const px=-Math.sin(g[2]), pz=Math.cos(g[2]); for(const sd of [-1,1]){ const m=new THREE.Group(); const a=new THREE.Mesh(geo,lkMat(i?'#f2c230':'#d6442a')); a.position.y=0.3; const c=new THREE.Mesh(cone,lkMat(i?'#f2c230':'#d6442a')); c.position.y=1.3; m.add(a,c); m.position.set(g[0]+px*sd*8,LK.L,g[1]+pz*sd*8); G.add(m); bu.push({m,i,a,c}); } });
    const col=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,40,10,1,true),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:0.32,depthWrite:false})); G.add(col); LK.rm={G,bu,col}; }
  LK.rm.G.visible=!!on; }
function lkRaceGo(type,here){ const R=LK.D.race; if(!R) return; const g0=R.gates[0], ux=Math.cos(g0[2]), uz=Math.sin(g0[2]);
  const start=()=>{ let J=here&&P.jet&&P.jet.type===type?P.jet:null; if(!J){ J=JET.list.filter(j=>j.type===type&&!j.remoteBy&&j!==P.jet).sort((a,b)=>Math.hypot(a.x-g0[0],a.z-g0[1])-Math.hypot(b.x-g0[0],b.z-g0[1]))[0]; if(!J) return; tqLeaveOthers(); }
    J.x=g0[0]-ux*18; J.z=g0[1]-uz*18; J.yaw=g0[2]; J.v=0; jetPlace(J,0); if(P.jet!==J) mountJet(J); camS.yaw=J.yaw;
    LK.race={J,type,st:'count',cd:3.6,gi:0,t:0,len:R.len,prev:null,split:[]}; lkRaceMeshes(true); lkHudSet(); document.body.classList.add('race'); };
  if(here) start(); else fadeTo(start); }
function lkRaceTick(dt){ const Rc=LK.race, R=LK.D.race, J=Rc.J; if(S.mode!=='jet'||P.jet!==J){ lkRaceEnd(false,'Has dejado la regata'); return; }
  if(Rc.st==='count'){ const g0=R.gates[0]; J.x=g0[0]-Math.cos(g0[2])*18; J.z=g0[1]-Math.sin(g0[2])*18; J.yaw=g0[2]; J.v=0; jetPlace(J,T); Rc.cd-=dt; if(Rc.cd<=0){ Rc.st='run'; Rc.t=0; toast('¡Ya!',''); blip('jump'); } }
  else if(Rc.st==='run'){ Rc.t+=dt; const gi=Rc.gi%R.gates.length, g=R.gates[gi], c=Math.cos(g[2]), s=Math.sin(g[2]), dx=J.x-g[0], dz=J.z-g[1], al=dx*c+dz*s, lat=-dx*s+dz*c;
    if(Rc.prev!==null&&Rc.prev<0&&al>=0&&Math.abs(lat)<8.5){ Rc.gi++; blip('coin'); if(Rc.gi>R.gates.length){ lkRaceEnd(true); return; } if(Rc.gi>1) Rc.split.push(Rc.t); }
    else if(Rc.prev!==null&&Rc.prev<0&&al>=0&&Math.abs(lat)<30) tip('Por fuera de las boyas no cuenta: da la vuelta y pasa entre las dos',2600);
    Rc.prev=Math.hypot(dx,dz)<40?al:null; }
  if(LK.rm){ const nx=Rc.gi%R.gates.length; for(const b of LK.rm.bu){ const on=b.i===nx; const col=on?'#3fb14d':(b.i?'#f2c230':'#d6442a'); if(b.col!==col){ b.col=col; b.a.material.color.set(Cc(col)); b.c.material.color.set(Cc(col)); } b.m.position.y=LK.L+Math.sin(T*1.6+b.i)*0.08; }
    const g=R.gates[nx]; LK.rm.col.position.set(g[0],LK.L+20,g[1]); } }
function lkRaceEnd(ok,why){ const Rc=LK.race; if(!Rc) return; LK.race=null; lkRaceMeshes(false); document.body.classList.remove('race'); lkHudSet(); if(!ok){ toast('Regata',why||'Regata anulada'); return; }
  const t=Rc.t, ideal=lkRaceIdeal2(Rc.type), med=t<=ideal*1.12?'g':t<=ideal*1.35?'s':t<=ideal*1.7?'b':''; const k=Rc.type, best=LK.st.rec[k], rec=!best||t<best; if(rec){ LK.st.rec[k]=+t.toFixed(1); lkSave(); }
  const mt={g:'oro',s:'plata',b:'bronce'}[med]||''; toast('Regata: '+fmtSecs(t),(med?'Medalla de '+mt:'Sin medalla')+(rec?' · récord':' · récord '+fmtSecs(best)));
  prgEarn(8+(med==='g'?15:med==='s'?8:med==='b'?4:0)+(rec?5:0),'Regata del lago'+(med?' · '+mt:'')); prgTrophy('regata'); if(med==='g') prgTrophy('regataoro'); }

/* ---------- the little panel at the top: on the steamer, on the ferry, in the regatta ---------- */
function lkHudSet(){ const h=$('lkHud'); if(!h) return; const on=!!(LK.on||LK.race); h.hidden=!on; LK.hudK=''; if(!on) return; lkHudTick(); }
function lkHudTick(){ const h=$('lkHud'); if(!h||h.hidden) return; let t='', s='', btn=[];
  if(LK.race){ const Rc=LK.race, R=LK.D.race; t='🏁 Regata · '+WCR[Rc.type].n; s=Rc.st==='count'?'Sale en '+Math.max(1,Math.ceil(Rc.cd))+' s':fmtSecs(Rc.t)+' · puerta '+Math.min(R.gates.length,Rc.gi+1)+' de '+(R.gates.length+1)+(LK.st.rec[Rc.type]?' · récord '+fmtSecs(LK.st.rec[Rc.type]):''); btn=[['lkHQ','Dejarlo']]; }
  else if(LK.on==='cr'){ const ph=lkCrPhase(); t='⛴️ Barco del lago'; s=ph.st==='wait'?'Sale en '+lkMS(ph.left)+' · vuelta a '+lkIsle():ph.st==='go'?'Vuelta a '+lkIsle()+' · quedan '+lkMS(ph.left):'Atracado en Bowness'; btn=ph.st==='go'||ph.st==='wait'?[['lkHS','Saltar']]:[['lkHO','Bajar al muelle']]; }
  else if(LK.on==='fy'){ const q=LK.fy.q||lkFyState(); t='⛴️ Ferry'+(LK.veh?' · con tu vehículo':''); s=q.st==='AB'||q.st==='BA'?'Cruzando · llega en '+lkMS(q.left):'Atracado · '+(LK.veh?(q.st!==LK.from?'bajas enseguida':'sale en '+lkMS(q.left)):'sale en '+lkMS(q.left)); btn=(q.st==='AB'||q.st==='BA')&&!MP.code?[['lkHS','Saltar']]:[]; }
  const key=t+'|'+btn.map(b=>b[0]).join(); if(key!==LK.hudK){ LK.hudK=key; h.innerHTML='<div class="lkr"><b id="lkT"></b><span>'+btn.map(b=>'<button class="btn small" id="'+b[0]+'">'+b[1]+'</button>').join('')+'</span></div><div id="lkS"></div>';
    const w=(id,f)=>{ const e=$(id); if(e) e.onclick=f; }; w('lkHQ',()=>lkRaceEnd(false,'Has dejado la regata')); w('lkHS',()=>{ if(LK.on==='cr') lkCrSkip(); else lkFySkip(); }); w('lkHO',()=>lkDo('lkoff')); }
  $('lkT').textContent=t; $('lkS').textContent=s; }

/* ---------- with the room: the steamer's departure (and a skip), and the horn ---------- */
function lkNetIn(p,o){ if(!LK.ok||!LK.cr) return; const off=Number.isFinite(o.ts)&&Math.abs(Date.now()-o.ts)<3600000?Date.now()-o.ts:0;
  if(o.t==='lkc'&&Number.isFinite(o.t0)){ const t0=o.t0+off+LK.toff; const ph0=lkCrPhase(); LK.cr.t0=t0; if(!o.sk) LK.said={}; lkHudSet();
    if(!o.sk&&LK.on!=='cr'&&(ph0.st==='idle'||ph0.st==='done')&&t0>lkNow()+3000) mpPrompt(`<b>${esc(p.n||'Un amigo')}</b> sale en el barco del lago a dar la vuelta a ${lkIsle()}. ¿Subes?`,'Subir',()=>{ if(lkCrPhase().st==='wait') lkCrBoard(true); },Math.max(3000,t0-lkNow()-1500)); }
  else if(o.t==='lkh'){ const s=p.out||p.cur; const d=s?Math.hypot(s.x-P.x,s.z-P.z):100; lkHorn(false,clamp(1-d/900,0.08,1)); } }

/* ---------- the sheet «El lago», map, legend, guide and glossary ---------- */
function lkSheet(tab){ if(!LK.ok) return; closeModal(); LK.tab=tab||LK.tab||'barcos'; const T_=LK.tab, B=$('lkBody'); const TS=[['barcos','🚣 Barcas y lanchas'],['crucero','⛴️ Barco del lago'],['ferry','⛴️ Ferry'],['regata','🏁 Regata'],['como','❓ Cómo se juega']];
  let h='<h2>'+'El lago'+'</h2><div class="tabs">'+TS.map(t=>'<button data-lkt="'+t[0]+'" class="'+(T_===t[0]?'on':'')+'">'+t[1]+'</button>').join('')+'</div>';
  if(T_==='barcos') h+='<p>'+'En la bahía de Bowness esperan las barcas de remos, las lanchas y las tablas de windsurf. Acércate a una por el muelle o nadando y toca la acción.'+'</p><ul><li><b>'+'Barca de remos'+'</b>: '+'el joystick hacia delante rema (más rápido cuanto más lo empujas), atrás cía y a los lados gira. Vas sentado mirando hacia atrás, como de verdad.'+'</li><li><b>'+'Lancha'+'</b>: '+'en Windermere hay un límite de velocidad de 10 millas por hora (16 km/h) para todos los barcos, así que la lancha no pasa de ahí.'+'</li><li><b>'+'Windsurf'+'</b>: '+'como en el embalse: de través o a un largo va más rápido; de cara al viento no avanza.'+'</li></ul><p>'+'Al bajarte junto a un muelle o la orilla, sales a tierra; en medio del lago, al agua. Las motos de agua y el esquí acuático no están: en Windermere no se permiten desde 2005.'+'</p><div class="row"><button class="btn primary" id="lkGoBoats">'+'Ir a las barcas'+'</button></div>';
  else if(T_==='crucero'){ const ph=lkCrPhase(); h+='<p>'+`El barco del lago sale del muelle de Bowness, da la vuelta a ${lkIsle()} y vuelve al mismo muelle (unos ${lkMS(LK.cr?LK.cr.dur:0)} minutos; puedes saltarte el viaje). Sube por el muelle con «Subir al barco del lago»: sale 20 segundos después y tus amigos de la sala pueden subir contigo.`+'</p><p><b>'+(ph.st==='go'?'Ahora está navegando: vuelve en '+lkMS(ph.left):ph.st==='wait'?'Sale en '+lkMS(ph.left):'Ahora está atracado en Bowness')+'</b></p><p>'+'A bordo andas por la cubierta (alrededor del salón), tocas la bocina con la acción y, cerca de la borda, Saltar te tira al agua.'+'</p><div class="row"><button class="btn primary" id="lkGoCr">'+'Ir al muelle del barco'+'</button></div>'; }
  else if(T_==='ferry'){ const F=LK.fy, q=F?F.q||lkFyState():null; h+='<p>'+'El ferry cruza el lago entre las dos orillas, como el de verdad (que lleva coches desde hace siglos). Va y vuelve sin parar: espera 25 segundos en cada orilla y cruza en un minuto. Es el mismo para todos los de la sala.'+'</p>'+(q?'<p><b>'+(q.st==='A'?`Ahora en ${F.na||'la orilla este'}: sale en ${lkMS(q.left)}`:q.st==='B'?`Ahora en ${F.nb||'la orilla oeste'}: sale en ${lkMS(q.left)}`:'Ahora cruzando: llega en '+lkMS(q.left))+'</b></p>':'')+'<p>'+'Sube andando por la rampa, o con un coche o un buggy: llega a la rampa y toca «Subir al ferry». Al otro lado bajas conduciendo solo. Sin sala, si no está en tu orilla, la acción lo llama.'+'</p><div class="row"><button class="btn primary" id="lkGoFA">'+'Ir al ferry'+' · '+(F&&F.na||'este')+'</button><button class="btn" id="lkGoFB">'+(F&&F.nb||'oeste')+'</button></div>'; }
  else if(T_==='regata'){ const R=LK.D.race; h+='<p>'+`Un triángulo en la bahía de Bowness pasando entre ${R?R.gates.length:0} parejas de boyas (la siguiente, en verde con una columna amarilla), y vuelta a la salida, contra el reloj. Unos ${sxDec((R?R.len:0)/1000,1)} km.`+'</p><ul>'+['row','boat','wind'].map(k=>'<li><b>'+WCR[k].n+'</b>: '+(LK.st.rec[k]?'récord '+fmtSecs(LK.st.rec[k]):'sin récord')+' · oro en '+fmtSecs(lkRaceIdeal2(k)*1.12)+'</li>').join('')+'</ul><p>'+'Medallas de oro, plata y bronce por tiempo; cada una da monedas, y el oro, el trofeo «Oro en el lago».'+'</p><div class="row">'+['row','boat','wind'].map(k=>'<button class="btn'+(k==='row'?' primary':'')+'" data-lkr="'+k+'">'+'Empezar en '+WCR[k].n.toLowerCase()+'</button>').join('')+'</div>'; }
  else h+=lkHowHTML();
  h+='<div class="row" style="margin-top:12px"><button class="btn small" id="lkClose">'+'Cerrar'+'</button></div>'; B.innerHTML=h; $('lkSheet').hidden=false; $('lkSheet').scrollTop=0;
  B.querySelectorAll('[data-lkt]').forEach(b=>b.onclick=()=>lkSheet(b.dataset.lkt)); B.querySelectorAll('[data-lkr]').forEach(b=>b.onclick=()=>{ $('lkSheet').hidden=true; lkRaceGo(b.dataset.lkr,false); });
  const w=(id,f)=>{ const e=$(id); if(e) e.onclick=()=>{ $('lkSheet').hidden=true; f(); }; }; $('lkClose').onclick=()=>{ $('lkSheet').hidden=true; };
  w('lkGoBoats',()=>lkGoTo('boats')); w('lkGoCr',()=>lkGoTo('cr')); w('lkGoFA',()=>lkGoTo('A')); w('lkGoFB',()=>lkGoTo('B')); }
function lkRaceIdeal2(type){ const R=LK.D.race; const v=type==='wind'?5.6:WCR[type].max; return R?R.len/(v*0.96):0; }
function lkHowHTML(){ return '<h3>'+'Cómo se juega'+'</h3><ul><li><b>'+'Barcas'+'</b>: '+'acércate a una y toca la acción; el joystick rema o acelera. Para bajarte, toca la acción otra vez: junto a un muelle sales a él.'+'</li><li><b>'+'Barco del lago'+'</b>: '+'«Subir al barco del lago» en su muelle de Bowness; anda por la cubierta mientras da la vuelta, toca la bocina y baja al muelle al volver. «Saltar» te lleva al final.'+'</li><li><b>'+'Ferry'+'</b>: '+'sube por la rampa cuando está en tu orilla, a pie o en coche. Cruzando, el panel dice cuánto falta.'+'</li><li><b>'+'Regata'+'</b>: '+'desde esta hoja, o con la acción en una barca cerca de la salida. Cuenta atrás de 3 segundos, pasa las puertas en orden y vuelve a la salida.'+'</li></ul><h3>'+'Cómo se lee'+'</h3><ul><li><b>'+'El panel de arriba'+'</b>: '+'en el barco, cuánto falta para salir o para volver; en el ferry, cuándo sale o llega; en la regata, el tiempo, la puerta que toca y tu récord.'+'</li><li><b>'+'Mapa'+'</b>: '+'la vuelta del barco a trazos azules, la línea del ferry en verde, las boyas de la regata en amarillo y el muelle con el ancla.'+'</li></ul><h3>'+'Glosario'+'</h3><dl>'+lkGlossHTML()+'</dl>'; }
function lkGoTo(w){ const D=LK.D; let p=null, look=null;
  if(w==='boats'){ const J=JET.list.find(j=>j.type==='row')||JET.list[0]; if(J){ for(const d of [2.5,3.5,5,7]) for(const a of [Math.PI/2,-Math.PI/2,Math.PI]){ const x=J.x+Math.cos(J.yaw+a)*d, z=J.z+Math.sin(J.yaw+a)*d; if(!p&&(W.terrain(x,z)>LK.L+0.1||platsNear(x,z).some(q=>insidePlat(q,x,z,-0.2)))) p=[x,z]; } look=[J.x,J.z]; } }
  else if(w==='cr'){ p=lkGang(); look=LK.cr?[LK.cr.berth[0],LK.cr.berth[1]]:null; }
  else if(w==='A'||w==='B'){ const F=LK.fy; if(F){ const r=w==='A'?F.ra:F.rb, s0=w==='A'?F.sa:F.sb; p=[r[0]+(s0[0]-r[0])*0.4,r[1]+(s0[1]-r[1])*0.4]; look=s0; } }
  if(!p||!look) return; fadeTo(()=>{ tqLeaveOthers(); P.x=p[0]; P.z=p[1]; P.y=groundAt(p[0],p[1],LK.L+4); P.vx=P.vy=P.vz=0; P.onGround=true; P.swim=false; P.yaw=Math.atan2(look[1]-p[1],look[0]-p[0]); camS.yaw=P.yaw; setMode('walk'); if(rig) rig.root.visible=true; }); }
function lkDrawMap(g,m2c,s,big){ if(!LK.ok) return; g.save();
  if(LK.cr){ g.strokeStyle='rgba(127,196,255,0.95)'; g.lineWidth=1.7*s; g.setLineDash([4*s,3*s]); g.beginPath(); LK.cr.pts.forEach((q,i)=>{ if(i%3) return; const c=m2c(q[0],q[1]); i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]); }); g.stroke(); g.setLineDash([]);
    const c=m2c(LK.cr.x,LK.cr.z); g.fillStyle='#1f3550'; g.beginPath(); g.arc(c[0],c[1],2.6*s,0,7); g.fill(); }
  if(LK.fy){ const F=LK.fy, a=m2c(F.sa[0],F.sa[1]), b=m2c(F.sb[0],F.sb[1]); g.strokeStyle='#2f8a4a'; g.lineWidth=2*s; g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); g.stroke(); const c=m2c(F.x,F.z); g.fillStyle='#24473a'; g.fillRect(c[0]-2.6*s,c[1]-2.6*s,5.2*s,5.2*s); }
  if(LK.D.race){ g.fillStyle='#f2c230'; for(const q of LK.D.race.gates){ const c=m2c(q[0],q[1]); g.beginPath(); g.arc(c[0],c[1],1.6*s,0,7); g.fill(); } }
  const gg=lkGang(); if(gg&&big){ const c=m2c(gg[0],gg[1]); g.fillStyle='#16231b'; g.font='800 '+(6*s)+'px system-ui, sans-serif'; g.textAlign='center'; g.fillText('⚓ Barco del lago',c[0],c[1]-5*s); }
  g.restore(); }
function lkLegend(){ if(!LK.ok) return ''; return '<div><i style="background:#7fc4ff;border-radius:2px;height:3px;margin-top:6px"></i>'+'Barco del lago: su vuelta (a trazos) y dónde va ahora (punto azul oscuro)'+'</div><div><i style="background:#2f8a4a;border-radius:2px;height:4px;margin-top:6px"></i>'+'Ferry: la línea que cruza el lago y dónde está (cuadro verde)'+'</div><div><i style="background:#f2c230;border-radius:50%"></i>'+'Regata: las puertas de boyas en la bahía'+'</div>'; }
function lkGuideHTML(){ if(!LK.ok) return ''; return '<li><b>'+'El lago'+'</b> (Windermere; botón <b>El lago</b> del inicio o del menú): '+`barcas de remos, lanchas (a 10 millas por hora, el límite del lago) y windsurf en la bahía de Bowness; el barco del lago, que da la vuelta a ${lkIsle()} y en el que puedes andar por la cubierta y tocar la bocina; el ferry, que cruza el lago y lleva tu coche; y la regata de la bahía, con medallas y récord. Ver la hoja «El lago».`+'</li>'; }
function lkGlossHTML(){ if(!LK.ok) return ''; return '<dt>'+'Barca de remos'+'</dt><dd>'+'Barca pequeña que se mueve con dos remos; el que rema va de espaldas a donde va.'+'</dd><dt>'+'Límite de 10 mph'+'</dt><dd>'+'En Windermere ningún barco puede ir a más de 10 millas por hora (16 km/h) desde 2005; por eso tampoco hay motos de agua ni esquí acuático.'+'</dd><dt>'+'Ferry'+'</dt><dd>'+'Barco plano que cruza el lago con coches y gente, de una orilla a la otra, sin parar.'+'</dd><dt>'+'Barco del lago'+'</dt><dd>'+'Los barcos de pasajeros que recorren Windermere desde hace más de 150 años; aquí, uno que da la vuelta a la isla desde Bowness.'+'</dd><dt>'+'Regata'+'</dt><dd>'+'Carrera de barcos; aquí, un triángulo de boyas en la bahía de Bowness.'+'</dd><dt>'+'Muelle'+'</dt><dd>'+'Pasarela de madera sobre el agua donde atracan los barcos.'+'</dd>'; }
// the start screen and the menu
{ const m=$('mLake'); if(m){ m.onclick=()=>{ saveName(); ensureAudio(); lkSheet(); }; } }

function lkBoot(){ const D=W.course&&W.course.lake; if(!WP.lake||!D) return; LK.D=D; LK.L=D.level; LK.ok=true; lkLoad();
  WCR.boat.max=LK_MPH; WCR.boat.acc=2.0; WCR.boat.brake=4;
  lkPiers(); lkCraft(); if(D.cruise&&D.cruise.length>3&&D.berth) lkCrBuild(); if(D.ferry) lkFyBuild(); lkFyPlace(0); lkCrPlace(0);
  const L=(n,p,dy)=>W.POIS.push({n,p:[p[0],LK.L+(dy||10),p[1]]}); const b=(D.boats&&D.boats.row||[])[0]; if(b) L('Barcas de remos',b,8); if(LK.cr) L('Barco del lago',LK.cr.berth,14); if(LK.fy){ L('Ferry'+(LK.fy.na?' · '+LK.fy.na:''),LK.fy.sa,10); }
  { const m=$('mLake'); if(m) m.hidden=false; } }
