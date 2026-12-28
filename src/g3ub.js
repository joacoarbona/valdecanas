/* ================= PV1 · las parcelas: veinte solares para levantar casas, a la vista de toda la sala (solo con WP.bloques.parcelas = centro de la isla) =================
   Usa el plano y la casa en 3D de g3az.js y g3ay.js: cada parcela es un sitio más de AZ.st y un «encargo» sin cliente de AZ_R (R.u = número de parcela).
   En la sala se ven a la vez las casas de todos. Cada jugador guarda las suyas y manda las que cambian; dónde sale cada una lo calcula cada
   dispositivo con la misma cuenta (ubPlace): en una parcela manda la casa más antigua y las demás van a la libre más cercana. */
const UB_NX=5, UB_NZ=4, UB_N=UB_NX*UB_NZ, UB_W=18, UB_H=14, UB_RX=58, UB_RZ=54, UB_K0=AZ_R.length;
const UB_ST=['Calle del Agua','Calle de la Encina','Calle del Sol','Calle de la Luna'];
var UB={o:null,fr:new Map(),rv:new Array(UB_N).fill(0),q:new Set(),t:0,td:0,hid:[],cl:new Set(),said:new Map()};
if(WP.bloques&&WP.bloques.parcelas){ for(let n=0;n<UB_N;n++){ const id='u'+(n+1); AZ_R.push({id,u:n+1,w:UB_W,h:UB_H,m:[1,1,1,1],fl:2,k:'skcdbheau',s:[(n*2)%5,[1,2,0][n%3],n%4],max:0,bud:0,req:[]}); AZ_TX[id]={n:'Parcela '+(n+1),sub:UB_ST[Math.floor(n/UB_NX)],w:'',em:'🏡',say:'Una casa entera a tu gusto: dos plantas, todas las habitaciones y ningún presupuesto. Se queda aquí construida, y en la sala la ven todos mientras la dibujas.',tip:'Empieza por el cuarto más grande y ve pegando los demás. Para la planta de arriba, dibuja antes la de abajo, pon la escalera y cambia de planta con el botón.',ap:'',sk:null}; }
  TRO.push({id:'calle',n:'Constructor de barrios',how:'Levanta cinco casas en las parcelas en las que se pueda entrar, llegar a todo y tener luz.',m:'g',c:60,w:'bloques'}); }

/* ---- la isla ---- */
function ubInI(x,z,m){ const o=UB.o; return !!o&&x>=o[0]-UB_RX-m&&x<o[0]+UB_RX+m&&z>=o[1]-UB_RZ-m&&z<o[1]+UB_RZ+m; }
function azHere(x,z,m){ return azInI(x,z,m)||ubInI(x,z,m); }
function ubSites(){ if(!WP.bloques.parcelas) return; const [X,Z]=UB.o=WP.bloques.parcelas.map(Math.round); for(let n=0;n<UB_N;n++){ const x=X-51+(n%UB_NX)*21, z=Z-47+Math.floor(n/UB_NX)*23, s={R:AZ_R[UB_K0+n],k:UB_K0+n,ub:n+1,X:x,Z:z,Y:3+BQ_OY,g:null,D:null,wl:[],bd:null,ow:null,sg:'',bs:null}; s.sx=x+2; s.sz=z+UB_H+2.4; AZ.st.push(s); } }
function ubGen(){ if(!UB.o) return; const [X,Z]=UB.o; for(let i=-UB_RX;i<UB_RX;i++) for(let k=-UB_RZ;k<UB_RZ;k++){ const x=X+i, z=Z+k, e=Math.min(i+UB_RX,k+UB_RZ,UB_RX-1-i,UB_RZ-1-k), h=e<2?0:e<4?1:e<6?2:3; let top=1; if(h===3){ const r=k+47, q=((r%23)+23)%23, c=(i+51)%21; if(r>=0&&r<92){ if(q>=18&&q<22) top=27; else if(i>=-51&&i<51&&c===19&&r>=18&&r<87) top=27; } if(top===1&&i>=-52&&i<=51&&r>=-1&&r<92){ const a=((i+52)%21+21)%21, b=(r+1)%23; if(a<=19&&b<=15&&(a===0||a===19||b===0||b===15)) top=4; } } bqRaw(x,-2,z,15); bqRaw(x,-1,z,h?15:28); for(let j=0;j<h;j++) bqRaw(x,j,z,h<3?4:j===2?top:2); }
  // farolas en las calles y algún árbol donde no estorba
  for(let r=0;r<UB_NZ;r++) for(const i of [-53,-12,30,51]){ const z=Z-47+r*23+17; bqRaw(X+i,3,z,5); bqRaw(X+i,4,z,14); }
  for(let r=0;r<UB_NZ;r++) for(const i of [-11,10]){ const x=X+i, z=Z-47+r*23+(i<0?3:9); for(let y=3;y<6;y++) bqRaw(x,y,z,5); for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) for(let y=6;y<8;y++) if(!(y===7&&a&&b)) bqRaw(x+a,y,z+b,7); }
  // el puente al barrio de los encargos
  if(AZ.o){ const z0=AZ.o[1]+1, x0=AZ.o[0]+AZ_RX-2, x1=X-UB_RX+2; for(let x=x0;x<x1;x++) for(let k=-2;k<=2;k++){ if(!bqGet(x,0,z0+k)) bqRaw(x,0,z0+k,6); if(Math.abs(k)===2&&(x-x0)%5===0&&!bqGet(x,1,z0+k)){ bqRaw(x,1,z0+k,5); bqRaw(x,2,z0+k,14); } } } }

/* ---- qué casa sale en cada parcela: cálculo puro, el mismo en todos los dispositivos ---- */
/*UBCORE*/
// L: [{id dueño, k parcela donde se hizo (0-19), s cuándo se empezó}] → at[parcela] = entrada, hid = las que no caben
function ubPlace(L,N,NX){ const at=new Array(N).fill(null), hid=[], rest=[]; for(const e of L.slice().sort((a,b)=>a.s-b.s||(a.id<b.id?-1:a.id>b.id?1:a.k-b.k))) if(!at[e.k]) at[e.k]=e; else rest.push(e); for(const e of rest){ let b=-1, bd=1e9; for(let n=0;n<N;n++){ if(at[n]) continue; const d=Math.abs(n%NX-e.k%NX)+Math.abs(Math.floor(n/NX)-Math.floor(e.k/NX))*1.1; if(d<bd-1e-9){ bd=d; b=n; } } if(b<0) hid.push(e); else at[b]=e; } return {at,hid}; }
/*UBCORE_END*/
function ubMine(k){ const D=AZ.d.p['u'+(k+1)]; return D&&D.r.length?D:null; }
function ubLay(){ if(!UB.o) return; const me=MP.code?MP.id:'', L=[]; for(let k=0;k<UB_N;k++){ const D=ubMine(k); if(D) L.push({id:me,my:true,k,s:AZ.d.t[k]||0,D,r:UB.rv[k]}); } for(const [id,f] of UB.fr) for(const [k,h] of f) if(h.D) L.push({id,k,s:h.s,D:h.D,r:h.r}); const q=ubPlace(L,UB_N,UB_NX); q.at.forEach((e,n)=>{ AZ.st[UB_K0+n].ow=e; }); UB.hid=q.hid; }
function ubSig(s){ const o=s.ow; return o?(o.my?'':o.id)+':'+o.k+':'+o.r:''; }
// el sitio donde está la casa k de AZ_R: las de los encargos no se mueven; las de las parcelas, según ubPlace
function azSt(k){ const R=AZ_R[k]; if(!R||!R.u) return AZ.st[k]; for(let n=0;n<UB_N;n++){ const s=AZ.st[UB_K0+n]; if(s.ow&&s.ow.my&&s.ow.k===R.u-1) return s; } return AZ.st[k]; }
function ubHid(k){ const R=AZ_R[k]; return !!(R&&R.u&&UB.hid.some(e=>e.my&&e.k===R.u-1)); }
function ubClean(t){ return typeof t==='string'?t.replace(/[\u0000-\u001f<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,18):''; }
function ubPeer(id){ const p=MP.peers.get(id); return p&&p.n||'Tu amigo'; }
function ubName(o){ return o.my?AZ.d.m[o.k]||'Tu casa':((UB.fr.get(o.id)||new Map()).get(o.k)||{}).m||'Casa de '+ubPeer(o.id); }
function ubBusy(o){ return o.my?!!(AZ.A&&AZ.A.R.u===o.k+1):!!((UB.fr.get(o.id)||new Map()).get(o.k)||{}).e; }

/* ---- guardar lo mío ---- */
// tras cada cambio del plano: fecha de la casa (la primera habitación), sitio y aviso a la sala
function ubSaved(R){ const k=R.u-1; if(ubMine(k)&&!AZ.d.t[k]) AZ.d.t[k]=Date.now(); UB.rv[k]++; ubLay(); UB.q.add(k); }
function ubClosed(R){ const k=R.u-1; if(!ubMine(k)){ delete AZ.d.t[k]; delete AZ.d.m[k]; azStore(); } ubLay(); UB.q.add(k); }
function ubRename(k,t){ const n=ubClean(t); if((AZ.d.m[k]||'')===n) return; if(n) AZ.d.m[k]=n; else delete AZ.d.m[k]; azStore(); UB.rv[k]++; ubLay(); UB.q.add(k); }
function ubGood(R){ const k=R.u-1; if(AZ.d.v[k]) return; AZ.d.v[k]=1; azStore(); prgEarn(8,'Casa habitable en la parcela '+R.u); if(Object.keys(AZ.d.v).length>=5) prgTrophy('calle'); }
function ubLoad(q){ const g=o=>o&&typeof o==='object'?o:{}; for(let k=0;k<UB_N;k++){ const t=g(q.t)[k], m=ubClean(g(q.m)[k]); if(Number.isFinite(t)&&t>0) AZ.d.t[k]=t; if(m) AZ.d.m[k]=m; if(g(q.v)[k]) AZ.d.v[k]=1; if(ubMine(k)){ UB.rv[k]=1; if(!AZ.d.t[k]) AZ.d.t[k]=Date.now()+k; } } }

/* ---- la sala ---- */
function ubMsg(k){ const D=ubMine(k), o={t:'aqh',k,r:UB.rv[k],s:AZ.d.t[k]||Date.now(),m:AZ.d.m[k]||''}; if(D) o.c=azCode(AZ_R[UB_K0+k],D); if(AZ.A&&AZ.A.R.u===k+1) o.e=1; return o; }
function ubHello(p){ if(!AZ.ok||!UB.o||!p||!MP.code) return; const id=p.id, code=MP.code; let i=0; for(let k=0;k<UB_N;k++) if(ubMine(k)) setTimeout(()=>{ if(MP.code===code&&MP.peers.has(id)) mpSend(ubMsg(k),id); },500+(i++)*170); }
function ubNetIn(p,o){ if(!UB.o) return; let f=UB.fr.get(p.id);
  if(o.t==='aqi'){ mpPrompt('<b>'+esc(p.n||'Tu amigo')+'</b> está construyendo casas en <b>las parcelas</b>. ¿Vas?','Sí, a construir',()=>ubGo()); return; }
  // lista de lo que tiene el amigo: pido lo que me falta y quito lo que ya no está
  if(o.t==='aqk'){ if(!Array.isArray(o.l)) return; const w=[], on=new Set(); for(const e of o.l.slice(0,UB_N)){ if(!Array.isArray(e)||!Number.isInteger(e[0])||e[0]<0||e[0]>=UB_N) continue; on.add(e[0]); const h=f&&f.get(e[0]); if(!h||h.r!==e[1]) w.push(e[0]); } let ch=false; if(f) for(const [k,h] of f) if(h.D&&!on.has(k)){ f.delete(k); ch=true; } if(ch) ubLay(); if(w.length) mpSend({t:'aqg',l:w},p.id); return; }
  if(o.t==='aqg'){ const t=performance.now(); if(t-(p.ubT||-1e9)<4000||!Array.isArray(o.l)) return; p.ubT=t; [...new Set(o.l.slice(0,UB_N))].filter(k=>Number.isInteger(k)&&k>=0&&k<UB_N&&ubMine(k)).forEach((k,i)=>setTimeout(()=>{ if(MP.peers.has(p.id)) mpSend(ubMsg(k),p.id); },i*170)); return; }
  if(o.t!=='aqh'||!Number.isInteger(o.k)||o.k<0||o.k>=UB_N) return; if(!f) UB.fr.set(p.id,f=new Map()); const D=o.c&&typeof o.c==='object'?azDecode(AZ_R[UB_K0+o.k],o.c):null, was=f.get(o.k), h={D:D&&D.r.length?D:null,s:Number.isFinite(o.s)&&o.s>0?Math.min(o.s,Date.now()+864e5):Date.now(),m:ubClean(o.m),r:Number.isInteger(o.r)?o.r:0,e:!!o.e}; f.set(o.k,h); ubLay();
  if(h.e&&!(was&&was.e)){ const t=performance.now(), key=p.id+':'+o.k; if(t-(UB.said.get(key)||-1e9)>9e4){ UB.said.set(key,t); mpFeed('<b>'+esc(p.n||'Tu amigo')+'</b> está construyendo en las parcelas','ev',true); } } if(!$('aqSheet').hidden&&ARQ.tab==='parcelas') aqSheet('parcelas'); }

/* ---- cada fotograma: mandar, recolocar y levantar las casas de una en una ---- */
function ubTick(dt){ if(!UB.o) return; UB.t+=dt; if(UB.t>0.5){ UB.t=0; let ch=false; if(!MP.code){ if(UB.fr.size){ UB.fr.clear(); ch=true; } UB.q.clear(); UB.said.clear(); } else { for(const id of [...UB.fr.keys()]) if(!MP.peers.has(id)){ UB.fr.delete(id); ch=true; } if(MP.peers.size) for(const k of UB.q) mpSend(ubMsg(k)); UB.q.clear(); if((UB.td+=0.5)>=25){ UB.td=0; const l=[]; for(let k=0;k<UB_N;k++) if(ubMine(k)) l.push([k,UB.rv[k]]); if(MP.peers.size) mpSend({t:'aqk',l}); } } if(ch||UB.me!==MP.id){ UB.me=MP.id; ubLay(); } }
  const c=camera.position, near=ubInI(c.x,c.z,420); if(near!==UB.near){ UB.near=near; for(let n=0;n<UB_N;n++){ const s=AZ.st[UB_K0+n]; if(s.g) s.g.visible=near; if(s.bd) s.bd.visible=near; } } if(!near) return; let b=null, bd=1e9, sg=null;
  for(let n=0;n<UB_N;n++){ const s=AZ.st[UB_K0+n], d=Math.hypot(c.x-s.X-UB_W/2,c.z-s.Z-UB_H/2); if(s.g){ const far=d>95; if(s.far!==far){ s.far=far; for(const m of s.g.children) if(m.userData.k==='inn') m.visible=!far; } } if(!sg&&s.bs!==ubBSig(s)) sg=s; if(s.sg!==ubSig(s)&&!(AZ.A&&s.ow&&s.ow.my&&AZ.A.R.u===s.ow.k+1)&&d<bd){ bd=d; b=s; } }
  if(b){ const was=!!b.g; azRaise(b,!was&&bd<120); b.far=undefined; } else if(sg) ubSign(sg); }

/* ---- carteles ---- */
function ubBSig(s){ const o=s.ow; return o?[o.my?'':o.id,o.k,ubName(o),ubBusy(o)?1:0,MP.code?1:0].join('|'):'-'; }
function ubSign(s){ s.bs=ubBSig(s); if(!s.bd){ const M=UB.mt||(UB.mt=new THREE.MeshLambertMaterial({color:Cc('#5b4632')})), g=new THREE.Group(); for(const x of [-1.3,1.3]){ const p=new THREE.Mesh(UB.gp||(UB.gp=new THREE.BoxGeometry(0.12,2.1,0.12)),M); p.position.set(x,1.05,-0.1); g.add(p); } s.bm=new THREE.Mesh(UB.gb||(UB.gb=new THREE.BoxGeometry(3,1.05,0.07)),[M,M,M,M,new THREE.MeshLambertMaterial({}),M]); s.bm.position.y=1.6; g.add(s.bm); g.position.set(s.sx,s.Y,s.sz); g.visible=UB.near!==false; scene.add(g); s.bd=g; }
  const o=s.ow, T1=o?ubName(o):'Parcela '+s.ub, T2=!o?'Libre: construye aquí':ubBusy(o)?(o.my?'La estás dibujando':'🔨 '+ubPeer(o.id)+' construye ahora'):o.my?(MP.code?'de '+mpName():UB_ST[Math.floor((s.ub-1)/UB_NX)]):T1.startsWith('Casa de ')?UB_ST[Math.floor((s.ub-1)/UB_NX)]:'de '+ubPeer(o.id), col=!o?'#4f9a3c':o.my?'#d9622b':'#1f62b8', M=s.bm.material[4]; if(M.map) M.map.dispose();
  M.map=canvasTex(420,148,(c,w,h)=>{ c.fillStyle='#fbf8ee'; c.fillRect(0,0,w,h); c.fillStyle=col; c.fillRect(0,0,84,h); c.fillStyle='#fff'; c.textAlign='center'; c.font='800 52px system-ui,sans-serif'; c.fillText(String(s.ub),42,92); c.fillStyle='#16231b'; let f=40; do{ c.font='800 '+f+'px system-ui,sans-serif'; f-=2; }while(c.measureText(T1).width>w-108&&f>18); c.fillText(T1,84+(w-84)/2,66); c.fillStyle='#51615a'; f=27; do{ c.font='600 '+f+'px system-ui,sans-serif'; f-=1; }while(c.measureText(T2).width>w-108&&f>14); c.fillText(T2,84+(w-84)/2,112); }); M.needsUpdate=true; }

/* ---- acciones ---- */
function ubAct(s){ const o=s.ow; if(!o) return {k:'aqCasa',ref:s.k,label:'Construir en la parcela '+s.ub}; if(o.my) return {k:'aqCasa',ref:UB_K0+o.k,label:'Cambiar el plano'}; return UB.cl.has(o.id+':'+o.k)?null:{k:'aqClap2',ref:s,label:'Aplaudir a '+ubPeer(o.id)}; }
function ubClap(s){ const o=s.ow; if(!o||o.my) return; UB.cl.add(o.id+':'+o.k); mpSend({t:'aqv',k:'u'+(o.k+1)},o.id); bqSnd('ok'); toast('👏 Aplauso enviado',ubPeer(o.id)+' lo recibe ahora'); }
function ubGo(n){ if(!AZ.ok||!UB.o) return; const s=n?AZ.st[UB_K0+n-1]:null; aqTo(s?s.sx+4:UB.o[0]+0.5,s?s.sz+2.5:UB.o[1]-3,-Math.PI/2,()=>{ if(!s) toast('Las parcelas','Cada cartel dice de quién es la casa. En verde, las libres'); }); }

/* ---- la hoja ---- */
function ubTabHTML(){ let a='', free='', mine=0, fr=0; for(let n=0;n<UB_N;n++){ const s=AZ.st[UB_K0+n], o=s.ow; if(!o){ free+='<button data-ubo="'+s.k+'" aria-label="Construir en la parcela '+s.ub+'">'+s.ub+'</button>'; continue; } const m2=azStudy(s.R,o.D).m2; if(o.my) mine++; else fr++; a+='<button data-'+(o.my?'ubo="'+(UB_K0+o.k):'ubg="'+s.ub)+'" class="'+(o.my?'ok':'')+'"><b class="num">'+s.ub+'</b><span><b>'+esc(ubName(o))+'</b><small>'+(o.my?'Tuya':esc(ubPeer(o.id)))+' · '+m2+' m²'+(ubBusy(o)?' · construyendo ahora':'')+'</small></span><em>'+(o.my?'Cambiar':'Visitar')+'</em></button>'; }
  const hid=UB.hid.filter(e=>e.my).length; return '<p>Veinte parcelas para levantar las casas que quieras, sin cliente ni presupuesto. '+(MP.code?'Toda la sala las ve a la vez, también mientras las dibujas.':'En una sala, tus amigos y tú veis a la vez las casas de todos, también mientras las dibujáis.')+'</p><div class="row"><button class="btn small primary" id="ubGoI">Ir a las parcelas</button>'+(MP.code&&MP.peers.size?'<button class="btn small" id="ubInv">Avisar a la sala</button>':'')+'</div><h3>Casas construidas</h3>'+(a?'<p class="note">'+(mine===1?'1 tuya':mine+' tuyas')+(MP.code?' · '+(fr===1?'1 de un amigo':fr+' de tus amigos'):'')+'</p><div class="aqls">'+a+'</div>':'<p class="note">Todavía ninguna. Elige una parcela libre.</p>')+(hid?'<p class="note">'+(hid===1?'Una de tus casas no cabe':hid+' de tus casas no caben')+' hoy: la isla está llena. Está guardada y vuelve cuando haya sitio.</p>':'')+(free?'<h3>Parcelas libres</h3><p class="note">Toca un número para construir en ella.</p><div class="ubfr">'+free+'</div>':''); }
function ubTabWire(){ const B=$('aqBody'), q=(id,f)=>{ const e=$(id); if(e) e.onclick=f; }; q('ubGoI',()=>ubGo()); q('ubInv',()=>{ mpSend({t:'aqi'}); toast('Aviso enviado','A la sala le sale un botón para venir'); }); B.querySelectorAll('[data-ubo]').forEach(b=>b.onclick=()=>azOpen(+b.dataset.ubo)); B.querySelectorAll('[data-ubg]').forEach(b=>b.onclick=()=>ubGo(+b.dataset.ubg)); }

/* ---- mapa y textos ---- */
function ubDrawMap(g,m2c,s,big){ if(!AZ.ok||!UB.o) return; const [X,Z]=UB.o, a=m2c(X-UB_RX,Z-UB_RZ), b=m2c(X+UB_RX,Z+UB_RZ); g.save(); g.fillStyle='#e9efe4'; g.strokeStyle='#fff'; g.lineWidth=1.4*s; g.fillRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])); g.strokeRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])); for(let n=0;n<UB_N;n++){ const q=AZ.st[UB_K0+n], c=m2c(q.X+3,q.Z+2), d=m2c(q.X+UB_W-3,q.Z+UB_H-2); g.fillStyle=!q.ow?'#c3d8b8':q.ow.my?'#d9622b':'#1f62b8'; g.fillRect(Math.min(c[0],d[0]),Math.min(c[1],d[1]),Math.max(1,Math.abs(d[0]-c[0])),Math.max(1,Math.abs(d[1]-c[1]))); } g.restore(); }
function ubLegend(){ if(!UB.o) return ''; const i=c=>'<i style="background:'+c+';border:0;border-radius:2px"></i>'; return '<div>'+i('#d9622b')+'Las parcelas: casa tuya</div><div>'+i('#1f62b8')+'Las parcelas: casa de un amigo</div><div>'+i('#c3d8b8')+'Las parcelas: libre</div>'; }
function ubGuideHTML(){ return UB.o?'<li><b>Las parcelas</b> (por el puente al este del barrio, o en la hoja 📐, pestaña «Parcelas»): veinte solares para construir varias casas. Ponle nombre a cada una con el botón ? de su plano y se lee en su cartel.</li><li><b>Construir a la vez</b>: en una sala, todos veis las casas de todos y cómo crecen mientras las dibujáis. Puedes entrar en las de tus amigos y aplaudirlas, pero solo cada uno cambia las suyas.</li><li><b>Los carteles</b>: naranja, tu casa; azul, la de un amigo; verde, parcela libre. Si dos habéis construido en el mismo número, se queda la casa más antigua y la otra pasa a la parcela libre más cercana. No se borra nada: al salir de la sala, cada una vuelve a su sitio.</li>':''; }
function ubGlossHTML(){ return UB.o?'<dt>Parcela</dt><dd>Trozo de suelo numerado donde cabe una casa: aquí, 18 × 14 m.</dd>':''; }
