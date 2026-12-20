"""High-resolution chart masks/verification. Input: Natural Earth v5.1.2 1:10m land GeoJSON."""
import base64,heapq,json,sys,math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from scipy.ndimage import label,distance_transform_edt
src=json.load(open(sys.argv[1]))
rings=[]
for f in src['features']:
 g=f['geometry']
 for p in g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]:
  xs,ys=zip(*[(q[0],q[1]) for q in p[0]])
  rings.append((min(xs),min(ys),max(xs),max(ys),p))
root=Path(__file__).resolve().parents[1]
zones={
 'seto':((130.45,32.52,135.60,35.02),420,[2]),
 'tsugaru':((139.55,40.73,141.73,41.78),300,[17,27]),
 'gibraltar':((-8.35,35.35,-2.66,36.91),300,[14,15]),
}
roads=[
 ('kanmon','간몬 해협','seto',(130.78,33.955),(131.22,33.96),2),
 ('bungo','분고 수도','seto',(132.00,32.79),(132.14,33.64),2),
 ('kii','기이 수도','seto',(134.94,33.70),(135.19,34.32),2),
 ('tsugaru','쓰가루 해협','tsugaru',(139.89,41.20),(141.48,41.55),17),
 ('gibraltar','지브롤터 해협','gibraltar',(-6.37,35.97),(-3.08,36.12),15),
]
def make_mask(bounds,w,h):
 x0,y0,x1,y1=bounds
 im=Image.new('L',(w,h));d=ImageDraw.Draw(im)
 def xy(r):return [((lon-x0)/(x1-x0)*w,(y1-lat)/(y1-y0)*h) for lon,lat,*_ in r]
 for a,b,c,e,p in rings:
  if c<x0 or a>x1 or e<y0 or b>y1:continue
  d.polygon(xy(p[0]),fill=255)
  for hole in p[1:]:d.polygon(xy(hole),fill=0)
 return im
def chart(im,path):
 w,h=im.size
 yy,xx=np.mgrid[:h,:w]
 rng=np.random.default_rng(1432)
 noise=rng.normal(0,1.5,(h,w))
 ripples=np.sin(yy/5+np.sin(xx/14)*1.2+np.sin((xx-yy)/41)*.7)*1.55
 v=(noise+ripples+np.sin(yy/89)*2.9)
 rgb=np.stack([29+v,76+v,100+v],axis=-1).clip(0,255).astype('uint8')
 color=Image.fromarray(rgb)
 coast=Image.new('RGB',(w,h),'#639b9b')
 color.paste(coast,(0,0),im.filter(ImageFilter.MaxFilter(7)))
 grain=(noise+np.sin((xx*.63+yy)/16)*1.7+np.sin(yy/37)*2.9)*1.2
 # Paper-like color variation only. The boundaries are the traced land mask.
 soil=np.stack([207+grain,177+grain,125+grain],axis=-1).clip(0,255).astype('uint8')
 color.paste(Image.fromarray(soil),(0,0),im)
 x=np.minimum(np.arange(w),np.arange(w)[::-1])/max(1,w*.078)
 y=np.minimum(np.arange(h),np.arange(h)[::-1])/max(1,h*.095)
 a=np.rint(np.minimum(1,np.minimum(x[None,:],y[:,None]))*255).astype('uint8')
 color.putalpha(Image.fromarray(a))
 color.save(path,quality=82,method=6)
def route(water,fr,to,zone):
 (x0,y0,x1,y1),_,_=zones[zone]
 h,w=water.shape
 def pix(p):return (int((p[0]-x0)*w/(x1-x0)),int((y1-p[1])*h/(y1-y0)))
 def ll(p):return [round(x0+(p[0]+.5)*(x1-x0)/w,10),round(y1-(p[1]+.5)*(y1-y0)/h,10)]
 s,t=pix(fr),pix(to)
 xmin,xmax=max(0,min(s[0],t[0])-140),min(w,max(s[0],t[0])+141)
 ymin,ymax=max(0,min(s[1],t[1])-140),min(h,max(s[1],t[1])+141)
 a=water[ymin:ymax,xmin:xmax]
 s=(s[0]-xmin,s[1]-ymin);t=(t[0]-xmin,t[1]-ymin)
 labels,num=label(a)
 def snap(p,comp=None):
  qx,qy=p
  if a[qy,qx] and (not comp or labels[qy,qx]==comp): return p
  for k in [3,7,12,25,40]:
   yy,xx=np.where(a[max(0,qy-k):qy+k+1,max(0,qx-k):qx+k+1])
   xx=xx+max(0,qx-k);yy=yy+max(0,qy-k)
   if comp:
    keep=labels[yy,xx]==comp;xx=xx[keep];yy=yy[keep]
   if len(xx):
    i=np.argmin((xx-qx)**2+(yy-qy)**2);return int(xx[i]),int(yy[i])
  raise RuntimeError((zone,p,'no local water'))
 s=snap(s);t=snap(t,labels[s[1],s[0]])
 h2,w2=a.shape;clear=distance_transform_edt(a);end=t[1]*w2+t[0];st=s[1]*w2+s[0]
 cost=np.full(h2*w2, np.inf);cost[st]=0
 prev=np.full(h2*w2,-1,dtype='int32')
 def est(x,y):return math.hypot(x-t[0],y-t[1])
 q=[(est(*s),0.,st)]
 moves=[(1,0,1),(-1,0,1),(0,1,1),(0,-1,1),(1,1,1.414),(-1,1,1.414),(1,-1,1.414),(-1,-1,1.414)]
 while q:
  _,d,node=heapq.heappop(q)
  if d!=cost[node]:continue
  if node==end:break
  y,x=divmod(node,w2)
  for dx,dy,v in moves:
   xx,yy=x+dx,y+dy
   if not(0<=xx<w2 and 0<=yy<h2 and a[yy,xx] and (not(dx and dy) or a[y,xx] and a[yy,x])):continue
   i=yy*w2+xx;v=d+v+max(0,7-clear[yy,xx])*.7
   if v>=cost[i]:continue
   prev[i]=node;cost[i]=v;heapq.heappush(q,(v+est(xx,yy),v,i))
 if not math.isfinite(cost[end]):raise RuntimeError((zone,fr,to,'disconnected'))
 points=[]
 while end!=-1:
  y,x=divmod(end,w2);points.append((x+xmin,y+ymin));end=prev[end]
 points.reverse()
 def sight(a,b):
  dx,dy=b[0]-a[0],b[1]-a[1]
  cuts={0.,1.}
  for k in range(min(a[0],b[0]),max(a[0],b[0])):
   cuts.add((k+.5-a[0])/dx)
  for k in range(min(a[1],b[1]),max(a[1],b[1])):
   cuts.add((k+.5-a[1])/dy)
  cuts=sorted(cuts)
  for f in cuts+[(g+h)/2 for g,h in zip(cuts,cuts[1:])]:
   x=a[0]+dx*f+.5;y=a[1]+dy*f+.5
   for epsilon in [-.00002,.00002]:
    for other in [-.00002,.00002]:
     if not water[math.floor(y+epsilon),math.floor(x+other)]:return False
  return True
 out=[points[0]];i=0
 while i<len(points)-1:
  j=min(len(points)-1,i+90)
  while j>i+1 and not sight(points[i],points[j]):j-=1
  assert sight(points[i],points[j])
  out.append(points[j]);i=j
 print(zone,fr,to,len(points),len(out))
 return [ll(p) for p in out]
assets=root/'assets'/'continuous';result={};waterm={}
for name,(bbox,res,ids) in zones.items():
 w=round((bbox[2]-bbox[0])*res);h=round((bbox[3]-bbox[1])*res)
 im=make_mask(bbox,w,h)
 land=np.asarray(im)>0;waterm[name]=~land
 # bitmap stored uncompressed before HTTP transport; read only when near relevant detail.
 (assets/f'{name}.bin').write_bytes(np.packbits(land.flatten()).tobytes())
 chart(im,assets/f'{name}.webp')
 result[name]={'bbox':bbox,'w':w,'h':h,'ids':ids}
routes={}
for id,name,zone,a,b,r in roads:
 try:
  ps=route(waterm[zone],a,b,zone)
 except RuntimeError as e:
  print('FAILED',id,e);continue
 routes[id]={'id':id,'name':name,'zone':zone,'region':r,'points':ps}
(root/'jv_continuous_data.js').write_text('/* Natural Earth v5.1.2 1:10m. */\nwindow.JVCONT_DATA='+json.dumps({'zones':result,'routes':routes},ensure_ascii=False,separators=(',',':'))+';\n')

# The overview image stays unchanged. A lazy geographic tile layer is used closer in.
tiles=assets/'world'
tiles.mkdir(exist_ok=True)
cols,rows,tile=8,4,512
for row in range(rows):
 for col in range(cols):
  x0=-180+360*col/cols;x1=-180+360*(col+1)/cols
  y1=82-152*row/rows;y0=82-152*(row+1)/rows
  im=make_mask((x0,y0,x1,y1),tile,tile)
  ax=np.arange(tile)[None,:]+col*tile;ay=np.arange(tile)[:,None]+row*tile
  sea=np.sin(ay/5.2+np.sin(ax/16.3))*1.8+np.sin(ay/108)*2.3
  bg=Image.fromarray(np.stack([29+sea,75+sea,100+sea],axis=-1).clip(0,255).astype('uint8'))
  tint=3.1*np.sin(ay/33.4)+1.8*np.sin((ay+.65*ax)/19.9)
  land=Image.fromarray(np.stack([210+tint,181+tint,131+tint],axis=-1).clip(0,255).astype('uint8'))
  bg.paste(Image.new('RGB',(tile,tile),'#609296'),(0,0),im.filter(ImageFilter.MaxFilter(3)))
  bg.paste(land,(0,0),im)
  bg.save(tiles/f'{col}_{row}.webp',quality=79,method=4)
