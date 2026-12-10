/* ===== g3ck.js: cricket (S6, Casterton): a short match against a made-up school, 8 a side ===== */
// On the school's field (the square in the middle of the summer track) or on Kirkby Lonsdale Cricket Ground. Two innings of
// 1, 2 or 3 overs and 3 wickets each. Batting: «Batear» at the moment the ball reaches the bat (early pulls it to the leg
// side, late cuts it to the off side; the joystick aims too), «Alto» lifts it (six over the rope, or caught), «Correr» runs
// between the wickets (run out if the throw gets there first). Bowling: the joystick moves the mark where the ball will
// bounce and «Lanzar», held, sets the pace (faster, less accurate). The fielders are the machine's on both sides.
// Frame of the ground: u along the pitch (the striker's wicket at u = +10.06, the bowler runs in from -u), v across
// (+v the leg side of a right-handed batter, on the right of the TV view from behind the bowler).
var CK={gi:0,ov:2,rv:0,df:1,auto:false,G:null,F:null,ph:'off',inn:1,first:0,sc:[[0,0,0],[0,0,0]],target:0,B:null,P:{},fld:[],bat:[],bow:null,keep:null,ump:null,
  run:null,aim:{u:5,v:0},pow:0,chg:false,hp:null,msg:'',msgT:0,t:0,next:0,res:null,won:0,st:{p:0,w:0,l:0},ball:null,sixes:0};
const CK_HOME='#6b4428', CK_L=10.06, CK_POP=8.84, CK_BR=0.036, CK_RUN=6.2;
// 6 fielders (with the bowler and the keeper, 8 a side): [u, v] as a fraction of the boundary's radius
const CK_FP=[[0.42,-0.55],[-0.12,-0.62],[-0.5,-0.3],[-0.5,0.3],[0.0,0.62],[0.42,0.55]];
function ckLoad(){ try{ const o=JSON.parse(store.get('vg_ck')||'null'); if(o){ CK.gi=o.gi|0; CK.ov=[1,2,3].includes(o.ov)?o.ov:2; CK.rv=clamp(o.rv|0,0,2); CK.df=clamp(o.df===undefined?1:o.df|0,0,2); CK.auto=!!o.auto; if(o.st) CK.st=o.st; } }catch(e){} }
function ckSave(){ store.set('vg_ck',JSON.stringify({gi:CK.gi,ov:CK.ov,rv:CK.rv,df:CK.df,auto:CK.auto,st:CK.st})); }
ckLoad();
function ckGround(){ return clamp(CK.gi,0,Math.max(0,SX.CG.length-1)); }
function ckW(u,v){ return sxTW(CK.F,u,v); }
function ckL(x,z){ return sxTL(CK.F,x,z); }
function ckY(x,z){ return W.terrain(x,z); }
function ckBT(){ return CK.inn===1?CK.first:1-CK.first; }          // the side batting: 0 Casterton (you), 1 the rival
function ckYouBat(){ return ckBT()===0; }
function ckRiv(){ return TQ_RIV[CK.rv]; }
function ckMsg(m,s){ CK.msg=m; CK.msgT=sxNow()+(s||1.6); }

/* ---------- players ---------- */
function ckCap(R,col,helmet){ const m=new THREE.Mesh(new THREE.SphereGeometry(helmet?0.165:0.15,12,8,0,Math.PI*2,0,Math.PI*(helmet?0.6:0.5)),new THREE.MeshLambertMaterial({color:helmet?0x1c2436:col}));
  m.position.y=0.03; R.headG.add(m); if(!helmet){ const b=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.015,0.18),m.material); b.position.set(0.15,0.01,0); R.headG.add(b); }
  else { const g=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.14,0.2),new THREE.MeshLambertMaterial({color:0xb8bcc2})); g.position.set(0.15,-0.04,0); R.headG.add(g); } }
function ckPads(R){ const pm=new THREE.MeshLambertMaterial({color:0xf6f4ee}); for(const L of [R.lL,R.lR]){ const p=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.48,0.15),pm); p.position.set(0.05,-0.2,0); L.kn.add(p); } }
function ckBatMesh(R){ const g=new THREE.Group(), w=new THREE.MeshLambertMaterial({color:0xe2c48a}); const bl=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.56,0.11),w); bl.position.y=-0.5; g.add(bl);
  const h=new THREE.Mesh(new THREE.CylinderGeometry(0.017,0.017,0.3,6),new THREE.MeshLambertMaterial({color:0x22272e})); h.position.y=-0.08; g.add(h); g.position.set(0,-0.28,0); R.aR.el.add(g); return g; }
function ckMake(team,role,rnd){ const e=sxMake(role==='ump'?'ump':'white',-1,false,rnd,{team,role,v:0,tx:null,tz:null,anim:0,an:0}); const R=e.R;
  if(role==='bat'){ ckCap(R,0,true); ckPads(R); e.bat=ckBatMesh(R); } else if(role==='ump'){ } else ckCap(R,team===0?0x6b4428:new THREE.Color(ckRiv().c).getHex(),false);
  if(role==='keep'){ const gm=new THREE.MeshLambertMaterial({color:0xf2f2f2}); for(const a of [R.aL,R.aR]){ const gl=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.14,0.12),gm); gl.position.y=-0.3; a.el.add(gl); } ckPads(R); }
  return e; }
function ckBuildTeams(){ sxClear(); CK.ball=null; const rnd=sxRng((Math.random()*1e9)|0), bt=ckBT(), ft=1-bt, r=CK.G.r;
  CK.bat=[ckMake(bt,'bat',rnd),ckMake(bt,'bat',rnd)]; CK.bow=ckMake(ft,'bow',rnd); CK.keep=ckMake(ft,'keep',rnd); CK.ump=ckMake(2,'ump',rnd);
  CK.fld=CK_FP.map(q=>{ const e=ckMake(ft,'fld',rnd); e.hu=q[0]*r; e.hv=q[1]*r; return e; });
  if(!CK.ball){ CK.ball=sxTmp(new THREE.Mesh(new THREE.SphereGeometry(CK_BR*1.6,12,8),new THREE.MeshLambertMaterial({color:0xb0221c}))); }
  CK.mark=sxTmp(new THREE.Mesh(new THREE.RingGeometry(0.32,0.5,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xf2c230,depthWrite:false,transparent:true,opacity:0.95}))); CK.mark.renderOrder=3;
  CK.ends=[1,-1]; }
function ckAllF(){ return [CK.bow,CK.keep].concat(CK.fld); }
function ckSetE(e,u,v,face){ const p=ckW(u,v); e.x=p[0]; e.z=p[1]; e.y=ckY(p[0],p[1]); if(face!==undefined) e.yaw=face; }
function ckFace(e,x,z){ e.yaw=Math.atan2(z-e.z,x-e.x); }
// everybody back in place for the next ball
function ckReset(){ const F=CK.F, r=CK.G.r; CK.B=null; CK.run={n:0,go:false,t:0,ends:CK.ends}; CK.hp=null; CK.pow=0; CK.chg=false;
  ckSetE(CK.bat[0],CK.ends[0]*CK_POP+CK.ends[0]*0.15,0.22); ckSetE(CK.bat[1],CK.ends[1]*(CK_POP+0.6),1.4);
  ckSetE(CK.bow,-CK_L-7,0.6); ckSetE(CK.keep,CK_L+2.2,0); ckSetE(CK.ump,-CK_L-1.4,-0.9);
  for(const f of CK.fld){ ckSetE(f,f.hu,f.hv); f.tx=null; f.v=0; } const fz=ckW(-40,0), bz=ckW(40,0);
  for(const e of SX.E){ e.st='idle'; e.v=0; e.anim=0; if(e.role==='bat'){ const p=ckW(e===CK.bat[0]?-40:40,e===CK.bat[0]?0:1.4); ckFace(e,...(e===CK.bat[0]?fz:bz)); } else ckFace(e,...ckW(CK_POP,0)); }
  CK.ball.visible=true; const hb=ckW(-CK_L-8.7,0.9); CK.ball.position.set(hb[0],ckY(hb[0],hb[1])+1.1,hb[1]); CK.ph=ckYouBat()?'wait':'aim'; CK.t=sxNow(); if(CK.ph==='wait') CK.next=CK.t+1.0+Math.random()*0.6;
  CK.mark.visible=CK.ph==='aim'; for(const G of [CK.G]) for(const s of G.stumps) for(const m of s.userData.st){ if(m.userData.p0) { m.position.copy(m.userData.p0); m.rotation.set(0,0,0); } } }

/* ---------- a match ---------- */
function ckStart(opt){ CK.gi=ckGround(); CK.G=SX.CG[CK.gi]; CK.F=CK.G.F; CK.first=Math.random()<0.5?0:1; CK.inn=1; CK.sc=[[0,0,0],[0,0,0]]; CK.target=0; CK.res=null; CK.sixes=0; CK.ball=null;
  for(const s of CK.G.stumps) for(const m of s.userData.st) m.userData.p0=m.position.clone();
  if(!CK.G.rope) CK.G.rope=sxRope(CK.G,false); if(!CK.G.rope.visible){ CK.G.rope.visible=true; SX.ropeOn=CK.G.id==='colegio'?CK.G.rope:null; }
  ckBuildTeams(); ckReset(); sxBeep(700,0.2);
  toast(`🏏 Críquet: Casterton contra ${ckRiv().n}`,`${CK.ov} ${CK.ov===1?'over':'overs'} y 3 wickets por equipo · ${CK.first===0?'Bateas primero':'Lanzas primero'}`); }
function ckClear(){ CK.ph='off'; CK.B=null; CK.ball=null; CK.mark=null; CK.bat=[]; CK.fld=[]; CK.bow=null; CK.keep=null; CK.ump=null; if(CK.G&&CK.G.id==='colegio'&&CK.G.rope) CK.G.rope.visible=false; }
function ckOvers(b){ return Math.floor(b/6)+'.'+(b%6); }

/* ---------- the delivery ---------- */
// from the bowler's hand to the bounce point (bu, bv: u and v of the bounce) at speed sp; the ball then carries on
function ckDeliver(bu,bv,sp){ const x0=-CK_L+0.6, y0=2.05, v0=0.35, d1=bu-x0, t1=d1/sp, vy=(0-y0+0.5*9.81*t1*t1)/t1, vv=(bv-v0)/t1;
  const p=ckW(x0,v0); CK.B={u:x0,v:v0,y:y0,vu:sp,vv,vy,bounced:false,ph:'bowl',t0:sxNow(),hit:false,dead:false,traj:null,fi:null,gath:false,thr:null,b4:false,res:'',sp};
  CK.ph='ball'; CK.B.tC=ckContactT(CK.B); CK.mark.visible=false; sxBeep(420,0.08); }
// the time (from now) at which the ball reaches the batter's contact point
function ckContactT(B){ const s={u:B.u,v:B.v,y:B.y,vu:B.vu,vv:B.vv,vy:B.vy,bounced:false}; let t=0; const uc=CK_POP+0.3; while(t<3){ ckBallFly(s,0.005); t+=0.005; if(s.u>=uc) break; } return sxNow()+t; }
function ckBallFly(s,dt){ s.vy-=9.81*dt; const sp=Math.hypot(s.vu,s.vv,s.vy), k=0.0035*sp; s.vu-=k*s.vu*dt; s.vv-=k*s.vv*dt; s.vy-=k*s.vy*dt;
  s.u+=s.vu*dt; s.v+=s.vv*dt; s.y+=s.vy*dt; if(s.y<CK_BR){ s.y=CK_BR; if(s.vy<-1.2){ s.vy=-s.vy*(s.bounced?0.35:0.5); s.vu*=0.82; s.vv*=0.82; } else { s.vy=0; const h=Math.hypot(s.vu,s.vv), nh=Math.max(0,h-2.6*dt); if(h>0){ s.vu*=nh/h; s.vv*=nh/h; } } s.bounced=true; } }
// the machine's bowler: line and length by the level
function ckBotBowl(){ const lv=CK.df, len=2.6+Math.random()*(5.2-lv*0.8), line=(Math.random()-0.55)*(1.0-lv*0.25), sp=17.5+lv*2.2+Math.random()*3;
  CK.bowT=sxNow(); CK.bowPlan=[CK_L-len,line,sp]; CK.ph='runup'; }
// you bowl: the mark of the bounce, and the pace held on «Lanzar»
function ckBowl(p){ const a=CK.aim, err=0.06+0.32*p*p, bu=clamp(a.u+(Math.random()-0.5)*2*err*2,-2,CK_L-0.8), bv=a.v+(Math.random()-0.5)*2*err, sp=16.5+9.5*p;
  CK.bowT=sxNow(); CK.bowPlan=[bu,bv,sp]; CK.ph='runup'; CK.mark.visible=false; }

/* ---------- batting ---------- */
// press: lofted or not; the timing decides the quality and (with the joystick) the direction
function ckBat(lofted){ const B=CK.B; if(!B||B.ph!=='bowl'||B.hit||CK.hp||!ckYouBat()) return; const now=sxNow(), d=now-B.tC; CK.swing=now;
  if(Math.abs(d)>0.22){ ckMsg(d<0?'Demasiado pronto':'Demasiado tarde',1.2); CK.hp={miss:true}; return; } const jx=clamp(inp.mx||0,-1,1);
  CK.hp={d,lofted,jx}; if(d>=0) ckHitBall(CK.hp); }
function ckHitBall(h){ const B=CK.B; if(!B||B.hit) return; B.hit=true; CK.hp=null; const d=h.d, q=clamp(1-Math.abs(d)/0.2,0,1), edge=Math.abs(d)>0.14; let phi, sp, el;
  if(edge){ phi=(d>0?-1:1)*(150+Math.random()*25); sp=8+Math.random()*5; el=8+Math.random()*10; }
  else { phi=clamp(h.jx*75+(-d/0.15)*38,-112,112); sp=h.lofted?17+13*q:12+19*q; el=h.lofted?24+(1-q)*14:3+Math.random()*3; }
  const a=phi*Math.PI/180, e=el*Math.PI/180; B.vu=-Math.cos(a)*sp*Math.cos(e); B.vv=Math.sin(a)*sp*Math.cos(e); B.vy=sp*Math.sin(e); B.y=Math.max(B.y,0.35); B.bounced=false; B.ph='hit'; B.tHit=sxNow();
  sxBeep(edge?520:300+q*200,0.06); if(!edge&&q>0.85) ckMsg(h.lofted?'¡Bien arriba!':'¡Buen golpe!',1); else if(edge) ckMsg('¡Borde!',1);
  ckField(); if(ckYouBat()&&CK.auto) CK.autoRun=true; }
// the machine bats: how good the ball was decides how well it hits
function ckBotBat(){ const B=CK.B, lv=CK.df, onSt=Math.abs(B.v+B.vv*0)<0.5, len=CK_L-(B.bu||5), good=len>3.5&&len<7.5, Qd=(onSt?0.4:0)+(good?0.35:0)+clamp((B.sp-17)/10,0,1)*0.25;
  const pc=clamp(0.95-Qd*0.55+(lv-1)*0.06,0.2,0.95), r=Math.random(); if(r>pc){ B.botMiss=true; return; }
  const short=len>7.5, wide=B.vv>0.2||B.v>0.5, d=(Math.random()-0.5)*0.24*(1.2-Qd), jx=short?0.6+Math.random()*0.4:wide?-(0.5+Math.random()*0.5):(Math.random()-0.5)*1.2, lofted=Math.random()<0.18+lv*0.07;
  ckHitBall({d:Math.abs(d)>0.2?0.19:d,lofted,jx}); }

/* ---------- fielding ---------- */
// where the ball will be (no fielders): a list of [t, u, v, y, bounced, out-of-ground]
function ckTraj(B){ const s={u:B.u,v:B.v,y:B.y,vu:B.vu,vv:B.vv,vy:B.vy,bounced:B.bounced}, out=[], r=CK.G.r; let t=0;
  for(let i=0;i<400;i++){ ckBallFly(s,0.025); t+=0.025; const cu=s.u, cv=s.v; out.push([t,cu,cv,s.y,s.bounced,Math.hypot(...ckW(cu,cv).map((q,j)=>q-CK.G.c[j]))>r]); if(Math.hypot(s.vu,s.vv)<0.3&&s.y<=CK_BR+0.01) break; if(out[out.length-1][5]) break; } return out; }
function ckField(){ const B=CK.B, tr=ckTraj(B), lv=ckYouBat()?CK.df:1; B.traj=tr; let best=null;
  for(const f of ckAllF()){ const fp=ckL(f.x,f.z), rt=f.role==='keep'?0.12:0.3, sp=f.role==='keep'?5:6.6;
    for(const q of tr){ if(q[5]) break; if(q[3]>2.4) continue; const d=Math.hypot(q[1]-fp[0],q[2]-fp[1]), tf=rt+Math.max(0,d-0.9)/sp; if(tf<=q[0]){ if(!best||q[0]<best.t) best={f,t:q[0],u:q[1],v:q[2],air:!q[4]&&q[3]>0.15}; break; } } }
  if(!best&&tr.length&&!tr[tr.length-1][5]){ const q=tr[tr.length-1]; let bt=1e9; for(const f of ckAllF()){ const fp=ckL(f.x,f.z), tf=0.3+Math.hypot(q[1]-fp[0],q[2]-fp[1])/6.6; if(tf<bt){ bt=tf; best={f,t:Math.max(q[0],tf),u:q[1],v:q[2],air:false}; } } }
  B.fi=best; if(best){ const p=ckW(best.u,best.v); best.f.tx=p[0]; best.f.tz=p[1];
    const cp=best.air?clamp((best.f.role==='keep'?0.5:0.62)+0.1*(lv-1)-Math.max(0,Math.hypot(B.vu,B.vv)-22)*0.02,0.25,0.9):1; best.catchOK=Math.random()<cp; }
  // two more fielders back up
  const others=ckAllF().filter(f=>!best||f!==best.f).sort((a,b)=>{ const e=tr[Math.min(tr.length-1,40)], pa=ckL(a.x,a.z), pb=ckL(b.x,b.z); return Math.hypot(pa[0]-e[1],pa[1]-e[2])-Math.hypot(pb[0]-e[1],pb[1]-e[2]); });
  for(const f of others.slice(0,1)){ const e=tr[Math.min(tr.length-1,60)], p=ckW(e[1]*0.8,e[2]*0.8); f.tx=p[0]; f.tz=p[1]; } }
function ckStepBall(dt){ const B=CK.B; if(!B||B.dead) return; const now=sxNow();
  if(B.ph==='bowl'){ if(CK.hp&&!CK.hp.miss&&now>=B.tC) ckHitBall(CK.hp); if(!ckYouBat()&&!B.hit&&!B.botMiss&&now>=B.tC) ckBotBat(); }
  if(B.ph==='bowl'||B.ph==='hit'){ const sub=4; for(let i=0;i<sub;i++){ const pu=B.u; ckBallFly(B,dt/sub);
      if(B.ph==='bowl'&&!B.hit&&pu<CK_L&&B.u>=CK_L-0.02){ if(Math.abs(B.v)<0.13&&B.y<0.74){ ckOut('Bowled',true); return; } }
      if(B.ph==='bowl'&&B.u>CK_L+1.6){ B.ph='keep'; ckDead(0.9); ckMsg(ckYouBat()?'Sin golpe: la coge el portero':'No la toca: buena bola',1.2); return; } }
    if(B.ph==='hit'){ const w=ckW(B.u,B.v); if(Math.hypot(w[0]-CK.G.c[0],w[1]-CK.G.c[1])>CK.G.r){ const six=!B.bounced; ckRuns(six?6:4,true); ckMsg(six?'¡SEIS!':'¡CUATRO!',2); if(six&&ckYouBat()){ prgTrophy('ck6'); CK.sixes++; } sxBeep(six?990:820,0.3); ckDead(1.6); return; }
      const fi=B.fi; if(fi&&!B.gath&&now-B.tHit>=fi.t-0.05){ const f=fi.f, d=Math.hypot(f.x-w[0],f.z-w[1]);
        if(d>=1.6&&now-B.tHit>fi.t+0.6){ ckRefield(); return; }
        if(d<1.6){ if(fi.air&&!B.bounced&&B.y<2.6){ if(fi.catchOK){ B.gath=true; ckOut('Cazado',false); return; } else { ckMsg('¡Se le cae!',1.2); B.vu*=-0.15; B.vv*=0.2; B.vy=1; B.bounced=true; fi.air=false; B.fi=null; ckRefield(); return; } }
          B.gath=true; B.gf=f; ckThrow(f); } } } }
  if(B.ph==='throw'){ const T=B.thr, a=clamp((now-T.t0)/T.T,0,1); const p=[T.x0+(T.x1-T.x0)*a,T.z0+(T.z1-T.z0)*a]; B.u=ckL(p[0],p[1])[0]; B.v=ckL(p[0],p[1])[1]; B.y=1.6+Math.sin(a*Math.PI)*Math.min(4,T.T*1.8);
    if(a>=1){ const R=CK.run; if(R.go){ const end=T.end, runner=R.dir[0]===end?0:R.dir[1]===end?1:-1; if(runner>=0&&R.t<1){ ckOut('Run out',false); return; } } B.ph='done'; ckDead(0.8); } } }
function ckRefield(){ const B=CK.B; B.tHit=sxNow(); ckField(); }
// the fielder throws to the end where a run-out is likelier (the nearer one if the batters are home)
function ckThrow(f){ const B=CK.B, R=CK.run; let end=CK.ends[0]; const pf=ckL(f.x,f.z); if(R.go){ const dA=Math.abs(pf[0]-CK_L), dB=Math.abs(pf[0]+CK_L); end=dA<dB?1:-1; } else end=1;
  const tgt=ckW(end*(CK_L+0.4),0), dist=Math.hypot(tgt[0]-f.x,tgt[1]-f.z), sp=f.role==='keep'?14:21; B.thr={x0:f.x,z0:f.z,x1:tgt[0],z1:tgt[1],t0:sxNow()+0.3,T:dist/sp+0.05,end}; B.ph='throw'; f.anim=0.5; ckFace(f,tgt[0],tgt[1]); }

/* ---------- running between the wickets ---------- */
function ckRunGo(){ const R=CK.run, B=CK.B; if(!B||!B.hit||B.dead||R.go) return false; if(B.ph==='done') return false; R.go=true; R.t=0; R.dir=[-CK.ends[0],-CK.ends[1]]; return true; }
function ckStepRun(dt){ const R=CK.run, B=CK.B; if(!R) return; if(R.go){ R.t+=dt*CK_RUN/((CK_POP*2)); if(R.t>=1){ R.go=false; R.t=1; CK.ends=[R.dir[0],R.dir[1]]; R.ends=CK.ends; ckRuns(1,false); sxBeep(600,0.05);
      if(B&&!B.dead&&B.ph!=='done'&&(!ckYouBat()||CK.auto)){ if(ckRunWorth()) ckRunGo(); } } }
  else if(B&&B.hit&&!B.dead&&R.n===0&&!R.asked&&(!ckYouBat()||CK.auto)){ R.asked=true; if(ckRunWorth()) ckRunGo(); }
  // the batters' places
  for(let i=0;i<2;i++){ const e=CK.bat[i], from=CK.ends[i], to=R.go?R.dir[i]:from, a=R.go?R.t:0, u=from*CK_POP+(to-from)*CK_POP*a, v=i===0?0.22:1.4; ckSetE(e,u+(R.go?0:from*(i===0?0.15:0.6)),v); e.st=R.go?'run':'idle'; if(R.go) e.yaw=Math.atan2((to-from)*CK.F.uz,(to-from)*CK.F.ux); } }
// is one more run safe? the time till the ball comes back against the time of a run
function ckRunWorth(){ const B=CK.B; if(!B||B.ph==='done') return false; const now=sxNow(), runT=CK_POP*2/CK_RUN+0.35, rnd=ckYouBat()?0:(CK.df-1)*0.25;
  if(B.ph==='throw'){ const left=B.thr.t0+B.thr.T-now; return left>runT+0.2; }
  const fi=B.fi; if(!fi) return true; const tg=Math.max(0,B.tHit+fi.t-now), w=ckW(fi.u,fi.v), dEnd=Math.min(Math.hypot(...ckW(CK_L,0).map((q,j)=>q-w[j])),Math.hypot(...ckW(-CK_L,0).map((q,j)=>q-w[j])));
  return tg+0.3+dEnd/21>runT+0.25-rnd; }
function ckRuns(n,boundary){ const s=CK.sc[ckBT()]; s[0]+=n; if(!boundary) CK.run.n++; ckCheckTarget(); }
function ckOut(how,bowled){ const B=CK.B; if(B){ B.dead=true; B.ph='done'; } const s=CK.sc[ckBT()]; s[1]++; ckMsg(how==='Bowled'?'¡Bowled!':how==='Cazado'?'¡Cazado!':'¡Run out!',2.2); sxBeep(240,0.4);
  if(bowled){ const st=CK.G.stumps[1].userData.st; st.forEach((m,i)=>{ m.rotation.set((Math.random()-0.5)*1.2,0,(Math.random()-0.2)*1.4); m.position.x+=0.1+Math.random()*0.2; m.position.y+=i>2?0.15:0; }); }
  CK.lastOut=how; ckDead(2.2); }
function ckDead(s){ const B=CK.B; if(B){ B.dead=true; } CK.ph='dead'; CK.next=sxNow()+(s||1.2); CK.run.go=false; }
function ckCheckTarget(){ if(CK.inn===2&&CK.sc[ckBT()][0]>=CK.target){ if(CK.B) CK.B.dead=true; CK.ph='dead'; CK.next=sxNow()+1.6; } }
// after each ball: the count of balls, the over, the innings and the match
function ckEndBall(){ const s=CK.sc[ckBT()]; s[2]++; const maxB=CK.ov*6, done=s[1]>=3||s[2]>=maxB||(CK.inn===2&&s[0]>=CK.target);
  if(done){ if(CK.inn===1){ CK.inn=2; CK.target=s[0]+1; CK.ends=[1,-1]; ckBuildTeams(); ckMsg(ckYouBat()?`Te toca batear: ${CK.target} para ganar`:`Te toca lanzar: no les dejes llegar a ${CK.target}`,3); ckReset(); return; } ckFinal(); return; }
  if(s[2]%6===0) ckMsg('Fin del over',1.4); if(CK.ends[0]!==1){ CK.ends=[1,-1]; const t=CK.bat[0]; CK.bat[0]=CK.bat[1]; CK.bat[1]=t; } ckReset(); }
function ckFinal(){ CK.ph='end'; SX.ph='end'; const a=CK.sc[0][0], b=CK.sc[1][0], r=a>b?0:a===b?1:2; CK.res=r; CK.st.p++; if(r===0) CK.st.w++; if(r===2) CK.st.l++; ckSave();
  prgEarn(r===0?12:r===1?6:3,r===0?'Críquet: victoria':r===1?'Críquet: empate':'Críquet: partido jugado'); if(r===0) prgTrophy('ckwin'); hsTeam(r);
  const t=r===0?'¡Victoria!':r===1?'Empate':'Derrota', row=(n,s)=>'<tr><td>'+n+'</td><td>'+s[0]+'/'+s[1]+'</td><td>'+ckOvers(s[2])+' overs</td></tr>';
  const cr=n=>n===1?'1 carrera':n+' carreras', wk=n=>n===1?'1 wicket':n+' wickets', marg=r===0?(CK.first===0?`Ganas por ${cr(a-b)}.`:`Ganas por ${wk(3-CK.sc[0][1])}.`):r===2?(CK.first===1?`Pierdes por ${cr(b-a)}.`:`Pierdes por ${wk(3-CK.sc[1][1])}.`):'Mismas carreras.';
  sxEndCard('<h3>🏏 '+t+'</h3><p class="big">'+`Casterton ${a} – ${b} ${esc(ckRiv().n)}`+'</p><table>'+row('Casterton',CK.sc[0])+row(esc(ckRiv().n),CK.sc[1])+'</table><p class="note">'+marg+' '+(r===0?'+12 monedas y 8 puntos para tu casa.':r===1?'+6 monedas y 4 puntos para tu casa.':'+3 monedas y 2 puntos para tu casa.')+'</p>',
    [['sxAgain','Revancha','primary',()=>{ $('sxEnd').hidden=true; sxStart('cricket',{}); }]]); for(const e of SX.E) if(e.team===(r===2?1:0)&&r!==1) e.st='cheer'; }

/* ---------- each frame ---------- */
function ckStep(dt){ const now=sxNow(), B=CK.B, F=CK.F;
  if(CK.ph==='wait'&&now>=CK.next) ckBotBowl();
  if(CK.ph==='aim'){ const mx=inp.mx||0, my=inp.my||0; CK.aim.u=clamp(CK.aim.u+my*dt*4,0.5,CK_L-1.2); CK.aim.v=clamp(CK.aim.v+mx*dt*1.6,-1.2,1.2); if(CK.chg){ CK.pow=Math.min(1,CK.pow+dt/1.2); }
    const p=ckW(CK.aim.u,CK.aim.v); CK.mark.position.set(p[0],ckY(p[0],p[1])+0.06,p[1]); CK.mark.visible=true; }
  if(CK.ph==='runup'){ const a=(now-CK.bowT)/1.25, bw=CK.bow; ckSetE(bw,-CK_L-7+6.2*Math.min(1,a),0.6); bw.st=a<1?'run':'bowl'; bw.anim=a; 
    CK.ball.position.set(bw.x,bw.y+1.1,bw.z); if(a>=1.12){ const q=CK.bowPlan; ckDeliver(q[0],q[1],q[2]); CK.B.bu=q[0]; } }
  if(CK.ph==='ball'||CK.ph==='dead'){ ckStepBall(dt); ckStepRun(dt); }
  if(CK.ph==='dead'&&now>=CK.next){ if(CK.inn===2&&CK.sc[ckBT()][0]>=CK.target){ CK.sc[ckBT()][2]++; ckFinal(); } else ckEndBall(); }
  // fielders move to their mark; the rest edge back to their places
  for(const f of ckAllF()){ if(f===CK.bow&&CK.ph==='runup') continue; let tx=f.tx, tz=f.tz; if(tx===null||tx===undefined||CK.ph!=='ball'){ if(f.hu!==undefined){ const p=ckW(f.hu,f.hv); tx=p[0]; tz=p[1]; } else { tx=f.x; tz=f.z; } }
    if(B&&B.gath&&B.gf===f) { tx=f.x; tz=f.z; } const dx=tx-f.x, dz=tz-f.z, d=Math.hypot(dx,dz), sp=f.role==='keep'?5:6.6;
    if(d>0.15){ const s=Math.min(d,sp*dt); f.x+=dx/d*s; f.z+=dz/d*s; f.y=ckY(f.x,f.z); f.yaw=Math.atan2(dz,dx); f.st='run'; f.an+=dt*sp*1.15; } else if(f.st!=='cheer'){ f.st='ready'; if(B&&CK.ph==='ball') ckFace(f,...ckW(B.u,B.v)); }
    if(f.anim>0) f.anim-=dt; }
  if(B&&CK.ball){ const w=ckW(B.u,B.v); CK.ball.position.set(w[0],ckY(w[0],w[1])+B.y,w[1]); CK.ball.visible=!(B.gath&&B.ph!=='throw')||B.ph==='done'; if(B.gath&&B.ph!=='throw'&&B.gf){ CK.ball.position.set(B.gf.x,B.gf.y+1.2,B.gf.z); CK.ball.visible=true; } }
  for(const e of SX.E) ckPose(e,dt); ckHud(); const m=CK.bat[0]; if(m){ P.x=m.x; P.z=m.z; P.y=m.y; P.yaw=m.yaw; P.vx=P.vz=P.vy=0; P.onGround=true; } }
function ckPose(e,dt){ const R=e.R; if(e.st==='run'){ poseRig(R,'run',e.an+=dt*7,0.8); return; } if(e.st==='cheer'){ poseRig(R,'cheer',T,0.6); return; }
  poseRig(R,'idle',T,0.3);
  if(e.role==='bat'&&e===CK.bat[0]&&!CK.run.go){ R.body.rotation.z=-0.22; R.body.position.y=0.9; R.lL.kn.rotation.z=R.lR.kn.rotation.z=-0.25; const sw=CK.swing&&sxNow()-CK.swing<0.45?(sxNow()-CK.swing)/0.45:-1;
    if(sw>=0){ const a=-1.6+3.6*Math.sin(Math.min(1,sw)*Math.PI*0.75); R.aR.sg.rotation.set(0.5,0,a); R.aL.sg.rotation.set(-0.3,0,a-0.2); R.aR.el.rotation.z=0.3; R.torso.rotation.y=-0.6+1.2*sw; }
    else { const B=CK.B, wait=B&&B.ph==='bowl'; R.aR.sg.rotation.set(0.45,0,wait?-1.4:0.35); R.aL.sg.rotation.set(-0.35,0,wait?-1.2:0.25); R.aR.el.rotation.z=R.aL.el.rotation.z=0.35; R.torso.rotation.y=wait?-0.5:0; } return; }
  if(e.role==='bow'&&e.st==='bowl'){ const a=clamp((e.anim-1)/0.14,0,1); R.aR.sg.rotation.z=-1.2+4.2*a; R.aL.sg.rotation.z=2.4-2*a; return; }
  if(e.role==='keep'){ R.body.position.y=0.55; R.lL.hg.rotation.z=R.lR.hg.rotation.z=1.1; R.lL.kn.rotation.z=R.lR.kn.rotation.z=-1.8; R.aL.sg.rotation.z=R.aR.sg.rotation.z=1.0; return; }
  if(e.anim>0&&(e.role==='fld'||e.role==='keep'||e.role==='bow')){ R.aR.sg.rotation.z=-1.5+3.5*(1-e.anim/0.5); return; }
  if(e.st==='ready'&&e.role!=='ump'){ R.body.rotation.z=-0.3; R.body.position.y=0.85; R.lL.kn.rotation.z=R.lR.kn.rotation.z=-0.45; R.aL.sg.rotation.z=R.aR.sg.rotation.z=0.5; } }

/* ---------- buttons, HUD and camera ---------- */
function ckBtn(b,down){ const you=ckYouBat();
  if(you){ if(!down) return; if(CK.ph==='ball'&&CK.B&&CK.B.ph==='bowl'&&!CK.B.hit){ if(b==='A') ckBat(false); else if(b==='B') ckBat(true); return; }
    if(CK.B&&CK.B.hit&&!CK.B.dead&&b==='A'&&!CK.auto){ if(!CK.run.go) ckRunGo(); } return; }
  if(CK.ph==='aim'&&b==='A'){ if(down){ CK.chg=true; CK.pow=0; } else if(CK.chg){ CK.chg=false; ckBowl(CK.pow); } } }
function ckHud(){ const U=SX.hud, s=CK.sc[ckBT()], t=sxNow(), you=ckYouBat(), B=CK.B; U.title='🏏 '+(CK.inn===1?'1.ª entrada':'2.ª entrada')+' · '+(you?'Batea Casterton':'Batea '+ckRiv().n);
  U.main=`${s[0]}/${s[1]}`+'  ·  '+ckOvers(s[2])+' / '+CK.ov+'.0'; U.sub=(CK.inn===2?`Objetivo ${CK.target} · faltan ${Math.max(0,CK.target-s[0])}`:`${CK.ov} ${CK.ov===1?'over':'overs'} · 3 wickets`); U.meter=null; U.ring=0; U.A=null; U.B=null; U.C=null;
  const m=CK.msg&&t<CK.msgT?CK.msg:'';
  if(CK.ph==='end'){ U.hint=''; return; }
  if(you){ const bowl=B&&B.ph==='bowl'&&!B.hit, ru=CK.ph==='runup'||CK.ph==='wait';
    if(ru||bowl){ U.A={t:'Batear',s:'por el suelo',go:bowl}; U.B={t:'Alto'}; U.hint=m||(bowl?'¡Ahora! Batear cuando llegue al bate':'Prepárate: pronto la mandas a tu izquierda, tarde a la derecha (y el joystick apunta)'); }
    else if(B&&B.hit&&!B.dead){ U.A={t:CK.run.go?'Corriendo':'Correr',s:CK.run.n?CK.run.n+(CK.run.n===1?' carrera':' carreras'):'',off:CK.run.go||CK.auto}; U.hint=m||(CK.auto?'Corren solos':CK.run.go?'¡Corre! Si llega antes la pelota a los palos, run out':'¿Una carrera más? Correr, o espera'); }
    else U.hint=m; return; }
  if(CK.ph==='aim'){ U.A={t:'Lanzar',s:'mantén y suelta',go:true}; U.ring=CK.pow; U.ringC=CK.pow>0.85?'#d6442a':'#255d3c'; U.meter={l:'Bote a '+sxDec(CK_L-CK.aim.u,1)+' m',f:(CK_L-CK.aim.u)/CK_L,k:5.5/CK_L,c:'#e07a1f'};
    U.hint=m||'Joystick: dónde bota (la marca amarilla). Bueno: a unos 5 m del bateador y hacia los palos. Mantén Lanzar: más fuerte es más rápido y menos preciso'; return; }
  U.hint=m||(B&&B.hit?'Tus jugadores van a por ella':'…'); }
function ckCam(){ const F=CK.F, B=CK.B, gy=ckY(F.cx,F.cz);
  if(SX.view===1){ const p=ckW(CK_L+6,0.8), l=ckW(-4,0); camT.pos.set(p[0],gy+2.3,p[1]); camT.look.set(l[0],gy+0.9,l[1]); if(!(B&&B.hit)) return 4; }
  if(B&&(B.hit||B.ph==='throw')&&CK.ph!=='end'){ const r=CK.G.r, w=ckW(B.u,B.v), c=CK.G.c, dx=w[0]-c[0], dz=w[1]-c[1], d=Math.hypot(dx,dz)||1, p=[c[0]-dx/d*r*0.35,c[1]-dz/d*r*0.35];
    camT.pos.set(p[0],gy+r*0.42,p[1]); camT.look.set(w[0],ckY(w[0],w[1])+B.y*0.5,w[1]); return 2.5; }
  const p=ckW(-CK_L-11.5,-1.1), l=ckW(CK_L-1,0); camT.pos.set(p[0],gy+3.3,p[1]); camT.look.set(l[0],gy+0.7,l[1]); return 3.5; }

/* ---------- the sheet ---------- */
function ckSheetHTML(room){ if(!SX.CG.length) return '<p>No hay campo de críquet en este mundo.</p>'; const G=SX.CG[ckGround()];
  let h='<p>'+'Críquet de colegio, 8 por equipo, contra un colegio inventado. Casterton juega de blanco con gorra marrón; el rival, con gorra de su color.'+'</p>';
  h+=sxOpt('cg','Campo',SX.CG.map((g,i)=>[String(i),g.id==='colegio'?'Campo del colegio':esc(g.n)]),String(ckGround()))+sxOpt('co','Overs',[['1','1'],['2','2'],['3','3']],String(CK.ov))+sxOpt('cr','Rival',TQ_RIV.map((r,i)=>[String(i),r.n]),String(CK.rv))+sxOpt('cd','Nivel',TQ_DFN.map((n,i)=>[String(i),n]),String(CK.df))+sxOpt('ca','Correr',[['0','Yo decido'],['1','Solos']],CK.auto?'1':'0');
  h+='<div class="row" style="margin-top:8px"><button class="btn primary" id="ckPlayB">'+'Jugar contra la máquina'+'</button><button class="btn small" id="ckGoB">'+'Ir al campo'+'</button></div>';
  h+='<p class="note">'+`Tus partidos de críquet: ${CK.st.p} jugados, ${CK.st.w} ganados y ${CK.st.l} perdidos.`+(room?' '+'El críquet es contra la máquina (con la sala, mejor las carreras o The Epic).':'')+'</p>';
  h+='<h3>'+'Reglas'+'</h3><ul><li>'+'Cada equipo batea una entrada: hasta que se acaban sus overs (6 lanzamientos cada uno) o pierde 3 wickets. Gana quien hace más carreras.'+'</li><li>'+'Una <b>carrera</b> es cuando los dos bateadores cambian de lado corriendo. Si la pelota pasa la cuerda rodando, <b>4</b>; por el aire, <b>6</b>.'+'</li><li>'+'Eliminado (<b>wicket</b>): <b>bowled</b> si la pelota da en los palos; <b>cazado</b> si un rival la coge antes de que bote; <b>run out</b> si la devuelven a los palos antes de que llegue el que corre.'+'</li><li>'+'En el juego se lanza siempre desde el mismo lado (para que la cámara no cambie) y no hay bolas nulas.'+'</li></ul>'; return h; }
function ckSheetWire(B,T){ if(T!=='criquet') return; const on=(sel,f)=>B.querySelectorAll('['+sel+']').forEach(b=>b.onclick=()=>{ f(b.getAttribute(sel)); ckSave(); sxSheet(T); });
  on('data-sxcg',v=>CK.gi=+v); on('data-sxco',v=>CK.ov=+v); on('data-sxcr',v=>CK.rv=+v); on('data-sxcd',v=>CK.df=+v); on('data-sxca',v=>CK.auto=v==='1');
  const p=$('ckPlayB'); if(p) p.onclick=()=>sxStart('cricket',{}); const g=$('ckGoB'); if(g) g.onclick=()=>sxGoTo('criquet'); }
