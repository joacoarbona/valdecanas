# Barrio de casas como en un móvil: el juego en marcha (sin pausar) y toques de verdad. python3 tools/test/casas_dedo.py 390x844|844x390
import sys,os,time,json,mimetypes
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paths import BUILD,THREE128,OUTDIR
from playwright.sync_api import sync_playwright
W,H=map(int,(sys.argv[1] if len(sys.argv)>1 else '390x844').split('x'))
D=os.path.join(BUILD,'publish_valdecanas'); html=open(D+'/index.html').read(); three=open(THREE128).read()
page='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>'+html+'</body></html>'
def data(r):
    n=r.request.url.split('/data/')[-1].split('?')[0]; p=D+'/data/'+n
    r.fulfill(body=open(p,'rb').read(),content_type='application/octet-stream') if os.path.exists(p) else r.fulfill(status=404,body='x')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True); pg=c.new_page(); logs=[]
    pg.on('pageerror',lambda e:logs.append('PAGEERROR '+str(e)[:400]))
    pg.route('**/three.min.js',lambda r:r.fulfill(body=three,content_type='application/javascript')); pg.route('https://fonts.**',lambda r:r.abort()); pg.route('**://local/data/**',data); pg.route('https://local/',lambda r:r.fulfill(body=page,content_type='text/html'))
    pg.add_init_script("try{localStorage.setItem('vg_q','low');localStorage.setItem('vg_snd','0')}catch(e){}")
    pg.goto('https://local/'); pg.wait_for_selector('#loading',state='hidden',timeout=300000)
    J=lambda s:pg.evaluate(s)
    J('__vg.setRender(false)'); time.sleep(1)
    cdp=c.new_cdp_session(pg)
    def T(t,x,y): cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y,'id':1}]})
    def drag(x0,y0,x1,y1,hold=0):
        T('touchStart',x0,y0)
        for i in range(1,7): T('touchMove',x0+(x1-x0)*i/6,y0+(y1-y0)*i/6); time.sleep(.03)
        time.sleep(hold); T('touchEnd',0,0); time.sleep(.3)
    def tap(sel): pg.locator(sel).first.tap(timeout=30000); time.sleep(.4)
    def cell(x,z): return pg.evaluate("a=>{const r=document.getElementById('azC').getBoundingClientRect(),q=__vg.AZ.A.v;return [r.left+q.ox+a[0]*q.s,r.top+q.oy+a[1]*q.s]}",[x,z])
    def draw(a,b_,x,z): u=cell(a+.5,b_+.5); v=cell(x+.5,z+.5); drag(*u,*v)
    def op(x,z): q=cell(x,z); T('touchStart',*q); time.sleep(.05); T('touchEnd',0,0); time.sleep(.4)
    def shot(n):
        J('(()=>{const v=__vg;v.setPaused(true);if(v.snapExpo)v.snapExpo();v.ppRender(1/30)})()'); pg.screenshot(path=OUTDIR+'/'+n+'.png',timeout=120000); J('__vg.setPaused(false)')
    st=lambda:J("(()=>{const v=__vg,s=v.AZ.st[6],P=v.P;return {v3:v.AZ.A&&v.AZ.A.v3,r:v.AZ.A?v.AZ.A.D.r.join(''):null,o:v.AZ.A?v.AZ.A.D.o.length:null,casa:s.D?s.D.r.join('')+s.D.o.length+'/'+s.D.s.join(''):null,tri:s.g?s.g.children.reduce((n,m)=>n+(m.geometry.index?m.geometry.index.count/3:0),0):0,in:v.AZ.in,pos:[+(P.x-s.X).toFixed(1),+(P.z-s.Z).toFixed(1)],act:document.getElementById('bAct').hidden?null:document.getElementById('bAct').textContent,msg:v.AZ.A?document.getElementById('azMsg').innerText:null}})()")
    tap('#mArch'); tap('[data-azo="6"]'); tap('#azOk'); time.sleep(1); print('abre desde el inicio',st())
    tap('#azEnB'); print('entrar sin nada:',st()['msg'])
    draw(3,4,8,9); time.sleep(1); tap('#azEnB'); print('sin puerta:',st()['msg']); op(6.5,10); time.sleep(1)
    tap('[data-azt="2"]'); op(4.5,10); time.sleep(.8); print('ventana',st()); shot('r_1')
    tap('#azX'); time.sleep(3); print('cerrar desde el inicio',J('__vg.S.mode'),st()); shot('r_2')
    tap('#bAct'); time.sleep(2); print('accion',st()); shot('r_3')
    tap('#bAct'); time.sleep(1); 
    if J("!document.getElementById('azCard').hidden"): tap('#azOk')
    tap('[data-azt="r"]'); tap('[data-azk="k"]'); draw(9,4,12,9); time.sleep(1); print('cocina',st()); shot('r_4')
    tap('#azEnB'); time.sleep(3); print('entrar',st()); shot('r_5')
    print('\n'.join(logs)); b.close()
