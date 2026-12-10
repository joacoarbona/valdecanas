/* ===== g3at.js: athletics and swimming (S6, Casterton): races in lanes, the long jump and the cricket-ball throw ===== */
// Races (100 m on the straight, 200 m round the oval with staggered starts, 2 or 4 lengths of the school's pool): «En sus
// puestos», «Listos», «¡Ya!»; tapping Izq. and Dcha. in turn makes the speed (alternating is worth more than one button; in
// the pool the stroke has a rhythm: faster than it is worse), and in the pool «Volteo» at the wall. The others are bots of
// the four houses, or friends of the room, each one running their own athlete. The long jump and the throw: a run-up of
// taps, the take-off before the board or the line, and the angle held and let go; three tries, the best counts.
var ATL={auto:false,style:'crol',k:'',C:[],me:null,ph:'off',t0:0,go:0,fs:0,en:0,last:'',rate:0,res:null,fe:null,lobby:null,net:false,g:0,simRate:null,endT:0,msg:'',msgT:0,dive:false};
const AT_SW={crol:{n:'Crol',v:1.85,r:2.6,alt:1},espalda:{n:'Espalda',v:1.65,r:2.4,alt:1},braza:{n:'Braza',v:1.45,r:1.5,alt:0}};
const AT_RUNV=8.2, AT_RATE=7;
function atLoad(){ try{ const o=JSON.parse(store.get('vg_at')||'null'); if(o){ ATL.auto=!!o.auto; if(AT_SW[o.style]) ATL.style=o.style; } }catch(e){} }
function atSave(){ store.set('vg_at',JSON.stringify({auto:ATL.auto,style:ATL.style})); }
atLoad();
function atIsRace(k){ return k==='run100'||k==='run200'||k==='swim2'||k==='swim4'; }
function atIsSwim(k){ return k==='swim2'||k==='swim4'; }
function atDist(k){ return k==='run100'?100:k==='run200'?200:(k==='swim2'?2:4)*SX.PF.pl; }
function atBotName(i){ return 'Dorsal '+(11+i*7)%90; }

/* ---------- start ---------- */
// net: {seed, ids:[[id,house,name]], go (local seconds)} for a race with the room
function atStart(k,opt,net){ ATL.k=k; ATL.res=null; ATL.C=[]; ATL.fe=null; ATL.fs=0; ATL.en=0; ATL.last=''; ATL.rate=0; ATL.msg=''; ATL.endT=0; ATL.net=!!net; ATL.g=net?net.g:0;
  const seed=net?net.seed:(Math.random()*1e9)|0, rnd=sxRng(seed); SX.g=ATL.g; SX.net=ATL.net;
  if(atIsRace(k)){ const swim=atIsSwim(k), n=swim?SX.PF.n:SX.TF.n, order=swim?[2,3,1,4]:[3,4,2,5,1,6]; const hum=net?net.ids:[[MP.id||'me',HS.me,'Tú']];
    let bh=((net?hum[0][1]:HS.me)+1)%4; const rnd2=sxRng(seed+7);
    for(let i=0;i<n;i++){ const lane=order[i], H=hum[i]; let house, me=false, peer=null, name;
      if(H){ house=H[1]; me=H[0]===(MP.id||'me')||(!net&&i===0); peer=me?null:H[0]; name=me?'Tú':(H[2]||'Amigo'); }
      else { house=bh; bh=(bh+1)%4; name=atBotName(i); }
      const c={lane,house,me,peer,name,d:0,v:0,fin:0,an:rnd()*3,bot:H?null:{v:(swim?0.8+rnd()*0.17:6.9+rnd()*1.05),re:0.14+rnd()*0.16,tq:0.45+rnd()*0.5},turn:0,dv:0,dvT:0,wall:-1};
      c.e=sxMake(swim?'swim':'run',house,me,rnd2,{name}); ATL.C.push(c); if(me) ATL.me=c; }
    ATL.C.sort((a,b)=>a.lane-b.lane); ATL.ph='set'; const t=sxNow(); ATL.t0=net?net.go-2.6:t+0.6; ATL.go=net?net.go:ATL.t0+2.6+rnd()*0.9; ATL.dive=false;
    if(swim){ sxLight(true); toast(`${SX_EV[k].ic} ${SX_EV[k].n}`,`${AT_SW[ATL.style].n} · ${sxDec(SX.PF.pl,1)} m por largo · toca Izq. y Dcha. al ritmo`); }
    else toast(`${SX_EV[k].ic} ${SX_EV[k].n}`,ATL.auto?'Corres solo: mira y anima':'Toca Izq. y Dcha. por turnos, muy rápido, desde el «¡Ya!»');
    atPlaceAll(0); return; }
  // field events: you and three of the other houses
  const F=SX.TF, me={e:sxMake('run',HS.me,true,rnd,{name:'Tú'})}, bots=[];
  for(let i=1;i<4;i++){ const house=(HS.me+i)%4, base=k==='jump'?3.25+rnd()*1.25:27+rnd()*17, marks=[]; for(let j=0;j<3;j++) marks.push(rnd()<0.14?-1:Math.max(0.5,base+(rnd()-0.5)*(k==='jump'?0.5:6))); bots.push({house,name:atBotName(i),marks}); }
  ATL.fe={k,att:0,tries:[],ph:'runup',u:0,v:0,ang:0,t:0,me,bots,tu:0,foul:false,mark:0,ball:null,best:-1};
  if(k==='throw'){ const ball=new THREE.Mesh(new THREE.SphereGeometry(0.07,10,8),new THREE.MeshLambertMaterial({color:0xb0221c})); ATL.fe.ball=sxTmp(ball); ball.visible=false;
    for(let d=10;d<=60;d+=10){ const p=sxTW(F,F.tu+d,F.tv+2.2), cone=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.4,10),new THREE.MeshLambertMaterial({color:0xf07f1e})); cone.position.set(p[0],W.terrain(p[0],p[1])+0.2,p[1]); sxTmp(cone);
      const t=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(64,32,(c,w,h)=>{ c.fillStyle='#fff'; c.font='900 24px system-ui'; c.textAlign='center'; c.fillText(d+' m',w/2,24); }),depthTest:false})); t.position.set(p[0],W.terrain(p[0],p[1])+0.85,p[1]); t.scale.set(1.2,0.6,1); sxTmp(t); } }
  const mk=new THREE.Mesh(new THREE.RingGeometry(0.22,0.34,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xf2c230,depthWrite:false})); ATL.fe.mk=sxTmp(mk); mk.visible=false;
  atFieldReset(); toast(`${SX_EV[k].ic} ${SX_EV[k].n}`,k==='jump'?'Carrerilla tocando; Saltar antes de la tabla, mantén para el ángulo y suelta':'Carrerilla tocando; Lanzar antes de la raya, mantén para el ángulo y suelta'); }
function atClear(){ ATL.C=[]; ATL.me=null; ATL.fe=null; ATL.ph='off'; ATL.net=false; }

/* ---------- tapping ---------- */
function atTapRate(dt){ ATL.en*=Math.exp(-dt/0.45); if(ATL.simRate!==null) return ATL.simRate; if(ATL.auto&&!atIsSwim(ATL.k)) return AT_RATE*0.86; if(ATL.auto) return AT_SW[ATL.style].r; return ATL.en/0.45; }
function atBtn(b,down){ const k=ATL.k, t=sxNow();
  if(atIsRace(k)){ if(!down||b==='C') return; const c=ATL.me; if(!c) return;
    if(ATL.ph==='set'){ if(ATL.net||t<ATL.t0+0.5) return; ATL.fs++; ATL.t0=t+1.2; ATL.go=ATL.t0+2.6+Math.random()*0.9; atMsg('¡Salida nula! Otra vez',1.6); return; }
    if(ATL.ph!=='run'||c.fin) return; const swim=atIsSwim(k);
    if(swim&&!c.dive){ c.dive=true; c.diveT=t; return; }
    if(swim&&c.turn<=0&&atWallNear(c)){ atTurn(c,t); return; }
    const alt=swim?AT_SW[ATL.style].alt:1; ATL.en+=(alt&&b===ATL.last)?0.6:1; ATL.last=b; return; }
  const E=ATL.fe; if(!E) return;
  if(b==='A'&&down&&E.ph==='runup'&&E.v>0.6){ E.tu=E.u; E.foul=E.u>atBoard(); E.ph='angle'; E.ang=0; E.t=0; return; }
  if(b==='A'&&!down&&E.ph==='angle'){ atRelease(); return; }
  if(!down||(b!=='A'&&b!=='B')||E.ph!=='runup') return; ATL.en+=(b===ATL.last)?0.6:1; ATL.last=b; }
function atMsg(m,s){ ATL.msg=m; ATL.msgT=sxNow()+(s||1.4); }

/* ---------- races ---------- */
function atWallNear(c){ const pl=SX.PF.pl, D=atDist(ATL.k); if(c.d>D-pl+0.01) return false; const r=c.d%pl, dw=pl-r; return dw<1.7&&dw>0.15&&c.wall!==Math.floor(c.d/pl); }
function atTurn(c,t){ const pl=SX.PF.pl, dw=pl-(c.d%pl), q=clamp(1-Math.abs(dw-0.9)/0.8,0,1); c.wall=Math.floor(c.d/pl); c.d=Math.ceil(c.d/pl-1e-6)*pl; c.turn=0.75-0.35*q; c.tq=q; c.v=AT_SW[ATL.style].v*(0.85+0.4*q);
  if(c.me) atMsg(q>0.8?'¡Volteo perfecto!':q>0.4?'Buen volteo':'Volteo flojo',1.1); }
function atStepRace(dt){ const k=ATL.k, swim=atIsSwim(k), D=atDist(k), t=sxNow(), sw=AT_SW[ATL.style];
  if(ATL.ph==='set'){ if(t>=ATL.go){ ATL.ph='run'; sxBeep(880,0.25); atMsg('¡Ya!',0.8); } atPlaceAll(dt); return; }
  if(ATL.ph==='end'){ atPlaceAll(dt); return; }
  const rate=atTapRate(dt); ATL.rate=rate; const tr=t-ATL.go;
  for(const c of ATL.C){ if(c.fin){ c.v*=Math.exp(-dt*1.2); c.dv+=c.v*dt; continue; }
    if(c.peer){ atPeerStep(c,dt); continue; }
    let vt;
    if(swim){ if(!c.dive){ if(c.bot&&tr>c.bot.re) { c.dive=true; c.diveT=ATL.go+c.bot.re; } else if(!c.bot&&tr>1.0){ c.dive=true; c.diveT=t; } else continue; }
      const dt0=t-c.diveT; if(dt0<0.9){ c.d=Math.min(3.2,3.2*dt0/0.9); c.v=2.1; c.air=dt0; continue; } c.air=0;
      if(c.turn>0){ c.turn-=dt; continue; }
      if(c.bot){ vt=sw.v*c.bot.v; if(atWallNear(c)&&(sw.n)&&(SX.PF.pl-c.d%SX.PF.pl)<0.6+0.6*c.bot.tq){ c.wall=Math.floor(c.d/SX.PF.pl); c.d=Math.ceil(c.d/SX.PF.pl-1e-6)*SX.PF.pl; c.turn=0.75-0.35*c.bot.tq; c.v=sw.v*(0.85+0.4*c.bot.tq); continue; } }
      else { const x=rate/sw.r, g=x<=1?x:Math.max(0.55,1-0.35*(x-1)); vt=sw.v*g; if(c.d%SX.PF.pl>SX.PF.pl-0.05&&c.d<D-1&&c.wall!==Math.floor(c.d/SX.PF.pl)){ atTurn(c,t); c.tq=0; c.turn=1.2; c.v=sw.v*0.5; if(c.me) atMsg('Sin volteo: toca «Volteo» antes de la pared',1.6); continue; } }
      c.v+=(vt-c.v)*Math.min(1,dt*1.8); }
    else { if(c.bot&&tr<c.bot.re) continue; const fat=k==='run200'&&c.d>140?1-0.08*(c.d-140)/60:1;
      vt=c.bot?c.bot.v*fat:AT_RUNV*Math.min(1,rate/AT_RATE)*fat; c.v+=(vt-c.v)*Math.min(1,dt*(vt>c.v?1.5:2.4)); }
    const d0=c.d; c.d+=c.v*dt; if(c.d>=D){ c.fin=Math.max(0.01,tr-(c.d-D)/Math.max(0.1,c.v)); c.d=D; c.dv=0; if(c.me){ sxBeep(660,0.2); } }
    c.an+=dt*(swim?(c.bot?sw.r*1.6:Math.max(0.6,rate)*1.6):c.v*1.15); }
  atPlaceAll(dt); const me=ATL.me, all=ATL.C.every(c=>c.fin||(c.peer&&me.fin&&t-ATL.go-me.fin>15));
  if(me&&me.fin&&!ATL.endT) ATL.endT=t; if(all||(ATL.endT&&t-ATL.endT>(ATL.net?16:9))) atRaceEnd(); }
function atPeerStep(c,dt){ const p=MP.peers.get(c.peer), s=p&&(p.out||p.cur); if(s&&s.sx&&s.sx[0]===ATL.g%1e6){ const dT=s.sx[1]/10; c.fin=s.sx[2]>0?s.sx[2]/100:0; const e=dT-c.d; c.v=clamp(c.v+(e*2-c.v)*Math.min(1,dt*3),0,12); c.d=Math.min(atDist(ATL.k),Math.max(c.d,c.d+c.v*dt)); c.dive=c.d>0.2; c.an+=dt*c.v*1.15; } }
function atPlaceAll(dt){ const swim=atIsSwim(ATL.k), k=ATL.k;
  for(const c of ATL.C){ const e=c.e; let x,z,yaw,y;
    if(swim){ const F=SX.PF, q=sxPoolXY(F,c.lane,Math.min(c.d,atDist(k))); x=q[0]; z=q[1]; const dir=q[2]===0?1:-1; yaw=Math.atan2(F.uz*dir,F.ux*dir); const wy=F.y-0.06;
      if(!c.dive){ y=F.y+0.5; const off=sxTW(F,-F.pl/2-0.45,(c.lane-(F.n+1)/2)*F.lw); x=off[0]; z=off[1]; } else if(c.air&&c.air<0.9){ const a=c.air/0.9; y=F.y+0.5*(1-a)+0.9*Math.sin(a*Math.PI)*0.5-0.4*a; } else y=(c.turn>0||(c.fin&&c.v<0.4))?wy-0.85:wy-0.4; }
    else { const q=sxLaneXZ(SX.TF,c.lane,c.d+c.dv,k); x=q[0]; z=q[1]; yaw=q[2]; y=W.terrain(x,z); }
    e.x=x; e.z=z; e.y=y; e.yaw=yaw; e.noSh=swim; atPose(c); }
  const m=ATL.me; if(m){ P.x=m.e.x; P.z=m.e.z; P.y=m.e.y; P.yaw=m.e.yaw; P.vx=P.vz=P.vy=0; P.onGround=true; P.swim=false; } }
function atPose(c){ const R=c.e.R, swim=atIsSwim(ATL.k), st=ATL.style;
  if(!swim){ if(ATL.ph==='set'&&!c.v){ poseRig(R,'idle',T,0.3); if(ATL.k==='run100'&&sxNow()>ATL.t0+1.2){ R.body.rotation.z=-0.55; R.body.position.y=0.72; R.lL.hg.rotation.z=0.7; R.lL.kn.rotation.z=-1.1; R.lR.hg.rotation.z=-0.3; R.lR.kn.rotation.z=-0.6; R.aL.sg.rotation.z=R.aR.sg.rotation.z=0.4; } return; }
    if(c.fin&&c.v<1){ poseRig(R,ATL.res&&ATL.res.order[0]===c?'cheer':'idle',T,0.5); return; } poseRig(R,'run',c.an,clamp(c.v/8,0.25,1)); return; }
  if(!c.dive){ poseRig(R,'idle',T,0.3); if(ATL.ph==='set'&&sxNow()>ATL.t0+1.2){ R.body.rotation.z=-0.9; R.body.position.y=0.62; R.aL.sg.rotation.z=R.aR.sg.rotation.z=-0.2; } return; }
  if(c.air&&c.air<0.9){ poseRig(R,'swim',0,0.5); R.body.rotation.z=-1.0-0.5*c.air; R.aL.sg.rotation.z=R.aR.sg.rotation.z=2.9; return; }
  if(c.turn>0||(c.fin&&c.v<0.4)){ poseRig(R,'tread',T,0.5); return; }
  if(st==='braza'){ poseRig(R,'swim',0,0.5); const s=Math.sin(c.an*1.3); R.aL.sg.rotation.set(0,1.1*s,2.4+0.5*s); R.aR.sg.rotation.set(0,-1.1*s,2.4+0.5*s); R.lL.kn.rotation.z=R.lR.kn.rotation.z=-0.6-0.6*s; R.lL.hg.rotation.x=0.4*s; R.lR.hg.rotation.x=-0.4*s; return; }
  poseRig(R,'swim',c.an*0.62,0.8); if(st==='espalda'){ R.body.rotation.z=-1.32+Math.PI; R.body.position.y=0.42; R.headG.rotation.z=-0.6; } }
function atRaceEnd(){ if(ATL.ph==='end') return; ATL.ph='end'; SX.ph='end'; const k=ATL.k, D=SX_EV[k]; const t=sxNow();
  for(const c of ATL.C) if(!c.fin){ c.fin=c.peer?0:(t-ATL.go)+(atDist(k)-c.d)/Math.max(0.5,c.v); }
  const fin=ATL.C.filter(c=>c.fin>0).sort((a,b)=>a.fin-b.fin), dnf=ATL.C.filter(c=>!(c.fin>0)), order=fin.concat(dnf); ATL.res={order};
  const me=ATL.me, pl=order.indexOf(me)+1, rec=HS.rec[k], isRec=me&&me.fin>0&&!ATL.auto&&(rec===undefined||me.fin<rec); if(isRec){ HS.rec[k]=me.fin; }
  const coins=pl===1?10:pl===2?6:pl===3?4:2; prgEarn(coins+(isRec?5:0),D.n+': '+sxOrd(pl)+(isRec?' y récord':'')); if(pl===1) prgTrophy(atIsSwim(k)?'swim':'atoro');
  const aw=hsAward(k,order.map(c=>c.house));
  const rows=order.map((c,i)=>'<tr'+(c===me?' class="me"':'')+'><td>'+sxOrd(i+1)+'</td><td>'+hsDot(c.house)+esc(c.name)+'</td><td>'+(c.fin>0?fmtSecs(c.fin):'–')+'</td><td>+'+HS_PTS[Math.min(i,7)]+'</td></tr>').join('');
  const html='<h3>'+D.ic+' '+(pl===1?'¡Has ganado!':`Llegas ${sxOrd(pl)}`)+'</h3><p class="big">'+(me&&me.fin>0?fmtSecs(me.fin):'')+'</p>'+(isRec?'<p class="note">'+'¡Récord tuyo!'+'</p>':'')+(ATL.auto?'<p class="note">'+'Con «Correr solo» no cuentan los récords.'+'</p>':'')
    +'<table><tr><th></th><th>'+'Atleta'+'</th><th>'+'Tiempo'+'</th><th>'+'Casa'+'</th></tr>'+rows+'</table><p class="note">'+`+${coins+(isRec?5:0)} monedas. Puntos para las casas: ${HS_DEF.map((h,i)=>h.n+' '+aw.add[i]).join(', ')}.`+'</p>'+hsDayHTML(aw);
  setTimeout(()=>{ if(SX.on&&SX.k===k) sxEndCard(html,ATL.net?[]:[['sxAgain','Otra vez','primary',()=>{ $('sxEnd').hidden=true; sxStart(k,{}); }]]); },1400); }

/* ---------- the long jump and the throw ---------- */
function atBoard(){ const F=SX.TF; return ATL.k==='jump'?F.jb:F.tu; }
function atFieldReset(){ const E=ATL.fe, F=SX.TF; E.ph='runup'; E.u=E.k==='jump'?F.ju0:F.tu-9; E.v=0; E.ang=0; E.t=0; ATL.en=0; ATL.last=''; E.me.e.R.root.visible=true; if(E.ball) E.ball.visible=false; E.mk.visible=false; atFieldPlace(); }
function atFieldPlace(){ const E=ATL.fe, F=SX.TF, vv=E.k==='jump'?F.jv:F.tv, e=E.me.e; let u=E.u, y=0;
  if(E.ph==='flight'&&E.k==='jump'){ const a=clamp(E.t/E.T,0,1); u=E.tu+(E.land-E.tu)*a; y=Math.max(0,E.vy*E.t-4.9*E.t*E.t)*0.9; }
  const p=sxTW(F,u,vv); e.x=p[0]; e.z=p[1]; e.y=W.terrain(p[0],p[1])+y; e.yaw=Math.atan2(F.uz,F.ux); const R=e.R;
  if(E.ph==='runup') poseRig(R,E.v>0.4?'run':'idle',E.v>0.4?ATL.fe.an||0:T,clamp(E.v/8,0.25,1));
  else if(E.ph==='angle'){ poseRig(R,'run',0.4,0.8); if(E.k==='throw'){ R.aR.sg.rotation.z=-1.2-E.ang/60*1.5; R.aR.el.rotation.z=0.6; } else { R.aL.sg.rotation.z=R.aR.sg.rotation.z=1.5; } }
  else if(E.ph==='flight'){ if(E.k==='jump'){ poseRig(R,'air',T,0.8); R.aL.sg.rotation.z=R.aR.sg.rotation.z=2.2; R.lL.hg.rotation.z=R.lR.hg.rotation.z=1.0; } else { poseRig(R,'idle',T,0.4); R.aR.sg.rotation.z=1.9; } }
  else { if(E.k==='jump'&&!E.foul){ poseRig(R,'idle',T,0.3); R.body.position.y=0.45; R.lL.hg.rotation.z=R.lR.hg.rotation.z=1.4; R.lL.kn.rotation.z=R.lR.kn.rotation.z=-0.2; R.aL.sg.rotation.z=R.aR.sg.rotation.z=0.9; } else poseRig(R,'idle',T,0.3); }
  P.x=e.x; P.z=e.z; P.y=e.y; P.yaw=e.yaw; P.vx=P.vz=P.vy=0; P.onGround=true; }
function atRelease(){ const E=ATL.fe, F=SX.TF; const th=E.ang*Math.PI/180; E.ph='flight'; E.t=0;
  if(E.k==='jump'){ const v=E.v, d=v*v*Math.sin(2*th)/9.81*0.92; E.vy=v*Math.sin(th); E.T=Math.max(0.25,2*E.vy/9.81); E.land=E.tu+d+0.3; E.mark=E.foul?-1:Math.max(0,E.land-F.jb); }
  else { const vb=13.5+1.4*E.v, d=vb*vb*Math.sin(2*th)/9.81*0.85; E.T=Math.max(0.6,2*vb*Math.sin(th)/9.81*0.92); E.land=E.tu+0.6+d; E.mark=E.foul?-1:Math.max(0,E.land-F.tu); E.h=vb*vb*Math.sin(th)*Math.sin(th)/(2*9.81)*0.8; E.ball.visible=true; } }
function atStepField(dt){ const E=ATL.fe, F=SX.TF; if(!E||E.ph==='done') return; const k=E.k;
  if(E.ph==='runup'){ const rate=atTapRate(dt), vmax=k==='jump'?AT_RUNV:6.5; ATL.rate=rate; const vt=vmax*Math.min(1,rate/AT_RATE); E.v+=(vt-E.v)*Math.min(1,dt*(vt>E.v?1.4:2.4)); E.u+=E.v*dt; E.an=(E.an||0)+E.v*dt*1.15;
    if(ATL.auto&&k==='jump'&&E.u>F.jb-0.45&&E.v>0.6){ E.tu=E.u; E.foul=false; E.ph='angle'; E.ang=0; }
    if(ATL.auto&&k==='throw'&&E.u>F.tu-0.6&&E.v>0.6){ E.tu=E.u; E.foul=false; E.ph='angle'; E.ang=0; }
    if(E.u>atBoard()+(k==='jump'?0.8:0.4)){ E.foul=true; E.tu=E.u; E.mark=-1; E.ph='mark'; E.t=0; atMsg(k==='jump'?'Nulo: te has pasado de la tabla':'Nulo: has pisado la raya',1.8); } }
  else if(E.ph==='angle'){ const top=k==='jump'?45:60; E.ang=Math.min(top,E.ang+dt*top/(k==='jump'?0.75:1.0)); if(ATL.auto&&E.ang>=(k==='jump'?22:40)) atRelease(); else if(E.ang>=top) atRelease(); }
  else if(E.ph==='flight'){ E.t+=dt; if(k==='throw'){ const a=clamp(E.t/E.T,0,1), u=E.tu+0.6+(E.land-E.tu-0.6)*a, vv=F.tv, p=sxTW(F,u,vv), gy=W.terrain(p[0],p[1]); E.ball.position.set(p[0],gy+1.9*(1-a)+4*E.h*a*(1-a)+0.05,p[1]); }
    if(E.t>=E.T){ E.ph='mark'; E.t=0; const p=sxTW(F,E.land,k==='jump'?F.jv:F.tv); E.mk.position.set(p[0],W.terrain(p[0],p[1])+0.06,p[1]); E.mk.visible=!E.foul;
      atMsg(E.foul?'Nulo':fmtM(E.mark),2.2); if(!E.foul&&k==='jump'&&E.mark>4) prgTrophy('atsalto'); if(k==='throw'&&!E.foul) E.ball.position.y=W.terrain(p[0],p[1])+0.05; } }
  else if(E.ph==='mark'){ E.t+=dt; if(E.t>2.3){ E.tries.push(E.mark); E.att++; if(E.att>=3){ atFieldEnd(); return; } atFieldReset(); return; } }
  atFieldPlace(); }
function atFieldEnd(){ const E=ATL.fe, k=E.k, D=SX_EV[k]; ATL.ph='end'; SX.ph='end'; E.ph='done'; const best=a=>Math.max(-1,...a);
  const rows=[{name:'Tú',house:HS.me,b:best(E.tries),me:1,tr:E.tries}].concat(E.bots.map(b=>({name:b.name,house:b.house,b:best(b.marks),tr:b.marks}))).sort((a,b)=>b.b-a.b);
  const me=rows.find(r=>r.me), pl=rows.indexOf(me)+1, rec=HS.rec[k], isRec=me.b>0&&!ATL.auto&&(rec===undefined||me.b>rec); if(isRec) HS.rec[k]=me.b;
  const coins=pl===1?10:pl===2?6:pl===3?4:2; prgEarn(coins+(isRec?5:0),D.n+': '+sxOrd(pl)+(isRec?' y récord':'')); const aw=hsAward(k,rows.map(r=>r.house));
  const f=v=>v<0?'X':fmtM(v); const html='<h3>'+D.ic+' '+(pl===1?'¡Has ganado!':`Quedas ${sxOrd(pl)}`)+'</h3><p class="big">'+(me.b>0?fmtM(me.b):'Sin marca')+'</p>'+(isRec?'<p class="note">'+'¡Récord tuyo!'+'</p>':'')
    +'<table><tr><th></th><th></th><th>'+'Intentos'+'</th><th>'+'Mejor'+'</th></tr>'+rows.map((r,i)=>'<tr'+(r.me?' class="me"':'')+'><td>'+sxOrd(i+1)+'</td><td>'+hsDot(r.house)+esc(r.name)+'</td><td>'+r.tr.map(f).join(' · ')+'</td><td>'+f(r.b)+'</td></tr>').join('')+'</table>'
    +'<p class="note">'+`+${coins+(isRec?5:0)} monedas. Puntos para las casas: ${HS_DEF.map((h,i)=>h.n+' '+aw.add[i]).join(', ')}.`+'</p>'+hsDayHTML(aw);
  sxEndCard(html,[['sxAgain','Otra vez','primary',()=>{ $('sxEnd').hidden=true; sxStart(k,{}); }]]); }

/* ---------- each frame, the HUD and the camera ---------- */
function atStep(dt){ if(atIsRace(ATL.k)) atStepRace(dt); else atStepField(dt); atHud(); }
function atHud(){ const k=ATL.k, U=SX.hud, D=SX_EV[k], t=sxNow(); U.title=D.ic+' '+D.n+' · '+hsH(HS.me).n; U.ring=0; U.meter=null; U.A=null; U.B=null; U.C=null;
  if(atIsRace(k)){ const me=ATL.me, swim=atIsSwim(k), sw=AT_SW[ATL.style];
    if(ATL.ph==='set'){ const s=t<ATL.t0+1.2?'En sus puestos…':t<ATL.t0+2.4?'Listos…':'…'; U.main=s; U.sub=swim?sw.n+' · '+sxDec(atDist(k),1)+' m':'Calle '+(me?me.lane:''); U.hint=ATL.net?'Con la sala: todos salís a la vez':'No toques hasta el «¡Ya!» (si no, salida nula)'; }
    else { const el=me&&me.fin?me.fin:Math.max(0,t-ATL.go); U.main=fmtSecs(el); const ord=ATL.C.slice().sort((a,b)=>(b.fin?1e6-b.fin:b.d)-(a.fin?1e6-a.fin:a.d)), pos=ord.indexOf(me)+1;
      U.sub=`Vas ${sxOrd(pos)} · ${Math.round(me?me.d:0)} de ${Math.round(atDist(k))} m`+(swim?' · largo '+Math.min(Math.floor((me?me.d:0)/SX.PF.pl)+1,k==='swim2'?2:4):''); U.hint=ATL.msg&&t<ATL.msgT?ATL.msg:(swim&&me&&!me.dive?'¡Salta! Toca el botón grande':swim&&me&&atWallNear(me)?'¡La pared! Toca «Volteo»':ATL.auto?'Corres solo':'Izq. y Dcha. por turnos'+(swim?', al ritmo de la raya':', muy rápido')); }
    if(me&&!me.fin&&ATL.ph!=='end'){ const swim2=swim; U.meter=swim2?{l:'Ritmo',f:ATL.rate/(sw.r*1.6),k:1/1.6,c:ATL.rate>sw.r*1.15?'#d6442a':'#2a6fb0'}:{l:'Velocidad',f:me.v/AT_RUNV,c:'#2e8b3d'};
      const wall=swim&&me.dive&&atWallNear(me); U.A={t:swim&&!me.dive?'Salto':wall?'Volteo':'Dcha.',s:swim&&!me.dive?'a la piscina':wall?'¡ahora!':'',go:wall||(swim&&!me.dive)}; if(!(swim&&!sw.alt)) U.B={t:'Izq.'}; }
    return; }
  const E=ATL.fe; if(!E) return; U.main=`Intento ${Math.min(E.att+1,3)} de 3`; U.sub='Mejor: '+(E.tries.some(v=>v>0)?fmtM(Math.max(...E.tries)):'–')+(HS.rec[k]!==undefined?' · récord '+fmtM(HS.rec[k]):'');
  if(E.ph==='runup'){ U.meter={l:'Velocidad',f:E.v/(k==='jump'?AT_RUNV:6.5)}; U.A={t:k==='jump'?'Saltar':'Lanzar',s:'antes de la '+(k==='jump'?'tabla':'raya'),go:true,off:E.v<0.6}; U.B={t:'Izq.'}; U.hint=ATL.msg&&t<ATL.msgT?ATL.msg:(E.v<0.6?'Toca Izq. y el botón grande por turnos para coger carrerilla':`Pulsa ${k==='jump'?'Saltar':'Lanzar'} justo antes de la ${k==='jump'?'tabla blanca':'raya'}`); }
  else if(E.ph==='angle'){ const top=k==='jump'?45:60; U.meter={l:'Ángulo '+Math.round(E.ang)+'°',f:E.ang/top,k:(k==='jump'?22:40)/top,c:'#e07a1f'}; U.A={t:'Suelta',s:'en la raya'}; U.hint='Mantén y suelta cuando la barra llegue a la raya negra'; }
  else { U.hint=ATL.msg&&t<ATL.msgT?ATL.msg:''; } }
function atCam(){ const k=ATL.k, t=sxNow();
  if(atIsRace(k)){ const me=ATL.me; if(!me) return 4; const e=me.e;
    if(atIsSwim(k)){ const F=SX.PF; const q=sxTL(F,e.x,e.z); if(SX.view===1){ const dir=Math.cos(e.yaw)*F.ux+Math.sin(e.yaw)*F.uz>0?1:-1, p=sxTW(F,clamp(q[0]-dir*5,-F.L/2+0.6,F.L/2-0.6),q[1]); camT.pos.set(p[0],F.y+2.6,p[1]); camT.look.set(e.x+Math.cos(e.yaw)*4,F.y-0.2,e.z+Math.sin(e.yaw)*4); return 4; }
      const side=-SX.doorV, p=sxTW(F,clamp(q[0]*0.8,-F.L/2+1,F.L/2-1),side*(F.W/2-1.2)); camT.pos.set(p[0],F.y+3.1,p[1]); camT.look.set(e.x,F.y-0.2,e.z); return 3.5; }
    const F=SX.TF; if(SX.view===1){ camT.pos.set(e.x-Math.cos(e.yaw)*6,e.y+2.8,e.z-Math.sin(e.yaw)*6); camT.look.set(e.x+Math.cos(e.yaw)*6,e.y+1,e.z+Math.sin(e.yaw)*6); return 5; }
    const nx=Math.sin(e.yaw), nz=-Math.cos(e.yaw), q=sxTL(F,e.x,e.z), out=(q[1]*(nx*F.vx+nz*F.vz)+(q[0]-0)*0)>=0?1:-1, ld=ATL.C.reduce((m,c)=>Math.max(m,c.d),0), fx=e.x+Math.cos(e.yaw)*Math.min(3,(ld-me.d)*0.3), fz=e.z+Math.sin(e.yaw)*Math.min(3,(ld-me.d)*0.3);
    const L=13; camT.pos.set(fx+nx*out*L,e.y+4.2,fz+nz*out*L); camT.look.set(fx,e.y+0.9,fz); return 4; }
  const E=ATL.fe; if(!E) return 4; const e=E.me.e, F=SX.TF;
  if(E.k==='throw'&&(E.ph==='flight'||E.ph==='mark')){ const b=E.ball.position; camT.pos.set(e.x-F.ux*4+F.vx*6,e.y+5,e.z-F.uz*4+F.vz*6); camT.look.set(b.x,b.y,b.z); return 3; }
  const side=E.k==='jump'?-1:1; camT.pos.set(e.x+F.ux*2+F.vx*side*8,e.y+3,e.z+F.uz*2+F.vz*side*8); camT.look.set(e.x+F.ux*3,e.y+0.9,e.z+F.uz*3); return 4; }
function sxBeep(f,d){ if(!AC||!master) return; try{ const o=AC.createOscillator(), g=AC.createGain(); o.frequency.value=f; g.gain.value=0.08; o.connect(g); g.connect(master); o.start(); g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+d); o.stop(AC.currentTime+d+0.05); }catch(e){} }

/* ---------- the room: invitation, start, friends' lanes ---------- */
function atInvite(k){ if(!sxRoom()){ toast('Con la sala','Entra antes en una sala con amigos (menú → Amigos)'); return; } if(!sxCanStart()){ toast('Más deportes','Termina antes lo que estás haciendo'); return; }
  const go=Date.now()+12000; SX.lobby={g:Date.now()%1e6,host:MP.id,go,k,ids:[[MP.id,HS.me,mpName()]]}; mpSend({t:'sxo',g:SX.lobby.g,go,k,st:ATL.style}); sxHideSheets();
  toast(`${SX_EV[k].ic} ${SX_EV[k].n} con la sala`,'Invitación enviada: empieza en 12 s con los que se apunten'); }
function atLobbyHTML(){ const L=SX.lobby; if(!L||L.host!==MP.id) return ''; return '<p class="note">'+`Invitación enviada (${SX_EV[L.k].n}): ${L.ids.length} apuntados.`+' <button class="btn small" id="sxNowB">'+'Empezar ya'+'</button></p>'; }
function atLobbyTick(){ const L=SX.lobby; if(!L||L.host!==MP.id||Date.now()<L.go) return; SX.lobby=null; const ids=L.ids.filter(h=>h[0]===MP.id||MP.peers.has(h[0])).slice(0,atIsSwim(L.k)?4:6);
  if(!sxCanStart()){ toast('Más deportes','No has podido empezar: termina antes lo que estás haciendo'); return; } const seed=(Math.random()*1e9)|0, t0=Date.now()+1500;
  mpSend({t:'sxb',g:L.g,k:L.k,seed,ids,t0,st:ATL.style}); atNetBegin(L.k,{g:L.g,seed,ids,go:sxNow()+1.5+2.6},ids.length>1); }
function atNetBegin(k,net,many){ if(!many){ sxStart(k,{}); return; } sxHideSheets(); fadeTo(()=>{ if(SX.on) sxEnd(true); tqLeaveOthers(); SX.opt={}; SX.k=k; SX.on=true; SX.ph='ready'; SX.view=0; SX.hud={}; SX.exitT=0;
  setMode('sx'); S.snap=true; if(rig) rig.root.visible=false; document.body.classList.add('sxon'); atStart(k,{},net); sxUI(true); }); }
function sxNetIn(p,o){ if(!WP.s6||!SX.ok) return; const off=Number.isFinite(o.ts)&&Math.abs(Date.now()-o.ts)<3600000?Date.now()-o.ts:0;
  if(o.t==='sxo'&&SX_EV[o.k]&&atIsRace(o.k)&&Number.isFinite(o.go)){ if(SX.on||EP.on) return; const who=esc(p.n||'Un amigo');
    mpPrompt(`<b>${who}</b> te invita a <b>${SX_EV[o.k].n}</b>${atIsSwim(o.k)&&AT_SW[o.st]?' ('+AT_SW[o.st].n.toLowerCase()+')':''}. ¿Te apuntas?`,'Correr',()=>{ if(!sxCanStart()){ toast('Más deportes','Termina antes lo que estás haciendo'); return; }
      SX.lobby={g:o.g,host:p.id,go:o.go+off,k:o.k}; if(AT_SW[o.st]) ATL.style=o.st; mpSend({t:'sxj',g:o.g,h:HS.me}); toast('Te has apuntado',`Empieza en ${Math.max(1,Math.round((o.go+off-Date.now())/1000))} s`); },Math.max(2000,o.go+off-Date.now())); return; }
  if(o.t==='sxj'&&SX.lobby&&SX.lobby.host===MP.id&&o.g===SX.lobby.g){ if(!SX.lobby.ids.some(h=>h[0]===p.id)){ SX.lobby.ids.push([p.id,clamp(o.h|0,0,3),p.n||'Amigo']); toast(`${p.n||'Un amigo'} se apunta`,`Empieza en ${Math.max(1,Math.round((SX.lobby.go-Date.now())/1000))} s`); } return; }
  if(o.t==='sxb'&&SX.lobby&&SX.lobby.g===o.g&&SX.lobby.host===p.id&&Array.isArray(o.ids)&&SX_EV[o.k]){ if(!o.ids.some(h=>h[0]===MP.id)) return; SX.lobby=null; if(!sxCanStart()) return; if(AT_SW[o.st]) ATL.style=o.st;
    const goLocal=sxNow()+((o.t0+off)-Date.now())/1000+2.6; atNetBegin(o.k,{g:o.g,seed:o.seed|0,ids:o.ids,go:goLocal},true); return; }
  if(o.t==='sxx'&&SX.on&&ATL.net&&o.g===ATL.g){ const c=ATL.C.find(q=>q.peer===p.id); if(c&&!c.fin){ c.fin=0; c.peer=null; c.bot={v:atIsSwim(ATL.k)?0.85:7.3,re:0,tq:0.6}; toast(p.n||'Tu amigo','Ha dejado la carrera: sigue la máquina en su calle'); } } }
function sxNetState(o){ if(SX.on&&ATL.net&&ATL.me&&atIsRace(ATL.k)) o.sx=[ATL.g%1e6,Math.round(ATL.me.d*10),Math.round((ATL.me.fin||0)*100),ATL.me.lane]; }
function sxPeerHidden(s){ return !!(s&&s.sx&&SX.on&&ATL.net&&s.sx[0]===ATL.g%1e6); }
function atRulesHTML(kind){ if(kind==='swim') return '<h3>'+'Reglas'+'</h3><ul><li>'+'Sales del poyete con el «¡Ya!»: toca el botón grande para saltar al agua.'+'</li><li>'+'Cada toque es una brazada. Hay un ritmo bueno (la raya negra de la barra): más deprisa no vas más rápido, te cansas y pierdes.'+'</li><li>'+'En crol y espalda, alterna Izq. y Dcha.; en braza, el botón grande.'+'</li><li>'+'Al llegar a la pared, toca «Volteo» (a menos de 1,5 m): el mejor, a unos 90 cm. Si llegas sin volteo, pierdes tiempo.'+'</li></ul>';
  return '<h3>'+'Reglas'+'</h3><ul><li>'+'<b>100 m</b> en la recta; <b>200 m</b> una vuelta, con salida escalonada: cada uno en su calle.'+'</li><li>'+'Salir antes del «¡Ya!» es <b>salida nula</b>: se repite.'+'</li><li>'+'<b>Salto de longitud</b>: la marca va desde la tabla blanca hasta donde caes en la arena; pisar más allá de la tabla es nulo. El mejor ángulo, entre 20 y 25°.'+'</li><li>'+'<b>Lanzamiento de pelota de críquet</b>: desde la raya; el mejor ángulo, cerca de 40°. Tres intentos en cada uno; vale el mejor.'+'</li></ul>'; }
