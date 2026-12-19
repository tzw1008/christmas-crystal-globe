"""Build local meshes, without reading any personal files.
Coordinates in this script use +Y up and +Z toward the entrance, in metres.
"""
import bpy, math as M, random, sys, gzip
from mathutils import Matrix, Vector, Euler
from pathlib import Path
from collections import defaultdict
from math import pi, sin, cos, tau
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
(root/'private').mkdir(exist_ok=True)
bpy.context.preferences.filepaths.save_version=0
random.seed(1225)
R=random.uniform
I=Matrix.Identity(4)
batch=defaultdict(lambda:[[],[]])
parent=I
part='Lodge'
colors={'Oak':'965733','Walnut':'61341e','Honey':'b67543','Bark':'462215','Coal':'211721','Brass':'edb557','Gold':'ffce70','Iron':'292632','Parchment':'ffdfac','Linen':'f4e5c6','Curtain':'bd8961','Plaid':'ab1420','Velvet':'961626','Pine':'163924','Twig':'386138','Light':'ffce83','Stone':'786152','Hearth':'43322c','Berry':'c91f25','Snow':'eff6ff','Ruby':'790e18','White':'fff4db','Shade':'ffbc62','Plum':'541321'}
for i,col in enumerate(['a58c75','8e7767','b4967c','967e71','847162','b8a38b']):colors['Slate'+str(i)]=col
def moved(pos,rot=(0,0,0)):
 return Matrix.Translation(pos)@Euler(rot).to_matrix().to_4x4()
def put(mat,verts,faces,bevel=0,smooth=False,transform=I):
 v,f=batch[(part,mat,bevel,smooth)]
 n=len(v);t=parent@transform
 v.extend([(a.x,-a.z,a.y) for a in (t@Vector(p) for p in verts)])
 f.extend([tuple(i+n for i in face) for face in faces])
def box(m,p,s,b=0,rot=(0,0,0),j=0):
 x,y,z=[d/2 for d in s]
 vs=[(a*x+R(-j,j),b*y+R(-j,j),c*z+R(-j,j)) for c in [-1,1] for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 put(m,vs,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,i+4) for i in range(4)],b,False,moved(p,rot))
def grid(m,fn,nu,nv,transform=I,closed=True):
 vs=[fn(2*pi*i/nu,k/nv) for k in range(nv+1) for i in range(nu)]
 fs=[]
 for k in range(nv):
  for i in range(nu if closed else nu-1):
   a=k*nu+i;b=k*nu+(i+1)%nu;fs.append((a,b,b+nu,a+nu))
 put(m,vs,fs,0,True,transform)
def spin(m,p,profile,n=20,rot=(0,0,0)):
 def fn(a,u):
  y,r=profile[round(u*(len(profile)-1))]
  return r*sin(a),y,r*cos(a)
 grid(m,fn,n,len(profile)-1,moved(p,rot))
def cyl(m,p,r,h,n=16):
 spin(m,p,[(-h/2,0),(-h/2,r),(h/2,r),(h/2,0)],n)
def egg(m,p,s,r=(0,0,0),n=10,e=1):
 def pw(a):return M.copysign(abs(a)**e,a)
 def fn(a,u):
  t=(u-.5)*pi
  return s[0]*pw(cos(t))*pw(sin(a)),s[1]*pw(sin(t)),s[2]*pw(cos(t))*pw(cos(a))
 grid(m,fn,n,n//2,moved(p,r))
def limb(m,a,b,w,tip=.004,n=6):
 v=Vector(b)-Vector(a);q=Vector((0,1,0)).rotation_difference(v.normalized())
 grid(m,lambda t,u:((w+(tip-w)*u)*sin(t),v.length*u,(w+(tip-w)*u)*cos(t)),n,1,Matrix.Translation(a)@q.to_matrix().to_4x4())
def foliage(p,r,count):
 x,y,z=p
 for i in range(count):
  a=R(0,pi*2);h=R(-.75,.8);l=R(.52,1.06)*r
  limb(random.choice(['Pine','Twig']),p,(x+cos(a)*l,y+sin(a)*l,z+l*h),.026,.002,4)
def sprig(x,y,z,k):
 foliage((x,y,z),.167,12)
 if k%4==0:egg('Berry' if k%8 else 'Brass',(x,y,z+.105),(.05,)*3,n=8)
 if k%5==0:egg('Light',(x+.044,y+.055,z+.115),(.018,)*3,n=6)
def candle(x,y,z,h):
 cyl('Brass',(x,y+.018,z),.091,.037)
 cyl('White',(x,y+h/2,z),.058,h)
 egg('Light',(x,y+h+.033,z),(.017,.047,.017),n=8)
def walls():
 for i in range(33):
  box(random.choice(['Oak','Honey','Oak']),(-3.995+i*.25,-.06,0),(.248,.116,10),.006)
 for j in range(24):
  y=.137+j*.277
  if y<4.12:
   box('Oak',(4,y,0),(.17,.274,10),.012)
   if .36<y<3.48:
    for z,l in [(3.495,3.01),(-3.82,2.36)]:box('Oak',(-4,y,z),(.17,.274,l),.012)
   else:box('Oak',(-4,y,0),(.17,.274,10),.012)
  w=min(8.1,(6.28-y)*3.6)
  if w>0:
   for z in [-4.55,4.97]:box('Oak',(0,y,z),(w,.274,.19),.012)
 for s in [-1,1]:
  for i in range(16):
   x=(i+.5)*.255
   box('Oak',(x*s,6.23-.55*x,0),(.288,.107,10),.008,(0,0,-s*.503))
  for z in [-4.3,-2,.45,2.95,4.7]:
   box('Walnut',(s*2,4.95,z),(4.62,.28,.235),.025,(0,0,-s*.503))
   box('Walnut',(s*3.854,2,z),(.184,4.1,.207),.019)
  box('Walnut',(s*3.795,3.96,0),(.246,.31,10),.02)
  box('Walnut',(s*3.82,.116,0),(.21,.224,10),.012)
 box('Walnut',(0,5.994,0),(.27,.31,10),.029)
 for i in range(5):
  box('Walnut',(-3.88,1.875,-2.67+1.17*i),(.19,3.31,.115),.02)
 for h in [.325,1.33,3.457]:box('Honey',(-3.84,h,-.33),(.245,.124,4.92),.012)
 for side in [-1,1]:
  def folds(a,u):
   return (-3.617+.07*sin(a*7)+.016*cos(a*18),.105+u*3.54,-.33+side*(2.16+.75*(a/pi/2-.5)*(1.34-.61*u)))
  grid('Curtain',folds,92,8,I,False)
 limb('Brass',(-3.61,3.68,-3.1),(-3.61,3.68,2.49),.028,.028,12)
 for x in [-3.01,-2.1,2.1,3.01]:
  box('Walnut',(x,2.56,-4.419),(.79,1.13,.104),.014)
  box('Parchment',(x,2.56,-4.361),(.68,1.02,.04))
  for s in [-1,1]:
   box('Brass',(x+s*.353,2.56,-4.329),(.014,1.041,.018),.003)
   box('Brass',(x,2.56+s*.521,-4.329),(.727,.014,.018),.003)
def hearth():
 global part
 part='Hearth'
 box('Hearth',(0,3.03,-4.157),(2.915,6.1,.63))
 box('Coal',(0,.819,-3.773),(1.53,1.33,.141),.019)
 for j in range(23):
  y=.148+.267*j
  if y>6.04:break
  w=1.51 if y<5.14 else 1.51-(y-5.14)*1.3
  for x0,x1 in ([(-w,-.748),(.748,w)] if y<1.5 else [(-w,w)]):
   x=x0
   while x<x1-.04:
    d=min(R(.31,.714),x1-x)
    if x1-x-d<.241:d=x1-x
    box('Slate'+str(random.randrange(6)),(x+d*.5,y,-3.84+R(-.026,.026)),(d-.012,.255,.308),.031,(0,0,R(-.026,.026)),.026)
    x+=d
 for s in [-1,1]:
  box('Iron',(.72*s,.818,-3.57),(.111,1.31,.235),.015)
  box('Brass',(.653*s,.818,-3.445),(.024,1.28,.034),.006)
  for j in range(4):
   limb('Iron',(.2*s,.23,-3.47),(.594*s,1.29-.21*j,-3.47),.017,.017)
 box('Iron',(0,1.451,-3.6),(1.56,.145,.242),.017)
 box('Walnut',(0,1.99,-3.598),(3.39,.175,.664),.03)
 box('Honey',(0,1.871,-3.655),(3.19,.083,.388),.017)
 box('Slate2',(0,.099,-3.398),(3.37,.201,1.108),.04)
 for j in range(4):
  limb('Bark',(-.537,.276+j*.048,-3.136+.068*j),(.518,.256+j*.078,-3.134+.068*j),.067,.081,11)
  limb('Iron',(-.418+j*.267,.187,-3.021),(-.418+j*.267,.411,-3.021),.023,.02,8)
 limb('Iron',(-.558,.259,-3.014),(.558,.259,-3.014),.024,.024,8)
 for j in range(7):
  limb('Bark',(-.52,.28+R(0,.1),-3.47+R(-.2,.16)),(.5,.29+R(0,.23),-3.4+R(-.23,.1)),.082,.063,10)
 for i in range(68):
  a=2*pi*i/68
  sprig(.563*cos(a),3.141+.588*sin(a),-3.553,i)
 for i in range(64):
  x=(i-32)*.052
  sprig(x,2.043-.124*sin(3.7*x)**2,-3.26,i)
 for s in [-1,1]:
  for h,x in [(.41,1.34),(.28,1.085)]:candle(s*x,2.082,-3.535,h)
  for x in [1.043,1.294]:candle(x*s,.195,-3.033,.31 if x>1.2 else .232)
  x=s*1.184
  limb('Velvet',(x,1.932,-3.212),(x+s*.088,1.422,-3.177),.115,.122,16)
  egg('Velvet',(x+s*.16,1.411,-3.183),(.224,.114,.123),(0,0,.3*s),16,.76)
  cyl('White',(x,1.837,-3.205),.144,.143)
  egg('White',(x+.293*s,1.455,-3.177),(.094,.105,.118))
 part='Lodge'
def chair(x,z,ang,n):
 global parent
 parent=moved((x,0,z),(0,ang,0))
 for s in [-1,1]:
  for t in [-1,1]:limb('Walnut',(.498*n*s,0,t*.444),(.465*n*s,.31,t*.39),.046,.07,9)
  egg('Linen',(s*(.46*n+.103),.554,0),(.133,.32,.636),n=24,e=.52)
  spin('Linen',(s*(.46*n+.103),.819,0),[(-.615,0),(-.6,.123),(-.54,.138),(.5,.143),(.604,.114),(.615,0)],20,(pi/2,0,0))
 egg('Curtain',(0,.275,0),(.485*n+.05,.159,.59),n=24,e=.31)
 for j in range(n):
  u=(j-(n-1)/2)*.92
  egg('Linen',(u,.494,.056),(.458,.148,.548),n=28,e=.42)
  egg('Linen',(u,.85,-.394),(.477,.508,.195),(-.178,0,0),28,.44)
  egg('Plaid' if j%2==0 else 'Velvet',(u+.1,.885,-.094),(.305,.292,.153),(-.235,.035,.18*(-1)**j),28,.539)
 parent=I
def furniture():
 global parent,part
 chair(-2.879,-1.813,.58,1)
 chair(3.099,-1.432,-1.29,2)
 box('Carpet',(0,.017,.096),(4.65,.027,3.71),.008)
 for s in [-1,1]:
  for t in [-1,1]:
   spin('Walnut',(.884*s,.045,.445*t+.154),[(0,.063),(.13,.084),(.16,.068),(.33,.055),(.4,.084),(.497,.084)])
 for i in range(6):box('Honey',(0,.563,.155+(i-2.5)*.218),(2.15,.102,.215),.013)
 box('Bark',(0,.641,.14),(1.025,.055,.628),.017)
 for i in range(3):candle(-.341+.179*i,.67,.065,.251-.06*i)
 for i in range(12):egg('Berry' if i%3 else 'Gold',(R(.088,.408),.704,R(-.014,.32)),(.053,)*3,n=8)
 spin('Walnut',(3.018,0,.594),[(0,.414),(.061,.41),(.1,.24),(.24,.107),(.366,.163),(.512,.097),(.675,.22),(.725,.531),(.761,.61),(.806,.61),(.823,.56)],48)
 spin('Brass',(3.343,.827,.424),[(0,.215),(.054,.191),(.075,.129),(.146,.051),(.727,.028),(.873,.116)],32)
 spin('Shade',(3.343,1.504,.424),[(0,.404),(.035,.396),(.352,.208),(.399,.199)],36)
 for h,r in [(1.504,.407),(1.901,.208)]:spin('Brass',(3.343,h,.424),[(0,r),(.016,r)],36)
 part='Keepsake'
 parent=moved((2.81,1.102,.827),(-.065,-.64,0))
 box('Bark',(0,0,-.044),(.748,.528,.06),.016)
 box('Walnut',(0,-.078,-.144),(.097,.368,.037),.009,(.423,0,0))
 box('Parchment',(0,0,-.015),(.695,.468,.02))
 for s in [-1,1]:
  for inset,w,d,mat in [(0,.055,.052,'Brass'),(.026,.009,.059,'Gold'),(-.035,.014,.044,'Gold')]:
   box(mat,(s*(.352+inset),0,0),(w,.528,d),.004)
   box(mat,(0,s*(.248+inset),0),(.784,w,d),.004)
  for j in range(25):egg('Gold',((j-12)*.029,s*.249,.028),(.006,)*3,n=6)
  for j in range(15):egg('Gold',(s*.35,(j-7)*.029,.028),(.006,)*3,n=6)
  for t in [-1,1]:egg('Gold',(.355*s,.248*t,.026),(.024,.024,.014),n=10)
 parent=I;part='Lodge'
colors['Carpet']='b65534'
def winter_evening():
 global parent,part
 part='Lodge'
 # Reading lights with pleated silk shades and a turned fitting.
 for s in [-1,1]:
  for z in ([-2.055] if s<0 else [-2.055,.421]):
   x=s*3.633
   limb('Brass',(3.81*s,2.2,z),(x-s*.18,2.2,z),.035,.029,10)
   x-=s*.18
   spin('Brass',(x,2.16,z),[(-.1,0),(-.08,.047),(.04,.044),(.07,.066),(.096,.047),(.19,.029),(.197,.126)])
   def pleat(a,t):
    radius=.192-t*.088+.008*cos(a*17)
    return x+sin(a)*radius,2.324+t*.29,z+cos(a)*radius
   grid('Shade',pleat,68,4)
   for y,r in [(2.324,.192),(2.611,.105)]:
    spin('Brass',(x,y,z),[(0,r-.006),(.006,r+.008),(.015,r+.008),(.021,r-.007)],32)
 # Soft throw on the sofa arm, a stitched hem and fringe.
 parent=moved((3.099,0,-1.432),(0,-1.29,0))
 path=[(.46,.616),(.686,.661),(.793,.722),(.863,.894),(.924,.958),
       (1.05,.975),(1.143,.923),(1.176,.848),(1.188,.697),(1.184,.512),(1.192,.387),(1.203,.215)]
 def knit(a,t):
  u=a/tau
  i=t*(len(path)-1)
  j=min(len(path)-2,int(i))
  x,y=[path[j][k]+(i-j)*(path[j+1][k]-path[j][k]) for k in (0,1)]
  wrinkle=.018*sin(27*u+t*2)+.013*cos(53*u+t*4)+.009*sin(u*80+t)
  return x+wrinkle*t,y+wrinkle+.028*sin(u*8)*t,.019+u*.593+.056*cos(t*4)
 grid('Plaid',knit,58,len(path)-1,I,False)
 for j in range(33):
  x,y,z=knit(tau*j/33,1)
  limb('White',(x,y,z),(x+.018,y-R(.052,.087),z+R(-.012,.012)),.008,.006,5)
 parent=I
 # Shelf with leather-bound books below the coffee table.
 box('Walnut',(0,.151,.138),(1.79,.045,.874),.009)
 for j in range(3):
  parent=moved((-.274,.197+j*.059,.327),(0,.08+j*.08,0))
  box('Parchment',(0,0,0),(.52,.042,.321),.004)
  for s in [-1,1]:box('Ruby' if j%2 else 'Pine',(0,s*.025,0),(.536,.009,.343),.004)
  box('Ruby' if j%2 else 'Pine',(0,0,.167),(.535,.053,.014),.006)
  for x in [-.201,.201]:box('Gold',(x,0,.174),(.008,.044,.004))
 parent=I
 # Two mugs with gilt rims, cocoa and tiny marshmallows.
 for s in [-1,1]:
  x=.759*s;z=.165+s*.102
  spin('White',(x,.619,z),[(0,0),(.005,.086),(.019,.091),(.165,.108),(.172,.109),(.178,.104),(.172,.098),(.154,.096),(.151,0)],28)
  cyl('Bark',(x,.775,z),.097,.007,28)
  for y,r in [(.659,.097),(.789,.11)]:cyl('Brass',(x,y,z),r,.006,28)
  for i in range(11):
   def handle(j):
    a=pi*j/11
    return x+s*(.089+.081*sin(a)),.711+.057*cos(a),z
   limb('White',handle(i),handle(i+1),.014,.014,8)
  for j in range(3):
   a=j*tau/3
   box('White',(x+.047*cos(a),.785,z+.047*sin(a)),(.038,.031,.037),.008,(0,a,.14))
 # Festive garland and aged brass bells within the wreath.
 part='Hearth'
 for s in [-1,1]:
  x=.129*s
  limb('Velvet',(s*.035,3.61,-3.399),(x,3.334,-3.411),.021,.018,8)
  spin('Brass',(x,3.235,-3.39),[(-.091,.094),(-.082,.119),(-.061,.117),(-.042,.092),(.041,.076),(.071,.051),(.081,.009)],18,(0,0,s*.24))
  egg('Gold',(x+s*.017,3.151,-3.39),(.029,)*3)
  egg('Ruby',(s*.096,3.68,-3.341),(.117,.082,.054),(0,0,s*.29),14,.71)
  # Brackets under the mantel, and two candle lanterns on the hearthstone.
  box('Walnut',(s*1.184,1.738,-3.612),(.206,.236,.218),.019)
  limb('Honey',(s*1.184,1.553,-3.684),(s*1.184,1.849,-3.417),.084,.093,8)
  x=1.287*s
  for y in [.204,.578]:box('Iron',(x,y,-3.044),(.261,.024,.267),.008)
  for i in [-1,1]:
   for j in [-1,1]:cyl('Brass',(x+i*.112,.382,-3.044+j*.113),.011,.373,6)
  spin('Iron',(x,.586,-3.044),[(0,.211),(.101,.072),(.114,.089),(.124,.017)],4,(0,pi/4,0))
  egg('Brass',(x,.733,-3.044),(.031,)*3)
 part='Lodge'
def outside():
 global part,parent
 part='Pedestal'
 for i in range(-7,8):
  if abs(i)<3:continue
  a=i*.176
  parent=moved((0,0,0),(0,a,0))@moved((0,-1.737,6.461),(-.253,0,0))
  for j in range(8):
   t=j*pi/4
   limb('Brass',(0,0,0),(.412*cos(t),.412*sin(t),0),.024,.017)
   for s in [-1,1]:
    limb('Gold',(.244*cos(t),.244*sin(t),0),(.36*cos(t+s*.268),.36*sin(t+s*.268),0),.017,.012)
  egg('Gold',(0,0,0),(.092,.092,.061))
 parent=I
 for y,r in [(-.815,6.347),(-2.605,6.723)]:
  for j in range(-72,73):
   a=j*.0184
   egg('Brass',(sin(a)*r,y,cos(a)*r),(.049,.037,.044),n=6)
 part='Chalet'
 # Structural side and gable beams, slate foundation, trim, stone porch piers.
 for s in [-1,1]:
  for j in range(15):
   box('Honey' if j%3 else 'Oak',(1.787*s,.49+.104*j,0),(.074,.101,2.319),.008)
  for j in range(8):
   for i in range(4):
    box('Slate'+str(random.randrange(6)),(s*1.781,.05+.122*i,-1.052+j*.302),(.154,.117,.29),.012,j=.006)
  for j in range(4):
   box('Slate'+str(random.randrange(6)),(s*.59,.36+.108*j,1.825),(.234,.106,.22),.014,j=.006)
  for j in range(5):
   box('Walnut',(s*1.737,1.868,-1.161+j*.588),(.65,.135,.13),.012)
  for i in range(3):
   box('Walnut',(s*(1.349+i*.139),2.1+i*.114,1.349),(.583,.074,.086),.014,(0,0,-s*.73))
  limb('Walnut',(s*.61,2.056,1.296),(s*1.136,2.548,1.296),.058,.059,8)
  for j in range(16):
   x=.815+j*.052
   foliage((s*x,.613,1.445),.083,5)
   if j%3==0:egg('Berry',(s*x,.632,1.49),(.027,)*3,n=6)
 for j in range(7):
  for k in range(2):
   box('Slate'+str(random.randrange(6)),(.94+(k-.5)*.226,3.012+j*.136,-.168),(.216,.129,.091),.012,j=.006)
 part='Outcrop'
 for x,z in [(-3.12,4.46),(3.79,3.17),(3.92,3.65),(-4.39,.68),(5.21,-1.52),(-3.66,-3.35)]:
  for j in range(5):
   p=(x+R(-.311,.311),0,z+R(-.248,.248));r=R(.081,.331)
   egg('Slate1',p,(r,r*.84,r*.9),(0,R(-1,1),.14),8,.74)
   egg('Snow',(p[0],r*.55,p[2]),(r*.94,r*.425,r*.815),(0,.14,-.12),10,.81)
colors['Ice']='c6e1f9'
def drifts():
 global part,parent
 part='Chalet'
 # Wind-sculpted overhang with a rounded return, pockets and hanging ice.
 for w,rise,depth,y,z in [(1.8,1.69,2.41,1.98,0),(.68,.465,.483,1.85,1.56)]:
  half=M.hypot(w,rise)/2+.274
  for s in [-1,1]:
   parent=moved((s*w/2,y+rise/2,z),(0,0,-s*M.atan2(rise,w)))
   seed=R(0,10)
   edge=depth/2+.39
   def fold(a,u):
    x=(u-.5)*half*2
    j=.022*sin(x*8+seed)+.012*cos(x*27)+.007*sin(16*x+4*a)
    lip=.034*(.5+.5*sin(x*15+seed))**3+.021*(.5+.5*sin(x*6+2))**2
    scale=min(1.,(1-abs(2*u-1))*half*10)**.5
    return x,.16+j+scale*(.142+lip)*cos(a)-lip*.55,edge+scale*(.141+j)*sin(a)
   grid('Snow',fold,12,int(half*47))
   for i in range(int(half*14)):
    x=R(-half+.06,half-.06)
    h=R(.06,.275)
    spin('Ice',(x,.113,edge+.087),[(-h,.001),(-h*.71,.008),(-.056,.015),(-.028,.022),(0,.036)],7,(0,0,s*M.atan2(rise,w)))
   for k in range(int(half*18)):
    x=R(-half+.065,half-.065)
    egg('Snow',(x,.252,R(-edge+.074,edge-.02)),(R(.122,.294),R(.024,.067),R(.135,.264)),n=8)
 parent=I
 # Turned porch posts with brass collars and plank-end grain.
 for s in [-1,1]:
  spin('Walnut',(s*.59,0,1.82),[(.67,.1),(.777,.094),(.78,.106),(.81,.104),(.82,.083),(.94,.071),(1.374,.072),(1.41,.085),(1.47,.089),(1.48,.117),(1.55,.118),(1.56,.094),(1.73,.099)],12)
  for y in [.816,1.449]:cyl('Brass',(s*.59,y,1.82),.091,.022,12)
  for k in range(18):
   x=s*(.79+.046*k)
   egg('Snow',(x,.694,1.451),(.088,R(.028,.078),.101),n=8)
  # Slatted shutter panels flanking the lit windows.
  for d in [-1,1]:
   x=s*(1.19+.485*d)
   box('Walnut',(x,1.104,1.265),(.142,.832,.097),.008)
   for j in range(9):box('Honey',(x,.78+j*.08,1.315),(.122,.05,.032),.005,(-.41,0,0))
   for j in [.754,1.464]:box('Bark',(x,j,1.341),(.169,.043,.022),.004)
  # Snow banks up against the masonry, leaving the doorway clear.
  for j in range(9):
   x=s*(.85+j*.115)
   egg('Snow',(x,.005,1.281),(.218,R(.091,.205),.19+R(0,.23)),n=10)
 # Birch rounds, with cut ends towards the path.
 for i in range(10):
  x=-1.67+i%4*.18;y=.12+i//4*.177
  spin('Honey',(x,y,1.835),[(0,.076),(.009,.078),(.009,0)],11,(pi/2,0,0))
  if i>5:egg('Snow',(x,y+.07,1.604),(.112,.066,.255),n=10)
 part='Outcrop'
 # Continuous, overhanging lakeshore. Section normal points upward at a=0.
 n=154
 def bank(t):
  a=tau*t
  k=a*12+.55*sin(a*5)
  q=.037*sin(k)+.022*sin(23*a+.34)+.01*cos(39*a)
  w=.244+.054*cos(11*a)+.031*sin(22*a)
  def fn(v):
   d=q+w*sin(v)
   return 2.11+(1.978+d)*sin(a),-.063+(.207+q+.025*cos(14*a+sin(v)*4))*cos(v),4.296+(1.302+d)*cos(a)
  return fn
 vs=[bank(j/n)(i*tau/14) for j in range(n) for i in range(14)]
 fs=[]
 for j in range(n):
  for i in range(14):
   u=j*14+i;v=j*14+(i+1)%14
   fs.append((u,v,(v+14)%len(vs),(u+14)%len(vs)))
 put('Snow',vs,fs,0,True)
 # Heavy snow on the outside of the footpath.
 for x,z,w,d in [(-2.47,2.43,.79,.45),(-2.85,3.59,.741,.31),(-.22,1.21,.48,.31),(3.31,1.26,.81,.51),(3.76,2.21,.42,.65),(-3.33,.815,.78,.5)]:
  for j in range(5):
   egg('Snow',(x+R(-.38,.38)*w,-.039,z+R(-.5,.5)*d),(w*R(.57,1),R(.124,.248),d*R(.67,1)),(0,R(-.21,.21),0),n=12)
 part='Pedestal'
 # Turned profiles, twin twisted brass wires and granulated rosettes.
 for y,r in [(-.128,6.289),(-.684,6.297),(-2.855,6.86)]:
  profile=[(-.062,r-.04),(-.047,r+.025),(-.017,r+.047),(.021,r+.052),(.043,r+.026),(.047,r-.012)]
  def lip(a,u):
   h,d=profile[round(u*5)]
   theta=(a-pi)*.449
   return d*sin(theta),h+y,d*cos(theta)
  grid('Brass',lip,80,5,I,False)
 for side in [-1,1]:
  def cord(a,t):
   theta=(t-.5)*2.69
   phase=theta*137+side*pi*.5
   r=6.736+.026*sin(phase)+.03*cos(a)
   return r*sin(theta),-2.586+.028*cos(phase)+.03*sin(a),r*cos(theta)
  grid('Gold',cord,6,502)
 for j in range(-4,5):
  parent=moved((0,0,0),(0,j*.326,0))@moved((0,-.412,6.302))
  for i in range(4):
   a=i*pi*.5
   egg('Brass',(.096*cos(a),.096*sin(a),.003),(.097,.032,.034),(0,0,a),n=8)
  egg('Gold',(0,0,.026),(.064,.067,.049),n=8)
 parent=I
def material(name):
 m=bpy.data.materials.get(name)
 if m:return m
 m=bpy.data.materials.new(name);m.use_nodes=True
 col=tuple((v/255)**2.2 for v in bytes.fromhex(colors[name]))+(1,)
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=col
 if name in ['Brass','Gold','Iron']:
  bs.inputs['Metallic'].default_value=.76;bs.inputs['Roughness'].default_value=.29
 if name in ['Light','Shade']:
  bs.inputs['Emission Color'].default_value=col
  bs.inputs['Emission Strength'].default_value=4 if name=='Light' else .72
 m.diffuse_color=col
 return m
def occlusion():
 # Bake short-range ambient occlusion to vertex colours. No UV light atlas
 # or photo data is required. Avoid low-poly flat walls with long spans.
 from mathutils.bvhtree import BVHTree
 allverts=[];faces=[]
 for o in bpy.context.scene.objects:
  n=len(allverts)
  allverts.extend(v.co.copy() for v in o.data.vertices)
  faces.extend([i+n for i in f.vertices] for f in o.data.polygons)
 tree=BVHTree.FromPolygons(allverts,faces)
 N=15
 dirs=[Vector((sin(i*2.4)*M.sqrt(1-((i+.5)/N)**2),cos(i*2.4)*M.sqrt(1-((i+.5)/N)**2),(i+.5)/N)) for i in range(N)]
 for o in bpy.context.scene.objects:
  data=o.data
  if data.materials[0].name not in ['Linen','Slate0','Slate1','Slate2','Slate3','Slate4','Slate5','Plaid','Velvet','White','Ruby','Curtain','Berry']:continue
  attr=data.color_attributes.new(name='Ambient',type='BYTE_COLOR',domain='POINT')
  data.color_attributes.active_color=attr
  for i,v in enumerate(data.vertices):
   normal=v.normal
   if normal.length<.01:attr.data[i].color=(1,1,1,1);continue
   q=Vector((0,0,1)).rotation_difference(normal)
   base=v.co+normal*.009
   total=0.
   for direction in dirs:
    hit=tree.ray_cast(base,q@direction,.49)[3]
    if hit is not None:total+=1.-hit/.49
   a=max(.225,1.-total/N)
   attr.data[i].color=(a,a**1.12,a**1.23,1)
def finish(label):
 for (p,m,b,sm),(v,f) in batch.items():
  geo=bpy.data.meshes.new(p+'_'+m);geo.from_pydata(v,[],f);geo.update()
  ob=bpy.data.objects.new(p+'_'+m,geo);bpy.context.collection.objects.link(ob)
  geo.materials.append(material(m))
  if sm:geo.polygons.foreach_set('use_smooth',[True]*len(geo.polygons))
  if b:
   mod=ob.modifiers.new('Edge finish','BEVEL');mod.width=b;mod.segments=2;mod.harden_normals=True
   mod.limit_method='ANGLE'
  uv=geo.uv_layers.new()
  for face in geo.polygons:
   axis=max(range(3),key=lambda i:abs(face.normal[i]))
   for li in face.loop_indices:
    x,y,z=geo.vertices[geo.loops[li].vertex_index].co
    uv.data[li].uv=((x if axis!=0 else y)*.57,(y if axis==2 else z)*.57)
  if m in ['Curtain','Shade','Light','Pine','Twig','Gold','Brass','Linen','Plaid','Velvet']:geo.materials[0].use_backface_culling=False
 if label=='lodge':occlusion()
 dest=root/'private'/(label+'.glb')
 bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_apply=True,export_vertex_color='ACTIVE',export_yup=True,export_cameras=False,export_lights=False)
 blob=gzip.compress(dest.read_bytes(),compresslevel=9,mtime=0)
 (root/'public'/(label+'.glb.gz')).write_bytes(blob)
 print('EXPORTED',label,len(blob),flush=True)
def preview(label):
 scene=bpy.context.scene
 def light(p,col,power,r):
  lamp=bpy.data.lights.new('Lamp','POINT');lamp.energy=power;lamp.color=col;lamp.shadow_soft_size=r
  ob=bpy.data.objects.new('Lamp',lamp);scene.collection.objects.link(ob);ob.location=p
 light((0,2.82,.62),(1,.336,.071),128,.45)
 light((-5,1,2.75),(.36,.64,1),790,1.24)
 light((3.19,-.44,1.68),(1,.48,.144),119,.29)
 light((0,-.92,3.49),(1,.61,.375),410,1.39)
 cam=bpy.data.cameras.new('Preview');ob=bpy.data.objects.new('Preview',cam);scene.collection.objects.link(ob)
 ob.location=(0,-4.311,1.57);ob.rotation_euler=(Vector((0,2.88,1.67))-ob.location).to_track_quat('-Z','Y').to_euler()
 cam.lens=19;scene.camera=ob
 scene.render.engine='CYCLES';scene.cycles.samples=6;scene.cycles.use_denoising=True
 scene.render.resolution_percentage=100;scene.render.resolution_x=960;scene.render.resolution_y=540
 scene.render.filepath=str(root/'private'/'cycles.png')
 bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/(label+'.blend')),compress=True)
 bpy.ops.render.render(write_still=True)
label=sys.argv[-1]
if label=='lodge':
 walls();hearth();furniture();winter_evening();finish(label);preview(label)
elif label=='village':
 outside();drifts();finish(label);bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'village.blend'),compress=True)
else:raise ValueError('Supply -- lodge or -- village')
