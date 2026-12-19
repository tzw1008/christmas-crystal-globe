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
        x=-.17+.36*cos(a)
        z=.066+.137*sin(a)
        b.foliage((x,.695,z),.086,7)
        if k%3==0:egg('Berry',(x,.724,z+.017),(.022,)*3,n=8)
    # Iced ginger biscuits, chocolate pieces and a gilt-edged porcelain dish.
    spin('White',(.39,.621,.543),[(0,0),(.004,.178),(.029,.232),(.042,.23),(.017,.153),(.017,0)],32)
    for i in range(6):
        a=tau*i/6
        x,z=.39+.122*sin(a),.543+.122*cos(a)
        egg('Biscuit',(x,.668,z),(.071,.025,.072),(.09,0,.11),14,.73)
        for j in range(5):
            egg('Bark' if i%2 else 'Icing',(x+.043*cos(j*1.25),.691,z+.043*sin(j*1.25)),(.008,.006,.008),n=6)
    # Isolate the desk globe so the web renderer can share the full-size
    # stand and project the actual snow scene onto this glass cap.
    b.part='TableGlobe'
    b.parent=b.parent@b.moved((.256,.697,.128),(0,.21,0))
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
