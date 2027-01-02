# the walk of a house as a Cycles scene: same geometry and sizes, real materials and light. Units: metres, z up
import bpy,gzip,json,math,random,mathutils
from mathutils import Vector as V, Matrix
import os; R=os.path.join(os.environ['WORK'],''); IN=.0254
def lin(h): h=h.lstrip('#'); return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; cache={}
def new(n): m=bpy.data.materials.new(n); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes,m.node_tree.links
def prin(n,col,rough=.5,metal=0,coat=0,bevel=.0015,bump=None,**k):
    if n in cache: return cache[n]
    m,t,N,L=new(n); p=N.get('Principled BSDF')
    if isinstance(col,str): p.inputs['Base Color'].default_value=lin(col)
    p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.12
    for a,b in k.items(): p.inputs[a].default_value=b
    if bevel: b=N.new('ShaderNodeBevel'); b.samples=3; b.inputs['Radius'].default_value=bevel; L.new(b.outputs[0],p.inputs['Normal'])
    cache[n]=m; return m
def emit(n,col,st):
    if n in cache: return cache[n]
    m,t,N,L=new(n); N.clear(); e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=lin(col); e.inputs[1].default_value=st; o=N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0],o.inputs[0]); cache[n]=m; return m
def wood(n,tint=None,rough=.38,sat=1,val=1,sc=1):
    if n in cache: return cache[n]
    m=prin(n,'#ffffff',rough,coat=.18); t=m.node_tree; N,L=t.nodes,t.links; p=N['Principled BSDF']; i=N.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(R+'oak.png',check_existing=True); i.extension='MIRROR'; i.interpolation='Cubic'
    h=N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; L.new(i.outputs[0],h.inputs['Color'])
    nt=N.new('ShaderNodeTexNoise'); nt.inputs['Scale'].default_value=3; tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],nt.inputs['Vector']); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.35; L.new(h.outputs[0],mx.inputs[6]); rp=N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=(.6,.55,.5,1); rp.color_ramp.elements[1].color=(1,1,1,1); L.new(nt.outputs[0],rp.inputs[0]); L.new(rp.outputs[0],mx.inputs[7]); out=mx.outputs[2]
    if tint: m2=N.new('ShaderNodeMix'); m2.data_type='RGBA'; m2.blend_type='COLOR'; m2.inputs[0].default_value=.85; L.new(out,m2.inputs[6]); m2.inputs[7].default_value=lin(tint); out=m2.outputs[2]
    L.new(out,p.inputs['Base Color']); b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.16; b.inputs['Distance'].default_value=.0006; L.new(i.outputs[0],b.inputs['Height']); L.new(N['Bevel'].outputs[0],b.inputs['Normal']); L.new(b.outputs[0],p.inputs['Normal']); return m
def marble():
    if 'marble' in cache: return cache['marble']
    m=prin('marble','#efe7d8',.09,coat=.3); N,L=m.node_tree.nodes,m.node_tree.links; p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(.3,.5,.55); L.new(tc.outputs['Object'],mp.inputs[0]); base=lin('#efe8db')
    def vein(scale,dist,w,col,fac,prev,seed):
        n=N.new('ShaderNodeTexNoise'); n.noise_dimensions='4D'; n.inputs['W'].default_value=seed; n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.56; n.inputs['Distortion'].default_value=dist; q=N.new('ShaderNodeMapping'); q.inputs['Scale'].default_value=(1,1,2.1); L.new(mp.outputs[0],q.inputs[0]); L.new(q.outputs[0],n.inputs['Vector'])
        a=N.new('ShaderNodeMath'); a.operation='SUBTRACT'; a.inputs[1].default_value=.5; L.new(n.outputs[0],a.inputs[0]); b=N.new('ShaderNodeMath'); b.operation='ABSOLUTE'; L.new(a.outputs[0],b.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(1,1,1,1); r.color_ramp.elements[1].color=(0,0,0,1); r.color_ramp.elements[1].position=w; L.new(b.outputs[0],r.inputs[0]); f=N.new('ShaderNodeMath'); f.operation='MULTIPLY'; f.inputs[1].default_value=fac; L.new(r.outputs[0],f.inputs[0]); k=N.new('ShaderNodeTexNoise'); k.inputs['Scale'].default_value=1.3; L.new(tc.outputs['Object'],k.inputs['Vector']); g=N.new('ShaderNodeMath'); g.operation='MULTIPLY'; L.new(f.outputs[0],g.inputs[0]); L.new(k.outputs[0],g.inputs[1]); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(g.outputs[0],x.inputs[0]); x.inputs[7].default_value=lin(col)
        if prev is None: x.inputs[6].default_value=base
        else: L.new(prev,x.inputs[6])
        return x.outputs[2]
    o=vein(.9,1.2,.11,'#d8c8b0',.6,None,2.2); o=vein(.9,1.2,.018,'#b08a58',1.15,o,2.2); o=vein(2.3,.9,.012,'#c2a67e',.7,o,7.7); L.new(o,p.inputs['Base Color']); return m
def floor():
    if 'floor' in cache: return cache['floor']
    m=prin('floor','#e9e0d0',.06,bevel=0); N,L=m.node_tree.nodes,m.node_tree.links; p=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); b=N.new('ShaderNodeTexBrick'); b.offset=0; b.squash=1
    for a,c in (('Scale',1),('Brick Width',.6),('Row Height',.6),('Mortar Size',.0012),('Mortar Smooth',.1)): b.inputs[a].default_value=c
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.8; n.inputs['Detail'].default_value=8; n.inputs['Distortion'].default_value=1.5; L.new(g.outputs['Position'],n.inputs['Vector']); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.65; r.color_ramp.elements[0].color=lin('#ddd2bf'); r.color_ramp.elements[1].color=lin('#ece4d6'); L.new(n.outputs[0],r.inputs[0])
    L.new(g.outputs['Position'],b.inputs['Vector']); L.new(r.outputs[0],b.inputs['Color1']); L.new(r.outputs[0],b.inputs['Color2']); b.inputs['Mortar'].default_value=lin('#b5a992'); L.new(b.outputs[0],p.inputs['Base Color']); return m
def glass():
    if 'glass' in cache: return cache['glass']
    m,t,N,L=new('glass'); N.clear(); a=N.new('ShaderNodeBsdfTransparent'); a.inputs[0].default_value=(.93,.97,.96,1); g=N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.02; f=N.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.5; x=N.new('ShaderNodeMixShader'); q=N.new('ShaderNodeNewGeometry'); k=N.new('ShaderNodeMath'); k.operation='SUBTRACT'; k.inputs[0].default_value=1; L.new(q.outputs['Backfacing'],k.inputs[1]); u=N.new('ShaderNodeMath'); u.operation='MULTIPLY'; L.new(f.outputs[0],u.inputs[0]); L.new(k.outputs[0],u.inputs[1]); L.new(u.outputs[0],x.inputs[0]); L.new(a.outputs[0],x.inputs[1]) # only the outer face reflects: from inside the pane a slanting look was thrown back and the glass turned black
    L.new(g.outputs[0],x.inputs[2]); o=N.new('ShaderNodeOutputMaterial'); L.new(x.outputs[0],o.inputs[0]); cache['glass']=m; return m
LED=26
def mat(o):
    n,c=o['n'],o['c']; k=n or c
    if k[0]=='w' or (o['basic'] and o['map']): return None
    if k[0]=='e' or o['basic']: return None if o['tr'] and o['op']<.5 else emit('led'+k,'#ffd79c',LED) if k.startswith('e#fff0c4') else emit('lamp'+c,'#ffe2b8',24 if c=='#fff3cf' else 9)
    if n=='g#b4652f': return wood('oak',sat=.88,val=.8)
    if n=='g#b87848': return wood('louver','#8a5a34',.5,val=.66)
    if k[0]=='g': return wood('w'+k,k[1:],.42)
    if n=='q': return marble()
    if o['ud']['floor']: return floor()
    if o['tr'] and o['op']<.6: return glass()
    if c in('#0b0d10',): return prin('screen','#050607',.06,coat=1)
    if c in('#17191a','#202326','#3f423f','#3a3f3d'): return prin('dark'+c,c,.35)
    if c in('#c9ced0','#b9c0c3','#aeb5b8'): return prin('steel'+c,c,.25,1)
    if k=='#bda08c': return prin('gloss','#b59c8e',.06,coat=1,bevel=.001) # high gloss beige shutters
    if c in('#a9773f','#7c5328'): return prin('cane'+c,{'#a9773f':'#8f6a48','#7c5328':'#64462e'}[c],.6)
    if c=='#a9aeb1': return prin('fridge',c,.28,.8)
    if c=='#e6d9c1': return prin('ivory','#e4d8c3',.28,coat=.25)
    if k[0]=='s': return prin('slab'+c,c,.12,coat=.4)
    return prin('p'+c,c,.75 if o['ud']['wall'] or not n else .4)
def gloss_ok(): # the gloss colour of the page and of this file must be one, else the shutters come out matt
    import re; d=os.path.dirname(os.path.abspath(__file__)); g=re.search(r"GLOSS='(#\w+)'",open(d+'/../../dist/site/look.js').read())[1]; assert "k=='"+g+"'" in open(__file__).read(),'gloss colour differs from look.js'; old=[o['n'] for o in json.load(gzip.open(R+'scene.json.gz','rt')) if o['n'] in('#c4a290','#c2a38e') and g!=o['n']]; assert not old,'scene is older than the colour: run dump.py again'
def load(skip=lambda o:False):
    gloss_ok()
    for o in json.load(gzip.open(R+'scene.json.gz','rt')):
        if not o['v'] or skip(o): continue
        m=mat(o)
        if not m: continue
        M=Matrix([o['m'][i::4] for i in range(4)]); p=o['p']; vs=[]
        for i in range(0,len(p),3): v=M@V(p[i:i+3]); vs.append((v.x*IN,-v.z*IN,v.y*IN))
        ix=o['i'] or list(range(len(vs))); fs=[tuple(ix[i:i+3]) for i in range(0,len(ix),3)]; me=bpy.data.meshes.new('m'); me.from_pydata(vs,[],fs)
        if o['ud']['wall'] or o['n'] in('','#f1ede3'):
            load.k=getattr(load,'k',0)+1; e=.00006*(load.k%17+1); me.update(); nn=[V(v.normal) for v in me.vertices]
            for v,n_ in zip(me.vertices,nn): v.co+=n_*e
        if o['u']: u=me.uv_layers.new(); [setattr(u.data[l.index],'uv',(o['u'][2*l.vertex_index],o['u'][2*l.vertex_index+1])) for l in me.loops]
        me.materials.append(m); ob=bpy.data.objects.new(o['n'] or o['c'],me); ob['ud']=str(o['ud']); S.collection.objects.link(ob)
MT=json.load(open(R+'mats.json'))
def W(room,x,y,z): v=Matrix([MT[room][i::4] for i in range(4)])@V((x,y,z)); return V((v.x*IN,-v.z*IN,v.y*IN))
def add(me,m,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),smooth=True):
    o=bpy.data.objects.new('d',me); o.location=loc; o.rotation_euler=rot; o.scale=sc; 
    if not me.materials: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    S.collection.objects.link(o); return o
def lathe(prof,n=48):
    vs,fs=[],[]
    for r,h in prof:
        for i in range(n): a=2*math.pi*i/n; vs.append((r*math.cos(a)*IN,r*math.sin(a)*IN,h*IN))
    for j in range(len(prof)-1):
        for i in range(n): a,b=j*n+i,j*n+(i+1)%n; fs.append((a,b,b+n,a+n))
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); return me
def leafmesh(L=2.6,Wd=.9,bend=.5):
    vs,fs=[],[]; n=8
    for i in range(n+1):
        t=i/n; w=Wd*math.sin(math.pi*min(1,t*.93+.04))**.8/2; x=L*t; z=-bend*t*t*L*.5
        for s,dz in((-1,.12*w),(0,0),(1,.12*w)): vs.append((x*IN,s*w*IN,(z+dz)*IN))
    for i in range(n):
        for k in(0,1): a=i*3+k; fs.append((a,a+1,a+4,a+3))
    me=bpy.data.meshes.new('leaf'); me.from_pydata(vs,[],fs); return me
def plant(at,pot='#f2efe8',r=1.9,h=3.2,leaves=70,spread=2.6,tall=3.4,hang=0,seed=1,L=2.2,Wd=.85):
    random.seed(seed); add(lathe([(0,0),(r*.72,0),(r*.8,.15),(r,h),(r*.9,h),(r*.84,h-.5),(0,h-.5)]),prin('pot'+pot,pot,.25,coat=.3),at); G=[prin('lf%d'%i,c,.38,bevel=0,**{'Subsurface Weight':.12,'Subsurface Radius':(.002,.004,.001)}) for i,c in enumerate(['#3f6b2c','#4f7d35','#2f5a26','#6a9440'])]; ms=[]
    for g in G: me=leafmesh(L,Wd,.55); me.materials.append(g); ms.append(me)
    for i in range(leaves):
        a=random.random()*6.283; e=random.uniform(.1,1.35); q=random.random(); d=q*spread*.55; o=add(random.choice(ms),None,at+V((math.cos(a)*d*IN,math.sin(a)*d*IN,(h-.3+q*tall*math.sin(e))*IN)),(random.uniform(-.5,.5),-e+.35,a)); s=random.uniform(.6,1.1); o.scale=(s,s,s)
    if hang:
        for k in range(7):
            a=random.uniform(-1.2,1.2)+hang; l=random.uniform(5,11); x0=at+V((math.cos(a)*r*IN*1.05,math.sin(a)*r*IN*1.05,h*IN))
            for j in range(int(l/.75)): p=x0+V((math.cos(a)*.5*IN*min(1,j*.5)+random.uniform(-.25,.25)*IN,math.sin(a)*.5*IN*min(1,j*.5)+random.uniform(-.25,.25)*IN,-j*.75*IN)); o=add(random.choice(ms),None,p,(random.uniform(-.4,.4),random.uniform(.5,1.2),a+random.uniform(-1.3,1.3))); s=random.uniform(.45,.75); o.scale=(s,s,s)
def box(c,s,m,rz=0): me=bpy.data.meshes.new('b'); x,y,z=[v*IN/2 for v in s]; me.from_pydata([(a*x,b*y,d*z) for a in(-1,1) for b in(-1,1) for d in(-1,1)],[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); return add(me,m,c,(0,0,rz),smooth=False)
def area(loc,to,size,power,col='#ffe9cf',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=lin(col)[:3]
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=False; S.collection.objects.link(o)
def strip(a,b,to,w,power,col='#ffcf94'):
    a,b,to=V(a),V(b),V(to); m=(a+b)/2; l=bpy.data.lights.new('s','AREA'); l.shape='RECTANGLE'; l.size=(b-a).length; l.size_y=w*IN; l.energy=power; l.color=lin(col)[:3]; o=bpy.data.objects.new('s',l); z=-(to-m).normalized(); x=(b-a).normalized(); y=z.cross(x); o.matrix_world=Matrix((x,y,z)).transposed().to_4x4(); o.location=m; o.visible_camera=False; o.visible_glossy=False; S.collection.objects.link(o)
def flowers(at,seed=5,h=11,n=13,col='#fbf3ea',pot='#efe9de'):
    random.seed(seed); add(lathe([(0,0),(1.7,0),(2.3,1.5),(2.5,4),(2.2,7),(1.3,9.4),(1.1,10.4),(1.35,h),(1.2,h),(.9,10.2),(0,10)]),prin('vase',pot,.3,coat=.4),at); br=prin('twig','#5f4630',.8,bevel=0); fl=prin('petal',col,.6,bevel=0,**{'Subsurface Weight':.2,'Subsurface Radius':(.003,.003,.003)}); pm=leafmesh(1.15,.85,-.5); pm.materials.append(fl)
    for i in range(n):
        a=random.random()*6.283; t=random.uniform(.1,.5); L=random.uniform(12,20); p=at+V((0,0,h*IN)); cu=V((math.cos(a)*math.sin(t),math.sin(a)*math.sin(t),math.cos(t))); k=10
        for j in range(k):
            q=p+(cu+V((random.uniform(-.1,.1),random.uniform(-.1,.1),0)))*(L/k*IN); d=q-p; me=lathe([(.07,0),(.06,d.length/IN)],6); o=add(me,br,p); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
            if j>3:
                for f in range(random.randint(1,3)):
                    c=q+V([random.uniform(-.7,.7)*IN for _ in range(3)]); ax=random.random()*6.28
                    for z in range(5): o=add(pm,fl,c,(random.uniform(-.2,.2),-.5,ax+z*1.257)); o.scale=(1.1,1.1,1.1)
            p=q
def books(at,rz,W0=8,cs=('#e9e4da','#8f8272','#3f4a45')):
    h=0
    for i,c in enumerate(cs): t=1.1-.12*i; box(at+V((0,0,(h+t/2)*IN)),(5.6-.3*i,W0-.7*i,t),prin('book'+c,c,.6),rz+.06*i); h+=t
    return h
def shoot(out,cam,to,fov,w=1280,h=960,spp=96,exp=0,world=.1):
    c=bpy.data.cameras.new('c'); c.angle=math.radians(fov); c.clip_start=.02; o=bpy.data.objects.new('c',c); d=V(to)-V(cam); o.location=cam; d2=V((d.x,d.y,0)); o.rotation_euler=d2.to_track_quat('-Z','Y').to_euler(); c.shift_y=(d.z/d2.length)/(2*math.tan(c.angle/2)); S.collection.objects.link(o); S.camera=o
    wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=lin('#eaf0f7'); b.inputs[1].default_value=world
    S.render.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=spp; C.use_adaptive_sampling=True; C.adaptive_threshold=.03; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=8; C.sample_clamp_indirect=6; C.caustics_reflective=False; C.caustics_refractive=False
    S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=exp; S.render.resolution_x=w; S.render.resolution_y=h; S.render.image_settings.file_format='JPEG'; S.render.image_settings.quality=94; S.render.filepath=out; bpy.ops.render.render(write_still=True)
def scaled(at,k,f):
    a=set(S.collection.objects); f(); 
    for o in set(S.collection.objects)-a: o.location=at+(o.location-at)*k; o.scale=o.scale*k
def spot(p,to,power,ang=95,col='#ffd8a0'):
    l=bpy.data.lights.new('sp','SPOT'); l.energy=power; l.spot_size=math.radians(ang); l.spot_blend=.8; l.shadow_soft_size=.02; l.color=lin(col)[:3]; o=bpy.data.objects.new('sp',l); o.location=p; o.rotation_euler=(V(to)-V(p)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)

def pano(out,cam,to,w=3072,spp=40,exp=0,world=.1,band=None,win=None):
    c=bpy.data.cameras.new('p'); c.type='PANO'; c.clip_start=.02
    try: c.panorama_type='EQUIRECTANGULAR'
    except Exception: c.cycles.panorama_type='EQUIRECTANGULAR'
    o=bpy.data.objects.new('p',c); d=V(to)-V(cam); o.location=cam; o.rotation_euler=V((d.x,d.y,0)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); S.camera=o
    wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=lin('#eaf0f7'); b.inputs[1].default_value=world
    S.render.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=spp; C.use_adaptive_sampling=True; C.adaptive_threshold=.04; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=7; C.sample_clamp_indirect=5; C.caustics_reflective=False; C.caustics_refractive=False
    S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=exp; S.render.resolution_x=w; S.render.resolution_y=w//2; S.render.use_border=bool(band); S.render.use_crop_to_border=True; S.render.border_min_x=0; S.render.border_max_x=1; S.render.border_min_y=.5-(band or 90)/180; S.render.border_max_y=.5+(band or 90)/180;
    if win: S.render.use_border=True; S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=win # only a part: left, right, bottom, top (0 to 1)
    S.render.image_settings.file_format='JPEG'; S.render.image_settings.quality=92; S.render.filepath=out; bpy.ops.render.render(write_still=True)
