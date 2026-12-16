/* ===== g3zn.js: zones (S7). One world in several zones loaded one at a time (Casterton and Sedbergh), and the quick
   flight between them: you take off in a helicopter, fly for some twenty seconds towards the other zone over the real
   region, the page reloads with the other zone's data (vg_zone_<world>) and you arrive flying over it and land on its
   helipad. The room goes with you; friends in the other zone are not drawn (their state carries zn). ===== */
var ZN={trip:null,arr:null,fade:0,done:false,
  // after the flight: the page loads again with the other zone (a ?zona= in the address would win, so it goes)
  reload:()=>{ try{ const u=new URL(location.href); if(u.searchParams.has('zona')){ u.searchParams.delete('zona'); location.replace(u.toString()); return; } }catch(e){} location.reload(); }};
const ZN_DEF={
  casterton:{n:'Casterton',bng:[362600,479700],d:'Casterton, Sedbergh Prep, el club de golf y el valle del Lune'},
  sedbergh:{n:'Sedbergh',bng:[365900,491800],d:'Sedbergh School, el pueblo, el Sedbergh Golf Club y los Howgill Fells'},
  windermere:{n:'Windermere',bng:[340200,497200],d:'Bowness, el lago Windermere con sus barcos y el Windermere Golf Club'}};
const ZN_UP=5, ZN_GO=17, ZN_OUT=1.8, ZN_FROM=1800, ZN_ALT=380;
function znMix(a,b,t){ return a+(b-a)*t; }
function znOn(){ return typeof VG_ZONES!=='undefined'&&!!VG_ZONES&&VG_ZONES.length>1; }
function znName(z){ return (ZN_DEF[z]||{n:z}).n; }
function znOthers(){ return znOn()?VG_ZONES.filter(z=>z!==VG_ZONE&&ZN_DEF[z]):[]; }
// from this zone's origin to another zone's, in this zone's frame (x east, z south)
function znVec(to){ const a=ZN_DEF[VG_ZONE].bng, b=ZN_DEF[to].bng; return [b[0]-a[0],a[1]-b[1]]; }
function znKm(to){ const v=znVec(to); return Math.hypot(v[0],v[1])/1000; }
function znKey(){ return 'vg_zone_'+(znOn()?VG_ZONES[0]:''); }
function znTripOn(){ return !!(ZN.trip||ZN.arr); }

/* ---------- the room: friends in another zone are elsewhere ---------- */
function znNetState(o){ if(znOn()) o.zn=VG_ZONES.indexOf(VG_ZONE); }
function znPeerHidden(s){ return znOn()&&!!s&&(s.zn|0)!==VG_ZONES.indexOf(VG_ZONE); }
function znPeerZone(p){ const s=p&&(p.out||p.cur); return znOn()&&s?VG_ZONES[s.zn|0]||'':''; }

/* ---------- leaving: the helicopter climbs, turns and flies towards the other zone ---------- */
function znCan(){ return ['walk','drive','ride','jet','bike','menu','drone','fly'].includes(S.mode)&&!znTripOn()&&!raceNow()&&!(typeof TG!=='undefined'&&TG.on)&&!(SX&&SX.on)&&!(EP&&EP.on); }
// the aircraft: yours if you are flying a helicopter or a flying car; else the nearest free helicopter of this zone
function znHeli(){ if(P.fly&&P.fly.type!=='drone'&&!P.fly.remoteBy) return P.fly; let best=null, bd=1e18;
  for(const A of FL.list){ if(A.remoteBy||A.type==='drone') continue; const d=(A.type==='heli'?0:1e6)+Math.hypot(A.x-P.x,A.z-P.z); if(d<bd){ bd=d; best=A; } } return best; }
function znHide(){ for(const id of ['flSheet','sxSheet','tqSheet','hrSheet','fgSheet','tdSheet','mtSheet']){ const e=$(id); if(e) e.hidden=true; } closeModal(); if(typeof hideMap==='function') hideMap(); }
function znGo(to){ if(!znOn()||!ZN_DEF[to]||to===VG_ZONE) return;
  if(!znCan()){ toast('Viajar','Termina antes lo que estás haciendo'); return; }
  const A=znHeli(); if(!A){ toast('Viajar','No hay helicóptero en esta zona'); return; } znHide();
  const go=()=>{ const v=znVec(to); ZN.trip={to,A,t:0,hd:Math.atan2(v[1],v[0]),km:znKm(to),saved:false}; A.auto=false; FL.fp=false; znHudSet(); ensureAudio();
    tip(`Volando a ${znName(to)}: ${sxDec(znKm(to),1)} km. Mira el valle; el helicóptero va solo`,4200); };
  if(P.fly===A){ go(); return; }
  fadeTo(()=>{ if(S.interior) exitVilla(); if(P.fly) flLeave(); if(P.buggy) exitBuggy(); if(P.horse) dismountHorse(); if(P.jet) dismountJet(); if(BK.b) bkUnmount({stay:true}); cirLand(); if(typeof mpEnterWorld==='function') mpEnterWorld();
    if(!A.gnd&&A.home){ A.x=A.home[0]; A.y=A.home[1]; A.z=A.home[2]; A.yaw=A.home[3]; A.gnd=true; A.vf=A.vy=0; flPlace(A); }
    P.x=A.x; P.y=A.y; P.z=A.z; flEnter(A); { const tp=$('tip'); if(tp) tp.hidden=true; } go(); }); }
// the ground under the helicopter and a little ahead (to keep it well above the fells)
function znGround(x,z,yaw){ let h=-1e9; for(const d of [0,250,500,800]){ const px=x+Math.cos(yaw)*d, pz=z+Math.sin(yaw)*d; h=Math.max(h,W.terrain(px,pz),W.waterLevel?W.waterLevel(px,pz):-1e9); } return h; }
function znTurn(A,want,dt,rate){ const d=Math.atan2(Math.sin(want-A.yaw),Math.cos(want-A.yaw)), st=clamp(d,-rate*dt,rate*dt); A.yaw+=st; A.bank=znMix(A.bank||0,clamp(-st/dt*0.45,-0.45,0.45),1-Math.exp(-dt*3)); return d; }
function znTripStep(A,dt){ const T=ZN.trip; T.t+=dt; const t=T.t;
  if(t<ZN_UP){ A.gnd=false; A.y+=Math.min(14,4+t*4)*dt; znTurn(A,T.hd,dt,0.7); A.vf=znMix(A.vf||0,t>2?18:0,1-Math.exp(-dt*1.5)); A.pitch=znMix(A.pitch||0,-0.05,1-Math.exp(-dt*2)); }
  else { const g=Math.min(1,(t-ZN_UP)/6); A.vf=znMix(A.vf||0,20+100*g,1-Math.exp(-dt*0.9)); znTurn(A,T.hd,dt,0.5);
    const yT=znGround(A.x,A.z,A.yaw)+ZN_ALT; A.y+=clamp((yT-A.y)*0.6,-18,26)*dt; A.pitch=znMix(A.pitch||0,-0.12*g,1-Math.exp(-dt*2)); }
  A.x+=Math.cos(A.yaw)*A.vf*dt; A.z+=Math.sin(A.yaw)*A.vf*dt; flPlace(A);
  camS.yaw=lerpAng(camS.yaw,A.yaw,1-Math.exp(-dt*1.6)); camS.pitch=znMix(camS.pitch,0.2,1-Math.exp(-dt*1.2));
  const end=ZN_UP+ZN_GO; if(t>end){ ZN.fade=clamp((t-end)/ZN_OUT,0,1); if(ZN.fade>=1&&!T.saved) znSaveAndGo(); } znHudTick(); }
function znSaveAndGo(){ const T=ZN.trip; if(!T||T.saved) return; T.saved=true;
  try{ store.set(znKey(),T.to); store.set('vg_trip',JSON.stringify({from:VG_ZONE,to:T.to,t:Date.now(),k:T.A.type,mp:MP.code||''})); }catch(e){}
  ZN.done=true; setTimeout(()=>ZN.reload(),120); }
function znSkip(){ if(ZN.trip&&!ZN.trip.saved){ ZN.trip.t=Math.max(ZN.trip.t,ZN_UP+ZN_GO); ZN.fade=1; znHudTick(); znSaveAndGo(); return; }
  if(ZN.arr){ const R=ZN.arr, A=R.A; A.x=R.home[0]; A.z=R.home[2]; A.y=R.home[1]; A.vf=0; R.ph='land'; ZN.fade=0; znLand(A); } }

/* ---------- arriving: the page has loaded the other zone; the helicopter comes in from that side and lands ---------- */
function znFromBoot(){ if(!znOn()) return; let T=null; try{ T=JSON.parse(store.get('vg_trip')||'null'); }catch(e){} if(!T) return; store.set('vg_trip','');
  if(T.to!==VG_ZONE||!ZN_DEF[T.from]||!(Date.now()-T.t<15*60*1000)) return;
  if(T.mp&&!MP.code&&typeof mpJoin==='function') setTimeout(()=>{ if(!MP.code) mpJoin(T.mp); },400);
  const A=FL.list.find(a=>a.type==='heli'&&a.home&&!a.remoteBy)||FL.list.find(a=>a.type!=='drone'&&a.home&&!a.remoteBy); if(!A) return;
  const v=znVec(T.from), l=Math.hypot(v[0],v[1])||1, ux=v[0]/l, uz=v[1]/l, H=A.home.slice();
  A.x=H[0]+ux*ZN_FROM; A.z=H[2]+uz*ZN_FROM; A.y=Math.max(H[1]+ZN_ALT*0.8,znGround(A.x,A.z,Math.atan2(-uz,-ux))+ZN_ALT*0.75); A.yaw=Math.atan2(-uz,-ux); A.gnd=false; A.vf=110; A.vy=0; A.pitch=-0.08; A.bank=0; flPlace(A);
  ZN.arr={A,home:H,from:T.from,ph:'app',t:0,d0:ZN_FROM,y0:A.y}; ZN.fade=1; cirLand(); P.x=A.x; P.y=A.y; P.z=A.z; flEnter(A); { const tp=$('tip'); if(tp) tp.hidden=true; } camS.yaw=A.yaw; camS.pitch=0.18; S.snap=true; znHudSet(); }
function znArrStep(A,dt){ const R=ZN.arr; R.t+=dt; ZN.fade=clamp(1-R.t/1.6,0,1); const H=R.home, dx=H[0]-A.x, dz=H[2]-A.z, d=Math.hypot(dx,dz);
  if(R.ph==='app'){ const v=clamp(d*0.2,3,115); A.vf=znMix(A.vf,v,1-Math.exp(-dt*1.2)); znTurn(A,Math.atan2(dz,dx),dt,0.8);
    const f=clamp(d/R.d0,0,1), yT=Math.max(H[1]+10+(R.y0-H[1]-10)*Math.pow(f,1.15),d>150?znGround(A.x,A.z,A.yaw)+60*f:-1e9); A.y+=clamp((yT-A.y)*1.4,-22,16)*dt;
    A.pitch=znMix(A.pitch||0,d<200?0.08:-0.08,1-Math.exp(-dt*2)); const st=Math.min(d,A.vf*dt); A.x+=dx/(d||1)*st; A.z+=dz/(d||1)*st; if(d<6) R.ph='land'; }
  else if(R.ph==='land'){ A.vf=0; A.x=znMix(A.x,H[0],1-Math.exp(-dt*3)); A.z=znMix(A.z,H[2],1-Math.exp(-dt*3)); A.pitch=znMix(A.pitch||0,0,1-Math.exp(-dt*3)); A.bank=znMix(A.bank||0,0,1-Math.exp(-dt*3));
    A.y-=Math.min(7,(A.y-H[1])*1.1+0.8)*dt; if(A.y<=H[1]+0.03) znLand(A); }
  flPlace(A); camS.yaw=lerpAng(camS.yaw,A.yaw,1-Math.exp(-dt*1.4)); znHudTick(); }
function znLand(A){ const R=ZN.arr; if(!R) return; A.x=R.home[0]; A.z=R.home[2]; A.y=R.home[1]; A.gnd=true; A.vf=0; A.vy=0; A.pitch=0; A.bank=0; flPlace(A); ZN.arr=null; ZN.fade=0; znHudSet();
  setTimeout(()=>{ if(P.fly===A&&S.mode==='fly'){ flLeave(); } const L=(WP.T&&WP.T.landed)||[znName(VG_ZONE),'']; toast(L[0],L[1]); },500); }
// flStep hands the flight to these while a trip is on (no joystick, no walls, no ceiling)
function znStep(A,dt){ if(ZN.trip&&ZN.trip.A===A) znTripStep(A,dt); else if(ZN.arr&&ZN.arr.A===A) znArrStep(A,dt);
  P.x=A.x; P.y=A.y; P.z=A.z; P.yaw=A.yaw; P.vx=P.vy=P.vz=0; P.onGround=A.gnd; P.swim=false; inp.jumpQ=false; }

/* ---------- the screen: where you are flying to, how far, «Saltar», and the white of the clouds ---------- */
function znHudSet(){ const on=znTripOn(); document.body.classList.toggle('zntrip',on); const h=$('znHud'); if(!h) return; h.hidden=!on; if(!on){ const f=$('znFade'); if(f){ f.style.opacity=0; f.hidden=true; } return; }
  const to=ZN.trip?ZN.trip.to:VG_ZONE; $('znTo').textContent=ZN.trip?`Volando a ${znName(to)}`:`Llegando a ${znName(to)}`; $('znSub').textContent=(ZN_DEF[to]||{}).d||''; znHudTick(); }
function znHudTick(){ const f=$('znFade'); if(f){ f.hidden=ZN.fade<=0.001; f.style.opacity=ZN.fade; $('znFadeT').textContent=ZN.trip?znName(ZN.trip.to):znName(VG_ZONE); }
  const b=$('znBar'); if(!b) return; let p=0; if(ZN.trip) p=clamp(ZN.trip.t/(ZN_UP+ZN_GO+ZN_OUT),0,1)*0.5; else if(ZN.arr){ const R=ZN.arr, d=Math.hypot(R.home[0]-R.A.x,R.home[2]-R.A.z); p=0.5+0.5*clamp(1-d/R.d0,0,1)*(R.ph==='land'?1:0.97); }
  b.style.width=Math.round(p*100)+'%'; }

/* ---------- where to go from: the start screen, the menu, the map and the flying sheet ---------- */
function znBtnText(to){ return (to===VG_ZONES[0]?'Volver a ':'Viajar a ')+znName(to); }
function znFlHTML(){ if(!znOn()) return ''; return '<h3>'+'Viajar a otra zona'+'</h3><p>'+'Vuelo rápido en helicóptero: sube, vuela unos 20 segundos sobre la región y aterrizas en el helipuerto de la otra zona. Tus amigos de la sala te ven allí cuando también llegan.'+'</p><div class="row">'
  +znOthers().map(z=>'<button class="btn primary" data-zngo="'+z+'">'+'✈️ '+znBtnText(z)+' · '+sxDec(znKm(z),1)+' km</button>').join('')+'</div>'; }
function znWireIn(B){ B.querySelectorAll('[data-zngo]').forEach(b=>b.onclick=()=>znGo(b.dataset.zngo)); }
function znWire(){ if(!znOn()) return; const os=znOthers(); if(!os.length) return; const one=os.length===1?os[0]:null;
  for(const id of ['mTrip','mTripB','mapTrip']){ const b=$(id); if(!b) continue; b.hidden=false; const lab=b.querySelector('b')||b; lab.textContent=(id==='mTrip'?'':'✈️ ')+(one?znBtnText(one):'Viajar…'); b.onclick=()=>znPick(); }
  const sp=$('mTrip')&&$('mTrip').querySelector('span'); if(sp) sp.textContent=one?`Vuelo rápido en helicóptero a ${znName(one)} (${sxDec(znKm(one),1)} km): ${(ZN_DEF[one]||{}).d}`:'Vuelo rápido en helicóptero a '+os.map(z=>znName(z)+' ('+sxDec(znKm(z),1)+' km)').join(' · ');
  const sk=$('znSkip'); if(sk){ sk.onclick=()=>znSkip(); sk.textContent='Saltar'; } const no=$('znPickNo'); if(no) no.onclick=()=>{ $('znPick').hidden=true; }; }
// with more than one other zone, a small window to choose where to fly
function znPick(){ const os=znOthers(); if(os.length===1){ znGo(os[0]); return; } const B=$('znPick'); if(!B) return;
  $('znPickL').innerHTML=os.map(z=>'<button class="btn primary znp" data-zngo="'+z+'"><b>✈️ '+znBtnText(z)+' · '+sxDec(znKm(z),1)+' km</b><span>'+(ZN_DEF[z]||{}).d+'</span></button>').join('');
  B.querySelectorAll('[data-zngo]').forEach(b=>b.onclick=()=>{ B.hidden=true; znGo(b.dataset.zngo); }); B.hidden=false; }
function znRoomNote(p){ const z=znPeerZone(p); return z&&z!==VG_ZONE?' · '+`en ${znName(z)}`:''; }
function znGuideHTML(){ if(!znOn()) return ''; const L=VG_ZONES.map(znName); return '<li><b>'+'Viajar entre zonas'+'</b>: '+`este mundo tiene ${L.length} zonas: ${L.join(', ')}. Botón «Viajar» del inicio, del menú, del mapa o de la hoja Volar (si hay más de una zona a la que ir, eliges cuál): subes a un helicóptero, vuela solo unos 20 segundos hacia la otra zona sobre la región de verdad (puedes tocar «Saltar») y aterrizas en su helipuerto. La sala va contigo; los amigos que están en otra zona no se ven hasta que llegan.`+'</li>'; }
function znGlossHTML(){ if(!znOn()) return ''; return '<dt>'+'Zona'+'</dt><dd>'+'Cada parte del mundo que se carga entera: el relieve, el suelo, las casas, los árboles y los muros. Aquí, Casterton (el valle del Lune), Sedbergh (el pueblo y los Howgill Fells, a unos 12 km) y Windermere (Bowness y el lago, a unos 28 km).'+'</dd><dt>'+'Vuelo rápido'+'</dt><dd>'+'El viaje en helicóptero de una zona a otra: despegue, vuelo hacia la otra zona y aterrizaje en su helipuerto, mientras se cargan sus datos.'+'</dd>'; }

// ---- S9 · Cierre: la guía y el glosario solo hablan de lo que hay en la zona que está cargada (también en Valdecañas y Madrid)
function vgPrune(root,tab){ if(!root||(tab!=='guia'&&tab!=='glosario')) return;
  const C=W.COURTS||[], pad=C.some(c=>c.k==='padel'), ten=C.some(c=>c.k!=='padel');
  const craft=(typeof JET!=='undefined'&&JET.list)||[], sail=craft.some(j=>j.type==='wind'||j.type==='kite');
  if(tab==='guia'){
    const drop=[['Piscinas:',!(W.POOLS&&W.POOLS.length)],['Caballos:',!(WP.horses&&WP.horses.length)],['Pádel en dobles:',!pad],['Pádel y tenis:',!pad&&!ten]];
    root.querySelectorAll('li').forEach(li=>{ const b=li.firstElementChild; if(!b||b.tagName!=='B') return; const k=b.textContent.trim();
      if(drop.some(d=>d[1]&&d[0]===k)) li.remove();
      else if(k==='Pádel y tenis:'&&!pad) li.innerHTML='<b>Tenis:</b> las pistas son las de OpenStreetMap, con sus redes y líneas. Acércate a una y pulsa <b>Jugar al tenis</b>: juegas contra uno de tus amigos (sus avatares) o contra un personaje. Te mueves con el joystick (si no lo tocas, corres solo hacia la bola); pulsa <b>GOLPEAR</b> cuando te llegue la bola y mantén para tirar un globo; inclina el joystick a un lado al golpear para dirigirla. Se cuenta como de verdad (15, 30, 40, iguales y ventaja) y gana quien llega a 4 juegos. <b>Nivel</b> cambia la dificultad.'; });
    return; }
  const drop=[['Siluro',!PIER.plat],['Proa al viento, ceñida, través, largo y empopada',!sail],['Cazar y soltar la vela',!sail],['Estela',!craft.length],['Doble bote',!pad]];
  const zd=WP.T.glossDrop||[];
  root.querySelectorAll('dt').forEach(dt=>{ const k=dt.textContent.trim(); if(drop.some(d=>d[1]&&d[0]===k)||zd.includes(k)){ const dd=dt.nextElementSibling; if(dd&&dd.tagName==='DD') dd.remove(); dt.remove(); } });
}
