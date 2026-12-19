"""Linked Nordmann fir boughs. +Y up in the design, +Z along the branch.
Run with Blender --background --factory-startup -P blender/spruce.py.
"""
from math import sin, cos, pi, tau
from mathutils import Vector
from pathlib import Path
import bpy, random, gzip

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
rng = random.Random(261225)
R = rng.uniform
scene = bpy.context.scene
def material(name, col):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*col, 1)
    return m

fir = material('Spruce', (.018,.113,.043))
frost = material('Powder', (.82,.91,1.))
def geometry(name, mat, verts, faces, uv=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
    mesh.update()
    mesh.materials.append(mat)
    if uv:
        layer = mesh.uv_layers.new()
        for loop in mesh.loops:
            layer.data[loop.index].uv = uv[loop.vertex_index]
    else:
        mesh.polygons.foreach_set('use_smooth',[True]*len(faces))
    return mesh

def arc(t):
    return .064*sin(t*pi) - .29*t**1.72 + .118*t**8

def sprays():
    verts, faces, uv = [], [], []
    def frond(base, end, width, turn):
        d = (end-base).normalized()
        right = Vector((0,1,0)).cross(d).normalized()
        wing = (cos(turn)*right+sin(turn)*d.cross(right))*width
        n = len(verts)
        for j in range(3):
            u = j*.5
            center = base.lerp(end,u)
            center.y -= .023*sin(pi*u)
            for s in [-1,1]:
                verts.append(center + s*wing)
                uv.append(((1+s)*.5,u))
            if j:
                a = n+2*j
                faces.append((a-2,a,a+1,a-1))
    for s in [-1,1]:
        for j in range(10):
            t = .064+.078*j+R(-.022,.022)
            a = Vector((0,arc(t),t))
            w = (.154+.125*sin(pi*t))*R(.76,1.16)*(1.-.47*t)
            z = t+.205+R(-.039,.062)
            b = Vector((w*s,arc(z)-R(.015,.119),z))
            frond(a,b,.107,s*.48)
            frond(a,b,.097,-s*.94)
            if j%2:
                frond(a, Vector((w*s*.58,arc(z)+R(.05,.138),z)),.099,-s*.64)
    for i in range(7):
        t = .115*i
        for twist in [0,1.37]:
            frond(Vector((0,arc(t),t)),Vector((0,arc(t+.31)+.038,t+.33)),.102,twist)
    return geometry('Needles',fir,verts,faces,uv)

def drift(name, phase, start, length, width, n=14, m=19):
    # A continuous cap, displaced sideways over the secondary twigs.
    vs, fs = [], []
    for j in range(m+1):
        u=j/m
        t=start+length*(.5-.5*cos(pi*u))
        radius=sin(pi*u)**.76
        for i in range(n):
            a=tau*i/n
            k=phase+t*28+cos(a)*3
            lobe=1+.139*sin(k)+.08*cos(2.1*k)+.067*sin(3*a+9*t)
            x=width*radius*cos(a)*lobe*(1.16-.48*t)+.021*sin(14*t+phase)
            y=arc(t)+.064+radius*(.093*sin(a)*lobe-.049*cos(a)**2+.014*sin(21*t))
            vs.append((x,y,t+.014*radius*sin(5*a+phase)))
            if j:
                b=(j-1)*n+i
                c=(j-1)*n+(i+1)%n
                fs.append((b,c,c+n,b+n))
    return geometry(name,frost,vs,fs)

spray=sprays()
patterns=[('Rime',1.4,.21,.767,.197),('Drift',3.7,.51,.482,.168),('Cornice',5.1,.13,.74,.213)]
snow=[drift(*args) for args in patterns]
# Lower resolution sections follow exactly the same curves as the hero tree.
for name,*params in patterns:
    lod=bpy.data.objects.new('Distant'+name,drift('Distant'+name,*params,7,8))
    scene.collection.objects.link(lod)
    lod.location=(0,0,-1)
    lod.hide_render=True
for row in range(18):
    f = row/18
    count = round(15-9*f)
    for j in range(count):
        angle = tau*(j+R(-.21,.21))/count+row*2.4
        radius = (1.415*(1-f)**.94+.037)*R(.9,1.075)
        height = .868 + f*3.925 + R(-.077,.077)*(1-f)
        roll = R(-.23,.23)
        pitch = R(-.071,.064) - .17*f**4
        parts=[spray]
        if rng.random()<.675:
            parts.append(rng.choice(snow))
        for data in parts:
            ob=bpy.data.objects.new(data.name,data)
            scene.collection.objects.link(ob)
            ob.location=(0,0,height)
            ob.rotation_euler=(pitch,roll,angle)
            ob.scale=(radius*(1.+.71*f),radius,radius*(1+.63*f))
dest=root/'private'/'spruce.glb'
dest.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_apply=False,export_yup=True)
(root/'public'/'spruce.glb.gz').write_bytes(gzip.compress(dest.read_bytes(),mtime=0))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'spruce.blend'),compress=True)
