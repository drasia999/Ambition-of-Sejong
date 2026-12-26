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
  const inland=Math.min(1,Math.max(0,(shore-1)/3)),roll=.5+.5*Math.sin(lo*5.4+Math.sin(la*5.9))*Math.cos(la*4.6),cliff=Math.max(0,rel-.62)*Math.max(0,ridge-.48)*5;const h=.09+Math.max(0,shore-.82)*(1.12+1.3*rel+ridge*.7)+inland*inland*(roll*4.7+ridge*3.1+cliff*5);heightMap.set(k,h);return h;
 }
 const verts=[],colors=[],normals=[],normal=new T.Vector3(),color=new T.Color(),sand=new T.Color(),sod=new T.Color(),stone=new T.Color();let bad=0,hidden=0,wet=0,refinedFaces=0,fullFaces=0;
 const ease=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
 const ucos=Math.max(.15,Math.cos(lat*Math.PI/180));
 function hf(i,j){const x=Math.floor(i),y=Math.floor(j),u=i-x,v=j-y,hs=[height(x,y),height(x+1,y),height(x+1,y+1),height(x,y+1)];return u+v<=1?hs[0]+u*(hs[1]-hs[0])+v*(hs[3]-hs[0]):hs[2]+(1-u)*(hs[3]-hs[2])+(1-v)*(hs[1]-hs[2]);}
 function slope(i,j){let dx=(hf(i+.24,j)-hf(i-.24,j))/(.48*r*66*ucos),dy=(hf(i,j+.24)-hf(i,j-.24))/(.48*r*66);return [dx,dy];}
 function palette(i,j,h,sl){const [lo,la]=geog(i,j),patch=.5+.5*Math.sin(lo*31+Math.sin(la*17))*Math.cos(la*24),dryland=Math.abs(la)<34&&((lo>-20&&lo<63&&la>13)||(lo>110&&lo<150&&la< -15));
  sand.setHSL(.108,.31,.52+patch*.08);
  sod.setHSL(dryland?.105:Math.abs(la)>63?.18:.225+.06*patch,dryland?.34:.48+.15*patch,dryland?.37:Math.abs(la)>63?.32:.19+.11*patch);
  stone.setHSL(.10,.13,.32+patch*.10);
  color.copy(sand).lerp(sod,ease(.30,1.40,h)).lerp(stone,ease(.80,1.60,sl)*ease(2.0,5.8,h)*.75);
  return color;
 }
 function dryAt(i,j){const p=geog(i,j),m=.00012;return p[1]>-89&&p[1]<89&&water(...p)===false&&revealed(...p)&&dist(...p,lon,lat)>=11.3&&water(...geog(i-m,j))===false&&water(...geog(i+m,j))===false&&water(...geog(i,j-m))===false&&water(...geog(i,j+m))===false}
 function triangleSafe(q){const a=q[0],b=q[1],c=q[2];return [a,b,c,[(a[0]+b[0])/2,(a[1]+b[1])/2],[(b[0]+c[0])/2,(b[1]+c[1])/2],[(a[0]+c[0])/2,(a[1]+c[1])/2],[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3]].every(([x,y])=>dryAt(x,y));}
 function emit(q,refined){for(const [i,j] of q){const h=Math.max(.035,hf(i,j)),[x,z]=project(...geog(i,j)),[dx,dy]=slope(i,j);verts.push(x,h,z);const c=palette(i,j,h,Math.hypot(dx,dy));colors.push(c.r,c.g,c.b);normal.set(-dx,1,-dy).normalize();normals.push(normal.x,normal.y,normal.z);}if(refined)refinedFaces++;else fullFaces++}
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
  const corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],mid=geog(i+.5,j+.5),allDry=corners.every(([x,y])=>dry(x,y)),anyDry=corners.some(([x,y])=>dry(x,y))||water(...mid)===false;
  if(!anyDry){wet++;continue}
  if(!revealed(...mid)){hidden++;wet++;continue}
  if(dist(...mid,lon,lat)<11.3){wet++;continue}
  const t1=[corners[0],corners[3],corners[1]],t2=[corners[1],corners[3],corners[2]];
  if(allDry&&triangleSafe(t1)&&triangleSafe(t2)){
   const v=corners.map(([x,y])=>{const [px,pz]=project(...geog(x,y));return [px,height(x,y),pz]});cells.set(key(i,j),{i,j,mid,v,d:dist(...mid,lon,lat)});emit(t1,false);emit(t2,false);continue;
  }
  // Render-only refinement inside the unchanged wet mask; coast subfaces are accepted only if vertices, edge midpoints and centroid are all dry.
  // The full dry placement cells above remain authoritative for scenery footprints.
  const n=mobile?3:4;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=i+x/n,v=j+y/n,h=1/n,A=[u,v],B=[u+h,v],C=[u+h,v+h],D=[u,v+h];for(const tri of [[A,D,B],[B,D,C]])if(triangleSafe(tri))emit(tri,true)}
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
 // Real world-position detail: fine grass, sand, rock mottling, not blurry map pixels.
 material.onBeforeCompile=shader=>{
  shader.uniforms.coastBase={value:new T.Vector3(lon*66,0,-lat*66)};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCoastDetail;\nuniform vec3 coastBase;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCoastDetail = position + coastBase;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCoastDetail;\nfloat coastHash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}\nfloat coastNoise(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(coastHash(i),coastHash(i+vec2(1,0)),f.x),mix(coastHash(i+vec2(0,1)),coastHash(i+vec2(1,1)),f.x),f.y);}')
    .replace('#include <color_fragment>','#include <color_fragment>\nfloat cFine=coastNoise(vCoastDetail.xz*4.0);float cBroad=coastNoise(vCoastDetail.xz*.55);float cLow=coastNoise(vCoastDetail.xz*.16);diffuseColor.rgb*=.79+.15*cFine+.16*cBroad+.14*cLow;');
 };
 const ground=new T.Mesh(geometry,material);group.add(ground);
 // Exact interpolated height on the same triangles that are rendered.
 function sample(lo,la){const ii=(lon+wrap(lo-lon))/r,jj=-la/r,i=Math.floor(ii),j=Math.floor(jj),c=cells.get(key(i,j));if(!c||water(lo,la)!==false||!revealed(lo,la))return null;const u=ii-i,v=jj-j,H=c.v.map(v=>v[1]);return u+v<=1?H[0]+u*(H[1]-H[0])+v*(H[3]-H[0]):H[2]+(1-u)*(H[3]-H[2])+(1-v)*(H[1]-H[2])}
 const batches={},dummy=new T.Object3D(),tints=new T.Color(),checks={trees:0,rocks:0,homes:0,piers:0,grounded:0,invalid:0,landCells:cells.size,waterCells:wet,coastInvalid:bad,fogSuppressedLand:hidden,refinedFaces,fullFaces,portStyles:{},homeStyles:{}};
 const gable=new T.BufferGeometry();const gv=[[-.5,-.5,-.5],[.5,-.5,-.5],[0,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[0,.5,.5]],gt=[0,2,1,3,4,5,0,3,5,0,5,2,1,2,5,1,5,4,0,1,4,0,4,3];gable.setAttribute('position',new T.Float32BufferAttribute(gt.flatMap(i=>gv[i]),3));gable.computeVertexNormals();
 function hipGeometry(sweep){const g=new T.BufferGeometry(),p=[],idx=[],cols=8,rows=8;for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const x=i/cols-.5,z=j/rows-.5,ax=Math.abs(x)*2,az=Math.abs(z)*2,y=-.45+.9*(1-Math.pow(az,.75))*(1-.38*Math.pow(ax,5))+sweep*(Math.pow(az,4)+.8*Math.pow(ax,6));p.push(x,y,z)}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=j*(cols+1)+i;idx.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g}
 const shape={gable,hip:hipGeometry(.13),hipMing:hipGeometry(.23),dome:new T.SphereGeometry(1,9,5,0,Math.PI*2,0,Math.PI/2),trunk:new T.CylinderGeometry(.55,1,1,6),leaf:new T.IcosahedronGeometry(1,0),pine:new T.ConeGeometry(1,1,7),rock:new T.DodecahedronGeometry(1,0),block:new T.BoxGeometry(1,1,1),roof:new T.CylinderGeometry(0,.707,1,4,1,false,Math.PI*.25),frond:new T.SphereGeometry(1,7,4),pole:new T.CylinderGeometry(.85,1,1,5)};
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
  const [px,pz]=project(p.lon,p.lat),anchorHeight=sample(p.lon,p.lat),nat=(p.nat||'')+' '+(p.biome||'');
  const style=/조선|고려/.test(nat)?'joseon':/일본|류큐|왜/.test(nat)?'japan':/명|중국/.test(nat)?'ming':/아라비아|이집트|페르시아|튀르크|오스만/.test(nat)?'arab':/잉글랜드|이베리아|프랑스|이탈리아|베네치아|포르투갈|유럽/.test(nat)?'europe':p.region===1?'joseon':p.region===2?'japan':[3,4,5,6].includes(p.region)?'ming':p.region===11?'arab':[14,15].includes(p.region)?'europe':'tropical';
  checks.portStyles[style]=(checks.portStyles[style]||0)+1;
  const nearby=ordered.filter(c=>dist(...c.mid,p.lon,p.lat)<=27&&Math.max(...c.v.map(x=>x[1]))-Math.min(...c.v.map(x=>x[1]))<=3.0).sort((a,b)=>dist(...a.mid,p.lon,p.lat)-dist(...b.mid,p.lon,p.lat));
  let buildings=0,landing=null;
  for(const c of nearby){if(buildings>= (p.kind==='village'?3:7))break;
   const [lo,la]=c.mid,k=hash(c.i,c.j,47),h=sample(lo,la),[x,z]=project(lo,la),s=.90+k*.43;
   if(h==null||h<.3||occupied.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.2))continue;
   // Four footprint corners must be supported by the actual terrain and fog.
   let hs=[];for(const dx of [-.017,.017])for(const dy of [-.017,.017])hs.push(sample(wrap(lo+dx/Math.max(.3,Math.cos(lat*Math.PI/180))),la+dy));if(hs.some(v=>v==null)||Math.max(...hs)-Math.min(...hs)>1.75)continue;
   const floor=Math.min(h,...hs),level=Math.max(h,...hs),lift=style==='tropical'?.40:0,base=level+lift,wallH=s*(style==='europe'?.94:.64),top=base+wallH,angle=hash(c.i,c.j,104)>.5?Math.PI/2:0;
   const wall=style==='joseon'?0xcbbda0:style==='ming'?0xb68555:style==='japan'?0xd2c8ac:style==='europe'?0xb5a492:style==='arab'?0xdac19b:0xb59a6c;
   const roof=style==='joseon'?0x394e4d:style==='ming'?0x416f69:style==='japan'?0x373840:style==='europe'?0xa45c3f:style==='arab'?0x927951:0x826444;
   const tint=style==='ming'?0x8d3f2d:style==='japan'?0x3c342d:0x5c4b37;
   // local house model pieces share geometry/material in instanced batches.
   function part(type,dx,dy,dz,sx,sy,sz,t,rot=0){const ca=Math.cos(angle),sa=Math.sin(angle);put(type,x+dx*ca+dz*sa,dy,z-dx*sa+dz*ca,sx,sy,sz,t,angle+rot)}
   part('block',0,style==='tropical'?level+lift-.06:(floor+base)/2-.025,0,s*1.39,style==='tropical'?.12:Math.max(.13,base-floor+.10),s*1.10,style==='arab'||style==='europe'?0x9c8d76:0x786b50);
   part('block',0,base+wallH*.5,0,s*1.16,wallH,s*.87,wall);
   if(style==='arab'){
    part('block',0,top+.06,0,s*1.34,.12,s*1.04,roof);part('block',0,top+.19,0,s*.90,.23,s*.57,0xc8ad84);
    if(buildings===0)part('dome',0,top+.31,0,s*.35,s*.32,s*.29,0xd6c3a1);
   }else if(style==='ming'){
    part('hipMing',0,top+.24*s,0,s*1.70,.72*s,s*1.36,roof);
    if(buildings===0){part('block',0,top+.52*s,0,s*.85,s*.22,s*.70,tint);part('hipMing',0,top+.77*s,0,s*1.25,.49*s,s*.97,0x335d56)}
   }else if(style==='joseon'){
    part('hip',0,top+.21*s,0,s*1.63,.63*s,s*1.34,roof);part('block',0,top+.48*s,0,s*.60,.08,.09,0x405957);
   }else{
    part('gable',0,top+.30*s,0,s*1.58,.85*s,s*1.24,roof);
    if(style==='europe')part('block',s*.35,top+.58*s,0,s*.15,s*.45,s*.18,0x86735b);
    if(style==='japan')part('block',0,top+.57*s,0,s*.95,.08,.09,0x4c4a43);
   }
   for(const j of [-1,1]){part('block',j*s*.49,base+wallH*.5,s*.45,.095,wallH+.05,.09,tint);part('block',j*s*.49,base+wallH*.5,-s*.43,.075,wallH,.075,tint);part('block',j*s*.29,base+wallH*.53,s*.449,s*.21,s*.23,.045,style==='japan'?0x8e8b72:0x4b5045)}
   part('block',0,base+wallH*.30,s*.449,s*.24,wallH*.60,.055,0x514232);
   if(style==='joseon'||style==='ming'||style==='japan'){part('block',0,base+wallH*.78,s*.448,s*1.16,.07,.06,tint);part('block',0,base+wallH*.12,s*.448,s*1.16,.06,.05,tint);part('block',0,base+.055,s*.60,s*1.34,.10,s*.30,0x887557)}
   if(style==='tropical')for(const dx of [-s*.45,s*.45])for(const dz of [-s*.34,s*.34])part('pole',dx,(floor+base)*.5,dz,.09,base-floor+.12,.09,0x665337);
   if(style==='europe'){part('block',0,base+wallH*.58,s*.45,.08,wallH,.065,0x5c4636);part('block',0,base+wallH*.60,s*.45,s*1.15,.06,.065,0x5c4636)}
   occupied.push([x,z]);if(!landing)landing=[lo,la,x,z,h];buildings++;checks.homes++;checks.grounded++;checks.homeStyles[style]=(checks.homeStyles[style]||0)+1;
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
  if(quay){let {x,z,ex,ez,angle}=quay;const span=Math.hypot(ex-x,ez-z),quayColor=style==='europe'||style==='arab'?0x9f9176:style==='ming'?0x76563a:0x766044;put('block',(x+ex)/2,.39,(z+ez)/2,.56,.14,span,quayColor,angle);for(let f=.1;f<.95;f+=.15)put('block',x+(ex-x)*f,.48,z+(ez-z)*f,.57,.035,.035,0x594b3d,angle);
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
