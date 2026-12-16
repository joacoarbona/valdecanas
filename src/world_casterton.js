/* ================= world: Casterton y los Lagos — S0: Casterton, Sedbergh Prep, el Casterton Golf Club y 3 km del valle del Lune ================= */
// Game frame: x = east, z = south, metres from British National Grid 362600 E, 479700 N (the school); y = 0 is sea level
// (the Irish Sea and Morecambe Bay, 20-40 km to the west, are the only sea; the River Lune runs in reaches with their own level).
const WP={
  id:'casterton', key:'cl', title:'Casterton y los Lagos',
  lat:54.2117, lon:-2.575, sea:true, openSea:true, bed:[0,300],
  center:[-300,250], centerY:150, orbitR:2600, droneR:750,
  plane:{alt:640, spread:520},
  map:{x0:-3000,x1:3000,z0:-3000,z1:3000,bg:'#c6d2b4'}, miniWindow:700, mapMark:0.78, scaleBar:500,
  ranges:[{n:'Howgill Fells (al norte)',z:[-40000,-9000],x:[-8000,14000]},{n:'Fells del Lake District (al oeste)',x:[-40000,-16000],z:[-25000,8000]},{n:'Ingleborough y los Yorkshire Dales (al este)',x:[6000,40000],z:[-4000,26000]}],
  avatars:true,
  // the school's horses: the paddocks by the stables (set in afterLoad from OpenStreetMap; these are only the fallback)
  horses:[[180,-120,3],[-260,320,2]], wildlife:{rabbits:16,deer:3},
  // S0: stone houses with slate roofs, dry stone walls and hedges (LIDAR and OpenStreetMap), Cumbrian colours far away
  coreSat:0.92, grassSat:1.0,   // the drawn ground is already as green as the satellite saw it
  bstyle:'lune', walls:true, extraJSON:['walls.json'], kick:true,
  // S2: the school's main building (osm92) has its rooms inside; its door is on the side of the car park
  school:{id:'osm92', n:'Casterton, Sedbergh Prep', ref:[-85,77]}, cuentas:{}, carParks:true, pwa:{url:'https://joaco.org/sedberghprep/',n:'Casterton',mb:62,feat:'golf (partida con hándicap, prácticas, footgolf y rugbygolf), el colegio y la Grange por dentro, caballos, saltos y rutas, el dron, volar, karts, bicis, uniformes, deportes, Sedbergh y la Wilson Run, y Windermere con sus barcos, cuentas, monedas y trofeos'}, ukCars:true, rhd:true,
  // S3: walls and gates, the riding centre (searched near arena), the routes of course.json and the places with a board
  dataEn:{exact:{'Campo de prácticas':'Driving range','Prácticas':'Range',
    'Metros desde barras amarillas, de la tarjeta del club (en yardas, pasadas a metros). Los 9 hoyos se juegan dos veces.':'Metres from the yellow tees, from the club scorecard (in yards, turned into metres). The 9 holes are played twice.',
    'Campo corto de nueve hoyos de par 3; metros medidos sobre el plano de OpenStreetMap.':'A short course of nine par-3 holes; metres measured on the OpenStreetMap plan.',
    'Tiras bolas desde la alfombrilla hacia las banderas de 50, 100, 150 y 200 m; cada golpe vuelve a empezar desde ella.':'You hit balls from the mat towards the flags at 50, 100, 150 and 200 m; each shot starts again from it.',
    'Campo de prácticas: tiras bolas desde la alfombrilla; cada golpe vuelve a empezar desde ella.':'Driving range: you hit balls from the mat; each shot starts again from it.',
    "Del colegio al Devil's Bridge":"From the school to the Devil's Bridge","Kirkby Lonsdale y Ruskin's View":"Kirkby Lonsdale and Ruskin's View",
    'Holy Trinity y Casterton Grange':'Holy Trinity and Casterton Grange','Por el valle hasta Barbon':'Along the valley to Barbon','Al círculo de piedras':'To the stone circle',
    'The Epic (7 millas)':'The Epic (7 miles)','The Mini Epic (2 millas)':'The Mini Epic (2 miles)','Campo del colegio':'School field',
    'Entrenamiento: subida al Winder':'Training: the climb of Winder','Del colegio al Winder':'From the school to Winder','Del Winder a Arant Haw':'From Winder to Arant Haw',
    'Al castillo de Castlehaw':'To Castlehaw castle','Por el Rawthey hasta Millthrop':'Along the Rawthey to Millthrop','Al Sedbergh Golf Club':'To Sedbergh Golf Club','De Bowness a Orrest Head':'From Bowness to Orrest Head','Al mirador de Biskey Howe':'To the Biskey Howe viewpoint','Por la orilla a Cockshott Point':'Along the shore to Cockshott Point','De Bowness a Blackwell':'From Bowness to Blackwell','Del ferry a la Claife Viewing Station':'From the ferry to Claife Viewing Station','Al Windermere Golf Club':'To Windermere Golf Club',
    'Metros medidos sobre el plano de OpenStreetMap; el par que falta en el plano, por la longitud del hoyo y el par total del club.':'Metres measured on the OpenStreetMap plan; the pars missing from the plan, from the length of the hole and the club\'s total par.'},
    re:[['^Segunda vuelta al hoyo (\\d+): mismas calles, green y bandera\\.$','Back nine: hole $1 again, same fairway, green and flag.'],['^Mismo green y bandera que el hoyo (\\d+), desde otro tee\\.$','Same green and flag as hole $1, from another tee.'],['^Río (.+)$','River $1']]},
  uniform:{}, team:{}, s6:{},
  topdorm:{"it":200000,"s":"pGFTdkqi1U5sxaDxzdb5AQ==","i":"m+LVgIVuOh5mv4Hw","c":"1NcL1PZf8rhgyjUyrv19NIG6h93l9nv62NtGhBimq3zt3Mu4ZRm9nb9Y/bXmW//OmW1ZsomoA3BT9qSY6g4ycvQJ8rhHCGoqCIHnoz41osDEoEIapgniFNYwOgC9by6CxUQrMulSAjs8/9O0/NeFRhKiNa6MHOSMKOSU5LEDDKVUJorzQkOMoOGYceD1QcJGmp4o21I02JbBjYALZZX7H5n2ELXM1gil4ouC5ZXB2xDuNNUcLJWgYZtMC9zxJaLOrH07AB3zEj8fgKVb+S9JrBh0cZxai+6pz8L/CuFfi7JALBYE3BNgp/xLe3HXSxq7xwLCdoxMXgNITN+aj4dhOn9Rk7ReL5tuac2e4pbAJc42yw2KVPPUTVXC27zSPDpIv4wup2Er9xjeIyEVj77RFe9cULWNqEJevWlIUQ5ST9xoy1PXQcocmEn8puTYWb0iwY7+CM8qi9Lqx/tdFVkkiuCYd1HFS/FStLC9DEGbAGF6Wr8GXHkWG6BKAQk9C8BMG5dJbS86z1DpA+xKTviJChaBpXHqgKRkwbYHcxN3+V+z+WZ9dxLDcVDDr5vI3GrUD3c5cDaOBRFP7Og+feNo6KOysNwdcEYuKEr30znrAJGwcyIQoLcqLsonTBKlbbPcygx6r/MzGWgsO5Yc857OVkY+uRDbHsxm168jfM/RMWYNa63Rp+gh58syOYJosJmX1kG9w7K7NYdGeI07CG7WvBz8Hrx43U4ofiZlfSImYun6vNkNZZzY+JIjF+bIFenhOLOrO2LtAdxs4LjmGSf+0URBe/MLTZ13Dh7LPZiG6wkoNf8FEwgWKS6ESHkMQGnkg0K+3rP6YLOrtuQfJHBerRZmU8tkLQ6EiPd3qZv6YXY="},
  campo:{arena:[180,-120], grange:{id:'osm259', ref:[-268,-398]}, places:[
    {id:'devil',n:"Devil's Bridge",p:[-1040,1465],sub:'Puente medieval · Acción: Leer el cartel',d:"Puente medieval de piedra sobre el río Lune, con tres arcos nervados. Cuenta la leyenda que lo hizo el diablo a cambio del primero que lo cruzara, y que una anciana tiró un bollo al otro lado para que pasara primero su perro. Desde 1932 los coches van por el puente de al lado, el Stanley Bridge: este es para ir a pie, a caballo o en bici."},
    {id:'ruskin',n:"Ruskin's View",p:[-1502,700],look:[-1400,765],sub:'Mirador del valle del Lune',d:"Mirador detrás de la iglesia de St Mary, sobre una curva del Lune. Lo pintó Turner, y el escritor John Ruskin escribió en 1875 que era «uno de los paisajes más bonitos de Inglaterra, y por tanto del mundo». Hay un banco para mirarlo."},
    {id:'market',n:'Market Place, Kirkby Lonsdale',p:[-1444,1079],sub:'Plaza del mercado',d:"La plaza del mercado del pueblo, con su cruz de piedra. Kirkby Lonsdale tiene mercado los jueves desde 1227, cuando el rey le dio permiso para celebrarlo."},
    {id:'stmary',n:"St Mary's",p:[-1478,878],sub:'Iglesia de Kirkby Lonsdale',d:"La iglesia de Kirkby Lonsdale. Las partes más antiguas son normandas, del siglo XII, con columnas muy gruesas talladas con rombos. Detrás está Ruskin's View."},
    {id:'holy',n:'Holy Trinity, Casterton',p:[-140,15],sub:'Iglesia de Casterton',d:"La iglesia de Casterton, junto al colegio, construida entre 1831 y 1833."},
    {id:'grange',n:'Casterton Grange',p:[-290,-402],look:[-290,-402],mile:[-146,-424],sub:'Casa de 1848 · Acción: Entrar',d:"Casa victoriana de 1848 que diseñó el arquitecto Ewan Christian (el de la National Portrait Gallery de Londres) para el reverendo David Barclay-Bevan. Hoy se alquila entera para estancias y bodas, como un hotel, y aquí se puede entrar: la planta baja tiene salas de diseño propio (salón dorado, comedor, sala de billar con barra, invernadero, cocina y más). Junto a la entrada de la finca, en el lado oeste de la A683, hay un hito de piedra antiguo, protegido."},
    {id:'circle',n:'Casterton Stone Circle',p:[1334,-294],sub:'Círculo de piedras de la Edad del Bronce',d:"Círculo de unas 20 piedras pequeñas de la Edad del Bronce, de unos 18 m de ancho, en lo alto de la ladera. Desde aquí se ve todo el valle."}]},
  fly:{ceilAbove:'ground', zones:W=>[{n:'Colegio',p:[-307,-96],r:110,c:['heli','car','drone']},{n:'Club de golf',p:[-452,613],r:130,c:['heli','car','drone']},{n:'Kirkby Lonsdale',p:[-1105,1310],r:110,c:['car','car']}]},
  outerPal:{dry:'#6f8b4b',dry2:'#7f9955',oak:'#3d5833',scrub:'#7b7454',rock:'#7d7a70',shore:'#9a9178'}, outerH:[220,520,720,980],
  pineNoise:2, pineBase:0.02, pineAs:'spruce', treeNear:[0,0.14,0.14],   // conifers: the woods mapped as needle-leaved (trees.bin) and a few more treeFar:2600, treeChunk:256, coreTiles:12,
  files:{core:'ortho_core_4096.jpg',coreLow:'ortho_core_2048.jpg',wide:'ortho_wide_2048.jpg',mapPhoto:'ortho_map_2048.jpg',mapPlan:'map_surface_2048.png'},
  mpSalt:'casterton/sala/v1', mpTopic:'cgolf/1/',
  mapCol:{villa:'#e6dfd1',hotel:'#bdb5a5'},
  legend:[['water','Agua: el río Lune, arroyos y estanques'],[10,'Prados, jardines y campos de deporte'],[1,'Monte, bosque y matorral'],[3,'Calle (fairway)'],[5,'Green'],[6,'Tee'],[7,'Búnker'],[2,'Rough del campo de golf'],[8,'Carreteras, caminos y aparcamientos'],[9,'Patios de granja y tierra'],['villa','Casas, granjas y otros edificios'],['hotel','Edificios del colegio']],
  T:{
    loadData:'Descargando los datos del valle…', loadRelief:'Modelando el relieve real (LIDAR de la Environment Agency, 1 m)…', loadRegion:'Los fells, el valle del Lune y la bahía de Morecambe…', loadBuildings:'Levantando las casas de piedra, las granjas y el colegio…',
    landed:['¡En Casterton!','Explora el valle, sigue los muros de piedra o baja al río Lune'], walking:'Paseando por el valle del Lune', notJumped:'aún no ha saltado al valle',
    House:'Casa', house:'casa', houses:'casas', place:'el valle', where:'en el valle', mapTitle:'Mapa de Casterton',
    invite:'Casterton y el valle del Lune', gameTitle:'Casterton y los Lagos', samePlace:'el mismo valle',
    photoSrc:'Fondo: el suelo dibujado del valle. ', loadStart:'Descargando el relieve, el suelo y las casas…',
    glossBase:'<dt>LIDAR</dt><dd>Láser desde un avión que mide la altura del suelo (DTM) y de lo que hay encima (DSM): árboles, setos, muros y tejados. Aquí, el de la Environment Agency, de 1 m.</dd><dt>OpenStreetMap</dt><dd>Mapa libre hecho por voluntarios: caminos, casas, ríos, campos de deporte y el campo de golf.</dd>',
    photoNote:'El suelo está dibujado con datos reales: el color sale del satélite Sentinel-2 y cada árbol, seto, muro y tejado, del LIDAR, con su sombra.',
    planNote:'Plano dibujado con OpenStreetMap y el LIDAR.',
    onGround:'En el valle', sounds:'ovejas y pájaros de día, búhos de noche y el río Lune cuando estás cerca',
    exploreMode:'Explorar Casterton',
    guideIntro:'Es Casterton, en el valle del río Lune (Cumbria, al norte de Inglaterra): el colegio Casterton, Sedbergh Prep, el Casterton Golf Club, que está al lado, Kirkby Lonsdale con el Devil\'s Bridge y 3 km de prados, muros de piedra seca y setos alrededor. Todo sale de datos reales: el relieve y la altura de cada árbol, muro y tejado, del LIDAR de la Environment Agency; las casas y los caminos, de OpenStreetMap y del Ordnance Survey; el color del suelo, del satélite Sentinel-2. Empiezas en una avioneta: saltas, planeas y aterrizas donde quieras. Es la primera fase (S0): el mundo base. El golf de verdad, el colegio por dentro, los caballos, el dron y los deportes llegan en las fases siguientes.',
    guideExtra:'',
    rough:'Hierba de monte, helechos y brezo en los fells; prados segados en el valle.', mdtStep:'1 m',
    glossary:'<dt>Fell</dt><dd>Monte de pasto, casi sin árboles, típico de Cumbria.</dd><dt>Beck</dt><dd>Arroyo, en el inglés del norte de Inglaterra (Barbon Beck, Leck Beck).</dd><dt>Lune</dt><dd>El río del valle: nace en los Howgill Fells y desemboca en la bahía de Morecambe, pasando por Kirkby Lonsdale y Lancaster.</dd><dt>Devil\'s Bridge</dt><dd>El puente medieval de piedra sobre el Lune en Kirkby Lonsdale.</dd><dt>Prep school</dt><dd>Colegio para niños de 3 a 13 años que prepara para el colegio de mayores (aquí, Sedbergh School).</dd><dt>Sentinel-2</dt><dd>Satélites europeos del programa Copernicus que fotografían la Tierra con píxeles de 10 m.</dd>',
    cardNote:'Barras blancas, amarillas y rojas, con las yardas de la tarjeta del club pasadas a metros. Los hoyos 10 a 18 repiten los 9 primeros.', poster:'Casterton · valle del Lune',
    horsesWhere:'junto a las cuadras del colegio y en los prados de al lado'
  },
  about:{t:'El valle',h:({BLD,W,fmt})=>`
    <p>Casterton es un pueblo pequeño de Cumbria, en el valle del río Lune, a 2 km de Kirkby Lonsdale. Al este suben los fells de Casterton y Barbon; al norte, los Howgill Fells; al oeste, el Lake District.</p>
    <h3>Qué hay</h3>
    <ul><li><b>Casterton, Sedbergh Prep</b>: el colegio de primaria y de 11 a 13 años de Sedbergh School, en el antiguo Casterton School (fundado en 1823), con su capilla, sus casas de internos, sus campos de deporte, su piscina y sus cuadras.</li>
    <li><b>Casterton Golf Club</b>, junto al colegio: 9 hoyos que se juegan dos veces (par 70), con barras blancas, amarillas y rojas a las distancias de la tarjeta del club; el <b>Par 3</b> de nueve hoyos cortos, el <b>campo de prácticas</b>, y el <b>footgolf</b> y el <b>rugbygolf</b> en los mismos hoyos (botón «Footgolf y más»).</li>
    <li><b>El colegio por dentro</b>: la planta baja del edificio principal con recepción, biblioteca, aulas (en la de matemáticas, cuentas en la pizarra), laboratorio, salón de actos y comedor, de diseño propio; fuera, sus pistas de tenis.</li>
    <li><b>Coches y aeronaves</b>: coches en los aparcamientos del colegio, del club de golf y de Kirkby Lonsdale, y helicópteros y coches voladores en tres helipuertos (colegio, club de golf y Kirkby Lonsdale).</li>
    <li><b>Kirkby Lonsdale</b>, con la iglesia de St Mary, el <b>Ruskin\'s View</b> sobre el Lune y el <b>Devil\'s Bridge</b>, el puente medieval.</li>
    <li>Los prados, separados por <b>muros de piedra seca</b> y <b>setos</b> que no se atraviesan, con sus <b>cancelas</b> que se abren al llegar, granjas de piedra y ovejas.</li>
    <li><b>Caballos, rutas y lugares</b>: la <b>pista de saltos</b> del centro ecuestre junto a las cuadras, cinco <b>rutas</b> reales por los caminos de herradura (al Devil\'s Bridge, Kirkby Lonsdale y Ruskin\'s View, Holy Trinity y Casterton Grange, Barbon y el círculo de piedras), los <b>puentes</b> que se cruzan y los <b>lugares</b> con cartel.</li></ul>
    <h3>Qué sale de datos reales</h3>
    <ul><li><b>Relieve:</b> el LIDAR de la Environment Agency, con 1 m de detalle (aquí, cada 4 m); alrededor, el de 2 m; y la región, el modelo Copernicus de 30 m.</li>
    <li><b>Casas:</b> ${BLD.length.toLocaleString('es-ES')} edificios con la planta de OpenStreetMap y del Ordnance Survey; la altura de cada uno la mide el LIDAR.</li>
    <li><b>Árboles:</b> ${W.TREES.length.toLocaleString('es-ES')} copas encontradas en el LIDAR, con su posición y su tamaño.</li>
    <li><b>Muros y setos:</b> los de OpenStreetMap y las líneas largas y finas, de medio metro a dos y medio de alto, que se ven en el LIDAR.</li>
    <li><b>Suelo:</b> no hay foto aérea abierta de Casterton, así que se dibuja: el color, del satélite Sentinel-2 (10 m); el relieve de cada copa, seto, muro y tejado, con su sombra, del LIDAR; caminos, agua, campos de deporte y jardines, de OpenStreetMap.</li>
    <li><b>Agua:</b> el río Lune por tramos, cada uno con su nivel, y los estanques.</li></ul>
    <h3>Qué es aproximado</h3>
    <ul><li>Fachadas y tejados siguen el estilo de la zona (piedra gris, ventanas de guillotina blancas y pizarra), no el de cada casa.</li><li>La especie de cada árbol.</li><li>Un muro y un seto se distinguen por su altura en el LIDAR: alguno puede estar cambiado.</li></ul>
    <p class="src">Datos: relieve y LIDAR © Environment Agency (Open Government Licence) · región: Copernicus GLO-30 (© DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, programa Copernicus de la UE y la ESA) · color: datos modificados de Copernicus Sentinel-2 · casas, caminos y agua: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores de OpenStreetMap</a> · edificios: contiene datos del OS © Crown copyright and database right (OS OpenMap Local, OGL)</p>`},
  afterLoad(W){
    const PO=(W.course.pois||[]);
    const find=(re,k)=>PO.find(p=>re.test(p.n)&&(!k||p.k.startsWith(k)));
    const school=find(/Casterton.*(Prep|School)|Sedbergh Prep/i,'school')||{p:[0,0]};
    const golf=find(/Casterton Golf/i,'golf')||find(/golf/i,'golf');
    W.SCHOOL=school.p; W.GOLFC=golf?golf.p:[school.p[0]+500,school.p[1]];
    const L=(n,x,z,dy)=>({n,p:[x,W.terrain(x,z)+(dy||14),z]});
    W.POIS=[L('Casterton, Sedbergh Prep',school.p[0],school.p[1],22)];
    if(golf) W.POIS.push(L('Casterton Golf Club',golf.p[0],golf.p[1],14));
    const add=(re,k,label,dy)=>{ const p=find(re,k); if(p) W.POIS.push(L(label||p.n,p.p[0],p.p[1],dy)); return p; };
    add(/^Kirkby Lonsdale$/i,'place','Kirkby Lonsdale',30); add(/^Casterton$/i,'place','Casterton (pueblo)',18);
    add(/Devil.?s Bridge/i,'bridge','Devil\'s Bridge (puente medieval)',10); add(/Ruskin/i,'','Ruskin\'s View',10);
    add(/Casterton Grange/i,'','Casterton Grange',16); add(/St\.? Mary/i,'church','Iglesia de St Mary',22);
    add(/Holy Trinity/i,'church','Iglesia de Casterton',18); add(/Underley Hall/i,'','Underley Hall',18);
    { const r=PO.find(p=>p.k==='river'&&/Lune/i.test(p.n)); if(r) W.POIS.push(L('Río Lune',r.p[0],r.p[1],8)); }
    for(const p of PO.filter(p=>p.k.startsWith('place:village')||p.k.startsWith('place:hamlet'))) if(!W.POIS.some(q=>q.n.startsWith(p.n))) W.POIS.push(L(p.n,p.p[0],p.p[1],18));
    // horses: the stables of the school, if mapped
    const st=PO.filter(p=>p.k==='horses'); if(st.length) WP.horses=st.slice(0,3).map((p,i)=>[p.p[0]+12,p.p[1]+12,i?2:3]);
  },
  buggySpots({rows,atTee,W}){
    rows(W.SCHOOL[0]+40,W.SCHOOL[1]+30,3); rows(W.GOLFC[0]+20,W.GOLFC[1]+20,4);
    for(const C of W.COURSES) for(const n of [1,4,7]) atTee(C.holes[n-1]);
  },
  goldSpots({add,T,W,BLD,insideGoldSpot,spots}){
    const PO=(W.course.pois||[]); const at=(re,txt,dy)=>{ const p=PO.find(q=>re.test(q.n)); if(p) add(p.p[0],T(p.p[0],p.p[1])+(dy||1.0),p.p[1],txt); return p; };
    // the roof of the school's biggest building
    { let best=null; for(const b of BLD){ if(b.kd!=='school'||!b.walkY) continue; if(!best||b.area>best.area) best=b; } if(best) add(best.c[0],(best.roofTop||best.walkY)+0.9,best.c[1],'En lo más alto del edificio grande del colegio: llega planeando'); }
    at(/Devil.?s Bridge/i,'Junto al Devil\'s Bridge, el puente medieval sobre el Lune');
    at(/Ruskin/i,'En el Ruskin\'s View, el mirador sobre el Lune junto a la iglesia de Kirkby Lonsdale');
    at(/Casterton Grange/i,'En la avenida de Casterton Grange, la finca de al lado del colegio');
    { const r=W.PONDS.filter(p=>p.name==='Río Lune').sort((a,b)=>Math.hypot(a.c[0]+1300,a.c[1]-900)-Math.hypot(b.c[0]+1300,b.c[1]-900))[0]; if(r) add(r.c[0],r.level+0.6,r.c[1],'Flotando en el río Lune: hay que nadar'); }
    { let best=null; for(let x=-2900;x<=2900;x+=50) for(let z=-2900;z<=2900;z+=50){ const h=T(x,z); if(!best||h>best.h) best={x,z,h}; } if(best) add(best.x,best.h+1.0,best.z,'En lo más alto del mapa, en el fell: sube planeando'); }
    if(W.HOLES.length){ const H=W.HOLES[W.HOLES.length-1]; add(H.gx,T(H.gx,H.gz)+1.0,H.gz,'En el último green del Casterton Golf Club'); }
    at(/^Casterton$/i,'En el centro del pueblo de Casterton');
    { const q=insideGoldSpot([W.SCHOOL[0]-300,W.SCHOOL[1]+300]); if(q){ add(q.x,q.y,q.z,'En el salón de una casa cerca del colegio: busca el haz dorado que sale del tejado y entra'); if(spots.length) spots[spots.length-1].vb=q.b; } }
    at(/Holy Trinity/i,'Junto a la iglesia de Casterton');
    at(/^Kirkby Lonsdale$/i,'En el centro de Kirkby Lonsdale');
    { // a dry stone wall in the open fields
      const J=W.X&&W.X['walls.json']; if(J&&J.w){ const w=J.w.find(w=>w[0]===0&&w[2].length>=8&&Math.hypot(w[2][0]/4-W.SCHOOL[0],w[2][1]/4-W.SCHOOL[1])>700); if(w){ const x=w[2][0]/4, z=w[2][1]/4; add(x,T(x,z)+w[1]/10+0.9,z,'Encima de un muro de piedra seca, en los prados'); } } }
  }
};

/* ================= S7 · Sedbergh, the other zone of this world: Sedbergh School, the town and the Howgill Fells =================
   Loaded instead of Casterton when VG_ZONE is 'sedbergh' (data in data/sedbergh/; the quick flight between them is g3zn.js).
   Game frame: x = east, z = south, metres from British National Grid 365900 E, 491800 N (by Sedbergh School). */
if(VG_ZONE==='sedbergh'){
  Object.assign(WP,{zone:'sedbergh', zoneTitle:'Sedbergh', lat:54.3206, lon:-2.5257, center:[-250,-400], centerY:220, orbitR:2500, droneR:750,
    ranges:[{n:'Howgill Fells (al norte)',z:[-9000,-2600],x:[-4000,5000]},{n:'Baugh Fell (al este)',x:[4200,12000],z:[-4000,3000]},{n:'Whernside y los Yorkshire Dales (al sureste)',x:[3000,20000],z:[5000,22000]},{n:'Fells del Lake District (al oeste)',x:[-40000,-14000],z:[-20000,15000]}],
    // the wild fell ponies of the Howgills, on the slopes of Winder
    horses:[[-640,-1050,3]], wildlife:{rabbits:14,deer:2},
    pwa:Object.assign({},WP.pwa),
    s6:{runTitle:'Wilson Run',
      runIntro:'<b>The Wilson Run</b> (o «The Ten») es la carrera de 10 millas por los fells de Sedbergh School, que se corre cada marzo desde 1881 y lleva el nombre de Bernard Wilson, el profesor que la inventó. Sale delante de Lupton House, sube hacia el este por los Howgills hasta Thursgill y Cautley, vuelve por Danny Bridge y la carretera de Garsdale, y acaba en la esquina de la biblioteca, frente a la placa de los récords. En el juego va por los caminos del plano, así que sale algo más larga (unos 18 km). La subida al Winder es el entrenamiento: del colegio a la cumbre y vuelta.',
      guide:'<li><b>Wilson Run</b> (Sedbergh; botón <b>Más deportes</b> del inicio o del menú, o el botón de acción en la salida, delante de Lupton House): la carrera de 10 millas de Sedbergh School por los Howgill Fells y la subida al Winder de entrenamiento, a pie con resistencia, agua cada milla, corredores de las casas, tu fantasma y medallas; también con la sala.</li>',
      how:'<h3>Cómo se juega</h3><ul><li><b>Correr</b>: a pie, con el joystick y <b>Esprint</b>. Sigue la línea amarilla; la barra de arriba es tu <b>resistencia</b>: esprintar y subir la gastan, trotar en llano o cuesta abajo la recupera y en cada control de agua recuperas mucho.</li><li><b>Medallas</b>: oro, plata y bronce por tiempo, contra lo que haría un corredor muy bueno en esas cuestas.</li><li><b>Casas</b>: cada carrera da puntos a la casa de cada corredor (8 al primero, 6, 5, 4, 3, 2 y 1).</li></ul><h3>Cómo se lee la pantalla</h3><ul><li><b>Arriba</b>: la carrera, el tiempo, tu puesto y los kilómetros que faltan; la barra es la resistencia.</li><li><b>Mapa</b>: la línea amarilla es el recorrido, los puntos azules el agua y los de colores, los corredores con el color de su casa.</li></ul>'},
    campo:{arena:false, title:'Rutas y lugares', menu:'🧭 Rutas y lugares', sub:'Cinco rutas reales por los Howgill Fells y el pueblo, a pie, a caballo o en bici, y lugares con cartel', guide:'<li><b>Rutas y lugares</b> (botón del inicio y del menú): los muros, setos y vallas no se atraviesan y las <b>cancelas</b> se abren solas; a pie, «Saltar el muro»; a caballo, <b>Saltar</b> antes de un muro. Cinco <b>rutas</b> reales con aros y reloj (al Winder, a Arant Haw, al castillo de Castlehaw, al puente de Millthrop y al club de golf) y <b>lugares</b> con cartel: el Winder, Arant Haw, Crook, Castlehaw, la capilla de Sedbergh School, la placa de la Wilson Run y el puente de Millthrop. La pista de saltos está en Casterton.</li>', places:[
      {id:'winder',n:'Winder',p:[-508,-1473],sub:'Cumbre de 473 m · el monte de Sedbergh',d:'El fell que se ve desde todo el pueblo, con su vértice geodésico (trig point) en la cumbre. Desde arriba se ve Sedbergh, el valle del Rawthey, Dentdale y, en días claros, la bahía de Morecambe. Por sus laderas pastan los ponis de fell de los Howgills.'},
      {id:'arant',n:'Arant Haw',p:[307,-2829],sub:'Cumbre de 605 m · Howgill Fells',d:'La cumbre siguiente al Winder por la loma, con un mojón de piedras. Los Howgill Fells son montes redondos de hierba, casi sin muros ni árboles, entre los valles del Lune y del Rawthey.'},
      {id:'crook',n:'Crook',p:[559,-1750],sub:'Cumbre de 460 m',d:'Un hombro de la loma entre el Winder y Arant Haw, sobre Settlebeck Gill, el arroyo que baja al pueblo.'},
      {id:'castlehaw',n:'Castlehaw',p:[322,-499],sub:'Castillo de motte y bailey',d:'El montículo de un castillo normando de madera, de motte y bailey (montículo con un patio cercado), de hacia el siglo XI o XII. Hoy queda la tierra, con vistas sobre el pueblo.'},
      {id:'chapel',n:'Sedbergh School Chapel',p:[-101,29],sub:'Capilla del colegio',d:'La capilla de Sedbergh School, de piedra y de finales del siglo XIX. El colegio lo fundó Roger Lupton en 1525.'},
      {id:'standrew',n:"St Andrew's",p:[-177,-277],sub:'Iglesia de Sedbergh',d:'La iglesia del pueblo, de piedra, con partes de la Edad Media. Está en el centro, junto a la calle principal.'},
      {id:'placa',n:'Placa de la Wilson Run',p:[-170,-316],sub:'Los récords de la carrera',d:'En el muro, frente a la meta de la Wilson Run, una placa con los récords del recorrido. Los de verdad: 1 h 07 min 05 s (2022) y 1 h 24 min 07 s (2010).'},
      {id:'millthrop',n:'Millthrop Bridge',p:[239,425],sub:'Puente sobre el río Rawthey',d:'El puente de piedra del camino de Dent sobre el Rawthey, junto al molino de Millthrop. El Rawthey baja de Baugh Fell y se junta con el Lune al oeste del pueblo.'}]},
    fly:{ceilAbove:'ground', zones:W=>[{n:'Colegio',p:[-430,0],r:140,c:['heli','car','drone']},{n:'Club de golf',p:[-1335,960],r:160,c:['heli','car','drone']}]},
    mapCol:WP.mapCol, legend:[['water','Agua: los ríos Rawthey, Dee y Clough, arroyos y estanques']].concat(WP.legend.slice(1)),
    about:{t:'Sedbergh',h:({BLD,W})=>`
    <p>Sedbergh es un pueblo pequeño de Cumbria, al pie de los Howgill Fells, donde se juntan los ríos Rawthey, Dee y Clough antes de llegar al Lune. Es el «pueblo de los libros» de Inglaterra, con varias librerías, y está a unos 12 km al norte de Casterton.</p>
    <h3>Qué hay</h3>
    <ul><li><b>Sedbergh School</b>, por fuera: el colegio que fundó Roger Lupton en 1525, con su capilla, sus casas de piedra y sus campos de deporte. Sin dormitorios por dentro ni escudos.</li>
    <li><b>Los Howgill Fells</b>: el Winder (473 m) sobre el pueblo, Crook y Arant Haw (605 m), con carteles en las cumbres y los ponis de fell en las laderas.</li>
    <li><b>La Wilson Run</b>: la carrera de 10 millas del colegio por los fells, y la subida al Winder de entrenamiento (botón Más deportes).</li>
    <li><b>Sedbergh Golf Club</b>: sus 18 hoyos tal como están en el plano, con el par y el hándicap del club.</li>
    <li><b>Rutas</b> a pie, a caballo o en bici: al Winder, a Arant Haw, al castillo de Castlehaw, al puente de Millthrop y al club de golf; muros de piedra seca, setos y cancelas.</li>
    <li><b>Volar</b>: helicópteros, coches voladores y drones en el colegio y en el club de golf, y el vuelo rápido de vuelta a Casterton.</li></ul>
    <h3>Qué sale de datos reales</h3>
    <ul><li><b>Relieve:</b> el LIDAR de la Environment Agency, con 1 m de detalle (aquí, cada 4 m).</li><li><b>Casas:</b> ${BLD.length.toLocaleString('es-ES')} edificios de OpenStreetMap y del Ordnance Survey, con la altura del LIDAR.</li><li><b>Árboles:</b> ${W.TREES.length.toLocaleString('es-ES')} copas del LIDAR.</li><li><b>Suelo:</b> dibujado con el color del satélite Sentinel-2 y el relieve del LIDAR.</li></ul>
    <p class="src">Datos: relieve y LIDAR © Environment Agency (Open Government Licence) · región: Copernicus GLO-30 · color: Copernicus Sentinel-2 · casas, caminos y campo de golf © colaboradores de OpenStreetMap (ODbL) y OS OpenMap Local (OGL).</p>`},
    afterLoad(W){
      const PO=(W.course.pois||[]); const find=(re,k)=>PO.find(p=>re.test(p.n)&&(!k||p.k.startsWith(k)));
      const school=find(/^Sedbergh School$/i,'school')||{p:[-400,-50]}; const golf=find(/Sedbergh Golf/i,'golf');
      W.SCHOOL=school.p; W.GOLFC=golf?golf.p:[-1335,960];
      const L=(n,x,z,dy)=>({n,p:[x,W.terrain(x,z)+(dy||14),z]});
      W.POIS=[L('Sedbergh School',school.p[0],school.p[1],22),L('Sedbergh',-168,-330,26)]; if(golf) W.POIS.push(L('Sedbergh Golf Club',golf.p[0],golf.p[1],14));
      for(const [re,lab,dy] of [[/^Winder$/,'Winder (473 m)',12],[/^Arant Haw$/,'Arant Haw (605 m)',12],[/^Crook$/,'Crook',10],[/Castlehaw \(Motte/,'Castlehaw (castillo)',10],[/^Millthrop Bridge$/,'Millthrop Bridge',8],[/Sedbergh School Chapel/,'Capilla del colegio',22],[/^Saint Andrew/,'Iglesia de St Andrew',22],[/^Straight Bridge$/,'Straight Bridge',8]]){ const p=find(re); if(p) W.POIS.push(L(lab,p.p[0],p.p[1],dy)); }
      { const r=PO.find(p=>p.k==='river'&&/Rawthey/i.test(p.n)); if(r) W.POIS.push(L('Río Rawthey',r.p[0],r.p[1],8)); }
    },
    buggySpots({rows,atTee,W}){ rows(W.SCHOOL[0]+40,W.SCHOOL[1]+30,3); rows(W.GOLFC[0]+20,W.GOLFC[1]+20,3); for(const C of W.COURSES) for(const n of [1,4,7]) if(C.holes[n-1]!==undefined) atTee(C.holes[n-1]); },
    goldSpots({add,T,W,BLD,insideGoldSpot,spots}){
      const PO=(W.course.pois||[]); const at=(re,txt,dy)=>{ const p=PO.find(q=>re.test(q.n)); if(p) add(p.p[0],T(p.p[0],p.p[1])+(dy||1.0),p.p[1],txt); return p; };
      { let best=null; for(const b of BLD){ if(b.kd!=='school'||!b.walkY) continue; if(!best||b.area>best.area) best=b; } if(best) add(best.c[0],(best.roofTop||best.walkY)+0.9,best.c[1],'En lo más alto del edificio grande del colegio: llega planeando'); }
      at(/^Winder$/,'En la cumbre del Winder, junto al vértice geodésico'); at(/^Arant Haw$/,'En la cumbre de Arant Haw, la más alta de este mapa'); at(/^Crook$/,'En Crook, sobre Settlebeck Gill');
      at(/Castlehaw \(Motte/,'En lo alto del montículo del castillo de Castlehaw'); at(/^Millthrop Bridge$/,'En el puente de Millthrop, sobre el Rawthey'); at(/^Saint Andrew/,'Junto a la iglesia de St Andrew');
      at(/^Sedbergh$/,'En el centro del pueblo de Sedbergh'); at(/^Straight Bridge$/,'En Straight Bridge, sobre el Rawthey');
      if(W.HOLES.length){ const H=W.HOLES[W.HOLES.length-1]; add(H.gx,T(H.gx,H.gz)+1.0,H.gz,'En el último green del Sedbergh Golf Club'); }
      { const r=W.PONDS.filter(p=>/Rawthey/.test(p.name))[0]; if(r) add(r.c[0],r.level+0.6,r.c[1],'Flotando en el río Rawthey: hay que nadar'); }
      { const q=insideGoldSpot([W.SCHOOL[0]+200,W.SCHOOL[1]-200]); if(q){ add(q.x,q.y,q.z,'En el salón de una casa del pueblo: busca el haz dorado que sale del tejado y entra'); if(spots.length) spots[spots.length-1].vb=q.b; } }
    },
    introWire(){ const q=(s)=>document.querySelector(s); const set=(s,t)=>{ const e=q(s); if(e) e.textContent=t; };
      set('#intro .lbl','Sedbergh · Howgill Fells · Cumbria'); set('#intro p','Sedbergh School, el pueblo y los Howgill Fells, 12 km al norte de Casterton, con su relieve, sus muros de piedra seca, sus casas y sus árboles de datos reales. Sube al Winder, corre la Wilson Run, juega el Sedbergh Golf Club o vuelve volando a Casterton.');
      set('#btnPlay b','Explorar Sedbergh'); set('#btnPlay span','Salta de la avioneta sobre Sedbergh y recórrelo a pie, en buggy o a caballo'); set('#stTitle','Sedbergh'); set('#mapHead h2','Mapa de Sedbergh');
      const ms=q('#mSports span'); if(ms) ms.textContent='La Wilson Run por los Howgill Fells, la subida al Winder y el torneo entre casas, contra la máquina o con tus amigos'; }
  });
  Object.assign(WP.T,{
    loadData:'Descargando los datos de Sedbergh…', loadRegion:'Los Howgill Fells, Dentdale y el valle del Lune…',
    landed:['¡En Sedbergh!','Sube al Winder, corre por los Howgills o baja al río Rawthey'], walking:'Paseando por Sedbergh', notJumped:'aún no ha saltado sobre Sedbergh',
    place:'Sedbergh', where:'en Sedbergh', mapTitle:'Mapa de Sedbergh', invite:'Sedbergh y los Howgill Fells', samePlace:'Sedbergh', onGround:'En Sedbergh',
    sounds:'ovejas y pájaros de día, búhos de noche y el río Rawthey cuando estás cerca', exploreMode:'Explorar Sedbergh',
    guideIntro:'Es Sedbergh, en Cumbria (norte de Inglaterra): Sedbergh School, el pueblo, el Sedbergh Golf Club y los Howgill Fells, a unos 12 km al norte de Casterton. Se llega y se vuelve con el vuelo rápido en helicóptero.',
    glossDrop:['Devil\'s Bridge','Prep school','The Epic'],
    glossary:WP.T.glossary+'<dt>Howgill Fells</dt><dd>Montes redondos de hierba al norte de Sedbergh, entre los valles del Lune y del Rawthey, casi sin muros ni árboles.</dd><dt>Wilson Run</dt><dd>La carrera de 10 millas por los fells de Sedbergh School, desde 1881; también «The Ten».</dd><dt>Vértice geodésico</dt><dd>El pilar de hormigón de la cumbre del Winder (trig point), con el que se medía el mapa de Gran Bretaña.</dd><dt>Motte y bailey</dt><dd>Castillo normando de madera sobre un montículo de tierra (motte) con un patio cercado (bailey).</dd><dt>Poni de fell</dt><dd>Los ponis medio salvajes que pastan en los Howgills.</dd>',
    cardNote:'Los 18 hoyos del Sedbergh Golf Club con el par y el hándicap del plano.', poster:'Sedbergh · Howgill Fells', horsesWhere:'en la ladera del Winder (los ponis de fell de los Howgills)'
  });
  delete WP.kick; delete WP.school; delete WP.team;
  try{ const set=()=>{ const l=document.querySelector('#loading .lbl'); if(l) l.textContent='Sedbergh · Howgill Fells · Cumbria'; }; set(); document.addEventListener('DOMContentLoaded',set); }catch(e){}
}

/* ================= S8 · Windermere, the third zone: Bowness-on-Windermere, the lake and Windermere Golf Club =================
   Loaded when VG_ZONE is 'windermere' (data in data/windermere/). Game frame: x = east, z = south, metres from British National
   Grid 340200 E, 497200 N (Bowness Bay). The lake (its level, the piers, the craft, the steamer, the ferry, the regatta) is g3lk.js. */
if(VG_ZONE==='windermere'){
  Object.assign(WP,{zone:'windermere', zoneTitle:'Windermere', lat:54.3625, lon:-2.9205, center:[0,0], centerY:160, orbitR:2600, droneR:800,
    ranges:[{n:'Fells de Langdale y Coniston (al oeste)',x:[-20000,-5000],z:[-10000,8000]},{n:'Fairfield y Red Screes (al norte)',x:[-4000,6000],z:[-16000,-7000]},{n:'Claife Heights (al otro lado del lago)',x:[-3500,-1500],z:[-3000,3000]},{n:'Bahía de Morecambe (al sur)',x:[-10000,15000],z:[18000,40000]}],
    horses:[], wildlife:{rabbits:10,deer:3},
    pwa:Object.assign({},WP.pwa),
    lake:{isleD:'La isla más grande del lago, privada, con la casa redonda que construyó Thomas English en 1774: dicen que es la primera casa del todo redonda de Inglaterra.'},
    campo:{arena:false, title:'Rutas y lugares', menu:'🧭 Rutas y lugares', sub:'Seis rutas reales desde Bowness, a pie o en bici, y miradores y casas con cartel', guide:'<li><b>Rutas y lugares</b> (botón del inicio y del menú): los muros, setos y vallas no se atraviesan y las <b>cancelas</b> se abren solas; a pie, «Saltar el muro». Seis <b>rutas</b> reales desde Bowness con aros y reloj (Orrest Head, Biskey Howe, Cockshott Point, Blackwell, del ferry a Claife y al club de golf) y <b>lugares</b> con cartel: Orrest Head, Biskey Howe, Post Knott, Cockshott Point, Ferry Nab, Claife Viewing Station, Blackwell y el Windermere Jetty Museum. Aquí no hay caballos: están en Casterton y en Sedbergh.</li>', places:[
      {id:'orrest',n:'Orrest Head',p:[1221,-2157],look:[-812,522],sub:'Mirador de 238 m sobre el lago',d:'El monte pequeño sobre el pueblo de Windermere, con una de las mejores vistas del lago y de los fells de enfrente. Alfred Wainwright, el autor de las famosas guías a pie del Lake District, vio desde aquí los fells por primera vez en 1930.'},
      {id:'biskey',n:'Biskey Howe',p:[547,212],look:[-812,522],sub:'Mirador sobre Bowness',d:'Una roca encima del pueblo con vistas a la bahía de Bowness, a Belle Isle y a los fells del otro lado del lago.'},
      {id:'postknott',n:'Post Knott',p:[489,791],look:[-812,522],sub:'Mirador entre los árboles',d:'Un alto pequeño entre Bowness y el club de golf, desde donde se ve el lago entre los árboles.'},
      {id:'martin',n:"St Martin's Church",p:[35,294],sub:'La iglesia de Bowness',d:'La iglesia del pueblo, reconstruida en 1483, con vidrieras de la Edad Media. Está en el centro de Bowness, a dos pasos de los muelles.'},
      {id:'cockshott',n:'Cockshott Point',p:[-600,770],look:[-812,522],sub:'Prado a la orilla del lago',d:'Un prado y un bosquecillo junto al agua, al sur de la bahía de Bowness, frente a Belle Isle. Desde aquí se ve pasar el ferry.'},
      {id:'ferrynab',n:'Ferry Nab',p:[-596,1376],look:[-1112,1495],sub:'El embarcadero del ferry',d:'De aquí sale el ferry que cruza el lago hasta Ferry House, en la orilla oeste, camino de Far Sawrey. En este sitio hay ferry desde hace siglos; hoy lleva coches, bicis y gente.'},
      {id:'claife',n:'Claife Viewing Station',p:[-1356,1730],look:[-625,1389],sub:'Mirador de la década de 1790',d:'Las ruinas de un mirador sobre el embarcadero del ferry, en la orilla oeste. Sus ventanas tenían cristales de colores para ver el lago con la luz de las distintas estaciones del año.'},
      {id:'blackwell',n:'Blackwell',p:[-169,2632],sub:'Casa del movimiento Arts and Crafts',d:'Una casa de 1898-1900 del arquitecto M. H. Baillie Scott, hoy un museo de artes decorativas, en una ladera con vistas al lago.'},
      {id:'jetty',n:'Windermere Jetty Museum',p:[31,-444],sub:'Museo de barcos',d:'Un museo de barcos de vapor, de vela y de motor de Windermere, algunos de más de 150 años, junto al agua al norte de Bowness.'}]},
    fly:{ceilAbove:'ground', zones:W=>[{n:'Bowness',p:W.FLYB||[300,-300],r:160,c:['heli','car','drone']},{n:'Club de golf',p:W.GOLFC||[1740,-1040],r:160,c:['heli','car','drone']}]},
    mapCol:WP.mapCol, legend:[['water','Agua: el lago Windermere, sus bahías y los arroyos']].concat(WP.legend.slice(1)),
    about:{t:'Windermere',h:({BLD,W})=>`
    <p>Windermere es el lago natural más grande de Inglaterra: unos 18 km de norte a sur, hasta 1,5 km de ancho y en algunos sitios más de 60 m de hondo, en el corazón del Lake District. Bowness-on-Windermere es el pueblo de su orilla este, con sus muelles, sus barcas y sus barcos de pasajeros, a unos 28 km al noroeste de Casterton.</p>
    <h3>Qué hay</h3>
    <ul><li><b>El lago</b> (botón El lago): barcas de remos, lanchas (con el límite de 10 millas por hora del lago) y windsurf en la bahía de Bowness; el barco del lago, que da la vuelta a Belle Isle; el ferry, que cruza el lago con coches; y la regata en la bahía de Bowness.</li>
    <li><b>Bowness</b>: sus calles de piedra y pizarra, la iglesia de St Martin's, los muelles y Cockshott Point, con carteles.</li>
    <li><b>Belle Isle</b>, la isla grande, con su casa redonda (privada: se ve desde el agua).</li>
    <li><b>Miradores</b>: Orrest Head, sobre el pueblo de Windermere, y Biskey Howe, sobre Bowness; y al otro lado del lago, la Claife Viewing Station.</li>
    <li><b>Windermere Golf Club</b>: sus hoyos tal como están en el plano, con el par del club.</li>
    <li><b>Rutas</b> a pie, a caballo o en bici, y <b>volar</b> en helicóptero, coche volador o dron desde Bowness y el club de golf, y el vuelo rápido a Casterton y a Sedbergh.</li></ul>
    <h3>Qué sale de datos reales</h3>
    <ul><li><b>Relieve:</b> el LIDAR de la Environment Agency, con 1 m de detalle (aquí, cada 4 m); el fondo del lago es inventado (baja poco a poco desde la orilla).</li><li><b>Casas:</b> ${BLD.length.toLocaleString('es-ES')} edificios de OpenStreetMap y del Ordnance Survey, con la altura del LIDAR.</li><li><b>Árboles:</b> ${W.TREES.length.toLocaleString('es-ES')} copas del LIDAR.</li><li><b>Muelles, ferry e islas:</b> de OpenStreetMap.</li><li><b>Suelo:</b> dibujado con el color del satélite Sentinel-2 y el relieve del LIDAR.</li></ul>
    <p class="src">Datos: relieve y LIDAR © Environment Agency (Open Government Licence) · región: Copernicus GLO-30 · color: Copernicus Sentinel-2 · casas, caminos, muelles y campo de golf © colaboradores de OpenStreetMap (ODbL) y OS OpenMap Local (OGL).</p>`},
    afterLoad(W){
      const PO=(W.course.pois||[]); const find=(re,k)=>PO.find(p=>re.test(p.n)&&(!k||p.k.startsWith(k)));
      const golf=find(/Windermere Golf/i,'golf')||find(/Golf/i,'golf'); W.GOLFC=golf?golf.p:[1740,-1040];
      const lk=W.course.lake||{}; const bw=(lk.boats&&lk.boats.row&&lk.boats.row[0])||[0,0]; W.BOWN=[bw[0],bw[1]];
      W.FLYB=W.FLYB||[bw[0]+260,bw[1]-120];
      const L=(n,x,z,dy)=>({n,p:[x,W.terrain(x,z)+(dy||14),z]});
      W.POIS=[L('Bowness-on-Windermere',W.BOWN[0]+120,W.BOWN[1]-60,26)]; if(golf) W.POIS.push(L('Windermere Golf Club',golf.p[0],golf.p[1],14));
      if(lk.isle) W.POIS.push({n:lk.isle.n||'Belle Isle',p:[lk.isle.c[0],(lk.level||40)+26,lk.isle.c[1]]});
      for(const [re,lab,dy] of [[/^Orrest Head$/,'Orrest Head (238 m)',12],[/^Biskey Howe$/,'Biskey Howe',10],[/Claife.*Station/i,'Claife Viewing Station',10],[/^Cockshott Point$/,'Cockshott Point',8],[/Saint Martin|St\.? Martin/i,"Iglesia de St Martin's",22],[/^Blackwell/,'Blackwell',18],[/Windermere Jetty/i,'Windermere Jetty Museum',14]]){ const p=find(re); if(p) W.POIS.push(L(lab,p.p[0],p.p[1],dy)); }
    },
    buggySpots({rows,atTee,W}){ rows(W.BOWN[0]+60,W.BOWN[1]-40,3); rows(W.GOLFC[0]+20,W.GOLFC[1]+20,3); const F=W.course.lake&&W.course.lake.ferry; if(F) rows(F.ra[0],F.ra[1],2); for(const C of W.COURSES) for(const n of [1,10]) if(C.holes[n-1]!==undefined) atTee(C.holes[n-1]); },
    goldSpots({add,T,W,BLD,insideGoldSpot,spots}){
      const PO=(W.course.pois||[]); const at=(re,txt,dy)=>{ const p=PO.find(q=>re.test(q.n)); if(p) add(p.p[0],T(p.p[0],p.p[1])+(dy||1.0),p.p[1],txt); return p; };
      at(/^Orrest Head$/,'En lo alto de Orrest Head, el mirador sobre el lago'); at(/^Biskey Howe$/,'En el mirador de Biskey Howe, sobre Bowness'); at(/Claife.*Station/i,'En la Claife Viewing Station, al otro lado del lago: cruza en el ferry');
      at(/^Cockshott Point$/,'En Cockshott Point, a la orilla del lago'); at(/Saint Martin|St\.? Martin/i,"Junto a la iglesia de St Martin's");
      const lk=W.course.lake||{};
      if(lk.isle) add(lk.isle.c[0],T(lk.isle.c[0],lk.isle.c[1])+1.2,lk.isle.c[1],'En Belle Isle: solo se llega nadando o en barca');
      if(lk.race&&lk.race.gates.length>4){ const g=lk.race.gates[4]; add(g[0],(lk.level||40)+0.6,g[1],'Flotando en el lago, detrás de la isla: en barca o nadando'); }
      if(lk.ferry){ const f=lk.ferry; add((f.a[0]+f.b[0])/2,(lk.level||40)+0.6,(f.a[1]+f.b[1])/2,'En medio del lago, en la línea del ferry'); }
      if(lk.berth) add(lk.berth[0],(lk.level||40)+9.5,lk.berth[1],'En la chimenea del barco del lago, cuando está atracado');
      if(W.HOLES.length){ const H=W.HOLES[W.HOLES.length-1]; add(H.gx,T(H.gx,H.gz)+1.0,H.gz,'En el último green del Windermere Golf Club'); }
      { const q=insideGoldSpot([W.BOWN[0]+250,W.BOWN[1]-150]); if(q){ add(q.x,q.y,q.z,'En el salón de una casa de Bowness: busca el haz dorado que sale del tejado y entra'); if(spots.length) spots[spots.length-1].vb=q.b; } }
    },
    introWire(){ const q=(s)=>document.querySelector(s); const set=(s,t)=>{ const e=q(s); if(e) e.textContent=t; };
      set('#intro .lbl','Windermere · Bowness · Lake District'); set('#intro p','Bowness-on-Windermere y el lago más grande de Inglaterra, a 28 km de Casterton, con su relieve, sus casas, sus árboles, sus muelles y su ferry de datos reales. Rema por la bahía, da la vuelta a Belle Isle en el barco del lago, cruza en el ferry con el coche o juega el Windermere Golf Club.');
      set('#btnPlay b','Explorar Windermere'); set('#btnPlay span','Salta de la avioneta sobre Bowness y el lago, y recórrelo a pie, en barca o en buggy'); set('#stTitle','Windermere'); set('#mapHead h2','Mapa de Windermere'); }
  });
  Object.assign(WP.T,{
    loadData:'Descargando los datos de Windermere…', loadRegion:'El lago, los fells y la bahía de Morecambe…',
    landed:['¡En Windermere!','Coge una barca en Bowness, sube al barco del lago o cruza en el ferry'], walking:'Paseando por Bowness', notJumped:'aún no ha saltado sobre Windermere',
    place:'Windermere', where:'en Windermere', mapTitle:'Mapa de Windermere', invite:'Windermere y Bowness', samePlace:'Windermere', onGround:'En Windermere',
    sounds:'gaviotas y patos en el lago, los motores de los barcos y el viento', exploreMode:'Explorar Windermere',
    guideIntro:'Es Windermere, en el Lake District (Cumbria, norte de Inglaterra): Bowness-on-Windermere, el lago con sus barcos y su ferry, Belle Isle y el Windermere Golf Club, a unos 28 km de Casterton. Se llega y se vuelve con el vuelo rápido en helicóptero.',
    glossDrop:['Lune','Devil\'s Bridge','Prep school'],
    glossary:WP.T.glossary+'<dt>Lake District</dt><dd>La región de lagos y montes (fells) del noroeste de Inglaterra; Parque Nacional y Patrimonio de la Humanidad.</dd><dt>Belle Isle</dt><dd>La isla grande de Windermere, frente a Bowness, con una casa redonda de 1774. Es privada.</dd><dt>Mirador</dt><dd>Un sitio alto desde donde se ve el paisaje, como Orrest Head o Biskey Howe.</dd>',
    cardNote:'Los hoyos del Windermere Golf Club con el par del plano.', poster:'Windermere · Bowness', horsesWhere:'no hay caballos en esta zona'
  });
  delete WP.kick; delete WP.school; delete WP.team; delete WP.s6;
  try{ const set=()=>{ const l=document.querySelector('#loading .lbl'); if(l) l.textContent='Windermere · Bowness · Lake District'; }; set(); document.addEventListener('DOMContentLoaded',set); }catch(e){}
}
