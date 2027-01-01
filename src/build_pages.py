#!/usr/bin/env python3
"""Builds the game pages of every world from one engine (g3*.js) and one template.
For each world: the artifact copy (binary grids as base64 text), the repository copy and the joaco.org copy (raw files)."""
import os, sys, shutil, base64, glob, json
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'pwa')); import pwa
E=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(E)
OUT=os.environ.get('PAGES_OUT',os.path.join(ROOT,'build'))
T=open(os.path.join(E,'template3.html')).read()
ENGINE=''.join(open(os.path.join(E,f)).read() for f in ('g3a.js','g3f.js','g3b.js','g3d.js','g3e.js','g3g.js','g3h.js','g3i.js','g3j.js','g3k.js','g3l.js','g3m.js','g3n.js','g3o.js','g3p.js','g3q.js','g3r.js','card/g2.js','g3s.js','g3t.js','g3u.js','g3v.js','g3w.js','g3wb.js','g3x.js','g3y.js','g3z.js','g3bk.js','g3fl.js','g3ds.js','g3gp.js','g3hl.js','g3pw.js','g3ez.js','g3dg.js','g3mg.js','g3ox.js','g3an.js','g3ts.js','g3nv.js','g3sn.js','g3tg.js','g3mt.js','g3me.js','g3of.js','g3cs.js','g3lu.js','g3fg.js','g3sc.js','g3hr.js','g3dr.js','g3td.js','g3tq.js','g3hs.js','g3ck.js','g3at.js','g3ep.js','g3zn.js','g3lk.js','g3sh.js','g3sv.js','g3sk.js','g3sb.js','g3hd.js','g3ma.js','g3mb.js','g3mc.js','g3md.js','g3lv.js','g3bq.js','g3aq.js','g3az.js','g3ay.js','g3ub.js','g3qk.js','g3ql.js','g3pd.js','g3c.js'))
BIN=('h_core.bin','h_wide.bin','h_region.bin','surface_core.rle','trees.bin')
WORLDS={
 'valdecanas':dict(
   world=('world_common.js','world_valdecanas.js'), data=ROOT+'/game/data', site='https://joaco.org/valdecanas/', joaco_path='/valdecanas/data/', pwa=dict(scope='/valdecanas/',name='Isla de Valdecañas Golf',short='Valdecañas',desc='La isla de Valdecañas en 3D: golf, karts, bicis, volar, superhéroes, mundo de bloques, Noche de Magia, Halloween, Navidad y juegos para los peques. Funciona sin conexión.'),
   files=('course.json','buildings.json','pools.json','ortho_core_4096.jpg','ortho_core_2048.jpg','ortho_wide_2048.jpg','ortho_map_1024.jpg','map_surface_1024.png','card.json'),
   repo=ROOT+'/game/index.html',
   texts=dict(TITLE='Isla de Valdecañas Golf', CANVAS='Isla de Valdecañas en 3D', LOAD_LBL='Embalse de Valdecañas · Cáceres', LOAD_H1='Levantando la isla real',
     INTRO_LBL='Embalse de Valdecañas · Tajo · Cáceres', INTRO_H1='Isla de <span>Valdecañas</span> Golf',
     INTRO_P='La isla con su relieve, su foto aérea y sus edificios reales. Salta desde la avioneta, planea, recórrela corriendo, nadando o en buggy, juega los 18 hoyos y busca las 12 bolas doradas.',
     INTRO_EXTRA='', PLAY='Explorar la isla', PLAY_P='Salta de la avioneta, planea y recorre la isla a pie, en buggy, a caballo o en barco', STATUS='Isla de Valdecañas', MAPTITLE='Mapa de la isla',
     ATTR='Relieve y foto aérea © IGN · Edificios: Catastro · Caminos © colaboradores de OpenStreetMap')),
 'casterton':dict(
   world=('world_common.js','world_casterton.js'), data=ROOT+'/casterton/game/data', site='https://joaco.org/sedberghprep/', joaco_path='/sedberghprep/data/',
   files=('course.json','buildings.json','pools.json','walls.json','ortho_core_4096.jpg','ortho_core_2048.jpg','ortho_wide_2048.jpg','ortho_map_2048.jpg','map_surface_2048.png','card.json'),
   tiles=True, repo=ROOT+'/casterton/game/index.html', lang='en', zones=(('sedbergh',ROOT+'/sedbergh/game/data'),('windermere',ROOT+'/windermere/game/data')),   # S7, S8: the zones load one at a time (data/<zone>/)
   pwa=dict(scope='/sedberghprep/',name='Casterton and the Lakes',short='Casterton',desc='Casterton, the Lune valley and Sedbergh Prep in 3D: golf, footgolf, horses, the school, drones and more. Works offline.',lang='en',icon='valley'),
   texts=dict(TITLE='Casterton y los Lagos', CANVAS='Casterton y el valle del Lune en 3D', LOAD_LBL='Casterton · valle del Lune · Cumbria', LOAD_H1='Levantando el valle real',
     INTRO_LBL='Casterton · Kirkby Lonsdale · Cumbria', INTRO_H1='Casterton <span>y los Lagos</span>',
     INTRO_P='El colegio de Casterton, el campo de golf de al lado y 3 km del valle del Lune alrededor, con su relieve, sus muros de piedra seca, sus setos, sus árboles y sus casas, todo sacado de datos reales. Juega los 18 hoyos, el par 3, las prácticas, el footgolf y el rugbygolf, o salta desde la avioneta y recórrelo.',
     INTRO_EXTRA='', PLAY='Explorar Casterton', PLAY_P='Salta de la avioneta sobre el valle del Lune y recórrelo a pie, en buggy o a caballo', STATUS='Casterton', MAPTITLE='Mapa de Casterton',
     ATTR='Relieve y LIDAR © Environment Agency (OGL) · Color: Copernicus Sentinel-2 · Casas y caminos © colaboradores de OpenStreetMap y OS OpenMap Local (OGL)')),
 'madrid':dict(
   world=('world_common.js','world_madrid.js'), data=ROOT+'/madrid/game/data', site='https://joaco.org/golf-madrid/', joaco_path='/golf-madrid/data/',
   files=('course.json','buildings.json','pools.json','ortho_core_4096.jpg','ortho_core_2048.jpg','ortho_region_4096.jpg','ortho_map_2048.jpg','map_surface_2048.png','card.json'),
   tiles=True, bins_opt=('city.bin',), repo=ROOT+'/madrid/game/index.html',
   pwa=dict(scope='/golf-madrid/',name='Golf en Madrid',short='Golf Madrid',desc='Puerta de Hierro y el Club de Campo en 3D: los cuatro recorridos, la tarjeta en directo, karts, bicis y más. Funciona sin conexión.',icon='madrid'),
   texts=dict(TITLE='Golf en Madrid', CANVAS='Campos de golf de Puerta de Hierro y del Club de Campo en 3D',
     LOAD_LBL='Puerta de Hierro · Club de Campo · Madrid', LOAD_H1='Levantando los campos reales',
     INTRO_LBL='Madrid · Puerta de Hierro y Club de Campo', INTRO_H1='Golf en <span>Madrid</span>',
     INTRO_P='Los cuatro recorridos de 18 hoyos del Real Club de la Puerta de Hierro y del Club de Campo Villa de Madrid, con su relieve, su foto aérea y sus edificios reales. Elige recorrido, salta desde la avioneta y juega, recorre los hoyos en buggy o míralos uno a uno desde el aire.',
     INTRO_EXTRA='<div class="lbl">Recorrido</div><div class="crs" id="courseRow"></div><div id="teeRow" hidden></div>', PLAY='Explorar los campos', PLAY_P='Salta de la avioneta sobre Madrid y recorre los campos y la ciudad a pie o en coche', STATUS='Golf en Madrid', MAPTITLE='Mapa de los campos',
     ATTR='Relieve y foto aérea © IGN · Edificios: Catastro · Campos, caminos y ciudad © colaboradores de OpenStreetMap')),
}
# The «HD» version of the island, in its own address (joaco.org/valdecanas-hd): the same world, data and rooms plus src/g3rx.js, switched on by VG_CFG.hd.
# /valdecanas/ is a separate page and does not change. The data and the live scorecard are those of /valdecanas/: the HD address has neither (and the browser already has them if you have played the original).
WORLDS['valdecanas-hd']=dict(WORLDS['valdecanas'],hd=True,site='https://joaco.org/valdecanas-hd/',art_site='https://joaco.org/valdecanas/',joaco_path='/valdecanas/data/',card='/valdecanas/tarjeta/',repo=None,
  pwa=dict(WORLDS['valdecanas']['pwa'],scope='/valdecanas-hd/',name='Isla de Valdecañas HD',short='Valdecañas HD',icon='island-hd',desc='La isla de Valdecañas en 3D con gráficos nuevos: suelo y paredes con relieve, árboles de hojas que dan sombra y mejor luz. El mismo juego, las mismas salas. Funciona sin conexión.'),
  texts=dict(WORLDS['valdecanas']['texts'],TITLE='Isla de Valdecañas HD',INTRO_H1='Isla de <span>Valdecañas</span> HD',LOAD_H1='Levantando la isla en HD'))
# English (worlds with lang): src/i18n/en*.json maps each Spanish text to English. The engine and the world file are
# rewritten by src/i18n/i18n.mjs (each text literal becomes VG_EN?English:Spanish); the static page is written in English
# and VG_DOMES puts the Spanish back at load when the player chose Spanish (vg_lang).
import re, html, subprocess, hashlib
_I18N={}
def i18n_dict():
    if 'd' not in _I18N:
        d={}
        for f in sorted(glob.glob(os.path.join(E,'i18n','en*.json'))): d.update(json.load(open(f)))
        _I18N['d']=d
    return _I18N['d']
def engine_ranges():
    line=[l for l in open(os.path.join(E,'build_pages.py')).read().splitlines() if l.startswith('ENGINE=')][0]
    r=[]; at=0
    for f in re.findall(r"'([^']+\.js)'",line.split('for f in')[1]):
        n=len(open(os.path.join(E,f)).read()); r.append([f,at,at+n]); at+=n
    return r
def i18n_js(code,ranges=None):
    k=hashlib.sha1(code.encode()).hexdigest()
    if k not in _I18N:
        env=dict(os.environ)
        if ranges:
            rp=os.path.join(OUT,'.i18n_ranges.json'); os.makedirs(OUT,exist_ok=True); json.dump(ranges,open(rp,'w')); env['I18N_RANGES']=rp
        r=subprocess.run(['node',os.path.join(E,'i18n','i18n.mjs'),'apply'],input=code.encode(),capture_output=True,env=env)
        if r.returncode: raise SystemExit('i18n: '+r.stderr.decode()[-2000:])
        _I18N[k]=r.stdout.decode()
    return _I18N[k]
def i18n_html(t):
    D=i18n_dict(); rev={}
    def tr(es):
        en=D.get('tpl|'+es,D.get(es))
        if isinstance(en,str) and en!=es: rev[en]=es; return en
        return None
    def seg(m):
        raw=m.group(1); core=raw.strip()
        if not core: return m.group(0)
        en=tr(html.unescape(core))
        return m.group(0) if en is None else '>'+raw.replace(core,html.escape(en,quote=False))+'<'
    def att(m):
        en=tr(html.unescape(m.group(2)))
        return m.group(0) if en is None else m.group(1)+'="'+html.escape(en)+'"'
    parts=re.split(r'(<style>.*?</style>|<script.*?</script>)',t,flags=re.S)
    for i in range(0,len(parts),2):
        x=re.sub(r'>([^<>]+)<',seg,parts[i]); parts[i]=re.sub(r'\b(placeholder|title|aria-label)="([^"]*)"',att,x)
        x=re.sub(r'<title>([^<]*)</title>',lambda m:'<title>'+(html.escape(tr(m.group(1)) or m.group(1)))+'</title>',parts[i]); parts[i]=x
    return ''.join(parts), rev
def page(w,cfg):
    W=WORLDS[w]; t=T
    for k,v in W['texts'].items(): t=t.replace('{{'+k+'}}',v)
    world=''.join(open(os.path.join(E,f)).read() for f in W['world'])
    eng=ENGINE; pre='var VG_EN=false,VG_LANGS=false,VG_DOMES=null;\n'
    if W.get('hd'):   # the module of the HD look goes just before g3c.js, which starts the game
        c=open(os.path.join(E,'g3c.js')).read(); assert eng.endswith(c); eng=eng[:-len(c)]+open(os.path.join(E,'g3rx.js')).read()+open(os.path.join(E,'g3ry.js')).read()+c; world+='\nWP.pwa.url=VG_CFG.site;\n'
    if W.get('lang'):
        t,rev=i18n_html(t); world=i18n_js(world); eng=i18n_js(ENGINE,engine_ranges())
        pre=("var VG_LANGS=true,VG_EN=(function(){var l;try{l=localStorage.getItem('vg_lang')}catch(e){}return (l||'"+W['lang']+"')==='en'})(),VG_DOMES="
             +json.dumps(rev,ensure_ascii=False).replace('</','<\\/')+";\n")
    return t.replace('/*WORLD*/','window.VG_CFG='+json.dumps(cfg)+';\n'+pre+world).replace('/*GAME*/',eng)
# the game page does not zoom on phones (src/g3t.js); the scorecard page keeps normal zoom
VP_GAME='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover'
def full(out,vp=VP_GAME,head=''):
    return '<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="'+vp+'">\n'+head+out.replace('<style>','</head>\n<body>\n<style>',1)+'\n</body>\n</html>\n'
def build(w):
    W=WORLDS[w]; pub=os.path.join(OUT,'publish_'+w); jo=os.path.join(OUT,'joaco_'+w)
    Z=[z for z,_ in W.get('zones',())]; zc={'zones':[w]+Z} if Z else {}
    if W.get('hd'): zc['hd']=True
    art=page(w,dict({'b64':True,'site':W.get('art_site',W['site'])},**zc))
    os.makedirs(pub,exist_ok=True); open(os.path.join(pub,'index.html'),'w').write(art)
    if W['repo']: os.makedirs(os.path.dirname(W['repo']),exist_ok=True); open(W['repo'],'w').write(full(page(w,dict({'b64':False,'site':W['site']},**zc))))
    jc=dict({'b64':False,'data':W['joaco_path'],'site':W['site']},**zc); P=W.get('pwa')
    if P: jc['pwa']=pwa.cfg(P['scope'])
    if W.get('card'): jc['card']=W['card']
    os.makedirs(jo,exist_ok=True); open(os.path.join(jo,'index.html'),'w').write(full(page(w,jc),head=pwa.head(P['scope'],P['short']) if P else ''))
    for sub in (pub,jo): os.makedirs(os.path.join(sub,'data'),exist_ok=True)
    copy_data(W,W['data'],pub,jo,'data')
    for z,zd in W.get('zones',()):
        if os.path.exists(os.path.join(zd,'course.json')): copy_data(W,zd,pub,jo,'data/'+z)
        else: print(w,'zone without data',z)
    print(w,'artifact',len(art),'files',sum(len(fs) for _,_,fs in os.walk(os.path.join(pub,'data'))))
def copy_data(W,src_dir,pub,jo,dst):
    """The data files of a world (or of one of its zones, dst = data/<zone>): binaries as base64 text for the artifact, raw for joaco.org."""
    for sub in (pub,jo): os.makedirs(os.path.join(sub,dst),exist_ok=True)
    for name in BIN:
        b=open(os.path.join(src_dir,name),'rb').read()
        open(os.path.join(pub,dst,name+'.txt'),'w').write(base64.b64encode(b).decode('ascii'))
        shutil.copy(os.path.join(src_dir,name),os.path.join(jo,dst,name))
    for name in W.get('bins_opt',()):
        src=os.path.join(src_dir,name)
        if not os.path.exists(src): continue
        b=open(src,'rb').read(); open(os.path.join(pub,dst,name+'.txt'),'w').write(base64.b64encode(b).decode('ascii')); shutil.copy(src,os.path.join(jo,dst,name))
    for name in W['files']:
        if not os.path.exists(os.path.join(src_dir,name)): continue
        for sub in (pub,jo): shutil.copy(os.path.join(src_dir,name),os.path.join(sub,dst,name))
    if W.get('tiles'):
        for sub in (pub,jo):
            os.makedirs(os.path.join(sub,dst,'tiles'),exist_ok=True)
            for f in glob.glob(os.path.join(src_dir,'tiles','*.jpg')): shutil.copy(f,os.path.join(sub,dst,'tiles',os.path.basename(f)))
    for f in glob.glob(os.path.join(pub,dst,'*')):
        if f.endswith('.bin') or f.endswith('.rle'): os.remove(f)
# the live scorecard for real rounds (joaco.org/<world>/tarjeta/): a light page that shares the course data and the room code of the game
# the group's cloud (Supabase project joaco-org; tables and functions in card/nube.sql). The publishable key is public by design: without the group's code it reads nothing
CLOUD=dict(url='https://zdlmpppkwfvtwkohwzct.supabase.co',key='sb_publishable_4M5hYAhlyWb3FlpdtMt5uQ_ZWUFROZY')
CARDW={'valdecanas':dict(key='vg',salt='isla-de-valdecanas/sala/v1',topic='vgolf/1/',title='Isla de Valdecañas'),'madrid':dict(key='pm',salt='golf-madrid/sala/v1',topic='mgolf/1/',title='Golf en Madrid'),'casterton':dict(key='cl',salt='casterton/sala/v1',topic='cgolf/1/',title='Casterton y los Lagos')}
CARDAPP={'valdecanas':('Tarjeta en directo · Isla de Valdecañas','Tarjeta isla'),'madrid':('Tarjeta en directo · Golf en Madrid','Tarjeta Madrid'),'casterton':('Tarjeta en directo · Casterton','Casterton')}
def card_page(w,data='../data/',game='../',head='',app=None):
    C=os.path.join(E,'card'); t=open(os.path.join(C,'card.html')).read(); js=open(os.path.join(C,'card.js')).read(); geo=open(os.path.join(C,'geo.js')).read().split('if(typeof module')[0]; g2=open(os.path.join(C,'g2.js')).read(); js=js.replace('/*G2*/',g2)
    a=open(os.path.join(E,'g3e.js')).read(); lines=a.split('\n')
    pick=[l for l in lines if l.startswith(('const TE=new TextEncoder','function toHex','function mpRandId','async function mpSeal','async function mpOpen'))]
    net='\n'.join(pick)+'\n'+a[a.index('/* ---- a minimal MQTT 3.1.1 client'):a.index('/* ---- room state ---- */')]
    cw=CARDW[w]; cfg=dict(key=cw['key'],data=data,game=game,salt=cw['salt'],topic=cw['topic'],title=cw['title'],keys=[c['key'] for c in CARDW.values()],cloud=CLOUD)
    cfg['home']=WORLDS[w]['site']+'tarjeta/'
    if app: cfg['pwa']=app
    t=t.replace('{{TITLE}}',cw['title']).replace('/*CFG*/','window.CARD_CFG='+json.dumps(cfg,ensure_ascii=False)+';').replace('/*NET*/',net).replace('/*CARD*/',js.replace('/*GEO*/',geo))
    return full(t,'width=device-width,initial-scale=1,viewport-fit=cover',head=head)
def build_card(w):
    W=WORLDS[w]; jo=os.path.join(OUT,'joaco_'+w,'tarjeta'); os.makedirs(jo,exist_ok=True); P=W.get('pwa'); open(os.path.join(jo,'index.html'),'w').write(card_page(w,W['joaco_path'],W['joaco_path'][:-len('data/')],head=pwa.card_head(P['scope'],CARDAPP[w][1]) if P else '',app=pwa.card_cfg(P['scope']) if P else None))
    rp=os.path.join(os.path.dirname(W['repo']),'tarjeta'); os.makedirs(rp,exist_ok=True); open(os.path.join(rp,'index.html'),'w').write(card_page(w).replace("data:'../data/'","data:'../data/'"))
    print(w,'tarjeta',os.path.getsize(os.path.join(jo,'index.html')))
# the copy for playing without a connection (joaco.org only): manifest, icons and service worker, after the page, the data and the scorecard are written
def build_pwa(w):
    W=WORLDS[w]; P=W.get('pwa')
    if not P: return
    v,size=pwa.build(os.path.join(OUT,'joaco_'+w),P['scope'],P['name'],P['short'],P['desc'],P.get('lang','es'),P.get('icon','island'),W.get('card'),W['joaco_path']); print(w,'sin conexión',v,round(size/1048576,1),'MB')
    if w in CARDW:
        jo=os.path.join(OUT,'joaco_'+w); mp=json.load(open(os.path.join(jo,'data','card.json'))).get('map',{}).get('img')
        v,size=pwa.build_card(jo,P['scope'],CARDAPP[w][0],CARDAPP[w][1],'Los resultados de tu partida real en directo: marcar golpes, putts, GPS, historial y la nube del grupo. Funciona sin conexión.','es',extra=tuple(x for x in (mp,'surface_core.rle') if x))
        print(w,'tarjeta sin conexión',v,round(size/1048576,1),'MB')
if __name__=='__main__':
    for w in (sys.argv[1:] or WORLDS):
        build(w)
        if w in CARDW: build_card(w)
        build_pwa(w)
