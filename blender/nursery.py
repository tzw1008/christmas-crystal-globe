"""Small keepsakes in the Christmas lodge. Coordinates in metres, Y up."""
from math import cos, sin, pi, tau, sqrt

def nursery(b):
    egg, limb, box, grid = b.egg, b.limb, b.box, b.grid
    b.colors.update(Maple='dc9958', Plush='dfae78', Blush='e49785',
                    Wool='fff1db', Flax='c59159', Lace='fff3d0')
    def bead(mat,p,r):
        egg(mat,p,(r,)*3,n=10)

    def toy(bunny):
        fur='Wool' if bunny else 'Plush'
        egg(fur,(0,.152,0),(.137,.165,.117),n=18)
        egg(fur,(0,.37,.016),(.171,.154,.148),n=20)
        for s in [-1,1]:
            if bunny:
                egg(fur,(s*.081,.562,.015),(.054,.157,.046),(0,0,-s*.24),16)
                egg('Blush',(s*.083,.575,.049),(.03,.114,.016),(0,0,-s*.24),14)
            else:
                bead(fur,(s*.137,.475,.012),.069)
                bead('Blush',(s*.14,.477,.048),.041)
            egg(fur,(s*.141,.169,.056),(.058,.106,.066),(-.36,0,s*.387),14)
            egg(fur,(s*.094,.069,.095),(.077,.076,.104),n=14)
            egg('Linen',(s*.094,.074,.178),(.053,.05,.024),n=12)
            bead('Coal',(s*.062,.392,.154),.013)
            bead('White',(s*.058,.397,.165),.0038)
            egg('Blush',(s*.095,.351,.141),(.023,.011,.009),n=10)
        egg('Linen',(0,.343,.143),(.069,.053,.04),n=16)
        egg('Bark',(0,.362,.182),(.023,.015,.009),n=12)
        for s in [-1,1]:
            limb('Bark',(0,.351,.183),(s*.019,.334,.182),.002,.002)
        egg('Velvet',(0,.251,0),(.153,.045,.138),n=16,e=.68)
        egg('Velvet',(-.068,.183,.121),(.042,.11,.024),(-.14,0,-.26),12,.53)
        for i in range(3):
            bead('Lace',(-.086+.021*i,.119,.149),.007)

    b.part='Hearth'
    # A tiny cream stocking between the two full-sized stockings.
    limb('Brass',(0,1.994,-3.237),(-.028,1.884,-3.154),.008,.008)
    limb('Wool',(-.028,1.89,-3.154),(.026,1.61,-3.14),.071,.075,16)
    egg('Wool',(-.02,1.599,-3.14),(.126,.071,.075),(0,0,.195),16,.78)
    egg('Velvet',(-.106,1.574,-3.14),(.053,.067,.072),n=12)
    egg('Linen',(-.026,1.87,-3.154),(.092,.057,.088),(0,0,.17),16,.48)
    for j in range(6):
        a=tau*j/6
        limb('Velvet',(0,1.747,-3.066),(.041*sin(a),1.747+.041*cos(a),-3.071),.006,.004)
    b.part='Bear'
    b.parent=b.moved((-2.879,0,-1.813),(0,.58,0))@b.moved((-.062,.638,.267),(-.085,-.14,-.05))
    toy(False)

    b.part='Cradle'
    base=b.moved((1.746,0,.099),(0,-.26,0))
    b.parent=base
    # Plaited oval mat, with a thin solid backing.
    egg('Flax',(0,.044,.082),(.751,.012,.744),n=36,e=.89)
    for j in range(14):
        def straw(a,u):
            t=u*tau
            r=.252+j*.038+.021*cos(a)+.002*sin(t*43)
            return r*sin(t),.053+.009*sin(a)+.002*cos(t*57+a),.082+r*cos(t)
        grid('Flax' if j%4 else 'Curtain',lambda a,u:straw(-a,u),6,72)
    # Curved rockers and pegged legs.
    for z in [-.224,.224]:
        def runner(a,u):
            x=(u-.5)*1.19
            return x,.103+.48*x*x+.041*cos(a),z+.039*sin(a)
        grid('Maple',lambda a,u:runner(-a,u),10,28)
        for s in [-1,1]:
            bead('Maple',(s*.595,.273,z),.041)
            limb('Honey',(s*.32,.156,z),(s*.266,.426,z),.031,.046,10)
            bead('Brass',(s*.318,.154,z+.036),.011)
    for s in [-1,1]:
        limb('Honey',(s*.286,.307,-.25),(s*.286,.307,.25),.032,.032,10)
    def hoop(mat,y,w,d,r):
        def ring(a,u):
            return (w+r*cos(a))*sin(u*tau),y+r*sin(a),(d+r*cos(a))*cos(u*tau)
        grid(mat,lambda a,u:ring(-a,u),10,56)
    hoop('Honey',.409,.453,.293,.044)
    hoop('Maple',.892,.562,.377,.05)
    hoop('Brass',.874,.603,.417,.006)
    for j in range(28):
        t=tau*j/28
        limb('Maple',(.453*sin(t),.421,.293*cos(t)),(.562*sin(t),.884,.377*cos(t)),.016,.02,9)
    egg('Honey',(0,.429,0),(.466,.038,.314),n=32,e=.78)
    egg('Linen',(0,.535,0),(.471,.096,.314),n=32,e=.76)
    egg('Wool',(-.205,.683,-.028),(.257,.117,.288),(0,0,-.24),24,.73)
    b.parent=base@b.moved((.235,.612,-.027),(-.14,-.24,-.128))
    toy(True)
    b.parent=base
    # One continuous mantle of knitted fabric over the curved front rail.
    def drape(v,u):
        x=-.147+v*.44+.013*sin(7*u+v*3)
        arch=sqrt(1-(x/.605)**2)
        folds=.018*cos(26*v+u*2)+.007*sin(54*v-u*3)+.0035*cos(133*v)
        if u<.46:
            angle=(u/.46)*pi*.86
            y=.741+.224*sin(angle*.66)+folds
            z=(.224-.241*cos(angle))*arch+folds
        else:
            k=(u-.46)/.54
            y=.96-.572*k+.023*cos(x*11)*k+.007*sin(26*v)
            z=(.442-.049*k)*arch+folds
        return x,y,z
    grid('Wool',lambda a,u:drape(1-a/tau,u),81,31,closed=False)
    for j in range(29):
        x,y,z=drape(j/29,1)
        limb('Lace',(x,y,z),(x+.004*sin(j),y-.046-.009*sin(j*4),z+.006),.007,.004)
    for j in range(5):
        for s in [-1,1]:
            prev=None
            for k in range(33):
                u=.493+.499*k/32
                x,y,z=drape(.109+.194*j+s*.022*cos(44*u),u)
                p=(x,y,z+.003+.003*s*sin(44*u))
                if prev: limb('Linen',prev,p,.006,.006,5)
                prev=p
    for side in [-1,1]:
        x=.147+side*.086
        egg('Velvet',(x,.112,.561),(.074,.061,.126),n=16,e=.7)
        egg('Velvet',(x,.172,.503),(.064,.089,.064),n=14,e=.67)
        egg('Wool',(x,.243,.503),(.072,.031,.071),n=14,e=.52)
        egg('Ruby',(x,.267,.503),(.051,.011,.048),n=12)
        for s in [-1,1]:
            egg('Lace',(x+s*.022,.178,.578),(.027,.009,.009),(0,0,s*.46),10)
        bead('Brass',(x,.175,.581),.012)

    # Brass crook is stationary. Only the hanging assembly turns.
    limb('Brass',(-.091,.43,-.295),(-.091,1.536,-.366),.017,.012,10)
    old=(-.091,1.536,-.366)
    for j in range(1,25):
        t=j/24*pi/2
        p=(-.091*cos(t),1.536+.416*sin(t),-.366*cos(t))
        limb('Brass',old,p,.012,.012,8)
        old=p
    b.part='Mobile'
    limb('Brass',(0,1.952,0),(0,1.786,0),.005,.005)
    bead('Berry',(0,1.889,0),.029)
    bead('Gold',(0,1.79,0),.039)
    for i in range(3):
        a=tau*i/3
        x,z=.294*sin(a),.294*cos(a)
        h=[1.461,1.546,1.508][i]
        limb('Maple',(0,1.79,0),(x,1.747,z),.016,.011)
        limb('Brass',(x,1.747,z),(x,h+.085,z),.003,.003)
        bead('Brass',(x,1.747,z),.019)
        vs=[(x,h,z+.043),(x,h,z-.043)]
        faces=[]
        for j in range(10):
            r=.083 if j%2==0 else .039
            vs.append((x+r*sin(j*pi/5),h+r*cos(j*pi/5),z))
            k=2+(j+1)%10
            faces.extend([(0,k,j+2),(1,j+2,k)])
        b.put('Light',vs,faces)
    b.parent=b.I
