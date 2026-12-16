/* ===== g3ep.js: The Epic (S6, Casterton): the 7-mile fell race, run on foot along the real paths ===== */
// The route (course.json s6.runs: «epic», 11.4 km from the school up to the fells and back, and «mini», 3.5 km) is drawn as a
// yellow line; you run in the ordinary 'walk' mode with a stamina bar (sprinting and climbing use it up; jogging, going
// down and the water stations give it back), past the controls, against runners of the four houses, your ghost and the
// friends of the room. The walls do not stop you during the race (raceNow), but you must stay on the line.
var EP={clk:0,on:false,k:'epic',ph:'off',R:{},route:null,t0:0,go:0,s:0,idx:0,cpi:0,cps:[],sta:1,exh:false,bots:[],nb:5,df:1,tmp:[],line:null,arch:null,fin:0,off:0,offT:0,res:null,last:null,net:false,g:0,lobby:null,rec:{},ghost:null,gs:[],gT:0,warn:'',warnT:0,hidT:0};
const EP_MI=1609.34;
function epLoad(){ try{ const o=JSON.parse(store.get('vg_ep')||'null'); if(o){ EP.nb=[0,3,5,7].includes(o.nb)?o.nb:5; EP.df=clamp(o.df===undefined?1:o.df|0,0,2); if(typeof o.k==='string'&&/^[a-z]{2,12}$/.test(o.k)) EP.k=o.k; if(o.rec&&typeof o.rec==='object') EP.rec=o.rec; if(o.last) EP.last=o.last; } }catch(e){} }
function epSave(){ store.set('vg_ep',JSON.stringify({nb:EP.nb,df:EP.df,k:EP.k,rec:EP.rec,last:EP.last})); }
function epBoot(){ epLoad(); for(const r of (W.S6&&W.S6.runs)||[]){ const p=[]; for(let i=0;i<r.p.length;i+=2) p.push([r.p[i],r.p[i+1]]); const cum=[0]; for(let i=1;i<p.length;i++) cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
    EP.R[r.id]={id:r.id,n:enData(r.n),p,cum,L:cum[cum.length-1]}; }
  const ks=Object.keys(EP.R); if(ks.length&&!EP.R[EP.k]) EP.k=ks[0]; const R=EP.R[ks[0]]; if(R) epArch(R); }
// S7: the route that is drawn on the map and named on the sheet (The Epic in Casterton, the Wilson Run in Sedbergh)
function epMain(){ const ks=Object.keys(EP.R); return ks.length?EP.R[ks[0]]:null; }
function epTitle(){ return (WP.s6&&WP.s6.runTitle)||'The Epic'; }
function epAt(R,s){ s=clamp(s,0,R.L); let lo=0, hi=R.cum.length-1; while(hi-lo>1){ const m=(lo+hi)>>1; if(R.cum[m]<=s) lo=m; else hi=m; } const a=R.p[lo], b=R.p[hi], L=R.cum[hi]-R.cum[lo]||1, t=(s-R.cum[lo])/L;
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0]),lo]; }
function epGrade(R,s){ const a=epAt(R,s), b=epAt(R,s+8); return (W.terrain(b[0],b[1])-W.terrain(a[0],a[1]))/8; }
function epSlopeK(g){ return g>0?Math.max(0.45,1-2.2*g):1+0.8*Math.min(0.25,-g); }
// the gate at the start and finish (one place: the race is a loop)
function epArch(R){ const a=epAt(R,6), g=new THREE.Group(), pm=new THREE.MeshLambertMaterial({color:0x2a3a4a}); g.position.set(a[0],W.terrain(a[0],a[1]),a[1]); g.rotation.y=-a[2];
  for(const s of [-1,1]){ const p=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,3.4,8),pm); p.position.set(0,1.7,s*2.6); g.add(p); }
  const b=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.75,5.4),new THREE.MeshLambertMaterial({map:canvasTex(512,72,(c,w,h)=>{ c.fillStyle='#16231b'; c.fillRect(0,0,w,h); c.fillStyle='#f2c230'; c.font='900 40px system-ui, sans-serif'; c.textAlign='center'; c.fillText(epTitle().toUpperCase(),w*0.3,50,w*0.54); c.fillStyle='#fff'; c.font='800 30px system-ui, sans-serif'; c.fillText('SALIDA · META',w*0.77,48,w*0.42); })}));
  b.position.set(0,3.2,0); g.add(b); scene.add(g); EP.arch=g; EP.start=[a[0],a[1],a[2]]; TREE_EXCL.push([a[0]-4,a[0]+4,a[1]-4,a[1]+4]); }
function epStartNear(){ if(!EP.start||EP.on) return false; return Math.hypot(P.x-EP.start[0],P.z-EP.start[1])<9; }
function epStartXZ(){ const s=EP.start; if(!s) return null; return [[s[0]-Math.cos(s[2])*4,s[1]-Math.sin(s[2])*4],[s[0]+Math.cos(s[2])*10,s[1]+Math.sin(s[2])*10]]; }
// an ideal runner: 6.8 m/s on the flat, slowed by the slopes; the medals are this time ×1, ×1.15 and ×1.35
function epSim(R){ let t=0; for(let s=0;s<R.L;s+=8){ t+=Math.min(8,R.L-s)/(6.8*epSlopeK(epGrade(R,s))); } return t; }
function epMedals(k){ const R=EP.R[k]; if(!R) return null; if(!R.ref) R.ref=epSim(R); return {g:R.ref,s:R.ref*1.15,b:R.ref*1.35}; }

/* ---------- start and end ---------- */
function epRacing(){ return EP.on&&(EP.ph==='count'||EP.ph==='run'); }
function epStart(k,opt,net){ const R=EP.R[k]; if(!R){ toast('The Epic','No está el recorrido en este mundo'); return; } sxHideSheets();
  fadeTo(()=>{ if(SX.on) sxEnd(true); tqLeaveOthers(); EP.k=k; epSave(); EP.route=R; EP.on=true; EP.ph='count'; EP.s=0; EP.idx=0; EP.sta=1; EP.exh=false; EP.fin=0; EP.res=null; EP.off=0; EP.warn='';
    EP.net=!!net; EP.g=net?net.g:Date.now()%1e6; const t=epNow(); EP.go=net?net.go:t+3.2; EP.t0=EP.go-3.2; EP.cpi=0;
    // controls with water every mile, and the finish
    EP.cps=[]; for(let m=EP_MI;m<R.L-400;m+=EP_MI) EP.cps.push(m); if(!EP.cps.length) EP.cps.push(R.L/2); EP.cps.push(R.L);
    const p=epStartXZ(); P.x=p[0][0]; P.z=p[0][1]; P.y=W.terrain(P.x,P.z)+0.1; P.vx=P.vy=P.vz=0; P.onGround=true; P.yaw=EP.start[2]; camS.yaw=P.yaw; setMode('walk'); if(rig) rig.root.visible=true; S.snap=true;
    epKit(true); epBuildRace(net?net.seed:(Math.random()*1e9)|0,net?net.nb:EP.nb,net?net.df:EP.df); document.body.classList.add('epon'); $('epHud').hidden=false;
    toast(`⛰️ ${R.n}`,`${sxDec(R.L/1000,1)} km · sigue la línea amarilla, pasa por los controles y cuida la resistencia`); }); }
function epBuildRace(seed,nb,df){ epClearRace(); const R=EP.route, rnd=sxRng(seed), pos=[], idx=[];
  // the yellow line along the route
  for(let i=0;i<R.p.length;i++){ const a=R.p[Math.max(0,i-1)], b=R.p[Math.min(R.p.length-1,i+1)], dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz)||1, nx=-dz/l*0.32, nz=dx/l*0.32, q=R.p[i];
    for(const s of [-1,1]){ const x=q[0]+nx*s, z=q[1]+nz*s; pos.push(x,W.terrain(x,z)+0.09,z); } if(i) idx.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx);
  EP.line=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:0.85,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})); EP.line.renderOrder=2; scene.add(EP.line);
  // the water stations
  EP.cps.forEach((s,i)=>{ if(i===EP.cps.length-1) return; const a=epAt(R,s), st=new THREE.Group(); st.position.set(a[0],W.terrain(a[0],a[1]),a[1]); st.rotation.y=-a[2];
    const tb=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.8,1.6),new THREE.MeshLambertMaterial({color:0x2a6fb0})); tb.position.set(0,0.4,2.2); st.add(tb);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.6),new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:canvasTex(128,72,(c,w,h)=>{ c.fillStyle='#f2c230'; c.fillRect(0,0,w,h); c.fillStyle='#16231b'; c.font='900 30px system-ui'; c.textAlign='center'; c.fillText('AGUA',w/2,32); c.font='800 22px system-ui'; c.fillText(String(i+1),w/2,62); })}));
    fl.position.set(0,2.2,2.6); fl.rotation.y=Math.PI/2; st.add(fl); const po=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,2.4,6),new THREE.MeshLambertMaterial({color:0x777777})); po.position.set(0,1.2,2.6); st.add(po);
    for(let j=0;j<3;j++){ const cup=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.03,0.1,8),new THREE.MeshLambertMaterial({color:0xffffff})); cup.position.set(0,0.85,1.7+j*0.4); st.add(cup); } scene.add(st); EP.tmp.push(st); });
  // the runners of the houses
  EP.bots=[]; for(let i=0;i<nb;i++){ const house=(HS.me+1+i)%4, base=[5.3,5.8,6.3][df]+rnd()*0.95, e=sxRigAlone('run',house,rnd); EP.bots.push({name:atBotName(i+2),house,base,s:0,v:0,fin:0,e,lat:(i%2?1:-1)*(0.5+0.35*(i%3)),an:rnd()*3,pace:0.94+rnd()*0.1}); }
  const gh=EP.rec[EP.k]; EP.ghost=null; if(gh&&Array.isArray(gh.g)&&gh.g.length>2){ const e=sxRigAlone('run',-1,rnd); e.R.root.traverse(o=>{ if(o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=0.35; o.material.depthWrite=false; } }); EP.ghost={e,g:gh.g,t:gh.t}; }
  EP.gs=[]; EP.gT=0; }
// a rig that is not one of SX's (the Epic runs outside the 'sx' mode)
function sxRigAlone(kind,house,rnd){ const sk=sxSkin(kind,house,false,rnd), R=buildRig(sk); R.club.visible=false; R.root.traverse(x=>{ if(x.isMesh) x.castShadow=false; }); for(const c of R.torso.children) if(c.isGroup&&Math.abs(c.position.x+0.29)<0.01) c.visible=false; scene.add(R.root); return {R}; }
function epClearRace(){ for(const m of EP.tmp){ scene.remove(m); try{ mpDispose(m); }catch(x){} } EP.tmp=[]; if(EP.line){ scene.remove(EP.line); EP.line.geometry.dispose(); EP.line=null; }
  for(const b of EP.bots){ scene.remove(b.e.R.root); try{ mpDispose(b.e.R.root); }catch(x){} } EP.bots=[]; if(EP.ghost){ scene.remove(EP.ghost.e.R.root); EP.ghost=null; } }
// you run in the school's sports kit (the brown shirt), unless you wear a costume; your clothes come back at the end
function epKit(on){ if(!WP.uniform||typeof UN==='undefined'||!UN) return; try{ if(on){ if(typeof hlMyCos==='function'&&hlMyCos()) return; EP.un0=UN.i; UN.i=4; tdRebuild(); mpHello(); } else if(EP.un0!==undefined){ UN.i=EP.un0; EP.un0=undefined; tdRebuild(); mpHello(); } }catch(e){} }
function epMedTxt(m){ return m==='g'?'medalla de oro':m==='s'?'medalla de plata':'medalla de bronce'; }
function epEnd(ok,why){ if(!EP.on) return; const k=EP.k; if(EP.net&&!ok) mpSend({t:'epx',g:EP.g}); EP.on=false; EP.ph='off'; epClearRace(); epKit(false); $('epHud').hidden=true; document.body.classList.remove('epon');
  if(!ok){ if(why) toast(why,''); return; } }
// at the finish: time, place, medal, record, coins, trophies and the houses' points
function epFinish(){ const R=EP.route, k=EP.k, t=EP.fin, M=epMedals(k), med=t<=M.g?'g':t<=M.s?'s':t<=M.b?'b':'';
  const rows=[{name:'Tú',house:HS.me,t,me:1}].concat(EP.bots.map(b=>({name:b.name,house:b.house,t:b.fin||((epNow()-EP.go)+(R.L-b.s)/Math.max(1,b.v||5))})));
  for(const p of MP.peers.values()){ const s=p.out||p.cur; if(s&&s.ep&&s.ep[0]===EP.g%1e6&&s.ep[2]>0) rows.push({name:p.n||'Amigo',house:-1,t:s.ep[2]/10}); }
  rows.sort((a,b)=>a.t-b.t); const pl=rows.findIndex(r=>r.me)+1, rec=EP.rec[k], isRec=!rec||t<rec.t;
  if(isRec){ EP.gs.push(R.L); EP.rec[k]={t,g:EP.gs.slice(0,1800)}; }
  const coins=(k==='epic'||k==='wilson'?20:8)+(med==='g'?15:med==='s'?8:med==='b'?4:0)+(isRec?5:0); prgEarn(coins,R.n+': '+sxOrd(pl)+(med?' · '+epMedTxt(med):''));
  if(k==='epic') prgTrophy('epic'); if(k==='wilson') prgTrophy('wilson'); if(med==='g') prgTrophy('epicoro'); const aw=hsAward(k,rows.filter(r=>r.house>=0).map(r=>r.house));
  EP.last={k,t,pl,n:rows.length,med,rec:isRec,coins,rows:rows.slice(0,8).map(r=>[r.name,r.house,Math.round(r.t*10)/10,r.me?1:0]),add:aw.add,when:Date.now()}; epSave();
  toast(`⛰️ ${R.n}: ${fmtSecs(t)}`,`Llegas ${sxOrd(pl)} de ${rows.length}`+(med?' · '+epMedTxt(med):'')+(isRec?' · ¡récord!':''));
  EP.ph='end'; EP.res=EP.last; setTimeout(()=>{ if(EP.ph==='end'){ epEnd(true); sxSheet('epic'); } },2600); }

/* ---------- each frame ---------- */
// the speed of your legs in the race (from g3b.js's walking): the slope and how tired you are
function epSpeedK(sprint,dt){ if(!epRacing()) return 1; if(EP.ph==='count') return 0; const g=epGradeAtMe(); let k=epSlopeK(g); if(EP.exh) k*=sprint?0.62*6.8/10.5:0.62; return k; }
function epGradeAtMe(){ const vx=P.vx, vz=P.vz, v=Math.hypot(vx,vz); let dx,dz; if(v>0.5){ dx=vx/v; dz=vz/v; } else { dx=Math.cos(P.yaw); dz=Math.sin(P.yaw); } return (W.terrain(P.x+dx*3,P.z+dz*3)-W.terrain(P.x,P.z))/3; }
function epNow(){ return EP.clk; }
function epTick(dt){ EP.clk+=dt; if(!EP.on) return; const R=EP.route, t=epNow();
  if(EP.ph==='count'||EP.ph==='run'){ if(!['walk','photo','menu'].includes(S.mode)){ epEnd(false,'Descalificado: en The Epic se corre a pie'); return; } }
  if(EP.ph==='count'){ const p=epStartXZ()[0]; if(Math.hypot(P.x-p[0],P.z-p[1])>2.5){ P.x=p[0]; P.z=p[1]; P.vx=P.vz=0; } if(t>=EP.go){ EP.ph='run'; sxBeep(880,0.3); } }
  if(EP.ph==='run'){ // progress: the nearest point of the route a little behind or ahead of where you were
    let best=-1, bd=1e9; const i0=Math.max(0,EP.idx-8), i1=Math.min(R.p.length-1,EP.idx+70); for(let i=i0;i<=i1;i++){ const q=R.p[i], d=Math.hypot(q[0]-P.x,q[1]-P.z); if(d<bd){ bd=d; best=i; } }
    if(bd<28){ if(best>EP.idx) EP.idx=best; EP.off=0; } else { EP.off+=dt; }
    EP.s=R.cum[EP.idx]; const sp=Math.hypot(P.vx,P.vz), g=epGradeAtMe();
    // stamina
    let d=0; if(P.sprint&&sp>7.2&&!EP.exh) d-=0.034; if(g>0.03&&sp>2) d-=0.25*g; if(!P.sprint&&g<=0.03) d+=0.012; if(sp<3) d+=0.03; EP.sta=clamp(EP.sta+d*dt,0,1);
    if(EP.sta<=0.001&&!EP.exh){ EP.exh=true; epWarn('¡Agotado! Afloja un poco para recuperarte',2.5); } if(EP.exh&&EP.sta>=0.3) EP.exh=false;
    // controls and water
    while(EP.cpi<EP.cps.length&&EP.s>=EP.cps[EP.cpi]-6){ if(EP.cpi<EP.cps.length-1){ EP.sta=Math.min(1,EP.sta+0.4); EP.exh=EP.sta>=0.3?false:EP.exh; epWarn(`Control ${EP.cpi+1}: agua (+resistencia)`,2); sxBeep(740,0.12); } EP.cpi++; }
    if(EP.s>=R.L-6&&!EP.fin){ EP.fin=t-EP.go; epFinish(); }
    // your ghost: where you were each second
    EP.gT+=dt; if(EP.gT>=1){ EP.gT-=1; EP.gs.push(Math.round(EP.s)); }
    if(EP.off>4) epWarn('Te has salido: vuelve a la línea amarilla',1.5); }
  // the runners
  const el=Math.max(0,t-EP.go), cp=camera.position;
  for(const b of EP.bots){ if(EP.ph==='run'&&!b.fin){ const late=b.s>R.L*0.85?1.04:1; b.v=b.base*b.pace*late*epSlopeK(epGrade(R,b.s)); b.s+=b.v*dt; if(b.s>=R.L){ b.s=R.L; b.fin=el; } }
    const a=epAt(R,b.fin?R.L+0:b.s), nx=-Math.sin(a[2]), nz=Math.cos(a[2]), x=a[0]+nx*b.lat, z=a[1]+nz*b.lat, R0=b.e.R, near=Math.hypot(x-cp.x,z-cp.z)<180;
    R0.root.visible=near; if(near){ R0.root.position.set(x,W.terrain(x,z),z); R0.root.rotation.set(0,-a[2],0); b.an+=dt*(b.v||0)*1.15; poseRig(R0,b.fin||EP.ph!=='run'?'idle':'run',b.an,clamp((b.v||0)/8,0.25,1)); } }
  if(EP.ghost){ const G=EP.ghost, i=Math.min(G.g.length-1,Math.floor(el)), f=el-Math.floor(el), s=EP.ph==='count'?0:G.g[i]+((G.g[Math.min(G.g.length-1,i+1)]-G.g[i])*f), a=epAt(R,s), R0=G.e.R, near=Math.hypot(a[0]-cp.x,a[1]-cp.z)<180;
    R0.root.visible=near&&EP.ph!=='end'; if(near){ R0.root.position.set(a[0],W.terrain(a[0],a[1]),a[1]); R0.root.rotation.set(0,-a[2],0); poseRig(R0,EP.ph==='run'?'run':'idle',el*7,0.8); } }
  EP.hidT-=dt; if(EP.hidT<=0){ EP.hidT=0.1; epHud(); } }
function epWarn(m,s){ EP.warn=m; EP.warnT=epNow()+(s||1.6); }
function epRank(){ const R=EP.route, rows=[{me:1,s:EP.fin?1e9-EP.fin:EP.s}]; for(const b of EP.bots) rows.push({s:b.fin?1e9-b.fin:b.s});
  for(const p of MP.peers.values()){ const s=p.out||p.cur; if(s&&s.ep&&s.ep[0]===EP.g%1e6) rows.push({s:s.ep[2]>0?1e9-s.ep[2]/10:s.ep[1]}); } rows.sort((a,b)=>b.s-a.s); return [rows.findIndex(r=>r.me)+1,rows.length]; }
function epHud(){ const R=EP.route, t=epNow(); if(!R) return; const el=EP.ph==='count'?0:EP.fin||Math.max(0,t-EP.go);
  $('epT').textContent=EP.ph==='count'?(t<EP.go-2?'3':t<EP.go-1?'2':t<EP.go?'1':'¡Ya!'):fmtSecs(el); const rk=epRank();
  $('epL').textContent=`${R.n} · puesto ${rk[0]} de ${rk[1]} · ${sxDec(EP.s/1000,1)} de ${sxDec(R.L/1000,1)} km`;
  const f=$('epF'); f.style.width=Math.round(EP.sta*100)+'%'; f.style.background=EP.exh?'#d6442a':EP.sta<0.3?'#e0a823':'#2e8b3d';
  const nx=EP.cps[EP.cpi], g=EP.ghost?EP.ghost.g[Math.min(EP.ghost.g.length-1,Math.floor(el))]:null;
  $('epS').textContent=EP.warn&&t<EP.warnT?EP.warn:EP.ph==='count'?'Espera a la salida':(nx!==undefined?(EP.cpi<EP.cps.length-1?`Agua en ${sxDec((nx-EP.s)/1000,1)} km`:`Meta en ${sxDec((nx-EP.s)/1000,1)} km`):'')+' · resistencia'+(g!==null&&g!==undefined?` · fantasma ${EP.s>=g?'+':'−'}${Math.abs(Math.round(EP.s-g))} m`:''); }

/* ---------- the room ---------- */
function epInvite(k){ if(!sxRoom()){ toast('Con la sala','Entra antes en una sala con amigos (menú → Amigos)'); return; } if(!sxCanStart()){ toast('The Epic','Termina antes lo que estás haciendo'); return; }
  const go=Date.now()+12000; EP.lobby={g:Date.now()%1e6,host:MP.id,go,k,ids:[MP.id]}; mpSend({t:'epo',g:EP.lobby.g,go,k}); sxHideSheets(); toast(`⛰️ ${EP.R[k].n} con la sala`,'Invitación enviada: salís en 12 s'); }
function epLobbyTick(){ const L=EP.lobby; if(!L||L.host!==MP.id||Date.now()<L.go) return; EP.lobby=null; const seed=(Math.random()*1e9)|0, t0=Date.now()+1500;
  mpSend({t:'epb',g:L.g,k:L.k,seed,nb:EP.nb,df:EP.df,t0}); epStart(L.k,{},{g:L.g,seed,nb:EP.nb,df:EP.df,go:epNow()+1.5+3.2}); }
function epNetIn(p,o){ if(!WP.s6||!EP.R) return; const off=Number.isFinite(o.ts)&&Math.abs(Date.now()-o.ts)<3600000?Date.now()-o.ts:0;
  if(o.t==='epo'&&EP.R[o.k]&&Number.isFinite(o.go)){ if(EP.on||SX.on) return; mpPrompt(`<b>${esc(p.n||'Un amigo')}</b> te invita a correr <b>${EP.R[o.k].n}</b>. ¿Te apuntas?`,'Correr',()=>{ if(!sxCanStart()){ toast('The Epic','Termina antes lo que estás haciendo'); return; }
      EP.lobby={g:o.g,host:p.id,go:o.go+off,k:o.k}; mpSend({t:'epj',g:o.g}); toast('Te has apuntado',`Salís en ${Math.max(1,Math.round((o.go+off-Date.now())/1000))} s`); },Math.max(2000,o.go+off-Date.now())); return; }
  if(o.t==='epj'&&EP.lobby&&EP.lobby.host===MP.id&&o.g===EP.lobby.g){ if(!EP.lobby.ids.includes(p.id)){ EP.lobby.ids.push(p.id); toast(`${p.n||'Un amigo'} se apunta`,''); } return; }
  if(o.t==='epb'&&EP.lobby&&EP.lobby.g===o.g&&EP.lobby.host===p.id&&EP.R[o.k]){ EP.lobby=null; if(!sxCanStart()) return; const go=epNow()+((o.t0+off)-Date.now())/1000+3.2;
    epStart(o.k,{},{g:o.g,seed:o.seed|0,nb:[0,3,5,7].includes(o.nb)?o.nb:5,df:clamp(o.df|0,0,2),go}); return; }
  if(o.t==='epx'&&EP.on&&o.g===EP.g) toast(p.n||'Tu amigo','Ha dejado la carrera'); }
function epNetState(o){ if(EP.on&&EP.net) o.ep=[EP.g%1e6,Math.round(EP.s),Math.round((EP.fin||0)*10),Math.max(0,Object.keys(EP.R).indexOf(EP.k))]; }

/* ---------- sheet, map and legend ---------- */
function epSheetHTML(room){ const ks=Object.keys(EP.R); if(!ks.length) return '<p>'+'No hay carrera por los montes en este mundo.'+'</p>';
  let h=WP.s6&&WP.s6.runIntro?'<p>'+WP.s6.runIntro+'</p>':'<p>'+'<b>The Epic</b> es la carrera por los montes (fell race) de 7 millas de los de Year 7 y Year 8 de Sedbergh Prep. Aquí, un recorrido de verdad por los caminos y pistas del valle: del colegio a los fells y vuelta, con agua en cada milla. La Mini Epic es un trozo corto para empezar.'+'</p>';
  const L=EP.last; if(L&&EP.R[L.k]) h+='<h3>'+'Tu última carrera'+'</h3><p class="note">'+`${EP.R[L.k].n}: ${fmtSecs(L.t)}, ${sxOrd(L.pl)} de ${L.n}`+(L.med?', '+epMedTxt(L.med):'')+'. '+(L.rec?'¡Récord! ':'')+`+${L.coins} monedas.`+'</p><table>'+L.rows.map((r,i)=>'<tr'+(r[3]?' class="me"':'')+'><td>'+sxOrd(i+1)+'</td><td>'+(r[1]>=0?hsDot(r[1]):'')+esc(r[0])+'</td><td>'+fmtSecs(r[2])+'</td></tr>').join('')+'</table>';
  h+=sxOpt('er','Recorrido',ks.map(k=>[k,EP.R[k].n+' · '+sxDec(EP.R[k].L/1000,1)+' km']),EP.k)+sxOpt('en','Rivales',[['0','0'],['3','3'],['5','5'],['7','7']],String(EP.nb))+sxOpt('ed','Nivel',TQ_DFN.map((n,i)=>[String(i),n]),String(EP.df));
  const R=EP.R[EP.k]||EP.R[ks[0]], M=epMedals(R.id), rec=EP.rec[R.id];
  h+='<p class="note">'+`Medallas: oro en ${fmtSecs(M.g)}, plata en ${fmtSecs(M.s)} y bronce en ${fmtSecs(M.b)}.`+' '+(rec?`Tu récord: ${fmtSecs(rec.t)} (corre contra tu fantasma, el corredor transparente).`:'Aún no tienes récord.')+'</p>';
  if(EP.lobby&&EP.lobby.host===MP.id) h+='<p class="note">'+`Invitación enviada: ${EP.lobby.ids.length} apuntados.`+'</p>';
  h+='<div class="row" style="margin-top:8px"><button class="btn primary" id="epRunB">'+'Correr'+'</button>'+(room?'<button class="btn" id="epRoomB">'+'Con la sala'+'</button>':'')+'<button class="btn small" id="epGoB">'+'Ir a la salida'+'</button></div>';
  h+='<h3>'+'Cómo se corre'+'</h3><ul><li>'+'A pie, con el joystick y <b>Esprint</b>. La línea amarilla marca el camino; la barra de arriba es tu <b>resistencia</b>.'+'</li><li>'+'Esprintar y subir la gastan; trotar en llano o cuesta abajo la recupera, y en cada <b>control de agua</b> (cada milla) recuperas mucho. Sin resistencia vas despacio hasta que se rellena un poco.'+'</li><li>'+'Los muros no te paran en la carrera, pero si te sales de la línea no avanzas. Subirte a algo es descalificación.'+'</li><li>'+'Los otros corredores son de las cuatro casas; tus amigos de la sala corren contigo de verdad.'+'</li></ul>'; return h; }
function epSheetWire(B,T){ if(T!=='epic') return; const on=(sel,f)=>B.querySelectorAll('['+sel+']').forEach(b=>b.onclick=()=>{ f(b.getAttribute(sel)); epSave(); sxSheet(T); });
  on('data-sxer',v=>EP.k=v); on('data-sxen',v=>EP.nb=+v); on('data-sxed',v=>EP.df=+v);
  const r=$('epRunB'); if(r) r.onclick=()=>sxStart(EP.k,{}); const rm=$('epRoomB'); if(rm) rm.onclick=()=>epInvite(EP.k); const g=$('epGoB'); if(g) g.onclick=()=>sxGoTo('epic'); }
function epDrawMap(g,m2c,s,big){ const R=EP.on?EP.route:epMain(); if(!R) return; g.strokeStyle=EP.on?'#f2c230':'rgba(242,194,48,0.7)'; g.lineWidth=(EP.on?2.4:1.4)*s; g.setLineDash(EP.on?[]:[4*s,3*s]); g.beginPath();
  for(let i=0;i<R.p.length;i+=3){ const c=m2c(R.p[i][0],R.p[i][1]); i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]); } g.stroke(); g.setLineDash([]);
  if(EP.on){ for(const s0 of EP.cps.slice(0,-1)){ const a=epAt(R,s0), c=m2c(a[0],a[1]); g.fillStyle='#2a6fb0'; g.beginPath(); g.arc(c[0],c[1],2.2*s,0,7); g.fill(); }
    for(const b of EP.bots){ const a=epAt(R,b.s), c=m2c(a[0],a[1]); g.fillStyle=hsH(b.house).c; g.strokeStyle='#fff'; g.lineWidth=0.8*s; g.beginPath(); g.arc(c[0],c[1],1.7*s,0,7); g.fill(); g.stroke(); } }
  if(EP.start&&big){ const c=m2c(EP.start[0],EP.start[1]); g.fillStyle='#16231b'; g.font='800 '+(6*s)+'px system-ui, sans-serif'; g.textAlign='center'; g.fillText('⛰️ '+epTitle(),c[0],c[1]-6*s); } }
function epLegend(){ if(!epMain()) return ''; return '<div><i style="background:#f2c230;border-radius:2px;height:4px;margin-top:6px"></i>'+epTitle()+': '+'el recorrido (a trazos; en la carrera, línea seguida con el agua en azul y los corredores con el color de su casa)</div>'; }
