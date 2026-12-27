# Nib as a soft clay toy. Canvas coordinates match the SVG version (600x640, y down).
# Every part is rendered alone on a transparent canvas so the same rig can move it.
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
opt=dict(a.split('=') for a in args); ONLY=opt.get('only','').split(',') if opt.get('only') else None
RES=float(opt.get('res','1.5')); SPP=int(opt.get('spp','64'))
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
P=lambda x,y,d=0: Vector(((x-300)/100, d, (598-y)/100))   # d<0 is toward the camera
def rgb(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in c)+(1,)

# ---------- materials
PAINT={}
def clay(name,col,rough=.5,sss=.12,bump=.10,spots=(),coat=.12):
    """spots: (centre, (rx,ry,rz), colour, inner, outer) painted onto the clay by position."""
    m=bpy.data.materials.new(name); PAINT[m.name]=(col,list(spots),rough); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Subsurface Weight'].default_value=sss
    b.inputs['Subsurface Radius'].default_value=(.35,.14,.1); b.inputs['Subsurface Scale'].default_value=.4
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.35
    rgbn=n.new('ShaderNodeRGB'); rgbn.outputs[0].default_value=rgb(col); out=rgbn.outputs[0]
    geo=n.new('ShaderNodeNewGeometry')
    for c,r,sc,i,o in spots:
        s=n.new('ShaderNodeVectorMath'); s.operation='SUBTRACT'; l.new(geo.outputs['Position'],s.inputs[0]); s.inputs[1].default_value=c
        d=n.new('ShaderNodeVectorMath'); d.operation='DIVIDE'; l.new(s.outputs[0],d.inputs[0]); d.inputs[1].default_value=r
        L=n.new('ShaderNodeVectorMath'); L.operation='LENGTH'; l.new(d.outputs[0],L.inputs[0])
        mr=n.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; l.new(L.outputs['Value'],mr.inputs['Value'])
        mr.inputs['From Min'].default_value=i; mr.inputs['From Max'].default_value=o; mr.inputs['To Min'].default_value=1; mr.inputs['To Max'].default_value=0
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(mr.outputs[0],mx.inputs[0]); l.new(out,mx.inputs[6]); mx.inputs[7].default_value=rgb(sc); out=mx.outputs[2]
    l.new(out,b.inputs['Base Color'])
    if bump:   # hand-pressed surface: broad dents plus fine grain
        prev=None
        for scale,st,dist in ((1.6,bump*2.2,.10),(22,bump,.012)):
            t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=3; l.new(geo.outputs['Position'],t.inputs['Vector'])
            bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=st; bp.inputs['Distance'].default_value=dist; l.new(t.outputs[0],bp.inputs['Height'])
            if prev: l.new(prev.outputs[0],bp.inputs['Normal'])
            prev=bp
        l.new(prev.outputs[0],b.inputs['Normal'])
    return m
def glow(name,col,e=1):
    m=clay(name,col,.3,0,0); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=rgb(col); b.inputs['Emission Strength'].default_value=e; return m
PINK,DEEP,CREAM='#ff9ea1','#f75f83','#fff6e2'

# ---------- modelling helpers
def finish(me,name,mat,voxel=None,smooth=0):
    ob=bpy.data.objects.new(name,me); S.collection.objects.link(ob)
    if voxel:
        r=ob.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel
        if smooth: q=ob.modifiers.new('s','SMOOTH'); q.factor=.5; q.iterations=smooth
        dg=bpy.context.evaluated_depsgraph_get(); new=bpy.data.meshes.new_from_object(ob.evaluated_get(dg),depsgraph=dg)
        ob.modifiers.clear(); ob.data=new
    ob.data.polygons.foreach_set('use_smooth',[True]*len(ob.data.polygons)); ob.data.materials.clear(); ob.data.materials.append(mat); return ob
def balls(items,name,mat,voxel=.03,smooth=6):
    """items: (centre, radius or (rx,ry,rz)) blobs fused into one piece of clay."""
    bm=bmesh.new()
    for c,r in items:
        r=(r,)*3 if isinstance(r,(int,float)) else r
        bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1,matrix=Matrix.Translation(c)@Matrix.Diagonal((*r,1)))
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return finish(me,name,mat,voxel,smooth)
def chain(pts,rs,flat=1):
    """Sample a smooth curve through pts with changing radius."""
    out=[]; n=len(pts)-1
    for i in range(n):
        p=[pts[max(i-1,0)],pts[i],pts[i+1],pts[min(i+2,n)]]
        k=max(3,int((p[2]-p[1]).length/(min(rs[i],rs[i+1])*.3)))
        for j in range(k+(i==n-1)):
            t=j/k; q=.5*((2*p[1])+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3)
            r=rs[i]+(rs[i+1]-rs[i])*t; out.append((q,(r,r*flat,r)))
    return out
def ball(c,r,name,mat,seg=64):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=1,matrix=Matrix.Translation(c)@Matrix.Diagonal((*r,1)))
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return finish(me,name,mat)

L={}
# ---------- head
cheek=[(P(170,302,-.75),(.60,.9,.44),'#ff5478',0,1),(P(430,302,-.75),(.60,.9,.44),'#ff5478',0,1)]
head=ball(P(300,250),(1.86,1.35,1.37),'head',clay('skinH',PINK,spots=cheek),128)
for v in head.data.vertices:
    x,z=v.co.x,(v.co.z-3.48)/1.37
    v.co.x*=1+.05*max(0,-z)-.05*max(0,z)
    for s in (-1,1):
        d=((x-s*1.3)/.6)**2+((z+.38)/.5)**2
        if v.co.y<0: v.co+=Vector((s*.10,-.16,0))*math.exp(-d)
bpy.context.view_layer.update()
def surface(ob):
    t=BVHTree.FromObject(ob,bpy.context.evaluated_depsgraph_get())
    def f(x,y,lift=0):
        h=t.ray_cast(P(x,y,-12),Vector((0,1,0))); return h[0]+Vector((0,-lift,0)),h[1]
    return f
on=surface(head)
fr=[]
for x,y,r in ((258,152,.085),(284,172,.06),(338,156,.08),(362,178,.055),(312,146,.05)):
    c,nm=on(x,y); o=ball(Vector(),(r,r,r*.45),'freckle',clay('fr','#ffd35c',.45,.05,.05)); o.matrix_world=Matrix.Translation(c)@nm.to_track_quat('Z','Y').to_matrix().to_4x4(); fr.append(o)
L['head']=[head]+fr
# ---------- body, belly patch pressed into the clay by colour
body=balls(chain([P(300,392),P(300,436),P(300,480)],[.74,1.0,1.14]),'body',clay('skinB',PINK,spots=[(P(300,484,-1.1),(.76,1.6,.80),CREAM,.95,1.0)]),.04,14)
L['body']=[body]
foot=lambda s:[(P(300+s*82,560,-.35),(.47,.72,.38)),(P(300+s*70,528,-.1),(.4,.45,.42))]
L['legL']=[balls(foot(-1),'legL',clay('skinL',PINK),.03,10)]; L['legR']=[balls(foot(1),'legR',L['legL'][0].data.materials[0],.03,10)]
arm=lambda s:chain([P(300+s*66,418,-.95),P(300+s*102,440,-1.05),P(300+s*124,472,-1.1)],[.22,.25,.29])
L['armL']=[balls(arm(-1),'armL',L['legL'][0].data.materials[0],.025,8)]; L['armR']=[balls(arm(1),'armR',L['legL'][0].data.materials[0],.025,8)]
# ---------- tail: round core with a flat frilled fin
path=[P(352,532,.5),P(430,530,.6),P(496,492,.6),P(530,430,.6),P(526,386,.6)]
core=balls(chain(path,[.42,.36,.28,.19,.10]),'tail',clay('skinT',PINK),.03,8)
fin=[(c,(r[0],.15,r[2])) for c,r in chain([P(372,540,.62),P(440,528,.7),P(506,486,.7),P(536,424,.7),P(520,376,.7)],[.4,.56,.56,.46,.24])]
L['tail']=[core,balls(fin,'fin',clay('fin','#ffc4bb',.5,.2,.05),.03,16)]
# ---------- gills
gm=clay('gill',DEEP,.5,.18)
for side,s in (('L',-1),('R',1)):
    for i,(x,y,rot,ln) in enumerate(((160,182,34,1.08),(126,246,2,1.16),(146,312,-30,.98))):
        a=math.radians(rot); u=Vector((s*math.cos(a),0,math.sin(a))); w=Vector((-u.z*s,0,abs(u.x))); base=P(300+s*(300-x),y,.15)-u*.25
        bend=lambda t:base+u*(ln+.25)*t+w*(.16*math.sin(t*2))+Vector((0,-.35*t*t,0))
        it=chain([bend(t) for t in (0,.35,.7,1)],[.17,.15,.125,.11])
        for k in range(4):
            t=.40+k*.155; h=.36-k*.05
            for d in (1,-1):
                q=bend(t); it+=chain([q,q+w*d*h*.62+u*.05+Vector((0,-.08,0)),q+w*d*h+u*h*.62+Vector((0,-.2,0))],[.115,.105,.095])
        L[f'gill{side}{i+1}']=[balls(it,f'gill{side}{i+1}',gm,.022,7)]
# ---------- face
eyeM=clay('eye','#1c0a20',.22,0,0,coat=.35); white=glow('white','#ffffff',.9); dark=clay('dark','#4f1029',.5,0,.03,coat=0)
L['eyesOpen']=[]
for s in (-1,1):
    c,_=on(300+s*92,252); L['eyesOpen']+=[ball(c+Vector((0,.04,0)),(.265,.17,.305),'eye',eyeM),ball(c+Vector((-.085,-.115,.115)),(.09,.035,.1),'hi',white),ball(c+Vector((.1,-.10,-.125)),(.045,.025,.045),'hi2',white)]
def line(pts,r,name): return balls(chain([on(x,y,.0)[0] for x,y in pts],[r]*len(pts)),name,dark,.014,3)
L['eyesHappy']=[line([(300+s*92+x,y) for x,y in ((-25,260),(-13,246),(0,241),(13,246),(25,260))],.052,'arc') for s in (-1,1)]
L['mouthSmile']=[line([(252,293),(263,305),(277,309),(290,305),(300,299),(310,305),(323,309),(337,305),(348,293)],.043,'smile')]
L['mouthChew']=[line([(262,306),(272,313),(281,315),(291,312),(300,307),(309,312),(319,315),(328,313),(338,306)],.045,'chew')]
def patch(edge,centre,lift,puff,name,mat):
    """A smooth pad on the face: rings shrinking from a closed outline to its centre."""
    bm=bmesh.new(); rings=14; rows=[]
    for i in range(rings):
        k=1-i/rings; rows.append([bm.verts.new(on(centre[0]+(x-centre[0])*k,centre[1]+(y-centre[1])*k,lift+puff*math.sqrt(1-k**4))[0]) for x,y in edge])
    mid=bm.verts.new(on(*centre,lift+puff)[0]); n=len(edge)
    for a,b in zip(rows,rows[1:]):
        for j in range(n): bm.faces.new((a[j],a[(j+1)%n],b[(j+1)%n],b[j]))
    for j in range(n): bm.faces.new((rows[-1][j],rows[-1][(j+1)%n],mid))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return finish(me,name,mat)
top=[(248+104*i/40,289+12*(1-((i-20)/20)**2)) for i in range(41)]
low=[(300+52*math.cos(a),289+66*math.sin(a)**.85) for a in [math.pi*i/60 for i in range(1,60)]]
tongue=[(300+34*math.cos(a),344+(24 if math.sin(a)<0 else 7)*math.sin(a)) for a in [math.tau*i/60 for i in range(60)]]
rim=top+low+[top[0]]
L['mouthOpen']=[patch(top+low,(300,322),.012,0,'open',clay('in','#64142f',.6,0,0,coat=0)),patch(tongue,(300,338),.02,.09,'tongue',clay('tg','#ff8597',.4,.15,.05)),
    balls([(on(x,y,.0)[0],.042) for x,y in rim],'rim',dark,.014,3)]
# ---------- sprout and berry
lf=clay('leaf','#7ecb50',.45,.12)
def leaf(s):
    it=[]
    for k in range(26):
        t=k/25; w=.02+.21*math.sin(math.pi*min(1,t*.93+.05))**.8; c=P(302+s*(64*t),76-46*t+10*math.sin(t*3.1)*-1,-.12*math.sin(t*3))
        it.append((c,(w*.8,.05,w)))
    return balls(it,'leaf',lf,.018,5)
L['sprout']=[balls(chain([P(300,126),P(298,98),P(302,74)],[.075,.06,.055]),'stem',clay('stem','#4f9f45'),.016,3),leaf(-1),leaf(1)]
bc=P(300,320,-1.75)
L['berry']=[ball(bc,(.27,.27,.27),'berry',clay('berry','#6a52d6',.3,.1,.05,coat=.6)),balls([(bc+Vector((.12*math.cos(a),-.05+.09*math.sin(a),.26)),(.10,.07,.035)) for a in [i*math.tau/5 for i in range(5)]],'crown',lf,.014,2)]

# ---------- camera, light, render
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=7.2; cam.location=P(300,300,-20); cam.rotation_euler=(math.pi/2,0,0)
def area(loc,e,size,col):
    d=bpy.data.lights.new('a','AREA'); d.energy=e; d.size=size; d.color=rgb(col)[:3]; o=bpy.data.objects.new('a',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector((0,0,2.8))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
K=float(opt.get('key','760'))
area((-5,-8,9),K,5,'#fff1dc'); area((7,-7,3),K*.26,6,'#dcecff'); area((3,7,8),K*.45,5,'#ffe3ea'); area((0,-5,-5),K*.22,6,'#ffc4cb')
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=rgb('#fff2ee'); bg.inputs[1].default_value=float(opt.get('amb','.55'))
R=S.render; R.engine='CYCLES'; C=S.cycles; C.samples=SPP; C.use_denoising=True; C.device='CPU'
R.film_transparent=True; R.resolution_x=int(700*RES); R.resolution_y=int(720*RES); R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'
S.view_settings.view_transform='Standard'
OCC={'body':['head'],'tail':['body'],'legL':['body'],'legR':['body'],'armL':['head'],'armR':['head']}   # unseen, but they still cast soft shadows
def shot(parts,occ,path):
    head.matrix_world=Matrix.Translation(P(300,238))@Matrix.Scale(.8,4)@Matrix.Translation(-P(300,250)) if 'head' in occ else Matrix.Identity(4)
    for k,obs in L.items():
        for o in obs: o.hide_render=not(k in parts or (k in occ and o.name!='freckle' and not o.name.startswith('freckle'))); o.visible_camera=k in parts
    R.filepath=path; bpy.ops.render.render(write_still=True)
if 'sheet' in opt:
    shot([k for k in L if k not in ('eyesHappy','mouthOpen','mouthChew','berry')],[],W+'/preview_idle.png')
    shot([k for k in L if k not in ('eyesOpen','mouthSmile','mouthChew','berry')],[],W+'/preview_happy.png')
elif 'export' in opt:
    # ---------- reusable model: named parts under joints, tidy .blend and game-ready .glb
    def joint(name,x,y,d,parent=None):
        e=bpy.data.objects.new('joint_'+name,None); e.empty_display_size=.2; S.collection.objects.link(e); e.location=P(x,y,d)
        bpy.context.view_layer.update()
        if parent: e.parent=parent; e.matrix_parent_inverse=parent.matrix_world.inverted()
        return e
    root=joint('root',300,598,0); hd=joint('head',300,380,0,root)
    J={'body':root,'legL':joint('legL',215,545,-.2,root),'legR':joint('legR',385,545,-.2,root),'tail':joint('tail',370,520,.55,root),
       'armL':joint('armL',228,416,-.9,root),'armR':joint('armR',372,416,-.9,root),'sprout':joint('sprout',300,118,0,hd)}
    for i,y in ((1,150),(2,232),(3,318)): J[f'gillL{i}']=joint(f'gillL{i}',150,y,.15,hd); J[f'gillR{i}']=joint(f'gillR{i}',450,y,.15,hd)
    bpy.context.view_layer.update()
    hidden=('eyesHappy','mouthOpen','mouthChew','berry')
    for k,obs in L.items():
        for i,o in enumerate(obs):
            o.name=k if i==0 else f'{k}_{i}'; o.visible_camera=True; o.hide_render=o.hide_viewport=k in hidden
            p=J.get(k,root if k=='berry' else hd); mw=o.matrix_world.copy(); o.parent=p; o.matrix_parent_inverse=p.matrix_world.inverted(); o.matrix_basis=mw
    bpy.context.view_layer.update(); bpy.ops.wm.save_as_mainfile(filepath=W+'/nib.blend')
    # glTF cannot hold the procedural paint, so write it into vertex colours and lighten the meshes
    mats={}
    for k,obs in L.items():
        for o in obs:
            o.hide_viewport=o.hide_render=False
    bpy.context.view_layer.update()
    for k,obs in L.items():
        for o in obs:
            cap=5000 if k in ('head','body') else 1100
            if len(o.data.polygons)>cap:
                m=o.modifiers.new('d','DECIMATE'); m.ratio=cap/len(o.data.polygons)
                dg=bpy.context.evaluated_depsgraph_get(); nm=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg); o.modifiers.clear(); o.data=nm
            old=o.data.materials[0]; base,spots,rough=PAINT[old.name]
            at=o.data.color_attributes.new('Color','FLOAT_COLOR','POINT')
            for v in o.data.vertices:
                c=Vector(rgb(base)[:3]); w=o.matrix_world@v.co
                for sc,r,col,i0,o0 in spots:
                    q=(w-Vector(sc)); d=math.sqrt(sum((q[j]/r[j])**2 for j in range(3))); t=min(1,max(0,(d-i0)/(o0-i0))); c=c.lerp(Vector(rgb(col)[:3]),1-t*t*(3-2*t))
                at.data[v.index].color=(*c,1)
            if rough not in mats:
                m=bpy.data.materials.new(f'clay_{rough}'); m.use_nodes=True; n=m.node_tree.nodes; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=rough
                vc=n.new('ShaderNodeVertexColor'); vc.layer_name='Color'; m.node_tree.links.new(vc.outputs[0],b.inputs['Base Color']); mats[rough]=m
            o.data.materials.clear(); o.data.materials.append(mats[rough])
    bpy.ops.object.select_all(action='DESELECT')
    for o in S.objects:
        if o.type in ('MESH','EMPTY'): o.select_set(True)
    print('triangles',sum(len(p.vertices)-2 for o in S.objects if o.type=='MESH' for p in o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=W+'/nib.glb',export_format='GLB',use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
    # proof: load the .glb into an emptied scene and photograph it
    for o in list(S.objects):
        if o.type in ('MESH','EMPTY'): bpy.data.objects.remove(o,do_unlink=True)
    bpy.ops.import_scene.gltf(filepath=W+'/nib.glb')
    for o in S.objects:
        if o.type=='MESH': o.hide_render=o.name.split('_')[0].split('.')[0] in hidden
    print('imported',len([o for o in S.objects if o.type=='MESH']),'meshes',len([o for o in S.objects if o.type=='EMPTY']),'joints')
    R.filepath=W+'/glb_check.png'; bpy.ops.render.render(write_still=True)
else:
    os.makedirs(W+'/parts',exist_ok=True)
    for k in L:
        if ONLY and k not in ONLY: continue
        shot([k],OCC.get(k,[]),f'{W}/parts/{k}.png'); print(k)
