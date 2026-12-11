"""Tarjeta en directo como app (11-dic): PWA_W=madrid python3 tools/test/pwa_card.py [WxH]   (madrid por defecto; también valdecanas y casterton)
Sirve build/joaco_<mundo> en http://localhost:<puerto>/<ruta>/ (localhost cuenta como sitio seguro) y abre solo la tarjeta (sin el juego):
la copia de la tarjeta se guarda entera (página, card.json, foto del mapa, suelo del plan, iconos), el manifiesto y los iconos, el recuadro de Inicio y la vista
«App y sin conexión», recarga sin conexión con cero peticiones al servidor, una partida entera sin conexión (marcar golpes, «Hoyo hecho»), el mapa sin conexión,
versión nueva (solo baja la página, sale «Versión nueva de la tarjeta lista», la partida sigue y «Actualizar» abre la nueva) y que las cachés del juego
(vg-…) y de joaco.org (joaco-…) sobreviven."""
import os, sys, json, time, shutil, threading, functools, http.server, socketserver, tempfile
os.environ['PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS']='1'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import BUILD, QRCODE, OUTDIR
sys.path.insert(0,os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'src','pwa'))
import pwa as PWA
from playwright.sync_api import sync_playwright
vw,vh=(sys.argv[1].split('x') if len(sys.argv)>1 else (390,844))
WORLD=os.environ.get('PWA_W','madrid')
SC={'valdecanas':'valdecanas','casterton':'sedberghprep','madrid':'golf-madrid'}[WORLD]
site=tempfile.mkdtemp(); jo=os.path.join(site,SC); shutil.copytree(os.path.join(BUILD,'joaco_'+WORLD),jo)
hits=[]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self): self.send_header('Cache-Control','public, max-age=0, must-revalidate'); super().end_headers()
    def do_GET(self): hits.append(self.path); super().do_GET()
H.extensions_map.update({'.webmanifest':'application/manifest+json','.js':'application/javascript'})
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(H,directory=site)); srv.daemon_threads=True; port=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE='http://localhost:%d/%s/'%(port,SC); CARD=BASE+'tarjeta/'
def show(k,v): print(k+'>',json.dumps(v,ensure_ascii=False)[:1400])
def until(pg,js,t=60):
    t0=time.time()
    while time.time()-t0<t:
        if pg.evaluate(js): return round(time.time()-t0,1)
        pg.wait_for_timeout(250)
    return 'TIEMPO AGOTADO'
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':int(vw),'height':int(vh)},device_scale_factor=2); logs=[]
    qr=open(QRCODE).read() if os.path.exists(QRCODE) else '/* qrcode */'
    ctx.route('https://cdn.jsdelivr.net/**',lambda r: r.fulfill(body=qr,content_type='application/javascript',headers={'Access-Control-Allow-Origin':'*'}))
    ctx.route('https://fonts.**',lambda r: r.abort()); ctx.route('https://api.open-meteo.com/**',lambda r: r.abort()); ctx.route('wss://**',lambda r: r.abort())
    # the copies of the game and of joaco.org on the same site must survive the scorecard's install and update
    ctx.add_init_script("try{caches.open('vg-"+SC+"-juego').then(c=>c.put('/"+SC+"/juego',new Response('x'))); caches.open('joaco-web').then(c=>c.put('/x',new Response('x')))}catch(e){}")
    pg=ctx.new_page(); pg.on('pageerror',lambda e: logs.append('PAGEERROR: '+str(e))); pg.on('console',lambda m: logs.append('console '+m.type+': '+m.text[:200]) if m.type=='error' else None)
    pg.goto(CARD+'?app=1'); pg.wait_for_function('window.__card',timeout=30000)
    show('copia entera en s',until(pg,"__card.appState()==='ok'&&__card.APP.st&&__card.APP.st.n===__card.APP.st.tot",90))
    show('estado',pg.evaluate("(()=>{ const A=__card.APP; return {estado:__card.appState(), version:A.st.v, archivos:A.st.n+' de '+A.st.tot, mb:A.st.mb, controla:!!navigator.serviceWorker.controller, ambito:A.reg.scope.replace(location.origin,'')}; })()"))
    show('manifiesto',pg.evaluate("fetch(document.querySelector('link[rel=manifest]').href).then(r=>r.json()).then(m=>({name:m.name,short:m.short_name,start:m.start_url,scope:m.scope,display:m.display,iconos:m.icons.length}))"))
    show('iconos y etiquetas',pg.evaluate("(async()=>{ const L=[...document.querySelectorAll('link[rel=apple-touch-icon],link[rel=icon]')].map(l=>l.href); const st=await Promise.all(L.map(u=>fetch(u).then(r=>r.status))); return {iconos:st, titulo:document.querySelector('meta[name=apple-mobile-web-app-title]').content, capaz:document.querySelector('meta[name=apple-mobile-web-app-capable]').content}; })()"))
    pg.evaluate("__card.go('home')"); pg.wait_for_timeout(300)
    show('inicio',pg.evaluate("(()=>{ const b=document.getElementById('appBox'); return b&&b.innerText.replace(/\\s+/g,' ').slice(0,420); })()"))
    pg.screenshot(path=os.path.join(OUTDIR,'tarjeta_app_inicio.png'),full_page=True)
    pg.evaluate("document.getElementById('appMore').click()"); pg.wait_for_timeout(300)
    show('vista app',pg.evaluate("({titulo:document.getElementById('topTitle').textContent, sinCobertura:document.getElementById('view').innerText.includes('Sin cobertura en el campo'), versiones:document.getElementById('view').innerText.includes('Versión nueva de la tarjeta lista'), leer:document.getElementById('view').innerText.includes('Cómo leer el estado')})"))
    pg.screenshot(path=os.path.join(OUTDIR,'tarjeta_app_vista.png'),full_page=True)
    # without a connection: reload, zero requests to the server, a round with strokes and the map
    ctx.set_offline(True); hits.clear(); pg.reload(); pg.wait_for_function('window.__card&&__card.CD()',timeout=30000); pg.wait_for_timeout(600)
    show('sin conexión: peticiones al servidor',hits)
    show('sin conexión: abre',pg.evaluate("({inicio:document.getElementById('view').innerText.includes('Partida nueva'), estado:document.getElementById('appBox')&&document.getElementById('appBox').innerText.includes('sin conexión ahora')})"))
    show('partida sin conexión',pg.evaluate("""(async()=>{ const c=__card; navigator.geolocation.watchPosition=()=>1; c.go('new'); const F=c.ST.form; F.p[0].n='Joaquín'; F.p[0].hi=14; F.gps=false; c.createRound(); c.go('play');
      for(let i=0;i<4;i++) document.getElementById('sAdd').click(); document.getElementById('sDone').click(); const sh=document.getElementById('hsheet'); const t=sh&&sh.innerText.replace(/\\s+/g,' ').slice(0,160);
      document.getElementById('hsOk').click(); const me=c.ST.r.p[0], s=c.ST.r.sc[me.id][0]; return {hoja:t, apuntado:s.g+' golpes, '+s.p+' putts', hoyo:c.ST.h+1, guardada:!!JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.endsWith('_rondas'))))[c.ST.r.id]}; })()"""))
    pg.evaluate("__card.go('map')"); pg.wait_for_timeout(1200)
    show('mapa sin conexión',pg.evaluate("(()=>{ const cv=document.querySelector('canvas'); if(!cv) return 'sin mapa'; const g=cv.getContext('2d'), d=g.getImageData(0,0,cv.width,cv.height).data; let n=0, sum=0; for(let i=0;i<d.length;i+=4*97){ n++; sum+=d[i]+d[i+1]+d[i+2]; } return {conFoto:sum/n>30&&sum/n<720, w:cv.width}; })()"))
    show('peticiones al servidor tras jugar',hits)
    ctx.set_offline(False)
    # a new version: only the page changes
    ix=os.path.join(jo,'tarjeta','index.html'); open(ix,'a').write('\n<!-- versión nueva de prueba -->\n')
    v2,_=PWA.build_card(jo,'/'+SC+'/','prueba','prueba','prueba','es',extra=tuple(x for x in (json.load(open(os.path.join(jo,'data','card.json'))).get('map',{}).get('img'),'surface_core.rle') if x))
    hits.clear(); pg.evaluate("__card.APP.reg.update()")
    show('barra de versión nueva en s',until(pg,"!!document.getElementById('upBar')",60))
    show('bajó',sorted(set(h.split('?')[0] for h in hits)))
    show('barra',pg.evaluate("document.getElementById('upBar').innerText.replace(/\\s+/g,' ')"))
    pg.screenshot(path=os.path.join(OUTDIR,'tarjeta_app_version.png'))
    pg.evaluate("document.getElementById('upGo').click()"); pg.wait_for_timeout(2500); pg.wait_for_function('window.__card&&__card.CD()',timeout=30000)
    show('tras actualizar en s',until(pg,"__card.APP.st&&__card.APP.st.v==='"+v2+"'",30))
    show('tras actualizar',pg.evaluate("({version:__card.APP.st.v, sigue:__card.ST.view==='play'||document.getElementById('view').innerText.includes('Seguir la partida'), barra:!!document.getElementById('upBar')})"))
    show('cachés',pg.evaluate("caches.keys()"))
    print('\n'.join(logs[:20]) or 'sin errores'); b.close()
srv.shutdown()
