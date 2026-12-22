"""Films the hall viewer. run.py still 0,5,54 | run.py render FIRST LAST out.mp4 (30 fps, 1621 frames)."""
import sys,time,base64,subprocess,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));D=os.path.join(HERE,'../../dist');mode=sys.argv[1];W,H=1080,1920;FPS=30
HT='<!doctype html><style>body{margin:0;overflow:hidden}canvas{display:block}</style><script type="importmap">{"imports":{"three":"/vendor/three.module.js"}}</script><body><script type="module" src="/vijaykumar-bedroom/film.js"></script>'
port=8200+os.getpid()%500
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=D));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':W,'height':H});g.on('pageerror',lambda e:print('ERR',e))
    g.route('**/film.html',lambda r:r.fulfill(body=HT,content_type='text/html'));g.route('**/film.js',lambda r:r.fulfill(path=os.path.join(HERE,'film.js'),content_type='text/javascript'))
    g.goto(f'http://127.0.0.1:{port}/vijaykumar-bedroom/film.html');g.wait_for_function('window.READY',timeout=180000)
    get=lambda t:base64.b64decode(g.evaluate(f'shot({t})').split(',')[1])
    if mode=='still':
        for t in sys.argv[2].split(','):
            a=time.time();open(f's{t}.jpg','wb').write(get(float(t)));print(t,round(time.time()-a,2),flush=True)
    else:
        i0,i1,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-vf','scale=in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','veryfast','-threads','1',out+'.tmp.mp4'],stdin=subprocess.PIPE)
        for i in range(i0,i1):
            ff.stdin.write(get(i/FPS))
            if i%50==0:print(i,flush=True)
        ff.stdin.close()
        if ff.wait()==0:os.rename(out+'.tmp.mp4',out);print('done',out)
    b.close()
