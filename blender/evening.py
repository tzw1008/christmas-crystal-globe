"""Fireside keepsakes. Shared coordinates with build.py, y up."""
from math import cos, sin, pi, tau

def dress(b):
    box, limb, egg, grid, spin = b.box, b.limb, b.egg, b.grid, b.spin
    b.colors.update(Damask='a31326', Biscuit='d78738', Icing='fff1d8', Crystal='effaff', Willow='c78b50')
    b.part='Hearth'
    def flake(x,y,z,r,mat):
        for k in range(6):
            a=k*pi/3
            def pt(u,v=0):
                return x+r*(u*sin(a)+v*cos(a)),y+r*(u*cos(a)-v*sin(a)),z
            limb(mat,pt(0),pt(1),r*.064,r*.042,5)
            for side in [-1,1]:
                limb(mat,pt(.52),pt(.82,side*.22),r*.046,r*.033,5)
    # Stocking embroidery and silk loops on the wreath.
    for side in [-1,1]:
        x=side*1.232
        flake(x,1.62,-3.049,.098,'Lace')
        for k in range(9):
            a=(k-4)*.27
            for y in [1.726,1.502]:
                egg('Linen',(x+.118*sin(a),y+.01*cos(k*pi),-3.18+.124*cos(a)),(.012,.009,.009),n=6)
        x=side*1.34
        for i in [-1,1]:
            for j in [-1,1]:
                limb('Iron',(x+.118*i,2.084,-3.535+.118*j),(x+.118*i,2.569,-3.535+.118*j),.012,.012)
        box('Iron',(x,2.566,-3.535),(.284,.03,.284),.007)
        spin('Iron',(x,2.58,-3.535),[(0,.218),(.098,.071),(.121,.089),(.132,0)],4,(0,pi/4,0))
        egg('Brass',(x,2.733,-3.535),(.03,)*3)
        def silk(a,t):
            d=.032+.075*sin(pi*t*.7)
            return side*(.012+.201*t),3.74+d*cos(a)+t*.032,-3.29+sin(a)*.062*sin(pi*t)
        grid('Velvet',silk,20,10)
        def tail(a,t):
            u=a/tau
            return side*(.035+.112*t+.073*(u-.5)),3.74-t*(.294+.076*abs(u-.5)*2),-3.34+.032*sin(t*5)+.012*cos(7*u)
        grid('Damask',tail,12,12,closed=False)
    egg('Berry',(0,3.742,-3.223),(.058,.067,.041),n=14,e=.66)

    # Damask runner bends over the front edge. The motif sits on the folds.
    b.part='Tea'
    b.parent=b.moved((-.394,0,.39))
    def cloth(a,t):
        u=a/tau
        theta=min(1,max(0,(t-.55)*10))*pi/2
        z=-.45+min(.55,t)*2.205+.06*sin(theta)
        y=.627-.06*(1-cos(theta))-max(0,t-.65)*1.09
        ripple=.006*sin(u*32+t)+.004*cos(u*51-t*3)
        return -.536+.51*(u-.5),y+cos(theta)*ripple,z+sin(theta)*ripple
    grid('Damask',cloth,56,40,closed=False)
    for j in range(35):
        x,y,z=cloth(j*tau/35,1)
        limb('Lace',(x,y,z),(x+.006*sin(j),y-.048-.009*sin(j),z+.003),.006,.004)
    flake(-.54,.381,.837,.133,'Lace')
    for s in [-1,1]:
        flake(-.54+s*.181,.24,.834,.043,'Lace')
        limb('Lace',(-.54+s*.22,.194,.837),(-.54+s*.22,.566,.837),.004,.004)
    for k in range(22):
        a=tau*k/22
        x=-.55+.192*cos(a)
        z=-.036+.098*sin(a)
        b.foliage((x,.664,z),.065,7)
        if k%3==0:egg('Berry',(x,.688,z+.017),(.022,)*3,n=8)
    # Iced ginger biscuits, chocolate pieces and a gilt-edged porcelain dish.
    spin('White',(.191,.621,.569),[(0,0),(.004,.178),(.029,.232),(.042,.23),(.017,.153),(.017,0)],32)
    for i in range(6):
        a=tau*i/6
        x,z=.191+.122*sin(a),.569+.122*cos(a)
        egg('Biscuit',(x,.668,z),(.071,.025,.072),(.09,0,.11),14,.73)
        for j in range(5):
            egg('Bark' if i%2 else 'Icing',(x+.043*cos(j*1.25),.691,z+.043*sin(j*1.25)),(.008,.006,.008),n=6)
    # Isolate the desk globe so the web renderer can share the full-size
    # stand and project the actual snow scene onto this glass cap.
    tray=b.parent@b.moved((.256,.697,.128),(0,.21,0))
    ornaments(b,tray)
    b.part='TableGlobe'
    b.parent=tray
    spin('Walnut',(0,0,0),[(0,0),(.003,.213),(.012,.213),(.018,.209),(.073,.193),(.088,.19),(.088,0)],64)
    for y,r in [(.012,.214),(.067,.199),(.086,.197)]:
        b.cyl('Brass',(0,y,0),r,.005,64)
    b.cyl('Ruby',(0,.076,0),.196,.014,64)
    for s in [-1,1]:
        egg('Velvet',(.126+s*.029,.069,.158-s*.023),(.039,.024,.014),(0,.68,.24*s),14,.64)
        limb('Ruby',(.126,.066,.16),(.136+s*.031,.023,.172-s*.021),.009,.014)
    egg('Gold',(.133,.071,.174),(.012,.015,.012))
    egg('Snow',(0,.087,0),(.193,.018,.193),n=24)
    def dome(a,u):
        angle=2.10*(1-u)
        return .217*sin(angle)*sin(a),.193+.217*cos(angle),.217*sin(angle)*cos(a)
    grid('Crystal',dome,72,32)
    box('Oak',(-.068,.131,-.02),(.11,.079,.085))
    for s in [-1,1]:
        box('Snow',(-.068+s*.031,.187,-.02),(.093,.016,.119),.003,(0,0,-s*.71))
        box('Light',(-.068+s*.03,.135,.024),(.019,.027,.005))
    for j in range(4):
        spin('Pine',(.066,.1+.032*j,.01),[(0,.057-.01*j),(.085,0)],12)
        for k in range(7):
            a=tau*k/7+j
            egg('Light',(.066+(.054-.01*j)*sin(a),.106+.032*j,.01+(.054-.01*j)*cos(a)),(.004,)*3,n=6)
    egg('Gold',(.066,.286,.01),(.013,)*3)
    b.parent=b.I
    # Willow blanket basket with coiled rim, ears and hand-stitched face.
    b.part='Basket'
    b.parent=b.moved((2.74,0,.956),(0,-.59,0))
    for j in range(17):
        def weave(a,t):
            ang=t*tau
            r=.224+j*.002+.014*cos(a)+.003*sin(ang*36+pi*j)
            return r*sin(ang),.032+j*.022+.013*sin(a),r*cos(ang)
        grid('Willow',lambda a,t:weave(-a,t),6,72)
    for s in [-1,1]:
        egg('Flax',(s*.135,.366,.193),(.057,.061,.044),n=14)
        egg('Bark',(s*.064,.248,.25),(.012,)*3)
    egg('Linen',(0,.202,.242),(.073,.05,.017),n=16)
    egg('Bark',(0,.218,.26),(.023,.013,.012))
    for j in range(4):
        egg('Wool',((j-1.5)*.104,.39,0),(.076,.081+.018*sin(j),.211-.019*abs(j-1.5)),(.17,0,-.18),18,.66)
    b.parent=b.I
    b.part='Lodge'

    # A snow-capped balcony and little lanterns visible through the window.
    b.part='Balcony'
    for i in range(9):
        z=-9+i*1.65
        box('Walnut',(-6.42,.309,z),(.136,1.04,.136),.012)
        egg('Snow',(-6.42,.84,z),(.117,.062,.117),n=10,e=.64)
        if i<8:
            for y in [.127,.582]:
                box('Oak',(-6.42,y,z+.825),(.092,.09,1.651))
                egg('Snow',(-6.42,y+.058,z+.825),(.069,.041,.846),n=12,e=.45)
        if i in [2,6]:
            box('Walnut',(-6.42,1.04,z),(.104,.6,.104),.006)
            box('Iron',(-6.42,1.32,z),(.24,.051,.24))
            for s in [-1,1]:
                for k in [-1,1]:
                    limb('Iron',(-6.42+.097*s,1.32,z+.097*k),(-6.42+.132*s,1.693,z+.132*k),.013,.014)
            egg('Light',(-6.42,1.498,z),(.072,.154,.072),n=12)
            spin('Iron',(-6.42,1.697,z),[(0,.243),(.154,.041),(.207,.027)],4,(0,pi/4,0))
            egg('Snow',(-6.42,1.791,z),(.155,.097,.155),n=12)
    b.part='Lodge'



def parcel(b, tray, x, z, w, h, yaw):
    # Wrapped lid with a slight overhang. The ribbon follows the lip and
    # opens into two pleated satin loops and a pair of falling tails.
    b.parent=tray@b.moved((x,0,z),(0,yaw,0))
    b.box('Kraft',(0,h*.43,0),(w,h*.86,w*.86),.003)
    b.box('Kraft',(0,h*.92,0),(w*1.04,h*.16,w*.9),.003)
    for turn in [0,pi/2]:
        depth=.5 if turn else .43
        path=[(.001,depth+.004),(.827*h,depth+.005),(.85*h,depth+.026),
              (.98*h,depth+.026),(h+.001,depth+.012),(h+.001,0)]
        path+=[(y,-d) for y,d in path[-2::-1]]
        def band(a,t):
            u=a/pi*1.125-1
            y,d=path[round(t*(len(path)-1))]
            ridge=.0009*(1+cos(u*pi))
            return (.112*w*u, y+ridge,d*(w+ridge))
        b.grid('Satin',band,9,len(path)-1,b.moved((0,0,0),(0,turn,0)),False)
    for side in [-1,1]:
        def loop(a,t):
            u=a/pi*1.125-1
            k=t*tau
            flare=.5-.5*cos(k)
            fold=.017*sin(5*u+.4)*(.4+.6*flare)
            dx=.015+.405*flare
            dy=.081+(.157+.034*side)*flare+.118*sin(k)+.065*flare*u+fold
            dz=(.044+.122*flare)*u+.055*sin(k)+.056*side*flare
            return side*w*dx,h+w*dy,w*dz
        b.grid('Satin',loop,9,30,closed=False)
        def tail(a,t):
            u=a/pi*1.125-1
            bend=max(0,(t-.6)*2.5)
            x=.24*sin(t*2.3)+bend*.1+.088*u
            y=.035+.046*sin(t*5)-.484*bend**1.52+.065*(1-abs(u))*bend**5
            z=.047+.445*sin(min(t/.65,1)*pi/2)+.022*sin(7*bend)+.015*cos(4*u+t*5)
            return side*x*w,h+w*y,z*w
        b.grid('Satin',tail,9,24,closed=False)
    b.egg('Satin',(0,h+w*.087,0),(w*.09,w*.069,w*.089),(0,.21,-.26),16,.74)

def winter_spray(b,tray,x,z,turn,scale):
    # Short opposing needles follow each stem, with a few snowy tips.
    b.parent=tray@b.moved((x,0,z),(0,turn,0))
    for j in range(6):
        angle=j*1.05+.13
        def point(t,r=0,lift=0):
            return (scale*(t*cos(angle)-r*sin(angle)),.008+scale*(.27*t+lift),scale*(t*sin(angle)+r*cos(angle)))
        b.limb('Bark',point(0),point(.077),.002,.001,5)
        for i in range(10):
            t=.007*i
            for s in [-1,1]:
                r=s*(.017-.009*i/10)
                tip=point(t+.021,r,.011+.006*sin(i*4+j))
                b.limb('Twig' if (i+j)%3==0 else 'Pine',point(t),tip,.0024*scale,.00045,4)
                if (i+3*j)%7==0:b.egg('Snow',tip,(.003*scale,)*3,n=6)
    for i in range(5):
        a=i*tau/5
        b.egg('Berry',(.021*cos(a)*scale,(.042+.008*sin(3*a))*scale,.019*sin(a)*scale),(.011*scale,)*3,n=10)

def ornaments(b,tray):
    # The camera sees -X on the left throughout the push-in.
    egg,limb,spin=b.egg,b.limb,b.spin
    b.colors.update(Antique='774625',Kraft='b27847',Satin='ab0e23',Rosewood='663021',Beeswax='ffbc64')
    b.part='Parcels'
    parcel(b,tray,-.438,-.029,.146,.162,-.14)
    parcel(b,tray,-.419,.106,.096,.081,.09)
    winter_spray(b,tray,-.342,.055,.15,1.04)
    winter_spray(b,tray,-.327,-.03,.06,1.14)
    b.part='Lantern'
    b.parent=tray@b.moved((.412,0,-.045),(0,.138,0))@b.Matrix.Diagonal((1.02,1.052,1.02,1))
    spin('Antique',(0,0,0),[(0,0),(0,.064),(.009,.069),(.018,.068),(.023,.058),(.03,.06),(.036,.061),(.036,0)],32)
    spin('Antique',(0,0,0),[(.177,0),(.177,.068),(.184,.073),(.19,.068),(.194,.057),(.208,.051),(.219,.04),(.227,.023),(.234,.015),(.244,.018),(.25,.006)],36)
    for y,r in [(.015,.07),(.033,.063),(.178,.068),(.19,.069),(.237,.018)]:
        spin('Brass',(0,y,0),[(0,r-.004),(.001,r),(.004,r),(.005,r-.004)],32)
    spin('Crystal',(0,0,0),[(.036,.053),(.177,.053)],32)
    for k in range(6):
        a=tau*k/6
        x,z=.058*sin(a),.058*cos(a)
        limb('Antique',(x,.033,z),(x,.18,z),.004,.004,8)
        for sign in [-1,1]:
            def curl(t):
                phi=a+sign*.37*t
                return .058*sin(phi),.14+.038*sin(t*pi*.5),.058*cos(phi)
            for i in range(6):limb('Brass',curl(i/6),curl((i+1)/6),.0017,.0017,5)
        for j in range(6):
            phi=tau*j/6
            th=a+.49+.09*sin(phi)
            rad=.052-.004*cos(phi)
            egg('Coal',(rad*sin(th),.208+.005*cos(phi),rad*cos(th)),(.0025,.0048,.0018),(-.68,th,-phi),n=8)
        for j in range(5):
            th=a+j*tau/30
            egg('Brass',(.068*sin(th),.011,.068*cos(th)),(.003,.002,.002),(0,th,.36),n=6)
    egg('Brass',(0,.253,0),(.009,)*3)
    def handle(i):
        a=i*tau/30
        return .028*cos(a),.256+.028*sin(a),0
    for i in range(30):limb('Brass',handle(i),handle(i+1),.0019,.0019,6)
    spin('Beeswax',(0,0,0),[(.036,0),(.036,.035),(.091,.035),(.1,.034),(.103,.03),(.097,.017),(.096,0)],32)
    limb('Bark',(0,.096,0),(.002,.11,0),.002,.001)
    def flame(a,t):
        r=.008*sin(pi*t)**.68*(1.5-t)
        return .005+.004*t*t+r*sin(a),.105+.036*t,r*cos(a)
    b.grid('Light',flame,12,9)
    winter_spray(b,tray,.469,.022,.23,.93)
    b.parent=tray
