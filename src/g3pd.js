/* ================= construir con el mando (29-dic, solo Valdecañas): la tira de botones de cada plano, la ficha con todos y dos lecciones paso a paso ================= */
// Nombres pd*, estado PDM. La tira es #gpBar (g3gp.js): en un plano o en los bloques la escribe pdBar; en los menús, gpBarSet.
var PDM={k:'',i:0,m:null,bar:'',ctx:'',t:0,bq:0,wait:0,end:0,ac:0};
function pdOn(){ return !$('pdCard').hidden; }
function pdPad(){ return GP.known.size>0&&GPN.pad>=GPN.ptr; }
const pdC=k=>k==='L'||k==='R'||k==='✚'?'<b class="gpk">'+k+'</b>':k==='R3'?'<b class="gpk">'+(GPN.kind==='ps'?'R3':'RS')+'</b>':gpChip(k);
function pdSt(){ try{ return JSON.parse(store.get('vg_pd')||'{}')||{}; }catch(_){ return {}; } }
function pdMark(k){ const d=pdSt(); d[k]=1; store.set('vg_pd',JSON.stringify(d)); }

/* ---- en qué estás construyendo ahora mismo ('' si no toca enseñar nada) ---- */
function pdCtx(){ if(pdOn()||!$('modal').hidden||!$('mapOv').hidden) return ''; if(AZ.A) return AZ.A.card?'':'az'; if(ARQ.A) return ARQ.A.card?'':'aq'; if(QK.A) return QK.run||QK.A.card||$('qkPlan').hidden?'':'qk'; return bqAct()&&$('bqSheet').hidden&&$('aqSheet').hidden?'bq':''; }

/* ---- lo que hace cada botón, en ese momento ---- */
function pdItems(c){ const s=(k,t)=>[k,t];
  if(c==='az'){ const A=AZ.A; if(A.v3===2) return [s(['R','✚'],'Girar la casa'),s(['LT'],'Otra vista'),s(['B'],'Volver al plano'),s(['BACK'],'Entrar'),s(['START'],'Ayuda')]; if(A.c1) return [s(['✚','L'],'Ir a la otra esquina'),s(['A'],'Dibujar'),s(['B'],'Cancelar')];
    const w=typeof A.t==='number'; return [s(['✚','L'],w?'Pared a pared':'Mover'),s(['A'],A.t==='r'?'Primera esquina':w?'Poner o quitar':'Marcar'),s(['X'],'Herramienta')].concat(A.t==='r'?[s(['RB'],'Otro cuarto')]:[],[s(['LT'],'Casa en 3D')],A.R.fl>1?[s(['RT'],'Planta')]:[],A.un.length?[s(['LB'],'Deshacer')]:[],[s(['Y'],'Revisar')],A.A.doors.length?[s(['BACK'],'Entrar')]:[],[s(['START'],'Ayuda')]); }
  if(c==='aq') return [s(['✚','L'],'Mover'),s(['A'],ARQ.A.a?'Unir aquí':'Empezar una pieza'),s(['X'],'Material'),s(['RB'],'Elegir una pieza'),s(['RT'],'Quitarla'),s(['LB'],'Deshacer'),s(['Y'],ARQ.A.run?'Parar':'Probar'),s(['START'],'Ayuda')];
  if(c==='qk') return [s(['✚','L'],'Mover'),s(['A'],'Poner o quitar'),s(['X'],'Herramienta'),s(['LT','RB'],'Planta')].concat($('qkOp').hidden?[]:[s(['RT'],'Opciones')],[s(['LB'],'Deshacer'),s(['Y'],'Probar'),s(['START'],'Ayuda')]);
  return [s(['RT'],'Picar'),s(['LT'],'Poner'),s(['LB','RB'],'Elegir bloque'),s(['Y'],'Mochila'),s(['A'],bqCre()?'Saltar; mantén: volar':'Saltar')]; }
function pdBar(c){ const L=PDM.k?PD_L[PDM.k]:null, bar=$('gpBar'); let h='', les=false;
  if(L&&(c||PDM.i>=L.length-1)&&pdPad()&&!pdOn()){ les=true; h='<span class="pdn">'+(PDM.i+1)+' de '+L.length+'</span><span class="pdx">'+L[PDM.i].x()+'</span><span class="pdo">'+(c==='bq'||!c?'':pdC('START')+' Ayuda')+'</span>'; }
  else if(c&&pdPad()&&(c!=='bq'||PDM.bq<25)) h=pdItems(c).map(q=>'<span>'+q[0].map(pdC).join('')+' '+q[1]+'</span>').join('');
  const k=h?(les?'L':'')+c+'|'+h+'|'+viewW():''; if(k===PDM.bar) return; PDM.bar=k; document.body.classList.toggle('pdbq',!!h&&(c==='bq'||!c)); bar.classList.toggle('pdl',les);
  if(!h){ GPN.bar='?'; gpBarSet(null); } else { GPN.bar='pd'; bar.innerHTML=h; bar.hidden=false; bar.setAttribute('aria-label','Mando: '+bar.textContent); document.body.classList.add('gpbar'); document.body.style.setProperty('--gpbh',Math.ceil(bar.offsetHeight+14)+'px'); }
  if(AZ.A){ AZ.A.w=0; AZ.A.dirty=true; } if(QK.A) QK.A.w=0; if(ARQ.A) aqSize(); }

/* ---- las lecciones: cada paso, su texto y cuándo está hecho (m = cómo estaba todo al empezar el paso) ---- */
function pdSnap(){ const A=AZ.A; return {cu:A&&A.cu?A.cu.join():'',n:0,r:A?A.D.r.length:0,rt:A?A.rt:'',o:A?A.D.o.length:0,th:A&&AZ.vo?AZ.vo.th:0,yaw:camS.yaw,x:P.x,z:P.z,y:P.y,sel:BQ.d.sel,pl:BQ.d.pl||0,dg:BQ.d.dg||0,fp:BQ.fp,t:T,mv:0}; }
const PD_L={
  casa:[
    {x:()=>'Mueve el cuadro azul por el plano con '+pdC('✚')+' o '+pdC('L'),ok:m=>{ const c=AZ.A&&AZ.A.cu?AZ.A.cu.join():''; if(c&&c!==m.cu){ m.cu=c; m.mv++; } return m.mv>=4; }},
    {x:()=>'Pulsa '+pdC('A')+': aquí empieza el primer cuarto',ok:m=>AZ.A&&(!!AZ.A.c1||AZ.A.D.r.length>m.r)},
    {x:()=>AZ.A&&!AZ.A.c1?'Pulsa '+pdC('A')+' en una esquina, muévete y pulsa '+pdC('A')+' otra vez':'Vete en diagonal, unos cinco cuadros, y pulsa '+pdC('A')+' otra vez',ok:m=>AZ.A&&AZ.A.D.r.length>m.r&&!AZ.A.c1},
    {x:()=>'Pulsa '+pdC('X')+' para cambiar de herramienta, hasta llegar a «Puerta»',ok:()=>AZ.A&&AZ.A.t===0},
    {x:()=>'Ahora el cursor va de pared en pared. Pulsa '+pdC('A')+' en una pared: ya tienes puerta',ok:()=>AZ.A&&AZ.A.A.doors.length>0},
    {x:()=>'¿Cómo queda? Pulsa '+pdC('LT')+' hasta ver la casa en grande',ok:()=>AZ.A&&(AZ.A.v3===2||!azvCan())},
    {x:()=>'Gírala con '+pdC('R'),ok:m=>AZ.A&&(!azvCan()||(AZ.vo&&Math.abs(AZ.vo.th-m.th)>0.5))},
    {x:()=>'Vuelve al plano con '+pdC('B'),ok:()=>AZ.A&&AZ.A.v3!==2},
    {x:()=>'Pulsa '+pdC('RB')+' para elegir otro cuarto: cocina, baño… Se dibuja igual',ok:m=>AZ.A&&AZ.A.rt!==m.rt},
    {x:()=>'Si te equivocas, '+pdC('LB')+' deshace. Cuando quieras, entra en la casa con '+pdC('BACK'),ok:()=>!AZ.A&&AZ.in},
    {x:()=>'Estás dentro: '+pdC('L')+' para andar y '+pdC('R')+' para mirar. Las puertas se abren solas',ok:m=>T-m.t>7}],
  bloques:[
    {x:()=>'Mira alrededor con '+pdC('R'),ok:m=>{ m.mv+=Math.abs(camS.yaw-m.yaw); m.yaw=camS.yaw; return m.mv>1; }},
    {x:()=>'Anda con '+pdC('L'),ok:m=>Math.hypot(P.x-m.x,P.z-m.z)>4},
    {x:()=>'Elige un bloque de la barra de abajo con '+pdC('RB')+' y '+pdC('LB'),ok:m=>BQ.d.sel!==m.sel&&BQ.d.sel>0},
    {x:()=>'Apunta al suelo con la cruz del centro y pulsa '+pdC('LT')+': pones un bloque',ok:m=>(BQ.d.pl||0)>m.pl},
    {x:()=>'Mantén '+pdC('LT')+' y mueve la mira: salen varios seguidos',ok:m=>(BQ.d.pl||0)>=m.pl+4},
    {x:()=>'Ahora apunta a uno y mantén '+pdC('RT')+' para picarlo',ok:m=>(BQ.d.dg||0)>m.dg},
    {x:()=>'Mantén '+pdC('A')+' para volar. Al soltarlo bajas despacio',ok:m=>P.y>m.y+4},
    {x:()=>'Pulsa '+pdC('Y')+' para abrir la mochila',ok:()=>!$('bqSheet').hidden},
    {x:()=>'Elige un bloque con '+pdC('✚')+' y '+pdC('A')+', y vuelve con '+pdC('B'),ok:()=>$('bqSheet').hidden},
    {x:()=>'Pulsa el stick derecho hacia dentro ('+pdC('R3')+') para verte desde fuera o con tus ojos',ok:m=>BQ.fp!==m.fp},
    {x:()=>'¡Ya sabes construir con el mando! '+pdC('BACK')+' te saca si te quedas encerrado',ok:m=>T-m.t>7}]};
function pdLesson(k){ pdClose(); if(!PD_L[k]) return; PDM.k=''; if(k==='casa'){ if(!AZ.ok||!UB.o) return; const A=AZ.A; if(!(A&&A.R.u&&!A.D.r.length)){ let n=-1; for(let q=0;q<UB_N&&n<0;q++) if(!ubMine(q)) n=q; if(n<0){ toast('No quedan parcelas libres','Borra una casa y vuelve a empezar la lección'); return; } if(A) azClose(true); if(ARQ.A) aqClose(); if(QK.A) qkClose(true); azOpen(UB_K0+n); } if(!AZ.A) return; if(AZ.A.card) azCardClose(); azTool('r'); AZ.A.cu=null; azCur(0,0); }
  else { if(AZ.A) azClose(true); if(ARQ.A) aqClose(); if(QK.A) qkClose(true); $('aqSheet').hidden=true; $('bqSheet').hidden=true; if(!(BQ.on&&bqAct()&&bqInQ(P.x,P.z,0))) bqGo(false,true); }
  PDM.k=k; PDM.i=0; PDM.m=null; PDM.wait=0; pdMark(k); if(!GP.known.size) toast('Falta el mando','Conéctalo y pulsa cualquier botón: la lección te espera'); }
function pdStop(t){ if(!PDM.k) return; PDM.k=''; PDM.m=null; if(t) toast('Lección terminada',t); }
function pdNext(){ const L=PD_L[PDM.k]; PDM.m=null; if(++PDM.i<L.length){ bqSnd('ok'); return; } const k=PDM.k, d=pdSt(); PDM.k=''; bqSnd('ok'); toast('¡Lección completa!',k==='casa'?'Sigue con tu casa: el plano se abre desde dentro o desde el cartel':'La isla de construir es toda tuya'); if(!d[k+'2']){ pdMark(k+'2'); prgEarn(5,'Lección con el mando'); } }
function pdTick(dt){ if(!BQ.ok) return; const c=pdCtx(), pad=pdPad(); if(c!=='bq') PDM.bq=0; else if(pad) PDM.bq+=dt;
  // la primera vez que coges el mando en un plano vacío o en la isla de construir, la lección empieza sola
  if(pad&&!PDM.k&&!PDM.auto&&(c==='az'&&AZ.A.R.u&&!AZ.A.D.r.length&&!AZ.A.un.length||c==='bq'&&bqInQ(P.x,P.z,0)&&P.onGround)){ const k=c==='az'?'casa':'bloques'; if(!pdSt()[k]) pdLesson(k); }
  if(PDM.k){ const L=PD_L[PDM.k], casa=PDM.k==='casa', i=PDM.i, last=i===L.length-1, need=casa?(i>=L.length-2?AZ.A||AZ.in||S.mode==='walk':!!AZ.A):bqAct()||pdOn()||!$('bqSheet').hidden||!$('modal').hidden;
    if(!need){ PDM.wait+=dt; if(PDM.wait>(casa?0.6:4)) pdStop('Puedes repetirla cuando quieras: botón 🎮 en «Cómo se juega»'); } else { PDM.wait=0; if(GP.known.size&&!pdOn()&&(casa||bqAct()||!$('bqSheet').hidden)){ if(!PDM.m) PDM.m=pdSnap(); let ok=false; try{ ok=!!L[i].ok(PDM.m); }catch(_){ } if(ok) pdNext(); else if(casa&&i===L.length-2&&!AZ.A&&!AZ.in){ PDM.end+=dt; if(PDM.end>6){ PDM.end=0; pdStop('Para entrar, cruza la puerta o pulsa «Entrar en la casa»'); } } else if(!last) PDM.end=0; } } }
  pdBar(pdCtx()||''); }

/* ---- la ficha con todos los botones ---- */
const PD_T={az:['Plano de una casa',[['✚,L','Mover el cursor. Con puertas y ventanas va de pared en pared'],['A','Una esquina del cuarto y luego la otra; con puertas y ventanas, ponerlas o quitarlas'],['X','Cambiar de herramienta: cuarto, puerta, paso, ventana, ventanal, escalera o quitar'],['RB','Elegir qué cuarto dibujas: salón, cocina, dormitorio…'],['LT','Ver la casa por fuera: al lado del plano, en grande o nada'],['R','Girar la casa'],['RT','Cambiar de planta'],['LB','Deshacer'],['Y','Revisar: te dice qué falta'],['BACK','Entrar en la casa'],['B','Volver o cerrar']]],
  aq:['Retos de estructuras',[['✚,L','Mover el cursor de punto en punto'],['A','Un extremo de la pieza y luego el otro'],['X','Cambiar de material'],['RB','Elegir una pieza de las que tocan el cursor'],['RT','Quitar la pieza elegida'],['LB','Deshacer'],['Y','Probar la obra, o parar la prueba'],['B','Volver o cerrar']]],
  qk:['Campo de pruebas',[['✚,L','Mover el cursor'],['A','Poner o quitar'],['X','Herramienta: pilar, muro, cruz o borrar'],['LT,RB','Bajar y subir de planta'],['RT','Opciones del edificio, si las hay'],['LB','Deshacer'],['Y','Probar con peso, viento y terremoto'],['B','Volver o cerrar']]],
  bq:['Mundo de bloques',[['L','Andar'],['R','Mirar: la cruz del centro apunta'],['LT','Poner el bloque elegido (mantén para poner varios)'],['RT','Picar (mantén)'],['LB,RB','Elegir en la barra de abajo'],['Y','Abrir la mochila; dentro, ✚ y '+'§A'+' eligen y '+'§B'+' vuelve'],['A','Saltar; en la isla de construir, mantén para volar'],['R3','Cambiar entre verte desde fuera y con tus ojos'],['BACK','Salir si te quedas encerrado']]]};
function pdTable(k){ return '<h3>'+PD_T[k][0]+'</h3><div class="pdt">'+PD_T[k][1].map(q=>'<span>'+q[0].split(',').map(pdC).join('')+'</span><div>'+q[1].replace(/§(\w)/g,(m,c)=>gpSym(c))+'</div>').join('')+'</div>'; }
function pdCard(c){ if(!BQ.ok) return; PDM.ctx=c; const A=c==='az'?AZ.A:c==='aq'?ARQ.A:c==='qk'?QK.A:null, b=(id,t,p)=>'<button class="btn small'+(p?' primary':'')+'" id="'+id+'">'+t+'</button>', q=(id,f)=>{ const e=$(id); if(e) e.onclick=f; };
  $('pdBody').innerHTML='<h2>🎮 Construir con el mando</h2>'+(GP.known.size?'':'<p>No hay ningún mando conectado. Conéctalo por Bluetooth o cable y pulsa cualquier botón.</p>')+'<div class="row">'+(A?b('pdX','Seguir',true):'')+(PDM.k?b('pdSk','Saltar este paso')+b('pdSt','Dejar la lección'):(UB.o?b('pdL1',(A?'':'🏠 ')+'Lección: una casa',!A):'')+b('pdL2',(A?'':'🧱 ')+'Lección: bloques',!A))+'</div>'+(A?'<div class="row">'+(c==='az'?(A.A.doors.length?b('pdE','Entrar en la casa'):'')+b('pdF','Fachada y tejado'):'')+b('pdI',c==='az'&&A.R.u?'Nombre de la casa':c==='az'?'Ver el encargo':'Ver la idea')+b('pdQ','Cerrar el plano')+'</div>':'')+(A||c==='bq'?pdTable(c):pdTable('az')+pdTable('aq')+pdTable('qk')+pdTable('bq'))+(A?'':'<div class="row">'+b('pdX','Cerrar')+'</div>');
  $('pdCard').hidden=false; $('pdBody').scrollTop=0; q('pdX',pdClose); q('pdL1',()=>pdLesson('casa')); q('pdL2',()=>pdLesson('bloques')); q('pdSk',()=>{ pdClose(); if(PDM.k) pdNext(); }); q('pdSt',()=>{ pdClose(); pdStop(); }); q('pdE',()=>{ pdClose(); azEnter(); }); q('pdF',()=>{ pdClose(); azCard('estilo'); }); q('pdI',()=>{ pdClose(); if(c==='az') azCard('idea'); else if(c==='aq') aqCard('idea'); else qkCard('idea'); }); q('pdQ',()=>{ pdClose(); if(c==='az') azClose(); else if(c==='aq') aqClose(); else qkClose(); }); }
function pdClose(){ $('pdCard').hidden=true; }
$('pdCard').addEventListener('pointerdown',e=>{ if(e.target===$('pdCard')) pdClose(); });
function pdLegend(r,t){ return (WP.bloques?r('','<b>Construir:</b> en el plano de una casa, ✕ / A marca las esquinas y pone puertas, □ / X cambia de herramienta, R1 / RB de cuarto, L2 / LT enseña la casa en 3D y Create / Vista entra. En los bloques, L2 / LT pone y R2 / RT pica. Todos los botones y dos lecciones, en la hoja 📐, pestaña «Cómo se juega»',t('Construir'),t('Construir')):''); }
