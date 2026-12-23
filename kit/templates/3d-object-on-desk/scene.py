# usage: scene.py <out_dir> <scale%> <spp> <frame|a-b[:step]> [--empty] ; albedo.png is the desk albedo in screen space
import bpy, sys, math, random, os
import numpy as np
from mathutils import Vector, noise
out,scale,spp,fr=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; EMPTY='--empty' in sys.argv
here=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; D=bpy.data
S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=10; c.transmission_bounces=8; c.transparent_max_bounces=10
c.diffuse_bounces=3; c.glossy_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4; c.blur_glossy=.5
S.render.use_persistent_data=True
S.view_settings.view_transform='Standard'; S.render.resolution_x=1080; S.render.resolution_y=1920; S.render.resolution_percentage=scale
S.render.fps=30; S.frame_end=240
r=S.render; r.image_settings.file_format='PNG'; r.image_settings.color_depth='16'; r.image_settings.color_mode='RGB'; r.image_settings.compression=15
X0,X1,Y0,Y1=180,1010,1130,1920          # crop, px from top-left
r.use_border=True; r.use_crop_to_border=True
r.border_min_x=X0/1080; r.border_max_x=X1/1080; r.border_min_y=1-Y1/1920; r.border_max_y=1-Y0/1920
def link(o): S.collection.objects.link(o); return o
def mesh(n,v,f): m=D.meshes.new(n); m.from_pydata(v,[],f); m.update(); return link(D.objects.new(n,m))
def mat(n):
    m=D.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); return m,t,o
# camera matched to the photo: 39 cm above the desk, 6 deg down (1 unit = 10 cm)
cam=link(D.objects.new('cam',D.cameras.new('cam'))); cam.location=(0,0,3.87); cam.rotation_euler=(math.radians(84),0,0)
cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=36; cam.data.lens=1495/1920*36; S.camera=cam
def tex(t,path):
    n=t.nodes.new('ShaderNodeTexImage'); n.image=D.images.load(os.path.join(here,path)); n.extension='EXTEND'
    co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Window'],n.inputs['Vector']); return n
BACK=10.45
desk=mesh('desk',[(-9,4.0,0),(9,4.0,0),(9,BACK,0),(-9,BACK,0)],[(0,1,2,3)])
m,t,o=mat('desk'); p=t.nodes.new('ShaderNodeBsdfPrincipled'); i=tex(t,'albedo.png'); t.links.new(i.outputs[0],p.inputs['Base Color'])
p.inputs['Roughness'].default_value=.32; p.inputs['Specular IOR Level'].default_value=.35; t.links.new(p.outputs[0],o.inputs[0]); desk.data.materials.append(m)
back=mesh('back',[(-14,BACK,0),(14,BACK,0),(14,BACK,14),(-14,BACK,14)],[(0,1,2,3)])
m,t,o=mat('back'); e=t.nodes.new('ShaderNodeEmission'); i=tex(t,'photo.jpg'); t.links.new(i.outputs[0],e.inputs[0]); t.links.new(e.outputs[0],o.inputs[0]); back.data.materials.append(m)
def area(n,loc,look,size,power,col=(1,1,1)):
    l=D.lights.new(n,'AREA'); l.size=size; l.energy=power; l.color=col; ob=link(D.objects.new(n,l)); ob.location=loc
    ob.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); ob.visible_camera=False; return ob
area('key',(-7.2,4.2,4.6),(0,6.4,.4),1.3,360,(1,.95,.88))
area('rim',(4.5,10.0,6.5),(0,6.4,1.2),1.2,110,(.92,1,.97))
w=D.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.95,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.10
if not EMPTY:
    root=link(D.objects.new('root',None)); root.location=(0,6.35,0)
    W,H,Dp=.93,1.50,.80                    # half-width, water height, half-depth
    # water: slightly bevelled block
    bpy.ops.mesh.primitive_cube_add(size=1); wat=bpy.context.object; wat.name='water'; wat.scale=(2*W,2*Dp,H); wat.location=(0,0,H/2+.004)
    bpy.ops.object.transform_apply(location=False,scale=True); wat.parent=root
    b=wat.modifiers.new('b','BEVEL'); b.width=.018; b.segments=3
    for q in wat.data.polygons: q.use_smooth=True
    m,t,o=mat('water'); g=t.nodes.new('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value=1.33; g.inputs['Roughness'].default_value=0
    tr=t.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.62,.78,.72,1); lp=t.nodes.new('ShaderNodeLightPath'); mx=t.nodes.new('ShaderNodeMixShader')
    t.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]); t.links.new(g.outputs[0],mx.inputs[1]); t.links.new(tr.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],o.inputs[0])
    nz=t.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=2.2; nz.noise_dimensions='4D'; co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],nz.inputs['Vector'])
    nz.inputs['W'].default_value=0; nz.inputs['W'].keyframe_insert('default_value',frame=0); nz.inputs['W'].default_value=2.4; nz.inputs['W'].keyframe_insert('default_value',frame=240)
    ge=t.nodes.new('ShaderNodeNewGeometry'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(co.outputs['Object'],sx.inputs[0])
    st=t.nodes.new('ShaderNodeMath'); st.operation='GREATER_THAN'; st.inputs[1].default_value=H*.45; t.links.new(sx.outputs[2],st.inputs[0])
    bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Distance'].default_value=.03; t.links.new(st.outputs[0],bu.inputs['Strength']); t.links.new(nz.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],g.inputs['Normal'])
    ab=t.nodes.new('ShaderNodeVolumeAbsorption'); ab.inputs['Color'].default_value=(.10,.42,.34,1); t.links.new(ab.outputs[0],o.inputs['Volume'])
    dn=ab.inputs['Density']
    for f,v in((0,3.6),(104,3.6),(140,.42)): dn.default_value=v; dn.keyframe_insert('default_value',frame=f)
    wat.data.materials.append(m)
    # iceberg: faceted by random planes, then ridged noise
    random.seed(11); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7,radius=1); ice=bpy.context.object; ice.name='ice'
    def planes(n,lo,hi,zb):
        L=[]
        for _ in range(n):
            a=random.uniform(0,2*math.pi); z=random.uniform(*zb); q=math.sqrt(1-z*z); L.append((Vector((q*math.cos(a),q*math.sin(a),z)),random.uniform(lo,hi)))
        return L
    P=planes(24,.74,1.0,(-.95,.2))+planes(6,.62,.95,(.2,.55))+planes(3,.66,.85,(.6,.95))
    for v in ice.data.vertices:
        d=v.co.normalized(); s=0
        for n,h in P:
            k=n.dot(d)
            if k>0: s+=(k/h)**70
        rr=s**(-1/70); q=d*rr
        rid=1-abs(noise.noise(q*2.1+Vector((3,1,7)))); q+=d*(.20*(rid-.75)+.06*noise.fractal(q*5,1,2.1,5)+.012*noise.fractal(q*19,1,2.1,3))
        x,y,z=q
        if z>0: sh=.16*z; x=x*(1-.12*min(z,1))+sh; y*=1-.12*min(z,1)
        v.co=(x*.60,y*.56,(z*.66 if z>0 else z*1.05))
    zs=[v.co.z for v in ice.data.vertices]; rm=max(math.hypot(v.co.x,v.co.y) for v in ice.data.vertices); print('ice z',min(zs),max(zs),'r',rm)
    ice.location=(0,0,H-.09); ice.parent=root
    for q in ice.data.polygons: q.use_smooth=True
    m,t,o=mat('ice'); p=t.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value=(.86,.93,.94,1); p.inputs['Roughness'].default_value=.28; p.inputs['IOR'].default_value=1.31
    p.inputs['Subsurface Weight'].default_value=.55; p.inputs['Subsurface Radius'].default_value=(.6,1,1.1); p.inputs['Subsurface Scale'].default_value=.16
    n1=t.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=9; n1.inputs['Detail'].default_value=9; co=t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'],n1.inputs['Vector'])
    bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.5; bu.inputs['Distance'].default_value=.04; t.links.new(n1.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],p.inputs['Normal'])
    t.links.new(p.outputs[0],o.inputs[0]); ice.data.materials.append(m)
    for f,a in((0,-14),(240,40)): ice.rotation_euler[2]=math.radians(a); ice.keyframe_insert('rotation_euler',index=2,frame=f)
    for fc in ice.animation_data.action.fcurves:
        for k in fc.keyframe_points: k.interpolation='LINEAR'
    # yellow waterline (#FFC400)
    cu=D.curves.new('line','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.008; sp=cu.splines.new('POLY'); sp.points.add(3); sp.use_cyclic_u=True; e_=.006
    for k,(x,y) in enumerate(((-W-e_,-Dp-e_),(W+e_,-Dp-e_),(W+e_,Dp+e_),(-W-e_,Dp+e_))): sp.points[k].co=(x,y,H,1)
    ln=link(D.objects.new('line',cu)); ln.parent=root
    m,t,o=mat('line'); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,.552,0,1); e.inputs[1].default_value=1.6; t.links.new(e.outputs[0],o.inputs[0]); cu.materials.append(m)
    # light that reveals the hidden part
    for n,x,y,z,tz in(('u1',-.75,-.55,.10,.9),('u2',.75,-.55,.10,.9)):
        l=area(n,(x,6.35+y,z),(0,6.35,tz),.25,0,(.93,1,.98)); l.visible_glossy=False; l.visible_transmission=False
        for f,v in((0,0),(104,0),(140,9)): l.data.energy=v; l.data.keyframe_insert('energy',frame=f)
    # entrance: rises out of the desk, frames 12-36, expo-like
    for f in range(0,37):
        u=max(0,min(1,(f-12)/24)); k=1 if u>=1 else 1-2**(-9*u); k=max(k,.001); root.scale=(.86+.14*k,.86+.14*k,k); root.keyframe_insert('scale',frame=f)
if '--mask' in sys.argv:
    c.samples=16; c.use_denoising=False; c.max_bounces=0
    def em(v):
        m,t,o=mat('em'); e=t.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value=v; t.links.new(e.outputs[0],o.inputs[0]); return m
    A,B=em(1),em(0)
    for ob in D.objects:
        if ob.type in('MESH','CURVE'): ob.data.materials.clear(); ob.data.materials.append(B if ob.name in('desk','back') else A)
    w.node_tree.nodes['Background'].inputs[1].default_value=0; S.view_settings.view_transform='Raw'
a,_,z=fr.partition('-'); z,_,st=z.partition(':'); L=range(int(a),int(z or a)+1,int(st or 1))
os.makedirs(out,exist_ok=True)
import time
for f in L:
    fp=f'{out}/{f:04d}.png'
    if os.path.exists(fp): continue
    S.frame_set(f); r.filepath=os.path.abspath(fp); t0=time.time(); bpy.ops.render.render(write_still=True); print('FRAME',f,round(time.time()-t0,1),flush=True)
