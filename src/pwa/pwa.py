"""F1 · copia sin conexión (fase 1 del plan iPhone): manifiesto, iconos y service worker de la copia de joaco.org.
build_pages.py la llama después de escribir build/joaco_<mundo>/ (index.html, data/ y tarjeta/)."""
import os, json, hashlib, glob
E=os.path.dirname(os.path.abspath(__file__))
THREE='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
QR='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'
FONTS=['https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;600;700;800&display=swap']
def h(b): return hashlib.sha256(b).hexdigest()[:16]
def head(scope,name):
    return ('<link rel="manifest" href="'+scope+'manifest.webmanifest">\n<meta name="theme-color" content="#123a52">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="'+name+'">\n'
            '<link rel="apple-touch-icon" href="'+scope+'icons/icon-180.png">\n<link rel="icon" type="image/png" sizes="192x192" href="'+scope+'icons/icon-192.png">\n')
def cfg(scope):
    # what the page needs: where the service worker is; the version, the list of files and the size live in sw.js (the page asks it with the message «status»)
    return {'sw':scope+'sw.js','scope':scope,'pre':pre(scope)}
def pre(scope):   # one cache name per world: '/valdecanas/' → 'vg-valdecanas-' (same origin, separate copies)
    n=scope.strip('/').replace('/','-')
    # 'vg-valdecanas-hd-' would start with 'vg-valdecanas-', and the service worker of /valdecanas/ deletes every cache that starts like that
    return 'vghd-'+n[:-3]+'-' if n.endswith('-hd') else 'vg-'+n+'-'
def icons(out,style='island'):
    from PIL import Image, ImageDraw
    S=2048; im=Image.new('RGB',(S,S)); d=ImageDraw.Draw(im)
    if style=='valley': return icons_valley(out)
    if style=='madrid': return icons_madrid(out)
    hd=style=='island-hd'
    for y in range(S):  # sky to lake
        t=y/S
        if t<0.55: c=tuple(int(a+(b-a)*(t/0.55)) for a,b in zip((84,170,214),(196,231,245)))
        else: c=tuple(int(a+(b-a)*((t-0.55)/0.45)) for a,b in zip((47,127,176),(18,58,82)))
        d.line([(0,y),(S,y)],fill=c)
    d.ellipse([S*0.1,S*0.47,S*0.9,S*0.69],fill=(214,198,150))                      # beach
    d.ellipse([S*0.13,S*0.44,S*0.87,S*0.64],fill=(86,158,72))                      # island
    d.ellipse([S*0.24,S*0.47,S*0.64,S*0.6],fill=(128,196,92))                      # fairway
    d.ellipse([S*0.52,S*0.49,S*0.72,S*0.57],fill=(160,214,110))                    # green
    d.rectangle([S*0.6,S*0.18,S*0.615,S*0.53],fill=(250,250,250))                  # pin
    d.polygon([(S*0.615,S*0.19),(S*0.8,S*0.245),(S*0.615,S*0.3)],fill=(226,74,58))  # flag
    d.ellipse([S*0.33,S*0.5,S*0.385,S*0.555],fill=(255,255,255))                   # ball
    if hd:                                                                         # «HD» label, drawn with bars so that it needs no font
        d.rounded_rectangle([S*0.2,S*0.68,S*0.62,S*0.88],radius=S*0.045,fill=(255,255,255)); k=(18,58,82); w=S*0.032
        for x in (0.262,0.352): d.rectangle([S*x,S*0.72,S*x+w,S*0.84],fill=k)
        d.rectangle([S*0.262,S*0.765,S*0.352+w,S*0.795],fill=k)
        d.rounded_rectangle([S*0.44,S*0.72,S*0.56,S*0.84],radius=S*0.055,fill=k); d.rectangle([S*0.44,S*0.72,S*0.49,S*0.84],fill=k)
        d.rounded_rectangle([S*0.44+w,S*0.72+w*0.85,S*0.56-w,S*0.84-w*0.85],radius=S*0.03,fill=(255,255,255)); d.rectangle([S*0.44+w,S*0.72+w*0.85,S*0.495,S*0.84-w*0.85],fill=(255,255,255))
    for n,sz in (('icon-180.png',180),('icon-192.png',192),('icon-512.png',512)): im.resize((sz,sz),Image.LANCZOS).save(os.path.join(out,n))
    m=Image.new('RGB',(S,S),(18,58,82)); m.paste(im.resize((int(S*0.8),int(S*0.8)),Image.LANCZOS),(int(S*0.1),int(S*0.1)))
    m.resize((512,512),Image.LANCZOS).save(os.path.join(out,'icon-maskable-512.png'))
def icons_valley(out):
    """Casterton: the Lune valley under the fells, a stone house with a slate roof and a golf flag (our own drawing)"""
    from PIL import Image, ImageDraw
    S=2048; im=Image.new('RGB',(S,S)); d=ImageDraw.Draw(im)
    for y in range(S):  # sky
        t=y/S; c=tuple(int(a+(b-a)*min(1,t/0.6)) for a,b in zip((96,160,210),(206,228,240))); d.line([(0,y),(S,y)],fill=c)
    d.polygon([(0,S*0.52),(S*0.22,S*0.3),(S*0.42,S*0.44),(S*0.66,S*0.26),(S,S*0.46),(S,S),(0,S)],fill=(104,128,98))     # far fells
    d.polygon([(0,S*0.62),(S*0.3,S*0.5),(S*0.62,S*0.6),(S,S*0.52),(S,S),(0,S)],fill=(92,152,74))                       # near hills
    d.rectangle([0,S*0.7,S,S],fill=(118,176,84))                                                                       # meadow
    for i in range(5): d.line([(0,S*(0.74+i*0.05)),(S,S*(0.71+i*0.055))],fill=(150,144,128),width=int(S*0.008))     # dry stone walls
    d.polygon([(S*0.0,S*0.93),(S*0.35,S*0.82),(S*0.7,S*0.86),(S,S*0.8),(S,S*0.9),(S*0.68,S*0.95),(S*0.34,S*0.92),(0,S)],fill=(70,132,178))  # the river
    d.rectangle([S*0.2,S*0.56,S*0.48,S*0.72],fill=(196,184,160))                                                       # stone house
    d.polygon([(S*0.17,S*0.57),(S*0.34,S*0.45),(S*0.51,S*0.57)],fill=(62,70,84))                                       # slate roof
    for x in (0.25,0.39): d.rectangle([S*x,S*0.61,S*(x+0.05),S*0.66],fill=(250,246,232))                               # windows
    d.rectangle([S*0.32,S*0.64,S*0.36,S*0.72],fill=(92,70,52))                                                         # door
    d.ellipse([S*0.56,S*0.69,S*0.84,S*0.75],fill=(168,222,118))                                                        # green
    d.rectangle([S*0.69,S*0.38,S*0.703,S*0.72],fill=(250,250,250))                                                     # pin
    d.polygon([(S*0.703,S*0.39),(S*0.86,S*0.44),(S*0.703,S*0.49)],fill=(226,74,58))                                    # flag
    for n,sz in (('icon-180.png',180),('icon-192.png',192),('icon-512.png',512)): im.resize((sz,sz),Image.LANCZOS).save(os.path.join(out,n))
    m=Image.new('RGB',(S,S),(18,58,82)); m.paste(im.resize((int(S*0.8),int(S*0.8)),Image.LANCZOS),(int(S*0.1),int(S*0.1)))
    m.resize((512,512),Image.LANCZOS).save(os.path.join(out,'icon-maskable-512.png'))
def icons_madrid(out):
    """Golf en Madrid: the Guadarrama with snow in the distance, umbrella pines and a fairway with its flag (our own drawing, no landmarks)"""
    from PIL import Image, ImageDraw
    S=2048; im=Image.new('RGB',(S,S)); d=ImageDraw.Draw(im)
    for y in range(S):  # warm sky
        t=y/S; c=tuple(int(a+(b-a)*min(1,t/0.62)) for a,b in zip((70,140,214),(236,222,196))); d.line([(0,y),(S,y)],fill=c)
    d.polygon([(0,S*0.5),(S*0.16,S*0.36),(S*0.3,S*0.44),(S*0.5,S*0.28),(S*0.7,S*0.42),(S*0.86,S*0.34),(S,S*0.44),(S,S*0.6),(0,S*0.6)],fill=(112,130,168))  # the sierra
    for a,b,c in ((0.1,0.16,0.22),(0.42,0.5,0.58),(0.79,0.86,0.93)):                                                   # snow on the peaks
        y=[0.36,0.28,0.34][[0.16,0.5,0.86].index(b)]; d.polygon([(S*a,S*(y+0.05)),(S*b,S*y),(S*c,S*(y+0.05)),(S*b,S*(y+0.03))],fill=(244,246,250))
    d.polygon([(0,S*0.6),(S*0.35,S*0.54),(S*0.7,S*0.58),(S,S*0.55),(S,S),(0,S)],fill=(98,138,70))                         # monte
    d.polygon([(0,S*0.86),(S*0.3,S*0.7),(S*0.62,S*0.66),(S,S*0.72),(S,S),(0,S)],fill=(124,184,84))                       # fairway
    d.ellipse([S*0.52,S*0.66,S*0.86,S*0.74],fill=(168,222,118))                                                        # green
    d.ellipse([S*0.18,S*0.74,S*0.34,S*0.8],fill=(230,212,160))                                                         # bunker
    for x,y,r in ((0.13,0.5,0.11),(0.34,0.53,0.08),(0.93,0.5,0.1)):                                                    # umbrella pines
        d.rectangle([S*(x-0.008),S*y,S*(x+0.008),S*(y+0.12)],fill=(96,70,52)); d.ellipse([S*(x-r),S*(y-0.05),S*(x+r),S*(y+0.04)],fill=(58,96,52))
    d.rectangle([S*0.69,S*0.36,S*0.703,S*0.71],fill=(250,250,250))                                                     # pin
    d.polygon([(S*0.703,S*0.37),(S*0.86,S*0.42),(S*0.703,S*0.47)],fill=(226,74,58))                                    # flag
    d.ellipse([S*0.4,S*0.79,S*0.455,S*0.845],fill=(255,255,255))                                                       # ball
    for n,sz in (('icon-180.png',180),('icon-192.png',192),('icon-512.png',512)): im.resize((sz,sz),Image.LANCZOS).save(os.path.join(out,n))
    m=Image.new('RGB',(S,S),(18,58,82)); m.paste(im.resize((int(S*0.8),int(S*0.8)),Image.LANCZOS),(int(S*0.1),int(S*0.1)))
    m.resize((512,512),Image.LANCZOS).save(os.path.join(out,'icon-maskable-512.png'))
def build(jo,scope,name,short,desc,lang='es',icon='island',card=None,data=None):
    """jo: build/joaco_<world>; scope: '/valdecanas/'; card and data: the scorecard and the data of another address (the HD page uses those of /valdecanas/)"""
    data=data or scope+'data/'
    ic=os.path.join(jo,'icons'); os.makedirs(ic,exist_ok=True); icons(ic,icon)
    man={'name':name,'short_name':short,'description':desc,'lang':lang,'id':scope,'start_url':scope+'?app=1','scope':scope,'display':'fullscreen','display_override':['fullscreen','standalone'],
         'orientation':'any','background_color':'#123a52','theme_color':'#123a52',
         'icons':[{'src':scope+'icons/icon-192.png','sizes':'192x192','type':'image/png'},{'src':scope+'icons/icon-512.png','sizes':'512x512','type':'image/png'},
                  {'src':scope+'icons/icon-maskable-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}],
         'shortcuts':[{'name':'Live scorecard' if lang=='en' else 'Tarjeta en directo','url':card or scope+'tarjeta/'}]}
    if card: del man['shortcuts']   # a shortcut has to be inside the scope
    open(os.path.join(jo,'manifest.webmanifest'),'w').write(json.dumps(man,ensure_ascii=False,indent=1))
    core=[]; size=0
    def add(path,url):
        nonlocal size; b=open(path,'rb').read(); size+=len(b); core.append([url,h(b)])
    add(os.path.join(jo,'index.html'),scope)
    dd=os.path.join(jo,'data')
    for r,ds,fs in sorted(os.walk(dd)):
        ds.sort()
        for f in sorted(fs): p=os.path.join(r,f); add(p,data+os.path.relpath(p,dd).replace(os.sep,'/'))
    if not card: add(os.path.join(jo,'tarjeta','index.html'),scope+'tarjeta/')
    core.append([THREE,'r128']); size+=603445
    opt=[QR,scope+'manifest.webmanifest']+[scope+'icons/'+n for n in ('icon-180.png','icon-192.png','icon-512.png')]
    v=h(json.dumps(core).encode())[:10]
    sw=open(os.path.join(E,'sw.js')).read().replace('__V__',v).replace('__PRE__',pre(scope)).replace('__SCOPE__',scope).replace('__DATA__',data).replace('__CORE__',json.dumps(core)).replace('__OPT__',json.dumps(opt)).replace('__FONTS__',json.dumps(FONTS)).replace('__MB__',str(round(size/1048576,1)))
    open(os.path.join(jo,'sw.js'),'w').write(sw)
    return v,size

# ---- the live scorecard as an app of its own (joaco.org/<world>/tarjeta/): light (a few MB), its own icon, opens from its copy and asks before updating ----
def card_scope(scope): return scope+'tarjeta/'
def card_pre(scope): return 'vt-'+scope.strip('/').replace('/','-')+'-'   # «vt-»: neither the game (vg-…) nor joaco.org (joaco-…) deletes it
def card_cfg(scope): s=card_scope(scope); return {'sw':s+'sw.js','scope':s,'pre':card_pre(scope)}
def card_head(scope,short):
    s=card_scope(scope)
    return ('<link rel="manifest" href="'+s+'manifest.webmanifest">\n<meta name="theme-color" content="#255d3c">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="default">\n<meta name="apple-mobile-web-app-title" content="'+short+'">\n'
            '<link rel="apple-touch-icon" href="'+s+'icons/icon-180.png">\n<link rel="icon" type="image/png" sizes="192x192" href="'+s+'icons/icon-192.png">\n')
def icons_card(out,game):
    """the icon of the world with a scorecard on top (our own drawing): white card, green band, a birdie circle and a bogey square"""
    from PIL import Image, ImageDraw
    def badge(im,box):
        S=im.size[0]; x0,y0,x1,y1=[int(v*S) for v in box]; sh=Image.new('RGBA',im.size,(0,0,0,0)); ds=ImageDraw.Draw(sh); o=int(S*0.018)
        ds.rounded_rectangle([x0+o,y0+o,x1+o,y1+o],radius=int(S*0.045),fill=(0,0,0,90)); im.alpha_composite(sh)
        d=ImageDraw.Draw(im); r=int(S*0.045); d.rounded_rectangle([x0,y0,x1,y1],radius=r,fill=(255,255,255,255))
        hb=int((y1-y0)*0.2); d.rounded_rectangle([x0,y0,x1,y0+hb],radius=r,fill=(37,93,60,255)); d.rectangle([x0,y0+hb-r,x1,y0+hb],fill=(37,93,60,255))
        for i in range(3): cx=x0+(x1-x0)*(0.25+0.25*i); d.ellipse([cx-S*0.012,y0+hb/2-S*0.012,cx+S*0.012,y0+hb/2+S*0.012],fill=(255,255,255,255))
        rows=4; ch=(y1-y0-hb)/rows; cw=(x1-x0)/3; lw=max(1,int(S*0.006))
        for i in range(1,rows): y=y0+hb+ch*i; d.line([(x0+S*0.02,y),(x1-S*0.02,y)],fill=(206,214,203,255),width=lw)
        for j in (1,2): x=x0+cw*j; d.line([(x,y0+hb+S*0.02),(x,y1-S*0.02)],fill=(206,214,203,255),width=lw)
        for (i,j,k) in ((0,1,'o'),(1,2,'s'),(2,0,'-'),(3,1,'-'),(0,0,'-'),(1,0,'-'),(2,2,'o'),(3,2,'-')):
            cx=x0+cw*(j+0.5); cy=y0+hb+ch*(i+0.5); q=min(cw,ch)*0.3
            if k=='o': d.ellipse([cx-q,cy-q,cx+q,cy+q],outline=(42,111,135,255),width=int(S*0.012))
            elif k=='s': d.rectangle([cx-q,cy-q,cx+q,cy+q],outline=(201,150,28,255),width=int(S*0.012))
            d.line([(cx-q*0.45,cy),(cx+q*0.45,cy)],fill=(22,35,27,255),width=int(S*0.014))
    W=1024; base=Image.open(os.path.join(game,'icon-512.png')).convert('RGBA').resize((W,W),Image.LANCZOS); badge(base,(0.4,0.38,0.95,0.95))
    for n,sz in (('icon-180.png',180),('icon-192.png',192),('icon-512.png',512)): base.convert('RGB').resize((sz,sz),Image.LANCZOS).save(os.path.join(out,n))
    m=Image.open(os.path.join(game,'icon-maskable-512.png')).convert('RGBA').resize((W,W),Image.LANCZOS); badge(m,(0.42,0.4,0.86,0.86))
    m.convert('RGB').resize((512,512),Image.LANCZOS).save(os.path.join(out,'icon-maskable-512.png'))
def build_card(jo,scope,name,short,desc,lang='es',extra=()):
    """jo: build/joaco_<world>; the scorecard is already in jo/tarjeta/index.html and the icons of the game in jo/icons/"""
    s=card_scope(scope); td=os.path.join(jo,'tarjeta'); ic=os.path.join(td,'icons'); os.makedirs(ic,exist_ok=True); icons_card(ic,os.path.join(jo,'icons'))
    man={'name':name,'short_name':short,'description':desc,'lang':lang,'id':s,'start_url':s+'?app=1','scope':s,'display':'standalone','orientation':'portrait',
         'background_color':'#f5f7f1','theme_color':'#255d3c',
         'icons':[{'src':s+'icons/icon-192.png','sizes':'192x192','type':'image/png'},{'src':s+'icons/icon-512.png','sizes':'512x512','type':'image/png'},
                  {'src':s+'icons/icon-maskable-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]}
    open(os.path.join(td,'manifest.webmanifest'),'w').write(json.dumps(man,ensure_ascii=False,indent=1))
    core=[]; size=0
    def add(path,url):
        nonlocal size; b=open(path,'rb').read(); size+=len(b); core.append([url,h(b)])
    add(os.path.join(td,'index.html'),s)
    for f in ('card.json',)+tuple(extra):
        p=os.path.join(jo,'data',f)
        if os.path.exists(p): add(p,scope+'data/'+f)
    for n in ('icon-180.png','icon-192.png','icon-512.png'): add(os.path.join(ic,n),s+'icons/'+n)
    opt=[QR,s+'manifest.webmanifest']
    v=h(json.dumps(core).encode())[:10]
    sw=open(os.path.join(E,'sw_card.js')).read().replace('__V__',v).replace('__PRE__',card_pre(scope)).replace('__SCOPE__',s).replace('__CORE__',json.dumps(core)).replace('__OPT__',json.dumps(opt)).replace('__FONTS__',json.dumps(FONTS)).replace('__MB__',str(round(size/1048576,1)))
    open(os.path.join(td,'sw.js'),'w').write(sw)
    return v,size
