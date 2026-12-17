import trimesh as T, numpy as np, math, random
from pathlib import Path
from trimesh.transformations import translation_matrix, rotation_matrix
out=Path(__file__).resolve().parent; random.seed(24)
S=T.Scene(); counter=0
C={'skin':'#FFD2B9','pink':'#EBA1A3','pink2':'#F7C5B8','jade':'#93B899','green':'#6F9B85','gold':'#DAB66C','cream':'#FFF1D6','hair':'#352522','hairlight':'#583931','white':'#FFF7ED','brown':'#583A2A','black':'#241A19','blush':'#F2A197'}
def rgb(s):
 s=C.get(s,s).lstrip('#');return [int(s[i:i+2],16) for i in (0,2,4)]+[255]
def node(name,parent='world',pos=(0,0,0)):
 S.graph.update(frame_to=name,frame_from=parent,matrix=translation_matrix(pos));return name
def mesh(m,col,parent='world',pos=(0,0,0),name='mesh',rot=None):
 global counter;counter+=1
 if col is not None:m.visual.vertex_colors=np.tile(rgb(col),(len(m.vertices),1))
 mat=translation_matrix(pos)
 if rot is not None:mat=mat@rotation_matrix(rot[0],rot[1])
 S.add_geometry(m,node_name=f'{name}_{counter}',geom_name=f'{name}_{counter}',parent_node_name=parent,transform=mat);return m
def egg(parent,p,scale,col,name='silk',sub=2,rot=None):
 m=T.creation.icosphere(subdivisions=sub);m.apply_scale(scale);return mesh(m,col,parent,p,name,rot)
def tube(parent,pts,r,col,name='cord',segments=10):
 for a,b in zip(pts,pts[1:]):
  a,b=np.array(a),np.array(b); v=b-a;l=np.linalg.norm(v)
  if l<1e-7:continue
  m=T.creation.cylinder(radius=r, height=l, sections=segments);m.apply_transform(T.geometry.align_vectors([0,0,1],v/l));mesh(m,col,parent,(a+b)/2,name)
def lathe(parent,profile,col,name='cloth',n=64,pleats=0,gradient=None):
 vs=[];colors=[];fs=[]
 for j,(y,r,zr) in enumerate(profile):
  for i in range(n):
   a=2*np.pi*i/n; ripple=1+pleats*math.cos(a*16)*((r/max(p[1] for p in profile))**1.2); vs.append((r*ripple*math.cos(a),y,zr*ripple*math.sin(a)))
   if gradient:
    c=np.array(rgb(gradient[0]));d=np.array(rgb(gradient[1]));t=j/(len(profile)-1);cc=c*(1-t)+d*t;cc[:3]*=(.94+.06*math.cos(a*16));colors.append(cc.astype(np.uint8))
 for j in range(len(profile)-1):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;c=(j+1)*n+i;d=(j+1)*n+(i+1)%n;fs += [[a,c,b],[b,c,d]]
 m=T.Trimesh(vs,fs,process=False);m.fix_normals()
 if gradient:m.visual.vertex_colors=colors;col=None
 mesh(m,col,parent,name=name)
def flower(parent,pos,size=.04,color='pink2'):
 x,y,z=pos
 for i in range(5):
  a=i*2*math.pi/5;egg(parent,(x+size*.58*math.cos(a),y+size*.58*math.sin(a),z),(size*.54,size*.77,size*.27),color,'petal',2,(a-math.pi/2,[0,0,1]))
 egg(parent,(x,y,z+size*.25),(size*.3,size*.3,size*.19),'gold','stamen')
# Character. Actual volumetric meshes arranged in articulated transform hierarchy.
node('character');node('hips','character',(0,.89,0));node('torso','hips',(0,0,0));node('head','torso',(0,.39,0))
lathe('hips',[(-.64,.44,.31),(-.59,.43,.30),(-.44,.36,.25),(-.25,.27,.20),(-.09,.19,.14),(0,.15,.12)],None,'pleated_hanfu_skirt',96,.075,('cream','jade'))
lathe('hips',[(-.655,.43,.30),(-.615,.44,.31),(-.59,.43,.30)],'cream','embroidered_hem',96,.075)
# longitudinal gold stitching follows skirt
for a in np.linspace(0,2*np.pi,16,endpoint=False):
 pts=[(r*math.cos(a)*1.025,y,z*math.sin(a)*1.025) for y,r,z in [(-.58,.435,.30),(-.43,.365,.25),(-.25,.275,.20),(-.09,.195,.14),(-.01,.155,.12)]]
 tube('hips',pts,.0024,'gold','hem_stitch',5)
for x,y,z in [(-.17,-.35,.23),(.15,-.41,.25),(-.27,-.50,.25),(.26,-.54,.26),(.03,-.53,.31)]:flower('hips',(x,y,z),.026)
lathe('torso',[(0,.15,.12),(.045,.17,.125),(.14,.205,.13),(.215,.19,.115),(.24,.12,.085)],'pink','silk_jacket')
lathe('torso',[(0,.153,.126),(.038,.164,.134),(.055,.161,.132)],'gold','sash')
tube('torso',[(-.10,.225,.082),(.02,.13,.131),(.14,.055,.085)],.016,'cream','cross_collar');tube('torso',[(.10,.22,.081),(-.01,.13,.136),(-.13,.055,.085)],.016,'jade','cross_collar')
for x,y in [(-.08,.09),(.07,.16),(.10,.08)]:flower('torso',(x,y,.132),.021)
egg('torso',(0,-.08,.14),(.044,.052,.012),'jade','jade_pendant');egg('torso',(0,-.08,.154),(.030,.037,.009),'cream','jade_inlay')
for side in [-1,1]:
 egg('torso',(side*.033,.012,.137),(.044,.021,.016),'jade','bow',2,(side*.25,[0,0,1]))
 tube('torso',[(side*.015,-.08,.158),(side*.026,-.16,.16),(side*.033,-.23,.174)],.005,'gold','pendant_cord');egg('torso',(side*.033,-.23,.174),(.013,.035,.009),'cream','tassel')
egg('torso',(0,.27,0),(.074,.11,.067),'skin','neck')
# Head has face, hair cap, eyes, lips and elaborate buns.
egg('head',(0,.015,.018),(.228,.247,.195),'skin','face',4)
egg('head',(0,.102,-.036),(.242,.22,.19),'hair','hair_cap',3)
for i in range(11):
 x=(i-5)*.033;y=.154+.048*abs(x)/.165;z=.132-.052*(abs(x)/.165)**2
 egg('head',(x,y,z),(.037,.093,.046),'hair' if i%3 else 'hairlight','fringe',2,(-x*1.7,[0,0,1]))
for side in [-1,1]:
 egg('head',(side*.218,-.019,.018),(.037,.06,.035),'skin','ear')
 egg('head',(side*.202,.20,-.041),(.12,.127,.113),'hair','hair_bun',3)
 for j in range(6):
  a=2*math.pi*j/6;egg('head',(side*.202+.071*math.cos(a),.20+.072*math.sin(a),-.012),(.044,.060,.078),'hairlight' if j%3==0 else 'hair','bun_lobe',2,(a,[0,0,1]))
 flower('head',(side*.206,.204,.09),.047)
 for j in range(2):egg('head',(side*(.253+j*.021),.177-j*.03,.077),(.029,.015,.008),'jade','hair_leaf',2,(side*.6,[0,0,1]))
 tube('head',[(side*.248,.16,.09),(side*.27,.045,.095),(side*.26,-.08,.095)],.004,'gold','hair_chain',6)
 for j in range(4):egg('head',(side*(.26+.01*math.sin(j)),.105-j*.045,.097),(.009,.013,.008),'cream','pearl')
 # eyes on curved front surface
 x=side*.092
 egg('head',(x,-.005,.174),(.072,.058,.024),'brown','eye_outline',3)
 egg('head',(x,-.009,.185),(.065,.049,.022),'white','eye_white',3)
 egg('head',(x+side*.003,-.009,.202),(.039,.048,.015),'brown','iris',3)
 egg('head',(x+side*.002,-.006,.214),(.024,.033,.009),'black','pupil',2)
 egg('head',(x-.014,.010,.221),(.011,.013,.004),'white','catchlight')
 tube('head',[(x-.047,.069,.177),(x,.082,.189),(x+.045,.07,.178)],.006,'hair','eyebrow',8)
 egg('head',(side*.143,-.076,.154),(.046,.026,.008),'blush','cheek',2)
egg('head',(0,-.049,.207),(.022,.025,.022),'skin','nose',2)
egg('head',(0,-.115,.179),(.045,.016,.010),'#B86462','mouth',2)
egg('head',(0,-.110,.187),(.028,.006,.004),'#FFF1E6','smile',2)
# Arm geometry follows shoulder/elbow articulation; sleeve surfaces are flared fabric, not cuboids.
for side,tag in [(-1,'L'),(1,'R')]:
 sh=node('shoulder_'+tag,'torso',(side*.185,.17,0));el=node('elbow_'+tag,sh,(0,-.22,0));wr=node('wrist_'+tag,el,(0,-.22,0))
 egg(sh,(0,-.075,0),(.075,.135,.079),'pink','upper_sleeve',3)
 lathe(sh,[(-.22,.089,.085),(-.17,.09,.085),(-.12,.073,.073),(-.035,.065,.063)],'pink2','sleeve',40,.025)
 lathe(el,[(-.225,.105,.097),(-.185,.106,.10),(-.105,.088,.081),(0,.077,.071)],None,'lower_sleeve',48,.035,('cream','pink2'))
 lathe(el,[(-.215,.106,.099),(-.167,.102,.097)],'jade','cuff',48,.02)
 flower(el,(0,-.191,.103),.017)
 egg(wr,(0,-.046,0),(.047,.078,.028),'skin','hand',3)
 for j in range(4):egg(wr,((j-1.5)*.019,-.101+.005*abs(j-1.5),.003),(.011,.032,.011),'skin','finger',2)
 egg(wr,(side*.042,-.045,.008),(.016,.035,.014),'skin','thumb',2,(side*.5,[0,0,1]))
 thigh=node('thigh_'+tag,'hips',(side*.115,-.02,0));knee=node('knee_'+tag,thigh,(0,-.43,0));foot=node('foot_'+tag,knee,(0,-.37,0))
 egg(thigh,(0,-.21,0),(.076,.24,.075),'cream','trouser',2);egg(knee,(0,-.16,0),(.05,.20,.055),'skin','leg',3)
 egg(foot,(0,-.015,.048),(.073,.046,.125),'jade','embroidered_shoe',3);egg(foot,(0,-.046,.049),(.075,.015,.126),'cream','shoe_sole');flower(foot,(0,.022,.145),.021)
# consolidate geometries sharing a parent to reduce draw calls, preserve joint nodes.
def merge_by_parent(scene):
 groups={}
 for n in list(scene.graph.nodes_geometry):
  g=scene.graph[n][1];parent=scene.graph.transforms.parents[n];mat=scene.graph.get(frame_to=n,frame_from=parent)[0];m=scene.geometry[g].copy();m.apply_transform(mat);groups.setdefault(parent,[]).append(m)
 result=T.Scene()
 for n in scene.graph.nodes:
  if n=='world' or n in scene.graph.nodes_geometry:continue
  parent=scene.graph.transforms.parents.get(n,'world');result.graph.update(frame_to=n,frame_from=parent,matrix=scene.graph.get(frame_to=n,frame_from=parent)[0])
 for parent,meshes in groups.items():result.add_geometry(T.util.concatenate(meshes),node_name=parent+'_surface',geom_name=parent+'_surface',parent_node_name=parent)
 return result
S=merge_by_parent(S);(out/'season-guide.glb').write_bytes(S.export(file_type='glb',include_normals=True)); print('character',len(S.geometry),sum(len(g.faces) for g in S.geometry.values()))
# Garden terrace model, organic stone and flower forms, no floating cubes.
S=T.Scene();node('terrace')
# low circular stone platform and inset paving
lathe('terrace',[(-.13,3.7,3.7),(-.045,3.7,3.7),(0,3.65,3.65)],'#9C8D7D','terrace_edge',96)
for ix in range(-5,6):
 for iz in range(-5,6):
  x,z=ix*.66,iz*.66
  if x*x+z*z>11.8:continue
  # beveled flagstone slabs generated as ring mesh, not floating blocks
  w=.32;h=.31;pts=[(-w+.04,-h), (w-.04,-h),(w,-h+.04),(w,h-.04),(w-.04,h),(-w+.04,h),(-w,h-.04),(-w,-h+.04)]
  vs=[(a,y,b) for y,k in [(-.035,1),(.001,.97)] for a,b in [(a*k,b*k) for a,b in pts]];fs=[]
  for i in range(8):j=(i+1)%8;fs.extend([[i,j,8+j],[i,8+j,8+i]])
  for i in range(1,7):fs.append([8,8+i+1,8+i])
  m=T.Trimesh(vs,fs,process=False);m.fix_normals();mesh(m,random.choice(['#B6A795','#C4B8A7','#AE9F91','#CABBA9']),'terrace',(x,0,z),'flagstone')
# foreground flowering shrubs with branching geometry
for i,(x,z) in enumerate([(-3.15,-1.5),(3.15,-1.5),(-3.0,1.2),(3.0,1.2)]):
 n=node('shrub'+str(i),'terrace',(x,0,z));
 for j in range(5):
  a=j*2*math.pi/5;end=(math.cos(a)*.38,.45+random.random()*.38,math.sin(a)*.38);tube(n,[(0,0,0),(end[0]*.35,.33,end[2]*.35),end],.021,'#786451','branch',8)
  for k in range(4):
   px=end[0]+random.uniform(-.13,.13);py=end[1]+random.uniform(-.1,.13);pz=end[2]+random.uniform(-.13,.13);egg(n,(px,py,pz),(.12,.074,.10),random.choice(['#C99CA8','#E9B9BB','#F0D1C9','#93A38A']),'blossom',2)
S=merge_by_parent(S);(out/'garden-terrace.glb').write_bytes(S.export(file_type='glb',include_normals=True));print('garden',len(S.geometry),sum(len(g.faces) for g in S.geometry.values()))
# Architecture: curved tiled roofs, carved timber columns, rails and stone bases.
S=T.Scene();node('garden_architecture')
for k,(x,z,scale) in enumerate([(-4.8,-5.8,1),(5.2,-6.5,.88)]):
 p=node('pavilion_'+str(k),'garden_architecture',(x,0,z));
 # round columns and bases
 for a in np.linspace(0,2*np.pi,8,endpoint=False):
  xx,zz=1.6*math.cos(a),1.6*math.sin(a);tube(p,[(xx,.14,zz),(xx,2.25,zz)],.085,'#795145','wood_column',14);lathe(node('base_'+str(k)+'_'+str(round(a,3)),p,(xx,0,zz)),[(0,.16,.16),(.08,.17,.17),(.15,.115,.115)],'#B7A994','stone_base',24)
 # two octagonal roof surfaces, curved up at eaves; actual tiled geometry
 for ri,(bottom,rad,peak) in enumerate([(2.3,2.22,3.25),(3.03,1.39,3.84)]):
  vs=[];fs=[];N=96;M=12
  for j in range(M+1):
   t=j/M;r=rad*(1-t)+.055*t
   for i in range(N):
    a=i*2*np.pi/N;facet=math.cos(math.pi/8)/math.cos((a+math.pi/8)%(math.pi/4)-math.pi/8);corner=(.5+.5*math.cos(a*8))**4
    y=bottom+(peak-bottom)*t**1.7+.13*corner*(1-t)**5
    vs.append((r*facet*math.cos(a),y,r*facet*math.sin(a)))
  for j in range(M):
   for i in range(N):a=j*N+i;b=j*N+(i+1)%N;c=(j+1)*N+i;d=(j+1)*N+(i+1)%N;fs.extend([[a,b,c],[b,d,c]])
  m=T.Trimesh(vs,fs,process=False);m.fix_normals();mesh(m,'#4D5960',p,name='curved_tile_roof')
  for i in range(64):
   a=i*2*np.pi/64;facet=math.cos(math.pi/8)/math.cos((a+math.pi/8)%(math.pi/4)-math.pi/8);corner=(.5+.5*math.cos(a*8))**4;pts=[]
   for t in np.linspace(0,1,9):r=(rad*(1-t)+.055*t)*facet;pts.append((r*math.cos(a),bottom+(peak-bottom)*t**1.7+.13*corner*(1-t)**5+.018,r*math.sin(a)))
   tube(p,pts,.015,'#67716F','roof_tile_ridge',5)
  for a in np.linspace(0,2*np.pi,9):
   if a>2*np.pi-0.001:continue
   e=(rad*math.cos(a),bottom+.13,rad*math.sin(a));tube(p,[(e[0]*.85,e[1]-.02,e[2]*.85),e,(e[0]*1.045,e[1]+.13,e[2]*1.045)],.035,'#9D7960','upturned_eave',8)
 egg(p,(0,3.9,0),(.11,.18,.11),'#B9975D','finial',2)
 # timber railing around three sides
 for j in range(1,7):
  a=j*math.pi/4;b=(j+1)*math.pi/4;aa=(1.59*math.cos(a),.79,1.59*math.sin(a));bb=(1.59*math.cos(b),.79,1.59*math.sin(b));tube(p,[aa,bb],.043,'#93684F','rail',10)
  for t in [.22,.44,.66,.88]:
   px=aa[0]*(1-t)+bb[0]*t;pz=aa[2]*(1-t)+bb[2]*t;tube(p,[(px,.22,pz),(px,.77,pz)],.026,'#986F56','baluster',8)
 lathe(p,[(-.05,1.94,1.94),(.02,1.95,1.95),(.13,1.9,1.9)],'#B7AA97','pavilion_stone_platform',80)
S=merge_by_parent(S);(out/'garden-architecture.glb').write_bytes(S.export(file_type='glb',include_normals=True));print('architecture',len(S.geometry),sum(len(g.faces) for g in S.geometry.values()))
