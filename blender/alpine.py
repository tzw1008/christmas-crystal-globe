"""A timber and fieldstone inn, with a sculpted continuous snowfield.
The house uses a local origin so the whole structure can be picked in Three.
"""
from math import pi, tau, cos, sin, atan2, hypot, sqrt, exp
from random import Random
from mathutils import Vector

def village(b):
    rng = Random(25122026)
    R = rng.uniform
    box, limb, egg, spin = b.box, b.limb, b.egg, b.spin
    b.colors.update(Stucco='d4ad8c', Field='f3f6ff', Glass='ffbe66',
                    Sash='582e20', Tint='cb6935', Melt='cadbf2', Cedar='734027')
    b.part = 'Chalet'
    def rock():
        return 'Slate'+str(rng.randrange(6))

    def curved_beam(mat, path, radius, depth, n=32):
        # Sweep square timbers along an arch with end-grain caps.
        vertices, faces = [], []
        for i in range(n+1):
            t=i/n
            p=Vector(path(t))
            normal=Vector(path(t+.001))-Vector(path(t-.001))
            x,y,_=normal.normalized()
            for s,r in [(-1,-1),(1,-1),(1,1),(-1,1)]:
                vertices.append(p+Vector((-y*s*radius,x*s*radius,r*depth)))
            if i:
                for j in range(4):
                    a=4*(i-1)+j
                    c=4*(i-1)+(j+1)%4
                    faces.append((a,c,c+4,a+4))
        b.put(mat,vertices,faces,.006)

    def snow_roll(path,w,h,n=29):
        # Curved snow brows include a darker rolled-over underside.
        seed=R(0,tau)
        def section(a,u):
            x,y,z=path(u)
            k=min(1,u*10,(1-u)*10)**.5
            ripple=.88+.104*sin(17*u+seed)+.08*cos(52*u+2*a)+.053*sin(93*u-a)
            return x,y+h*k*ripple*cos(a),z+w*k*ripple*sin(a)
        b.grid('Snow',section,10,n)

    def gable(w, y, rise, z0, z1, over, trim, small=False):
        points=[(-w,y),(w,y),(0,y+rise)]
        b.put('Stucco',[(x,h,z) for z in [z0,z1] for x,h in points],
              [(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)])
        slope=atan2(rise,w)
        length=hypot(w,rise)
        top=y+rise
        front=z1+over
        for s in [-1,1]:
            # Deep carpenter's eaves, carved fascia, braces and exposed rafters.
            rot=(0,0,-s*slope)
            mid=(z0+z1)/2
            box('Walnut',(s*w*.5,y+rise*.5,mid),(length+trim*1.76,.125,z1-z0+2*over),.014,rot)
            box('Cedar',(s*w*.5,y+rise*.5-.038,front),(length+trim*2,.169,.148),.014,rot)
            box('Honey',(s*w*.5,y+rise*.5-.087,front+.077),(length+trim*2,.021,.022),.004,rot)
            for i in range(5 if small else 10):
                z=z0+(z1-z0)*i/(4 if small else 9)
                box('Walnut',(s*w,y-.132,z),(.489,.11,.086),.009,rot)
            for i in range(8 if small else 16):
                u=(i+.3)/(8 if small else 16)
                x=s*u*w
                yy=top-u*rise-.159
                egg('Light',(x,yy,front+.061),(.019,.027,.019),n=6)
                if not small and i%3==0:
                    egg('Brass',(x,yy+.075,front+.08),(.021,)*3,n=6)
            # One continuous snow mantle per slope, thickening at the drip edges.
            nx,nz=(16,9) if small else (34,33)
            vs,fs=[],[]
            for i in range(nx+1):
                u=i/nx
                x=(w+trim*cos(slope)+.039)*u
                for j in range(nz+1):
                    v=j/nz
                    z=z0-over+v*(z1-z0+over*2)
                    wave=.027*cos(x*5+z*3)+.012*sin(18*x+z*7)+.009*sin(10*x-18*z)
                    h=top-rise/w*(sqrt(x*x+.013)-.022)+(.197 if small else .272)+wave
                    vs.append((s*x,h,z))
                    if i*j:
                        a=(i-1)*(nz+1)+j-1
                        face=(a,a+1,a+nz+2,a+nz+1)
                        fs.append(face if s==1 else face[::-1])
            b.put('Snow',vs,fs,0,True)
            # Close the turned-under ends of the mantle, including triangular
            # gaps between the broad snow surface and the rafter tails.
            for side in [0,nz]:
                line=[vs[i*(nz+1)+side] for i in range(nx+1)]
                lower=[(x,yy-.139,z) for x,yy,z in line]
                b.put('Snow',line+lower,[(i,i+1,i+nx+2,i+nx+1) for i in range(nx)],0,True)
            def edge(t):
                d=t*(w+trim*cos(slope)+.067)
                return s*d,top-rise*d/w+(.133 if small else .164)+.024*sin(d*9)+.014*sin(d*22),front+.032
            snow_roll(edge,.123 if small else .158,.139 if small else .189,43)
            for j in range(9 if small else 30):
                x,yy,z=edge(R(.047,.976))
                r=R(.009,.024)
                spin('Melt',(x,yy-.104,z+.082),[(-R(.134,.343),.001),(-.107,r*.61),(-.056,r),(.06,r*1.6)],6)
            # Rounded side accumulation along the ends of the rafters.
            for j in range(19):
                z=z0-over+(z1-z0+2*over)*j/18
                egg('Snow',(s*(w+trim*cos(slope)),y-rise/w*trim*cos(slope)+.162,z),
                    (.095,R(.117,.188),.183),rot,n=8)
        b.grid('Snow',lambda a,u:(.143*sin(a),top+(.136 if small else .207)+.072*cos(a)+.009*sin(u*21),z0-over+(z1-z0+2*over)*u),12,24)
        snow_roll(lambda t:((t-.5)*.42,top+.114,front+.039),.15,.13,12)

    def window(x,y,z,w,h,ang=0):
        old=b.parent
        b.parent=old@b.moved((x,y,z),(0,ang,0))
        box('Sash',(0,0,.016),(w+.155,h+.118,.086),.012)
        box('Glass',(0,0,.065),(w,h,.017))
        for s in [-1,1]:
            box('Honey',(s*(w/2+.032),0,.104),(.055,h+.124,.103),.009)
            box('Oak',(0,s*(h/2+.034),.119),(w+.204,.076,.154),.009)
            # Cut velvet curtains inside the glazing.
            b.put('Tint',[(s*w*.5,h*.5,.078),(s*w*.19,h*.5,.078),(s*w*.47,-h*.08,.078),
                          (s*w*.37,-h*.5,.078),(s*w*.5,-h*.5,.078)],[(0,1,2),(0,2,4),(2,3,4)])
            for d in [-1,1]:
                egg('Brass',(s*(w*.5+.028),d*h*.365,.158),(.011,)*3,n=6)
        box('Cedar',(0,0,.097),(.039,h,.047),.005)
        box('Cedar',(0,h*.091,.097),(w,.037,.049),.005)
        box('Sash',(0,-h*.55,.117),(w+.239,.078,.201),.01)
        for i in range(3):
            x=(i-1.28)*w*.245
            height=R(.081,.177)
            spin('Tint',(x,-h/2,.088),[(0,.024),(height,.022)],8)
            egg('Light',(x,-h/2+height+.02,.089),(.012,.025,.012),n=6)
        snow_roll(lambda t:((t-.5)*(w+.287),-h*.5+.015,.176),.093,.063,18)
        snow_roll(lambda t:((t-.5)*(w+.242),h*.5+.071,.136),.082,.055,16)
        b.parent=old

    # Recessed bays left and right of the entrance and a full-depth side wing.
    box('Stucco',(0,1.014,-.225),(3.54,2.048,2.93),.024)
    gable(1.806,2.005,1.529,-1.703,1.25,.311,.241)
    for s in [-1,1]:
        box('Walnut',(s*1.724,1.01,1.267),(.128,2,.151),.009)
        box('Walnut',(s*.61,1.095,1.278),(.093,1.856,.115),.01)
        for i in range(4):
            box('Walnut',(s*1.786,1.02,1.134-i*.88),(.107,1.95,.128),.009)
        for z in [-1.107,-.006,.804]:
            window(s*1.77,1.123,z,.522,.782,s*pi/2)
        window(s*1.178,1.133,1.251,.646,.831)
        limb('Walnut',(s*.598,2.007,1.296),(s*1.12,2.485,1.296),.063,.054,8)
        for i in range(3):
            box('Oak',(s*(1.48-.178*i),2.134+.159*i,1.341),(.296,.076,.146),.005,(0,0,-s*.702))
        for j in range(4):
            for k in range(9):
                box(rock(),(s*1.746,.052+j*.124,1.13-k*.329),(.164,.123,.321),.012,j=.009)
            for k in range(4):
                box(rock(),(s*(.689+k*.306),.058+j*.124,1.308),(.302,.126,.211),.014,j=.008)
        for k in range(7):
            box(rock(),(s*1.727,.572+.183*k,1.238),(.203,.176,.229),.014,j=.013)
        for x in [.413,.962]:
            box('Walnut',(s*x,2.04+(1.412-.84*x)*.5,1.275),(.074,1.412-.84*x,.099),.007)
    box('Walnut',(0,2.021,1.31),(3.671,.154,.146),.014)
    window(0,2.67,1.258,.562,.631)
    window(0,2.67,-1.707,.562,.631,pi)
    # A projecting dormer cuts across the broad left slope.
    b.parent=b.moved((-1.221,2.586,-.463),(0,-pi/2,0))
    box('Stucco',(0,0,0),(.924,.741,.634),.01)
    gable(.47,.354,.454,-.45,.35,.106,.086,True)
    window(0,.053,.329,.43,.409)
    b.parent=b.I
    # Segmented voussoirs form an arch. The door pivots separately at the jamb.
    for s in [-1,1]:
        for j in range(7):
            box(rock(),(s*.511,.396+j*.142,1.406),(.167,.145,.271),.013,j=.006)
    for i in range(15):
        a=(i+.5)*pi/15
        box(rock(),(.509*cos(a),1.328+.509*sin(a),1.407),(.181,.11,.271),.012,(0,0,a),.005)
    curved_beam('Cedar',lambda u:(.418*cos(u*pi),1.322+.418*sin(pi*u),1.539),.034,.043)
    for s in [-1,1]:
        box('Cedar',(s*.419,.821,1.54),(.063,1.046,.092),.008)
        spin('Walnut',(s*.592,.292,1.788),[(0,.101),(.44,.097),(.463,.113),(.516,.095),(.601,.074),
              (1.043,.067),(1.162,.088),(1.22,.096),(1.252,.116),(1.283,.085),(1.54,.078)],12)
        for y in [.796,1.48]: b.cyl('Brass',(s*.592,y,1.788),.097,.027,12)
        for i in range(4):
            box(rock(),(s*.592,.367+i*.11,1.791),(.221,.106,.227),.011,j=.006)
        curved_beam('Oak',lambda u:(s*(.585-.424*u*u),1.36+.529*(2*u-u*u),1.796),.043,.053,14)
    gable(.675,1.863,.382,1.251,1.832,.164,.138,True)
    for j in range(3):
        z=2.024-j*.176
        box(rock(),(0,j*.105+.039,z),(1.61-.104*j,.145,.453),.018,j=.005)
        snow_roll(lambda t:((t-.5)*(1.59-.104*j),j*.105+.114+.012*cos(t*18),z+.16),.103,.039)
    for side in [-1,1]:
        x=side*.735
        for y in [1.167,1.483]:
            box('Iron',(x,y,1.568),(.174,.034,.167),.004)
        for s in [-1,1]:
            limb('Brass',(x+s*.071,1.167,1.661),(x+s*.079,1.481,1.661),.008,.008)
        egg('Light',(x,1.326,1.58),(.062,.122,.064),n=10)
        spin('Iron',(x,1.497,1.57),[(0,.136),(.072,.032),(.095,.041)],4,(0,pi/4,0))
    # Two stacks, rough sandstone, soot-dark openings and snow collars.
    for x,y,z in [(.976,4.19,-.786),(-.699,4.096,-1.142)]:
        box('Hearth',(x,y-.594,z),(.363,1.155,.388),.014)
        for j in range(8):
            for k in [-1,1]:
                box(rock(),(x+k*.104,y-.108-.126*j,z+.184),(.207,.126,.069),.011,j=.008)
                box(rock(),(x-.188,y-.108-.126*j,z+k*.103),(.06,.126,.212),.012,j=.007)
        box('Hearth',(x,y-.062,z),(.52,.122,.544),.018)
        for j in range(12):
            a=tau*j/12
            egg('Snow',(x+.219*sin(a),y,z+.219*cos(a)),(.118,R(.041,.088),.119),n=8)
    for j in range(10):
        x=-1.698+(j%4)*.181
        y=.128+j//4*.173
        limb('Bark',(x,y,1.408),(x,y,1.944),.095,.089,10)
        spin('Honey',(x,y,1.948),[(0,.077),(.011,.078),(.011,0)],12,(pi/2,0,0))
        spin('Oak',(x,y,1.961),[(0,.028),(.001,.028),(.001,0)],10,(pi/2,0,0))
        if j>5: egg('Snow',(x,y+.072,1.697),(.127,.062,.255),n=8)

    # A single field with a sinuous trodden path, real footprints and an eroded shoreline.
    b.part='Terrain'
    def smooth(a,b,x):
        u=min(1,max(0,(x-a)/(b-a)))
        return u*u*(3-2*u)
    def path(z):
        return -1.19+.869*sin(.816*z-.207)
    def height(x,z):
        d=hypot((x-2.151)/1.919,(z-3.677)/1.233)
        edge=d+.046*sin(7*x+z)+.025*sin(5*z+13*x)+.029*cos(16*z)
        if edge<.82: return -.139
        r=hypot(x,z)
        und=.064*sin(2.3*x-z)*cos(3.1*z+x)+.058*cos(4.1*x+1.84*z)+.035*sin(6*z-3*x)
        und+=.014*cos(14*x+2*z)*sin(13*z-x)+.012*sin(20*x+12*z)+R(-.014,.014)
        pathDist=abs(x-path(z))
        road=smooth(.217,.665,pathDist)
        h=.022+und*(.292+.758*road)+road*(.059+.038*cos(3*x+z))
        h+=.026*exp(-((pathDist-.536)/.201)**2)
        h+=smooth(4.27,8.73,r)*(.463+.29*sin(x*1.84+z*.963)+und)
        h+=.134*exp(-((x+2.5)**2/.983+(z-.84)**2/.173))
        h*=.16+.84*smooth(.234,1.03,hypot(x+1.712,z-2.646))
        h*=.12+.88*smooth(.57,1.297,hypot((x-1.38)*.683,(z-1.68)*1.29))
        for j in range(13):
            p=.643+j*.266
            dz=z-p
            if abs(dz)>.25: continue
            dx=x-path(z)-.102*(-1)**j
            k=(dx/.074)**2+(dz/.138)**2
            h+=.021*exp(-((k-1.4)/.89)**2)-.082*exp(-k*k)
        h+=.154*exp(-((edge-1.052)/.138)**2)
        return -.121+(h+.121)*smooth(.829,.98,edge)
    # Most vertices are reserved for the first six metres around the visitor.
    xs=[-26,-15,-11,-9,-8,-7.5,-7]+[i*.056 for i in range(-117,118)]+[7,7.5,8,9,11,15,26]
    zs=[-26,-17,-12,-9,-8,-7,-6,-5.5]+[i*.052 for i in range(-94,125)]+[7,8,11,17,26]
    vs=[];fs=[]
    for j,z in enumerate(zs):
        for i,x in enumerate(xs):
            vs.append((x,round(height(x,z),4),z))
            if i*j:
                d=len(vs)-1;a=d-1-len(xs)
                fs.append((a,d-1,d,a+1))
    b.put('Field',vs,fs,0,True)
    b.part='Bank'
    for x,z,r in [(3.6,2.841,.319),(3.772,2.941,.201),(.51,3.12,.186),(.339,3.242,.134),
                  (4.021,3.21,.21),(-3.73,1.183,.221),(3.156,2.56,.126),(-2.719,3.255,.199)]:
        egg(rock(),(x,.064,z),(r,r*.82,r*.97),(0,R(0,pi),.121),10,.74)
        egg('Snow',(x,.094+.521*r,z),(r*.924,.43*r,r*.872),(.114,0,-.136),12,.81)

    # Lanterns half buried in the powder under the lower branches.
    for x,y,z in [(.36,.078,1.672),(1.653,.043,2.098),(2.636,.087,1.544)]:
        box('Iron',(x,y,z),(.155,.023,.155),.005)
        spin('Brass',(x,y+.231,z),[(0,.136),(.017,.139),(.095,.028),(.119,.029)],4,(0,pi/4,0))
        for s in [-1,1]:
            for d in [-1,1]:
                limb('Iron',(x+s*.069,y,z+d*.069),(x+s*.079,y+.235,z+d*.079),.008,.008)
        egg('Light',(x,y+.119,z),(.044,.097,.044),n=10)
    # Build each door stave to the curvature of the reveal. The web scene
    # attaches this independent set to the hinge without moving the lintel.
    b.part='Portal'
    for i in range(-5,6):
        x=i*.0725
        h=1.32+sqrt(.402**2-x*x)
        box('Oak',(x,(h+.285)/2,1.505),(.0715,h-.285,.076),.006)
        for y in [.391,1.196]:
            egg('Iron',(x,y,1.548),(.008,)*3,n=6)
    for y in [.571,1.315]:
        box('Iron',(-.273,y,1.555),(.25,.034,.017),.005)
        for x in [-.351,-.273,-.184]:
            egg('Brass',(x,y,1.572),(.012,)*3,n=6)
    box('Iron',(.294,.888,1.56),(.066,.174,.021),.009)
    egg('Brass',(.291,.917,1.603),(.044,)*3,n=14)
    # Two low lanterns in the snow, casting light onto the steps.
    b.part='Chalet'
    for side in [-1,1]:
        x=side*.921
        z=1.996
        for y in [.213,.472]:
            box('Iron',(x,y,z),(.193,.023,.193),.006)
        for s in [-1,1]:
            for k in [-1,1]:
                limb('Brass',(x+s*.087,.215,z+k*.087),(x+s*.087,.478,z+k*.087),.009,.009)
        spin('Iron',(x,.477,z),[(0,.158),(.082,.047),(.092,.051)],4,(0,pi/4,0))
        egg('Light',(x,.336,z),(.053,.113,.053),n=8)
        snow_roll(lambda t:(side*(.561+1.125*t),2.085,1.394),.089,.061,24)
        for i in range(9):
            x=side*(.871+.076*i)
            limb('Pine',(x,.616,1.423),(x+.101,.643+R(.011,.09),1.556),.036,.006)
            egg('Berry',(x,.644,1.55),(.024,)*3,n=6)
    # Subtle snowy ledges on exposed sections of the truss.
    snow_roll(lambda t:(.861*(t-.5),2.333,1.414),.074,.056,21)

    b.part='Pedestal'
    b.parent=b.moved((0,0,0),(0,.685,0))@b.moved((0,-.446,6.461),(0,0,-.116))
    b.colors['Silk']='841029'
    for s in [-1,1]:
        for loop in [True,False]:
            def ribbon(u,v):
                a=tau*u
                if loop:
                    x=.136+.895*(1-cos(a))
                    y=.229*(1-cos(a)) + v*(.383+.588*(1-cos(a)))
                    z=.085+.458*sin(a)+.141*cos(7*v+1.9*sin(a))-.11*v*v+.172*v*cos(a)
                    return s*x,y,z
                return (s*(.127+.782*u+.67*v+.086*sin(7*u)),
                        u*(-2.09+.654*abs(v))-.031,
                        .094+.608*u+.22*sin(5.04*u)+.114*cos(6*v+u*3))
            n=52 if loop else 26
            k=18
            vs=[ribbon(j/n,i/k-.5) for j in range(n+1) for i in range(k+1)]
            fs=[]
            for j in range(n):
                for i in range(k):
                    a=j*(k+1)+i
                    fs.append((a,a+1,a+k+2,a+k+1))
            b.put('Silk',vs,fs,0,True)
            for v in [-.479,.479]:
                for j in range(n):
                    limb('Brass',ribbon(j/n,v),ribbon((j+1)/n,v),.012,.012,5)
    egg('Silk',(0,0,.178),(.444,.374,.427),n=24,e=.73)
    spin('Brass',(0,0,.205),[(-.226,.423),(-.206,.462),(-.173,.428),(.176,.428),(.201,.461),(.222,.419)],36,(0,0,pi/2))
    b.parent=b.I


def stage(b):
    """Set a useful camera, lighting and inspection view in the native file."""
    bpy=b.bpy
    scene=bpy.context.scene
    def aim(ob,point):
        ob.rotation_euler=(Vector(point)-ob.location).to_track_quat('-Z','Y').to_euler()
    def light(name,pos,color,power,size,kind='POINT'):
        data=bpy.data.lights.new(name,kind)
        data.color=color
        data.energy=power
        if kind=='AREA': data.size=size
        else: data.shadow_soft_size=size
        ob=bpy.data.objects.new(name,data)
        scene.collection.objects.link(ob)
        ob.location=pos
        aim(ob,(-2,1.4,1))
    scene.world=bpy.data.worlds.new('Blue hour')
    scene.world.color=(.047,.077,.166)
    light('Winter sky',(-5,3,9),(.43,.56,1),1254,6,'AREA')
    light('Snow bounce',(1,-4,4),(.72,.82,1),422,5,'AREA')
    light('Porch',(-1.28,-.156,1.43),(1,.46,.169),45,.474)
    light('Snow path',(-3,-2,1.4),(1,.59,.214),48,.31)
    light('Gable',(-1.35,.255,2.543),(1,.486,.22),22,.31)
    cam=bpy.data.cameras.new('Chalet portrait')
    camera=bpy.data.objects.new('Chalet portrait',cam)
    scene.collection.objects.link(camera)
    camera.location=(-3.547,-7.083,2.079)
    aim(camera,(-2.219,1.091,1.833))
    cam.lens=40
    scene.camera=camera
    scene.render.engine='CYCLES'
    scene.cycles.samples=12
    scene.cycles.use_denoising=True
    scene.render.resolution_percentage=100
    scene.render.resolution_x=1056
    scene.render.resolution_y=742
    scene.render.filepath='//../private/chalet-cycles.png'
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active
                space.region_3d.view_perspective='CAMERA'
                space.overlay.show_overlays=False
                space.shading.color_type='MATERIAL'
                space.shading.show_cavity=True
