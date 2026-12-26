// Deterministic, visual-only coastal diorama. No route, port, or save changes.
export function buildCoastalScene(T,{lon,lat,project,water,revealed,ports,mobile=false}){
 const group=new T.Group(),r=1/16,N=59,baseI=Math.round(lon/r),baseJ=Math.round(-lat/r),i0=baseI-N,i1=baseI+N,j0=baseJ-N,j1=baseJ+N;
 const wrap=x=>((x+180)%360+360)%360-180,dist=(a,b,c,d)=>Math.hypot(wrap(a-c)*Math.cos(lat*Math.PI/180),b-d)*66;
 const hash=(x,y,k=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(k|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
 const field=new Map(),heightMap=new Map(),cells=new Map(),key=(i,j)=>i+','+j,geog=(i,j)=>[wrap(i*r),-j*r];
 const dry=(i,j)=>field.get(key(i,j))===true;
 for(let j=j0-5;j<=j1+5;j++)for(let i=i0-5;i<=i1+5;i++){const p=geog(i,j);field.set(key(i,j),p[1]>-89&&p[1]<89&&water(...p)===false);}
 function height(i,j){const k=key(i,j);if(heightMap.has(k))return heightMap.get(k);if(!dry(i,j))return 0;
  let shore=5;for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++)if(!dry(i+dx,j+dy))shore=Math.min(shore,Math.hypot(dx,dy));
  const [lo,la]=geog(i,j),rel=.52+.21*Math.sin(lo*2.5)+.17*Math.cos(la*3.8),ridge=.5+.5*Math.sin(lo*11+Math.cos(la*7))*Math.sin(la*9);
  const h=.12+Math.max(0,shore-.85)*(1.10+1.5*rel+ridge*.6);heightMap.set(k,h);return h;
 }
 const verts=[],colors=[],normals=[],normal=new T.Vector3(),color=new T.Color();let bad=0,hidden=0,wet=0;
 function palette(i,j,h){const [lo,la]=geog(i,j),patch=.5+.5*Math.sin(lo*31+Math.sin(la*17))*Math.cos(la*24),dryland=Math.abs(la)<34&&((lo>-20&&lo<63&&la>13)||(lo>110&&lo<150&&la< -15));
  if(h<.62)color.setHSL(.115,.28,.53+patch*.07);
  else if(h<2.3&&patch>.65)color.setHSL(.09,.13,.32+patch*.13);
  else if(dryland)color.setHSL(.105,.30,.33+patch*.10);
  else if(Math.abs(la)>63)color.setHSL(.18,.16,.35+patch*.12);
  else color.setHSL(.21+.07*patch,.32+.16*patch,.24+.12*patch);
  return color;
 }
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
  const corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],mid=geog(i+.5,j+.5);
  if(!corners.every(([x,y])=>dry(x,y))){wet++;continue}
  if(water(...mid)!==false){bad++;continue}
  if(!revealed(...mid)){hidden++;wet++;continue}
  // Keep legacy local fine-water safety clearance; no false 3D land under hull.
  if(dist(...mid,lon,lat)<11.3){wet++;continue}
  const v=corners.map(([x,y])=>{const [px,pz]=project(...geog(x,y));return [px,height(x,y),pz]});
  cells.set(key(i,j),{i,j,mid,v,d:dist(...mid,lon,lat)});
  for(const n of [0,3,1,1,3,2]){const p=v[n];verts.push(...p);const c=palette(...corners[n],p[1]);colors.push(c.r,c.g,c.b);const [gx,gy]=corners[n];normal.set(-(height(gx+1,gy)-height(gx-1,gy))/(2*r*66*Math.max(.15,Math.cos(lat*Math.PI/180))),1,-(height(gx,gy+1)-height(gx,gy-1))/(2*r*66)).normalize();normals.push(normal.x,normal.y,normal.z)}
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
 // Real world-position detail: fine grass, sand, rock mottling, not blurry map pixels.
 material.onBeforeCompile=shader=>{
  shader.uniforms.coastBase={value:new T.Vector3(lon*66,0,-lat*66)};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCoastDetail;\nuniform vec3 coastBase;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCoastDetail = position + coastBase;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCoastDetail;\nfloat coastHash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}')
    .replace('#include <color_fragment>','#include <color_fragment>\nfloat cFine=coastHash(floor(vCoastDetail.xz*5.0));float cBroad=coastHash(floor(vCoastDetail.xz*.85));diffuseColor.rgb*=.86+.21*cFine+.15*cBroad;');
 };
 const ground=new T.Mesh(geometry,material);group.add(ground);
 // Exact interpolated height on the same triangles that are rendered.
 function sample(lo,la){const ii=(lon+wrap(lo-lon))/r,jj=-la/r,i=Math.floor(ii),j=Math.floor(jj),c=cells.get(key(i,j));if(!c||water(lo,la)!==false||!revealed(lo,la))return null;const u=ii-i,v=jj-j,H=c.v.map(v=>v[1]);return u+v<=1?H[0]+u*(H[1]-H[0])+v*(H[3]-H[0]):H[2]+(1-u)*(H[3]-H[2])+(1-v)*(H[1]-H[2])}
 const batches={},dummy=new T.Object3D(),tints=new T.Color(),checks={trees:0,rocks:0,homes:0,piers:0,grounded:0,invalid:0,landCells:cells.size,waterCells:wet,coastInvalid:bad,fogSuppressedLand:hidden};
 const gable=new T.BufferGeometry();const gv=[[-.5,-.5,-.5],[.5,-.5,-.5],[0,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[0,.5,.5]],gt=[0,2,1,3,4,5,0,3,5,0,5,2,1,2,5,1,5,4,0,1,4,0,4,3];gable.setAttribute('position',new T.Float32BufferAttribute(gt.flatMap(i=>gv[i]),3));gable.computeVertexNormals();
 const shape={gable,trunk:new T.CylinderGeometry(.55,1,1,6),leaf:new T.IcosahedronGeometry(1,0),pine:new T.ConeGeometry(1,1,7),rock:new T.DodecahedronGeometry(1,0),block:new T.BoxGeometry(1,1,1),roof:new T.CylinderGeometry(0,.707,1,4,1,false,Math.PI*.25),frond:new T.SphereGeometry(1,7,4),pole:new T.CylinderGeometry(.85,1,1,5)};
 function put(type,x,y,z,sx,sy,sz,tint,angle=0,tilt=0){if(!batches[type])batches[type]=[];batches[type].push({x,y,z,sx,sy,sz,tint,angle,tilt})}
 function tree(lo,la,s,k,biome){const h=sample(lo,la);if(h==null||h<.48)return;const [x,z]=project(lo,la),a=k*Math.PI*2;
  put('trunk',x,h+s*.43,z,.075*s,.87*s,.075*s,0x685644,a,.035);
  if(biome==='palm'){
   for(let d=0;d<6;d++){const ang=a+d*Math.PI/3;put('frond',x+Math.sin(ang)*s*.29,h+s*.98,z+Math.cos(ang)*s*.29,.16*s,.075*s,.48*s,d%2?0x4d763f:0x668c47,ang,.14)}
  }else if(biome==='pine'){
   for(let d=0;d<3;d++)put('pine',x,h+s*(.55+d*.22),z,.38*s*(1-d*.16),.62*s,.38*s*(1-d*.16),[0x456b44,0x547c4c,0x668b55][d],a);
  }else{
   put('leaf',x,h+s*.82,z,.39*s,.38*s,.38*s,0x476b3e,a);
   for(let d=0;d<3;d++){const ang=a+d*Math.PI*2/3;put('leaf',x+Math.sin(ang)*s*.23,h+s*(.82+.07*d),z+Math.cos(ang)*s*.23,.28*s,.30*s,.28*s,[0x557d45,0x668849,0x3f643c][d],ang);}
  }
  checks.trees++;checks.grounded++;
 }
 function rock(lo,la,s,k){const h=sample(lo,la);if(h==null)return;const [x,z]=project(lo,la);put('rock',x,h+s*.25,z,s*.48,s*.42,s*.36,k>.5?0x78786c:0x626762,k*6.28,.18);checks.rocks++;checks.grounded++}
 const ordered=[...cells.values()].sort((a,b)=>a.d-b.d),treeCap=mobile?650:1180,rockCap=mobile?190:370;
 // Place roofed houses only on actual dry terrain surrounding real known ports.
 // Port coordinates sometimes lie on sea. Search dry cells, never invent islands.
 const markerList=[],occupied=[];
 for(const p of ports.filter(p=>Number.isFinite(p.lon)&&Number.isFinite(p.lat)&&dist(p.lon,p.lat,lon,lat)<190).sort((a,b)=>dist(a.lon,a.lat,lon,lat)-dist(b.lon,b.lat,lon,lat)).slice(0,mobile?10:16)){
  const [px,pz]=project(p.lon,p.lat),anchorHeight=sample(p.lon,p.lat),nat=(p.nat||'')+' '+(p.biome||''),east=/조선|명|일본|왜|류큐|중국/.test(nat)||p.region<=6,arab=/아라|페르|이집|맘루크|오만/.test(nat)||p.region===11,west=/유럽|이베리아|프랑스|영국|포르투갈|이탈리아|독일|러시아/.test(nat)||[14,15].includes(p.region),style=east?'east':arab?'arab':west?'west':'tropical';
  const nearby=ordered.filter(c=>dist(...c.mid,p.lon,p.lat)<=18&&Math.max(...c.v.map(x=>x[1]))-Math.min(...c.v.map(x=>x[1]))<=2.0).sort((a,b)=>dist(...a.mid,p.lon,p.lat)-dist(...b.mid,p.lon,p.lat));
  let buildings=0,landing=null;
  for(const c of nearby){if(buildings>= (p.kind==='village'?3:6))break;
   const [lo,la]=c.mid,k=hash(c.i,c.j,47),h=sample(lo,la),[x,z]=project(lo,la),s=.63+k*.30;
   if(h==null||h<.3||occupied.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.2))continue;
   // Four footprint corners must be supported by the actual terrain and fog.
   let hs=[];for(const dx of [-.013,.013])for(const dy of [-.010,.010])hs.push(sample(wrap(lo+dx/Math.max(.3,Math.cos(lat*Math.PI/180))),la+dy));if(hs.some(v=>v==null)||Math.max(...hs)-Math.min(...hs)>.9)continue;
   const floor=Math.min(h,...hs),top=Math.max(h,...hs)+s*.6,wallH=top-floor+.1,angle=0;
   const wall=style==='east'?0xc5b89a:style==='west'?0xc4b08d:style==='arab'?0xd6bd93:0xba9b68;
   const roof=style==='east'?0x505a57:style==='west'?0xa46142:style==='arab'?0x9e885f:0x8c7245;
   put('block',x,floor+wallH*.5,z,s*1.23,wallH,s*.93,wall,angle);
   if(style==='arab'){put('block',x,top+.06,z,s*1.35,.12,s*1.03,roof);put('block',x,top+.16,z,s*.86,.16,s*.55,0xc2aa7b)}
   else{put(style==='west'||style==='tropical'?'gable':'roof',x,top+.24*s,z,s*1.66,.66*s,s*1.30,roof,0);if(style==='east'){put('block',x,top+.06,z,s*1.61,.09,s*1.26,0x43534f);put('block',x,top+.58*s,z,s*.78,.07,.08,0x4a5650)}}
   // Dark timber posts, door and shutter contrast remain legible at sailing scale.
   put('block',x,top-.27*s,z+s*.47,s*.22,.54*s,.05,0x493e31);
   for(let m of [-1,1]){put('block',x+m*s*.54,top-.20*s,z+s*.48,.07,.68*s,.07,0x635140);put('block',x+m*s*.31,top-.17*s,z+s*.48,.16,.17,.05,0x554a36)}
   occupied.push([x,z]);if(!landing)landing=[lo,la,x,z,h];buildings++;checks.homes++;checks.grounded++;
  }
  // A real coastal quay: seek a wet edge adjoining a dry mesh cell near the
  // actual known harbor. A port's dot can be inland; then select the nearest
  // validated shoreline rather than stretching the pier toward its dot.
  // All deck width/length samples must remain in water and revealed.
  let quay=null;
  if(landing)for(const c of nearby.slice(0,18)){
   const [L,A]=c.mid,cos=Math.max(.15,Math.cos(lat*Math.PI/180));
   for(let d=0;d<8;d++){
    const angle=d*Math.PI/4,dx=Math.sin(angle),dz=Math.cos(angle),point=(t,w=0)=>[wrap(L+(dx*t+Math.cos(angle)*w)/(66*cos)),A-(dz*t-Math.sin(angle)*w)/66];
    let edge=null;
    for(let t=.4;t<=4.8;t+=.25){const p0=point(t);if(water(...p0)===true){edge=t;break}}
    if(edge==null||dist(L,A,p.lon,p.lat)>13)continue;
    const len=2.75;let ok=true;for(let t=edge+.18;t<=edge+len+.18;t+=.22)for(const w of [-.27,0,.27]){const pp=point(t,w);if(water(...pp)!==true||!revealed(...pp)||dist(...pp,lon,lat)<7.0)ok=false}
    if(!ok)continue;
    const start=point(edge+.18),end=point(edge+len+.18),[x,z]=project(...start),[ex,ez]=project(...end);
    if(occupied.some(o=>Math.hypot(o[0]-x,o[1]-z)<.6))continue;
    quay={x,z,ex,ez,angle};break;
   }if(quay)break;
  }
  if(quay){let {x,z,ex,ez,angle}=quay;const span=Math.hypot(ex-x,ez-z);put('block',(x+ex)/2,.39,(z+ez)/2,.56,.14,span,0x766044,angle);
   for(let t=0;t<=1.01;t+=.25)for(const m of [-1,1])put('pole',x+(ex-x)*t+m*.22*Math.cos(angle),.13,z+(ez-z)*t-m*.22*Math.sin(angle),.07,.62,.07,0x594d37);
   for(const t of [.05,.95])put('pole',x+(ex-x)*t,.52,z+(ez-z)*t,.08,.4,.08,0x6d5941);
   checks.piers++;occupied.push([x,z]);
  }
  markerList.push({port:p,x:px,z:pz,y:Math.max(anchorHeight||0,landing?.[4]||0)+2.8,homes:buildings});
 }
 for(const c of ordered){if(c.d>175)break;const {i,j,mid}=c,[lo,la]=mid;const arid=Math.abs(la)<34&&((lo>-20&&lo<63&&la>13)||(lo>110&&lo<150&&la< -15)),biome=Math.abs(la)<24?'palm':(Math.abs(la)>43?'pine':'leaf');
  const cluster=.5+.5*Math.sin(lo*24+Math.cos(la*17))*Math.cos(la*31),near=c.d<85,n=near?(arid?1:3):(arid?0:1);
  for(let k=0;k<n&&checks.trees<treeCap;k++){if(hash(i,j,8+k)>(arid?.19:.48+cluster*.38))continue;const p=geog(i+.16+.68*hash(i,j,12+k),j+.16+.68*hash(i,j,19+k));if(occupied.some(q=>{const [x,z]=project(...p);return Math.hypot(q[0]-x,q[1]-z)<1.35}))continue;tree(...p,.75+hash(i,j,k)*1.35,hash(i,j,4+k),biome)}
  if(checks.rocks<rockCap&&hash(i,j,28)<.26){const p=geog(i+.15+.7*hash(i,j,29),j+.15+.7*hash(i,j,30));if(!occupied.some(q=>{const [x,z]=project(...p);return Math.hypot(q[0]-x,q[1]-z)<1.15}))rock(...p,.45+hash(i,j,31)*.85,hash(i,j,32))}
 }
 // No per-tree drawcalls: all pieces of each shape share one material and instance buffer.
 for(const [type,arr] of Object.entries(batches)){const mesh=new T.InstancedMesh(shape[type],new T.MeshStandardMaterial({roughness:1}),arr.length);arr.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.sx,p.sy,p.sz);dummy.rotation.set(p.tilt,p.angle,0,'YXZ');dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tints.setHex(p.tint))});mesh.computeBoundingSphere();group.add(mesh);checks[type+'Instances']=arr.length;}
 for(const [type,g] of Object.entries(shape))if(!batches[type])g.dispose();
 checks.batchCount=Object.keys(batches).length;checks.portMarkers=markerList.length;
 return {group,markers:markerList,checks,sample};
}
