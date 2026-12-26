// Deterministic, visual-only coastal diorama. No route, port, or save changes.
// Camera choice is visual-only. Score legal water-side sightlines from the
// ship to the camera, with conservative terrain samples; manual orbit never
// enters this chooser. All coordinates are display coordinates, not routes.
export function chooseCoastalView({preferred,elev,radius,fitHeight,waterAt,heightAt,portAway=null}){
 const tau=Math.PI*2,fold=x=>Math.atan2(Math.sin(x),Math.cos(x)),levels=[elev,Math.max(elev,.78),Math.max(elev,1.04)];
 function evalOne(az,e){let min=Infinity,wet=0,block=0,n=24;const r=radius*Math.cos(e),h=radius*Math.sin(e);
  for(let i=1;i<=n;i++){const t=i/n,x=r*t*Math.sin(az),z=r*t*Math.cos(az),y=fitHeight+h*t,L=heightAt(x,z);if(waterAt(x,z))wet++;else if(Number.isFinite(L)&&L>0){const c=y-L;min=Math.min(min,c);if(c<.7)block++;}}
  const penalty=Math.abs(fold(az-preferred)),harbor=portAway==null?0:Math.cos(fold(az-portAway));
  const score=(block? -55-4*block:40)+wet/n*13+harbor*6-penalty*3.2-(e-elev)*13;
  return {az:fold(az),elev:e,score,wet:wet/n,minClearance:Number.isFinite(min)?min:999,blocked:block>0,block};
 }
 const candidates=[];for(const e of [...new Set(levels)])for(let k=0;k<24;k++)candidates.push(evalOne(preferred+k*tau/24,e));
 candidates.sort((a,b)=>b.score-a.score);return {...candidates[0],current:evalOne(preferred,elev)};
}
export function clipCoastTriangle(points,scores,positive=true){const out=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],x=scores[i],y=scores[(i+1)%scores.length],inside=positive?x>=0:x<=0,next=positive?y>=0:y<=0;if(inside)out.push(a);if(inside!==next){const t=x/(x-y);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}return out.filter((p,i,a)=>i===0||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>1e-9)}
export function buildCoastalScene(T,{lon,lat,project,water,revealed,ports,mobile=false,textures=null,proof=null}){
 const clearance=proof?4.8:11.3;const group=new T.Group(),r=1/16,N=59,baseI=Math.round(lon/r),baseJ=Math.round(-lat/r),i0=baseI-N,i1=baseI+N,j0=baseJ-N,j1=baseJ+N;
 const wrap=x=>((x+180)%360+360)%360-180,dist=(a,b,c,d)=>Math.hypot(wrap(a-c)*Math.cos(lat*Math.PI/180),b-d)*66;
 const hash=(x,y,k=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(k|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
 const field=new Map(),heightMap=new Map(),cells=new Map(),key=(i,j)=>i+','+j,geog=(i,j)=>[wrap(i*r),-j*r];
 const dry=(i,j)=>field.get(key(i,j))===true;
 for(let j=j0-5;j<=j1+5;j++)for(let i=i0-5;i<=i1+5;i++){const p=geog(i,j);field.set(key(i,j),p[1]>-89&&p[1]<89&&water(...p)===false);}
 function height(i,j){const k=key(i,j);if(heightMap.has(k))return heightMap.get(k);if(!dry(i,j))return 0;
  let shore=5;for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++)if(!dry(i+dx,j+dy))shore=Math.min(shore,Math.hypot(dx,dy));
  const [lo,la]=geog(i,j),elev=proof?.altitude(lo,la);const rel=.52+.21*Math.sin(lo*2.5)+.17*Math.cos(la*3.8),ridge=.5+.5*Math.sin(lo*11+Math.cos(la*7))*Math.sin(la*9);
  const inland=Math.min(1,Math.max(0,(shore-1)/3)),roll=.5+.5*Math.sin(lo*5.4+Math.sin(la*5.9))*Math.cos(la*4.6),cliff=Math.max(0,rel-.62)*Math.max(0,ridge-.48)*5;const raw=.09+Math.max(0,shore-.82)*(1.12+1.3*rel+ridge*.7)+inland*inland*(roll*4.7+ridge*3.1+cliff*5),real=elev&&Number.isFinite(elev.value)?.035+Math.min(18,Math.max(0,elev.value)/170):raw,h=raw+(real-raw)*(elev?.weight||0);heightMap.set(k,h);return h;
 }
 const surfaceMap=new Map(),verts=[],apronVerts=[],apronColors=[],colors=[],shoreFactors=[],normals=[],normal=new T.Vector3(),color=new T.Color(),sand=new T.Color(),sod=new T.Color(),stone=new T.Color();let bad=0,hidden=0,wet=0,refinedFaces=0,fullFaces=0;
 const ease=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
 const ucos=Math.max(.15,Math.cos(lat*Math.PI/180));
 function hf(i,j){const x=Math.floor(i),y=Math.floor(j),u=i-x,v=j-y,hs=[height(x,y),height(x+1,y),height(x+1,y+1),height(x,y+1)];return u+v<=1?hs[0]+u*(hs[1]-hs[0])+v*(hs[3]-hs[0]):hs[2]+(1-u)*(hs[3]-hs[2])+(1-v)*(hs[1]-hs[2]);}
 const shapeScores=new Map();function shapeScore(i,j){if(!proof)return null;const k=i.toFixed(4)+','+j.toFixed(4);if(shapeScores.has(k))return shapeScores.get(k);const d=proof.distance(...geog(i,j));if(d==null){shapeScores.set(k,null);return null;}if(d< -3){shapeScores.set(k,d);return d;}if(d>5&&[0,2,4,6].every(z=>water(...geog(i+Math.cos(z*Math.PI/4)*.23,j+Math.sin(z*Math.PI/4)*.23))===false)){shapeScores.set(k,5.1);return 5.1;}let wet=0;for(let z=0;z<8;z++){const a=z*Math.PI/4;if(water(...geog(i+Math.cos(a)*.23,j+Math.sin(a)*.23))!==false)wet++;}const rounded=5.1-wet,score=Math.min(d,rounded);shapeScores.set(k,score);return score;}function detailHeight(i,j){const h=hf(i,j),d=proof?.distance(...geog(i,j)),score=shapeScore(i,j);return d==null?h:Math.max(.035,h*ease(.0,4.5,d)*ease(0,1.4,score));}
 function slope(i,j){let dx=(detailHeight(i+.24,j)-detailHeight(i-.24,j))/(.48*r*66*ucos),dy=(detailHeight(i,j+.24)-detailHeight(i,j-.24))/(.48*r*66);return [dx,dy];}
 function palette(i,j,h,sl){const [lo,la]=geog(i,j),patch=.5+.5*Math.sin(lo*31+Math.sin(la*17))*Math.cos(la*24),dryland=Math.abs(la)<34&&((lo>-20&&lo<63&&la>13)||(lo>110&&lo<150&&la< -15));
  sand.setHSL(.108,.31,.52+patch*.08);
  sod.setHSL(dryland?.105:Math.abs(la)>63?.18:.225+.06*patch,dryland?.34:.48+.15*patch,dryland?.37:Math.abs(la)>63?.32:.19+.11*patch);
  stone.setHSL(.10,.13,.32+patch*.10);
  const d=proof?.distance(...geog(i,j)),soil=d==null?ease(.30,1.40,h):ease(.5,2.5,d);color.copy(sand).lerp(sod,soil).lerp(stone,ease(.80,1.60,sl)*ease(2.0,5.8,h)*.75);
  return color;
 }
 function dryAt(i,j){const p=geog(i,j),m=.00012;return p[1]>-89&&p[1]<89&&water(...p)===false&&revealed(...p)&&dist(...p,lon,lat)>=clearance&&water(...geog(i-m,j))===false&&water(...geog(i+m,j))===false&&water(...geog(i,j-m))===false&&water(...geog(i,j+m))===false}
 function triangleSafe(q){const a=q[0],b=q[1],c=q[2];return [a,b,c,[(a[0]+b[0])/2,(a[1]+b[1])/2],[(b[0]+c[0])/2,(b[1]+c[1])/2],[(a[0]+c[0])/2,(a[1]+c[1])/2],[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3]].every(([x,y])=>dryAt(x,y))&&(!proof||proof.safe(q.map(p=>geog(...p)))&&(()=>{for(let u=0;u<=5;u++)for(let v=0;v<=5-u;v++){const a=u/5,b=v/5,c=1-a-b;if(!dryAt(q[0][0]*a+q[1][0]*b+q[2][0]*c,q[0][1]*a+q[1][1]*b+q[2][1]*c))return false;}return true;})());}
 function emitPlain(q,refined,apron=false){if(q.length!==3||Math.abs((q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]))<1e-12)return;if(!apron&&ports.length){const i=Math.floor((q[0][0]+q[1][0]+q[2][0])/3),j=Math.floor((q[0][1]+q[1][1]+q[2][1])/3),k=key(i,j);if(!surfaceMap.has(k))surfaceMap.set(k,[]);surfaceMap.get(k).push(q);}for(const [i,j] of q){const [x,z]=project(...geog(i,j));if(apron){apronVerts.push(x,.045,z);const d=proof.distance(...geog(i,j)),score=shapeScore(i,j),alpha=.29*(1-ease(0,7,-Math.min(0,d??0)))*(1-ease(0,4,-Math.min(0,score??0)));apronColors.push(.28,.50,.47,alpha);}else{const h=Math.max(.035,detailHeight(i,j)),[dx,dy]=slope(i,j);verts.push(x,h,z);const c=palette(i,j,h,Math.hypot(dx,dy));colors.push(c.r,c.g,c.b);shoreFactors.push(proof?.distance(...geog(i,j))??-999);normal.set(-dx,1,-dy).normalize();normals.push(normal.x,normal.y,normal.z);}}if(refined)refinedFaces++;else fullFaces++;}function emit(q,refined){if(!proof){emitPlain(q,refined);return;}const scores=q.map(p=>shapeScore(...p));if(scores.some(x=>x==null)){emitPlain(q,refined);return;}if(scores.every(x=>x>=0)){emitPlain(q,refined);return;}if(scores.every(x=>x<=0)){emitPlain(q,refined,true);return;}for(const side of [true,false]){const p=clipCoastTriangle(q,scores,side);for(let i=1;i+1<p.length;i++)emitPlain([p[0],p[i],p[i+1]],true,!side);}}
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
  const corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],mid=geog(i+.5,j+.5),allDry=corners.every(([x,y])=>dry(x,y)),anyDry=corners.some(([x,y])=>dry(x,y))||water(...mid)===false||!!proof&&[.25,.5,.75].some(u=>[.25,.5,.75].some(v=>water(...geog(i+u,j+v))===false));
  if(!anyDry){wet++;continue}
  if(!revealed(...mid)){hidden++;wet++;continue}
  if(dist(...mid,lon,lat)<clearance){wet++;continue}
  const t1=[corners[0],corners[3],corners[1]],t2=[corners[1],corners[3],corners[2]],vecEdges=proof&&[...corners,[i+.5,j+.5]].map(p=>proof.distance(...geog(...p))),detailEdge=vecEdges&&vecEdges.some(d=>d!=null&&d<5)&&vecEdges.some(d=>d!=null&&d>0);
  if(allDry&&!detailEdge&&triangleSafe(t1)&&triangleSafe(t2)){
   const v=corners.map(([x,y])=>{const [px,pz]=project(...geog(x,y));return [px,detailHeight(x,y),pz]});cells.set(key(i,j),{i,j,mid,v,d:dist(...mid,lon,lat)});emit(t1,false);emit(t2,false);continue;
  }
  // Render-only refinement inside the unchanged wet mask; coast subfaces are accepted only if vertices, edge midpoints and centroid are all dry.
  // The full dry placement cells above remain authoritative for scenery footprints.
  const n=proof?(mobile?3:4):(mobile?3:4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=i+x/n,v=j+y/n,h=1/n,A=[u,v],B=[u+h,v],C=[u+h,v+h],D=[u,v+h];for(const tri of [[A,D,B],[B,D,C]])if(triangleSafe(tri))emit(tri,true)}
 }
 let proofNearHeight=0,proofMaxHeight=0;for(let t=0;t<verts.length;t+=3){proofMaxHeight=Math.max(proofMaxHeight,verts[t+1]);if(Math.hypot(verts[t],verts[t+2])<105)proofNearHeight=Math.max(proofNearHeight,verts[t+1]);}let proofDryCrossings=0,proofDryTests=0,proofApron=apronVerts.length/9;if(proof?.audit){const cos=Math.max(.15,Math.cos(lat*Math.PI/180));for(const batch of [verts,apronVerts])for(let i=0;i<batch.length;i+=9){let bad=false;for(let u=0;u<=4;u++)for(let v=0;v<=4-u;v++){const a=u/4,b=v/4,c=1-a-b,x=batch[i]*a+batch[i+3]*b+batch[i+6]*c,z=batch[i+2]*a+batch[i+5]*b+batch[i+8]*c,lo=wrap(lon+x/(66*cos)),la=lat-z/66;proofDryTests++;if(water(lo,la)!==false)bad=true;}if(bad)proofDryCrossings++;}}const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geometry.setAttribute('coastDistance',new T.Float32BufferAttribute(shoreFactors,1));const guv=[];for(let k=0;k<verts.length;k+=3)guv.push((verts[k]+lon*66*ucos)/3.8,(verts[k+2]-lat*66)/3.8);geometry.setAttribute('uv',new T.Float32BufferAttribute(guv,2));
 const climateArid=Math.abs(lat)<34&&((lon>-20&&lon<63&&lat>13)||(lon>110&&lon<150&&lat< -15)),climateTropical=Math.abs(lat)<24&&!climateArid,grassTex=textures?.[climateArid?'ground_arid':climateTropical?'ground_tropical':'ground_grass'],groundMaps=!!(grassTex&&textures?.ground_sand&&textures?.ground_stone);
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,...(grassTex?{bumpMap:grassTex,bumpScale:.095}:{})});
 // Real world-position detail: fine grass, sand, rock mottling, not blurry map pixels.
 material.onBeforeCompile=shader=>{
  shader.uniforms.coastBase={value:new T.Vector3(lon*66*ucos,0,-lat*66)};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCoastDetail;\nvarying float vCoastSlope;\nattribute float coastDistance;\nvarying float vCoastDistance;\nuniform vec3 coastBase;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCoastDetail = position + coastBase; vCoastSlope = length(normal.xz);vCoastDistance=coastDistance;');
  const common='#include <common>\nvarying vec3 vCoastDetail;\nvarying float vCoastSlope;\nvarying float vCoastDistance;\nfloat coastHash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}\nfloat coastNoise(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(coastHash(i),coastHash(i+vec2(1,0)),f.x),mix(coastHash(i+vec2(0,1)),coastHash(i+vec2(1,1)),f.x),f.y);}';
  let mixColor='float cFine=coastNoise(vCoastDetail.xz*4.0);float cBroad=coastNoise(vCoastDetail.xz*.55);float cLow=coastNoise(vCoastDetail.xz*.16);diffuseColor.rgb*=.85+.12*cFine+.12*cBroad+.10*cLow;';
  if(groundMaps){shader.uniforms.coastGrass={value:grassTex};shader.uniforms.coastSand={value:textures.ground_sand};shader.uniforms.coastStone={value:textures.ground_stone};shader.fragmentShader=shader.fragmentShader.replace('#include <common>',common+'\nuniform sampler2D coastGrass;uniform sampler2D coastSand;uniform sampler2D coastStone;vec3 coastSeam(sampler2D tex,vec2 uv){vec2 f=fract(uv),edge=min(f,1.-f),w=smoothstep(vec2(.035),vec2(.22),edge);vec3 a=texture2D(tex,uv).rgb,b=texture2D(tex,uv+vec2(.5,0.)).rgb,c=texture2D(tex,uv+vec2(0.,.5)).rgb,d=texture2D(tex,uv+vec2(.5,.5)).rgb;return mix(mix(d,c,w.x),mix(b,a,w.x),w.y);}');mixColor+='vec2 worldCoast=vCoastDetail.xz;vec2 warp=vec2(coastNoise(worldCoast*.079+vec2(17.3,42.7)),coastNoise(worldCoast*.091+vec2(81.4,-9.6)))-.5;vec2 uvCoast=worldCoast/3.8+warp*.72;vec3 sg=coastSeam(coastGrass,uvCoast);vec3 ss=coastSeam(coastSand,uvCoast*1.3);vec3 sr=coastSeam(coastStone,uvCoast*.85);sg*=mix(vec3(.75,.81,.68),vec3(1.13,1.04,.90),smoothstep(.20,.81,.62*cLow+.38*cBroad));ss*=mix(.88,1.08,cBroad);sr*=mix(vec3(.83,.88,.92),vec3(1.10,1.04,.97),cBroad);float shore=vCoastDistance< -500.?1.-smoothstep(.26,1.45,vCoastDetail.y):1.-smoothstep(.35,2.5,vCoastDistance);float rock=smoothstep(.43,.79,vCoastSlope)*smoothstep(.75,3.6,vCoastDetail.y);vec3 painted=mix(mix(sg,ss,shore),sr,rock);diffuseColor.rgb=mix(diffuseColor.rgb,painted,.60);';}
  else shader.fragmentShader=shader.fragmentShader.replace('#include <common>',common);
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+mixColor);
 };
 material.customProgramCacheKey=()=>groundMaps?'coast-painted-055':'coast-fallback-055';
 const ground=new T.Mesh(geometry,material);group.add(ground);if(apronVerts.length){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(apronVerts,3));g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(apronColors,4));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,transparent:true,opacity:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.name="proof-blocked-shallow-fringe";group.add(m);}
 // Exact interpolated height on the same triangles that are rendered.
 function sample(lo,la){const ii=(lon+wrap(lo-lon))/r,jj=-la/r,i=Math.floor(ii),j=Math.floor(jj),c=cells.get(key(i,j));if(!c||water(lo,la)!==false||!revealed(lo,la)||proof?.distance(lo,la)!=null&&(proof.distance(lo,la)<=0||shapeScore(ii,jj)<=0))return null;const u=ii-i,v=jj-j,H=c.v.map(v=>v[1]);return u+v<=1?H[0]+u*(H[1]-H[0])+v*(H[3]-H[0]):H[2]+(1-u)*(H[3]-H[2])+(1-v)*(H[1]-H[2])}
 function surfaceAt(lo,la){if(water(lo,la)!==false||!revealed(lo,la)||dist(lo,la,lon,lat)<clearance)return null;const x=(lon+wrap(lo-lon))/r,y=-la/r,i=Math.floor(x),j=Math.floor(y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)for(const q of surfaceMap.get(key(i+dx,j+dy))||[]){const [a,b,c]=q,u=b[0]-a[0],v=b[1]-a[1],w=c[0]-a[0],z=c[1]-a[1],det=u*z-v*w;if(Math.abs(det)<1e-10)continue;const m=((x-a[0])*z-(y-a[1])*w)/det,n=(u*(y-a[1])-v*(x-a[0]))/det;if(m>=-1e-6&&n>=-1e-6&&m+n<=1.000001)return Math.max(.035,detailHeight(...a))*(1-m-n)+Math.max(.035,detailHeight(...b))*m+Math.max(.035,detailHeight(...c))*n;}return null;}
 function visualHeight(lo,la){const ii=(lon+wrap(lo-lon))/r,jj=-la/r;if(water(lo,la)!==false||!revealed(lo,la)||dist(lo,la,lon,lat)<clearance||ii<i0||ii>i1||jj<j0||jj>j1)return 0;return Math.max(0,detailHeight(ii,jj));}
 const batches={},dummy=new T.Object3D(),tints=new T.Color(),checks={settlements:0,warehouseHomes:0,civicHomes:0,domesticHomes:0,quayAnchors:0,quayPorts:{},portHomes:{},settlementTreeSkips:0,buildingFootprintTests:0,buildingFootprintRejected:0,buildingFootprintAccepted:0,proofDryCrossings,proofDryTests,proofApron,proofNearHeight,proofMaxHeight,proofElev:proof?.elevLoaded||[],proofMode:proof?.mode||'legacy',proofCanonicalOnly:!!proof?.canonicalOnly,proofFine:proof?.fine||[],proofVector:proof?.loaded||[],clearance,textureSeam:groundMaps?'4-crossfade+world-warp':'fallback',forestClumps:0,forestClearings:0,treeMin:Infinity,treeMax:0,trees:0,rocks:0,homes:0,piers:0,grounded:0,invalid:0,landCells:cells.size,waterCells:wet,coastInvalid:bad,fogSuppressedLand:hidden,refinedFaces,fullFaces,portStyles:{},homeStyles:{},roads:0,roadSegments:0,stonePiers:0,woodPiers:0,natureTextures:0,groundTextures:groundMaps?3:0,foliageCards:0,branches:0,rockTextured:0};
 const gable=new T.BufferGeometry();const gv=[[-.5,-.5,-.5],[.5,-.5,-.5],[0,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[0,.5,.5]],gt=[0,2,1,3,4,5,0,3,5,0,5,2,1,2,5,1,5,4,0,1,4,0,4,3];gable.setAttribute('position',new T.Float32BufferAttribute(gt.flatMap(i=>gv[i]),3));gable.computeVertexNormals();gable.setAttribute('uv',new T.Float32BufferAttribute(gt.flatMap(i=>[gv[i][0]+.5,gv[i][2]+.5]),2));
 function hipGeometry(sweep){const g=new T.BufferGeometry(),p=[],uv=[],idx=[],cols=8,rows=8;for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){const x=i/cols-.5,z=j/rows-.5,ax=Math.abs(x)*2,az=Math.abs(z)*2,y=-.45+.9*(1-Math.pow(az,.75))*(1-.38*Math.pow(ax,5))+sweep*(Math.pow(az,4)+.8*Math.pow(ax,6));p.push(x,y,z);uv.push(i/cols,j/rows)}for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=j*(cols+1)+i;idx.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
 function boulder(seed){const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),q=.5+.5*Math.sin(x*6.3+z*4.8+seed),layer=Math.sin(y*9.5+seed*.8)*.06;a.setXYZ(i,x*(.87+q*.21)+layer,Math.max(-.62,y*.77)+Math.sin(x*3+z*3+seed)*.08,z*(.82+.22*(1-q))-layer)}a.needsUpdate=true;g.computeVertexNormals();const color=[];for(let i=0;i<a.count;i++){const y=a.getY(i),x=a.getX(i),z=a.getZ(i),layer=.5+.5*Math.sin(y*15.3+seed+x*.7+z*.4),shade=.76+.21*layer;color.push(shade+.025,shade,shade*.95);}g.setAttribute('color',new T.Float32BufferAttribute(color,3));return g}
 function palmRibbon(){const g=new T.BufferGeometry(),p=[],uv=[],idx=[],N=8;for(let i=0;i<=N;i++){const t=i/N,wide=(.16+.84*Math.sin(Math.PI*t))*.5,y=.12*Math.sin(t*Math.PI)-.36*t*t;for(const x of [-wide,wide]){p.push(x,y,t);{const across=x/Math.max(.001,wide);uv.push(Math.max(0,Math.min(1,.09+.80*t+across*.28)),Math.max(0,Math.min(1,.06+.86*t-across*.28)));}}}for(let i=0;i<N;i++){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
 const paintedNature=!!(textures?.tree_broad&&textures?.tree_pine&&textures?.tree_palm&&textures?.tree_broad_branch&&textures?.tree_pine_branch),shape={gable,gableJapan:gable.clone(),gableTropical:gable.clone(),wall:new T.BoxGeometry(1,1,1),wharf:new T.BoxGeometry(1,1,1),hip:hipGeometry(.13),hipMing:hipGeometry(.23),dome:new T.SphereGeometry(1,9,5,0,Math.PI*2,0,Math.PI/2),trunk:new T.CylinderGeometry(.43,1,1,7),branch:new T.CylinderGeometry(.25,.85,1,5),leaf:new T.IcosahedronGeometry(1,0),pine:new T.ConeGeometry(1,1,7),rock:new T.DodecahedronGeometry(1,0),rockA:boulder(1),rockB:boulder(2.9),rockC:boulder(5.7),block:new T.BoxGeometry(1,1,1),roof:new T.CylinderGeometry(0,.707,1,4,1,false,Math.PI*.25),frond:new T.SphereGeometry(1,7,4),pole:new T.CylinderGeometry(.85,1,1,5),broadCard:new T.PlaneGeometry(1,1),broadTwig:new T.PlaneGeometry(1,1),pineCard:new T.PlaneGeometry(1,1),pineTwig:new T.PlaneGeometry(1,1),palmCard:palmRibbon()};
 const textureBy={hip:textures?.harbor_tiles_east||textures?.ground_stone,hipMing:textures?.harbor_tiles_east||textures?.ground_stone,gable:textures?.harbor_tiles_europe||textures?.ground_stone,gableJapan:textures?.harbor_tiles_east||textures?.ground_stone,wall:textures?.harbor_plaster||textures?.ground_stone,wharf:textures?.harbor_wood,broadCard:textures?.tree_broad,broadTwig:textures?.tree_broad_branch,pineCard:textures?.tree_pine,pineTwig:textures?.tree_pine_branch,palmCard:textures?.tree_palm,rockA:textures?.rock,rockB:textures?.rock,rockC:textures?.rock};
 checks.natureTextures=paintedNature?5:0;checks.rockTextured=textures?.rock?1:0;
 function put(type,x,y,z,sx,sy,sz,tint,angle=0,tilt=0){if(!batches[type])batches[type]=[];batches[type].push({x,y,z,sx,sy,sz,tint,angle,tilt})}
 function tree(lo,la,s,k,biome,near){const h=sample(lo,la);if(h==null||(proof?.distance(lo,la)!=null?proof.distance(lo,la)<2:h<.48))return;const [x,z]=project(lo,la),a=k*Math.PI*2,detail=near&&(dist(lo,la,lon,lat)<(mobile?44:63));
  put('trunk',x,h+s*.43,z,.060*s,.87*s,.065*s,0x6a5440,a,.045);
  if(paintedNature){
   const card=(type,dx,y,dz,w,ht,yaw,tilt,tint=0xffffff)=>{put(type,x+dx,h+y,z+dz,w,ht,type==='palmCard'?ht:1,tint,yaw,tilt);checks.foliageCards++};
   if(biome==='palm'){
    const n=detail?7:4;for(let d=0;d<n;d++){const q=a+d*Math.PI*2/n;card('palmCard',0,s*.91,0,.52*s,.83*s,q,.05,d%2?0xe2f2d5:0xffffff)}
   }else if(biome==='pine'){
    const n=detail?3:2;for(let level=0;level<(detail?4:3);level++){const w=s*(1-level*.17);for(let d=0;d<n;d++){const q=a+d*Math.PI/n+level*.31;card(level===0?'pineTwig':'pineCard',0,s*(.42+.19*level),0,w,.44*s,q,level===0?.55:.28,d%2?0xe7eedc:0xffffff)}}
   }else{
    const n=detail?4:2;for(let d=0;d<n;d++){const q=a+d*Math.PI/n,shift=detail?s*.12:0;card('broadCard',Math.sin(q)*shift,s*(.82+.035*(d%2)),Math.cos(q)*shift,1.22*s,.88*s,q,d%2?.72:.30,d%2?0xdae3b6:0xe6e8cf)}
    if(detail)for(let d=0;d<4;d++){const q=a+d*Math.PI/2,dx=Math.sin(q)*s*.19,dz=Math.cos(q)*s*.19;put('branch',x+dx*.52,h+s*.64,z+dz*.52,.036*s,.53*s,.036*s,0x6d5843,q,.72);checks.branches++;card('broadTwig',dx,s*.78,dz,.59*s,.48*s,q+.4,.44,0xf6f5e8)}
   }
  }else if(biome==='palm'){
   for(let d=0;d<6;d++){const ang=a+d*Math.PI/3;put('frond',x+Math.sin(ang)*s*.29,h+s*.98,z+Math.cos(ang)*s*.29,.16*s,.075*s,.48*s,d%2?0x4d763f:0x668c47,ang,.14)}
  }else if(biome==='pine'){
   for(let d=0;d<3;d++)put('pine',x,h+s*(.55+d*.22),z,.38*s*(1-d*.16),.62*s,.38*s*(1-d*.16),[0x456b44,0x547c4c,0x668b55][d],a);
  }else{
   put('leaf',x,h+s*.82,z,.39*s,.38*s,.38*s,0x476b3e,a);
   for(let d=0;d<3;d++){const ang=a+d*Math.PI*2/3;put('leaf',x+Math.sin(ang)*s*.23,h+s*(.82+.07*d),z+Math.cos(ang)*s*.23,.28*s,.30*s,.28*s,[0x557d45,0x668849,0x3f643c][d],ang);}
  }
  checks.trees++;checks.treeMin=Math.min(checks.treeMin,s);checks.treeMax=Math.max(checks.treeMax,s);checks.grounded++;
 }
 function rock(lo,la,s,k){const h=sample(lo,la);if(h==null)return;const [x,z]=project(lo,la),type=textures?.rock?['rockA','rockB','rockC'][Math.min(2,Math.floor(k*3))]:'rock';put(type,x,h+s*.24,z,s*.53,s*.47,s*.39,textures?.rock?(k>.5?0xdddfcb:0xb5bab2):(k>.5?0x78786c:0x626762),k*6.28,.10+k*.22);checks.rocks++;checks.grounded++}
 function forestNoise(x,y,k){const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy,a=u*u*(3-2*u),b=v*v*(3-2*v),w=(m,n,t)=>m+(n-m)*t;return w(w(hash(ix,iy,k),hash(ix+1,iy,k),a),w(hash(ix,iy+1,k),hash(ix+1,iy+1,k),a),b)}
 const ordered=[...cells.values()].sort((a,b)=>a.d-b.d),treeCap=mobile?580:1000,rockCap=mobile?165:320;
 // Place roofed houses only on actual dry terrain surrounding real known ports.
 // Port coordinates sometimes lie on sea. Search dry cells, never invent islands.
 const markerList=[],occupied=[],settlementZones=[],streetVerts=[],streetColors=[];
 function street(a,b,style){if(!a||!b)return false;const L=dist(a[0],a[1],b[0],b[1]);if(L<1.6||L>14)return false;const [ax,az]=project(...a),[bx,bz]=project(...b),dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<.5)return false;const width=style==='europe'||style==='arab'?.32:.23,wx=-dz/len*width,wz=dx/len*width,cos=Math.max(.15,Math.cos(lat*Math.PI/180)),steps=Math.max(3,Math.ceil(len/.64)),points=[];
  for(let i=0;i<=steps;i++){const t=i/steps,x=ax+dx*t,z=az+dz*t,lo=wrap(lon+(x)/(66*cos)),la=lat-z/66,edge=[];for(const side of [-1,1]){const u=x+wx*side,v=z+wz*side,L2=wrap(lon+u/(66*cos)),A2=lat-v/66,H=surfaceAt(L2,A2);if(H==null||water(L2,A2)!==false)return false;edge.push([u,H+.045,v])}if(surfaceAt(lo,la)==null)return false;points.push(edge)}
  const color=new T.Color(style==='europe'?0xb3aa94:style==='arab'?0xc2b195:style==='tropical'?0xb9a17d:0xb6a484),face=[];const supported=(x,z)=>{const L=wrap(lon+x/(66*cos)),A=lat-z/66;return surfaceAt(L,A)!=null&&water(L,A)===false&&revealed(L,A)};for(let i=0;i<steps;i++){const [a,b]=points[i],[c,d]=points[i+1];for(const tri of [[a,c,b],[b,c,d]]){const x=(tri[0][0]+tri[1][0]+tri[2][0])/3,z=(tri[0][2]+tri[1][2]+tri[2][2])/3;if((proof&&!proof.safe(tri.map(q=>[wrap(lon+q[0]/(66*cos)),lat-q[2]/66])))||!supported(x,z)||tri.some((q,k)=>{const t=tri[(k+1)%3];return !supported((q[0]+t[0])/2,(q[2]+t[2])/2)}))return false;face.push(...tri);}}for(const p of face){streetVerts.push(...p);streetColors.push(color.r,color.g,color.b)}checks.roadSegments+=steps;checks.roads++;return true;}

 for(const p of ports.filter(p=>Number.isFinite(p.lon)&&Number.isFinite(p.lat)&&dist(p.lon,p.lat,lon,lat)<190).sort((a,b)=>dist(a.lon,a.lat,lon,lat)-dist(b.lon,b.lat,lon,lat)).slice(0,mobile?10:16)){
  const [px,pz]=project(p.lon,p.lat),anchorHeight=sample(p.lon,p.lat),nat=(p.nat||'')+' '+(p.biome||'');
  const style=/조선|고려/.test(nat)?'joseon':/일본|류큐|왜/.test(nat)?'japan':/명|중국/.test(nat)?'ming':/아라비아|이집트|페르시아|튀르크|오스만/.test(nat)?'arab':/잉글랜드|이베리아|프랑스|이탈리아|베네치아|포르투갈|유럽/.test(nat)?'europe':p.region===1?'joseon':p.region===2?'japan':[3,4,5,6].includes(p.region)?'ming':p.region===11?'arab':[14,15].includes(p.region)?'europe':'tropical';
  checks.portStyles[style]=(checks.portStyles[style]||0)+1;
  const nearby=ordered.filter(c=>dist(...c.mid,p.lon,p.lat)<=27&&Math.max(...c.v.map(x=>x[1]))-Math.min(...c.v.map(x=>x[1]))<=3.0).sort((a,b)=>dist(...a.mid,p.lon,p.lat)-dist(...b.mid,p.lon,p.lat));
  let buildings=0,landing=null;const houses=[],lotFronts=[],major=p.kind==='port'&&dist(p.lon,p.lat,lon,lat)<105,cap=p.kind==='village'?3:major?(mobile?12:17):7;
  const host=nearby[0],cos=Math.max(.15,Math.cos(lat*Math.PI/180));let yaw=0;
  if(host){const [L,A]=host.mid;let nearWater=Infinity;for(let d=0;d<16;d++){const a=d*Math.PI/8;for(let n=.3;n<10;n+=.3){const q=[wrap(L+Math.sin(a)*n/(66*cos)),A-Math.cos(a)*n/66];if(water(...q)===true){if(n<nearWater){nearWater=n;yaw=a}break}}}}
  const lots=[];if(host&&major){const [cx,cz]=project(...host.mid),ca=Math.cos(yaw),sa=Math.sin(yaw);for(let row=-2;row<=3;row++)for(let col=-3;col<=3;col++){const step=3.55,rx=col*step+.27*Math.sin(row*3.07)+.33*Math.sin(col*4.29+row*3.56),rz=row*step+.31*Math.sin(col*4.1+row*2.77),xx=cx+rx*ca+rz*sa,zz=cz-rx*sa+rz*ca,mid=[wrap(lon+xx/(66*cos)),lat-zz/66],i=Math.floor((lon+wrap(mid[0]-lon))/r),j=Math.floor(-mid[1]/r);if(sample(...mid)==null||dist(...mid,p.lon,p.lat)>23)continue;const front=row>=0,priority=Math.hypot(col,row*.9)+(front?0:.22)+hash(i,j,col+row*17)*.12;lots.push({mid,i,j,row,col,priority,grid:true})}lots.sort((a,b)=>a.priority-b.priority);checks.settlements++;settlementZones.push([cx,cz,10.5]);}
  lots.push(...nearby);
  for(const c of lots){if(buildings>=cap)break;
   const [lo,la]=c.mid,k=hash(c.i*13+buildings,c.j*7,47),h=sample(lo,la),[x,z]=project(lo,la),role=major?(buildings===2?'civic':buildings<2||buildings%6===0?'warehouse':'domestic'):'domestic',s=(.92+k*.35)*(role==='civic'?1.20:1);
   if(h==null||(proof?.distance(lo,la)!=null?proof.distance(lo,la)<1:h<.3)||occupied.some(q=>Math.hypot(q[0]-x,q[1]-z)<(major?2.65:2.2)))continue;
   // Four footprint corners must be supported by the actual terrain and fog.
   let hs=[];const lotAngle=major?yaw+(hash(c.i*17+buildings,c.j*9,54)-.5)*(style==='europe'?.17:.075):(hash(c.i,c.j,104)>.5?Math.PI/2:0),ca=Math.cos(lotAngle),sa=Math.sin(lotAngle),lotW=s*(role==='warehouse'?1.20:1.00),lotD=s*(role==='warehouse'?.94:.78);if(occupied.some(q=>Math.hypot(q[0]-x,q[1]-z)<(q[2]||.4)+Math.hypot(lotW,lotD)+.08))continue;for(const dx of [-lotW,0,lotW])for(const dz of [-lotD,0,lotD]){const xx=x+dx*ca+dz*sa,zz=z-dx*sa+dz*ca;hs.push(sample(wrap(lon+xx/(66*cos)),lat-zz/66));checks.buildingFootprintTests++}if(hs.some(v=>v==null)||Math.max(...hs)-Math.min(...hs)>1.75){checks.buildingFootprintRejected+=9;continue;}checks.buildingFootprintAccepted+=9;
   const floor=Math.min(h,...hs),level=Math.max(h,...hs),lift=style==='tropical'?.40:0,base=level+lift,wallH=s*(role==='civic'?(style==='europe'?1.45:.95):role==='warehouse'?.68:style==='europe'?1.05:.72),top=base+wallH,angle=lotAngle,width=role==='warehouse'?1.35:1;
   const wall=style==='joseon'?0xcbbda0:style==='ming'?0xb68555:style==='japan'?0xd2c8ac:style==='europe'?0xb5a492:style==='arab'?0xdac19b:0xb59a6c;
   const roof=style==='joseon'?0x394e4d:style==='ming'?0x416f69:style==='japan'?0x373840:style==='europe'?0xa45c3f:style==='arab'?0x927951:0x826444;
   const tint=style==='ming'?0x8d3f2d:style==='japan'?0x3c342d:0x5c4b37;
   // local house model pieces share geometry/material in instanced batches.
   function part(type,dx,dy,dz,sx,sy,sz,t,rot=0){const ca=Math.cos(angle),sa=Math.sin(angle);put(type,x+dx*ca+dz*sa,dy,z-dx*sa+dz*ca,sx,sy,sz,t,angle+rot)}
   part('block',0,style==='tropical'?level+lift-.06:(floor+base)/2-.025,0,s*1.39*width,style==='tropical'?.12:Math.max(.13,base-floor+.10),s*1.10,style==='arab'||style==='europe'?0x9c8d76:0x786b50);
   part('wall',0,base+wallH*.5,0,s*1.16*width,wallH,s*.87,wall);
   if(style==='arab'){
    part('block',0,top+.06,0,s*1.34,.12,s*1.04,roof);part('block',0,top+.19,0,s*.90,.23,s*.57,0xc8ad84);
    if(buildings===0)part('dome',0,top+.31,0,s*.35,s*.32,s*.29,0xd6c3a1);
   }else if(style==='ming'){
    part('hipMing',0,top+.24*s,0,s*1.70*width,.72*s,s*1.36,roof);
    if(role==='civic'){part('wall',0,top+.52*s,0,s*.85,s*.22,s*.70,tint);part('hipMing',0,top+.77*s,0,s*1.25,.49*s,s*.97,0x335d56)}
   }else if(style==='joseon'){
    part('hip',0,top+.21*s,0,s*1.63*width,.63*s,s*1.34,roof);part('block',0,top+.48*s,0,s*.60*width,.08,.09,0x405957);if(role==='civic'){part('wall',0,top+.55*s,0,s*.92,s*.30,s*.72,0xd2c8ad);part('hip',0,top+.88*s,0,s*1.24,.52*s,s*1.06,0x344b4a);}
   }else{
    part(style==='japan'?'gableJapan':style==='tropical'?'gableTropical':'gable',0,top+.30*s,0,s*1.58*width,.85*s,s*1.24,roof);
    if(style==='europe'){part('block',s*.35,top+.58*s,0,s*.15,s*.45,s*.18,0x86735b);if(role==='civic'){part('wall',0,top+s*.74,0,s*.54,s*1.12,s*.47,0xa9a291);part('roof',0,top+s*1.70,0,s*.45,s*.84,s*.45,0x614f48);part('block',0,top+s*1.16,s*.25,s*.20,s*.26,.052,0x50554f);}}
    if(style==='japan')part('block',0,top+.57*s,0,s*.95,.08,.09,0x4c4a43);
   }
   for(const j of [-1,1]){part('block',j*s*.49,base+wallH*.5,s*.45,.095,wallH+.05,.09,tint);part('block',j*s*.49,base+wallH*.5,-s*.43,.075,wallH,.075,tint);part('block',j*s*.29,base+wallH*.53,s*.449,s*.21,s*.23,.045,style==='japan'?0x8e8b72:0x4b5045)}
   part('block',0,base+wallH*.30,s*.449,s*(role==='warehouse'?.48:.24),wallH*.60,.055,0x514232);if(role==='warehouse'){part('block',0,base+wallH*.48,s*.46,s*.05,wallH*.68,.055,0x8a7351);for(const d of [-1,1])part('wharf',d*s*.47,base+.16,s*.70,.34,.28,.29,0xb0966b);}
   if(style==='joseon'||style==='ming'||style==='japan'){part('block',0,base+wallH*.78,s*.448,s*1.16,.07,.06,tint);part('block',0,base+wallH*.12,s*.448,s*1.16,.06,.05,tint);part('block',0,base+.055,s*.60,s*1.34,.10,s*.30,0x887557)}
   if(style==='tropical')for(const dx of [-s*.45,s*.45])for(const dz of [-s*.34,s*.34])part('pole',dx,(floor+base)*.5,dz,.09,base-floor+.12,.09,0x665337);
   if(style==='europe'){part('block',0,base+wallH*.58,s*.45,.08,wallH,.065,0x5c4636);part('block',0,base+wallH*.60,s*.45,s*1.15,.06,.065,0x5c4636)}
   occupied.push([x,z,Math.hypot(lotW,lotD)]);houses.push([lo,la]);const depth=s*.91,fx=x+Math.sin(angle)*depth,fz=z+Math.cos(angle)*depth,front=[wrap(lon+fx/(66*cos)),lat-fz/66];lotFronts.push(sample(...front)!=null?front:[lo,la]);checks[role==='warehouse'?'warehouseHomes':role==='civic'?'civicHomes':'domesticHomes']++;if(!landing)landing=[lo,la,x,z,h];buildings++;checks.homes++;checks.grounded++;checks.homeStyles[style]=(checks.homeStyles[style]||0)+1;
  }
  // Link neighboring houses using short ground-following streets. Roads are never used by navigation.
  for(let i=1;i<lotFronts.length;i++){const a=lotFronts[i],neighbors=lotFronts.slice(0,i).sort((b,c)=>dist(...a,...b)-dist(...a,...c));for(const b of neighbors.slice(0,3))if(street(a,b,style))break;}
  // A real coastal quay: seek a wet edge adjoining a dry mesh cell near the
  // actual known harbor. A port's dot can be inland; then select the nearest
  // validated shoreline rather than stretching the pier toward its dot.
  // All deck width/length samples must remain in water and revealed.
  let quay=null;
  const docks=(p.visualDocks||[]).filter(q=>Array.isArray(q)&&Number.isFinite(q[0]+q[1])&&dist(...q,p.lon,p.lat)<65),dockDist=c=>Math.min(...docks.map(q=>dist(...c.mid,...q)),Infinity),quayCells=nearby.slice(0,64);if(docks.length){const extra=ordered.filter(c=>dockDist(c)<18&&Math.max(...c.v.map(q=>q[1]))-Math.min(...c.v.map(q=>q[1]))<2.5).sort((a,b)=>dockDist(a)-dockDist(b));for(const c of extra.slice(0,45))if(!quayCells.includes(c))quayCells.push(c);}
  if(landing)for(const c of quayCells){
   const [L,A]=c.mid,cos=Math.max(.15,Math.cos(lat*Math.PI/180));
   for(let d=0;d<8;d++){
    const angle=d*Math.PI/4,dx=Math.sin(angle),dz=Math.cos(angle),point=(t,w=0)=>[wrap(L+(dx*t+Math.cos(angle)*w)/(66*cos)),A-(dz*t-Math.sin(angle)*w)/66];
    let edge=null;
    for(let t=.4;t<=10.0;t+=.25){const p0=point(t);if(water(...p0)===true){edge=t;break}}
    if(edge==null||(dist(L,A,p.lon,p.lat)>21&&dockDist(c)>18))continue;
    const wide=style==='europe'||style==='arab'?.36:.27;let len=null;for(const length of [4.8,3.9,3.1,2.25,1.65]){let ok=true;for(let t=edge+.18;t<=edge+length+.18;t+=.19)for(const w of [-wide,0,wide]){const pp=point(t,w);if(water(...pp)!==true||!revealed(...pp)||dist(...pp,lon,lat)<7.0)ok=false}if(ok){len=length;break}}if(len==null)continue;
    const start=point(edge+.18),end=point(edge+len+.18),[x,z]=project(...start),[ex,ez]=project(...end);
    if(occupied.some(o=>Math.hypot(o[0]-x,o[1]-z)<.6))continue;
    let approach=null,approachH=null;for(let t=edge-.12;t>=Math.max(0,edge-4.4);t-=.15){const q=point(t),h=surfaceAt(...q);if(h!=null&&Math.abs(h-(style==='europe'||style==='arab'?.40:.47))<2.0&&[-wide*.44,wide*.44].every(w=>surfaceAt(...point(t,w))!=null)){approach=q;approachH=h;break}}if(!approach)continue;quay={x,z,ex,ez,angle,wide,shore:[L,A],approach,approachH};break;
   }if(quay)break;
  }
  if(quay){let {x,z,ex,ez,angle,wide,shore,approach,approachH}=quay;const span=Math.hypot(ex-x,ez-z),stone=style==='europe'||style==='arab',width=wide*2,quayColor=stone?0x9f9176:style==='ming'?0x76563a:0x766044;
   put(stone?'block':'wharf',(x+ex)/2,stone?.16:.39,(z+ez)/2,width,stone?.48:.14,span,quayColor,angle);
   for(let f=.1;f<.95;f+=.13)put('block',x+(ex-x)*f,stone?.41:.48,z+(ez-z)*f,width,.035,.035,stone?0x827664:0x594b3d,angle);
   if(stone){for(const f of [.12,.38,.64,.88])for(const m of [-1,1])put('block',x+(ex-x)*f+m*.27*Math.cos(angle),.20,z+(ez-z)*f-m*.27*Math.sin(angle),.14,.48,.27,0x8b7e68,angle);checks.stonePiers++}
   else{for(let t=0;t<=1.01;t+=.25)for(const m of [-1,1])put('pole',x+(ex-x)*t+m*.22*Math.cos(angle),.13,z+(ez-z)*t-m*.22*Math.sin(angle),.07,.62,.07,0x594d37);checks.woodPiers++}
   for(const t of [.05,.95])put('pole',x+(ex-x)*t,.52,z+(ez-z)*t,.08,.4,.08,0x6d5941);
   const [ax,az]=project(...approach),aH=approachH,link=Math.hypot(x-ax,z-az);if(aH!=null&&link<4.8){const deck=stone?.40:.47,dh=deck-aH+.02;put(stone?'block':'wharf',(ax+x)*.5,(aH+deck)*.5,(az+z)*.5,width*.80,.12,Math.hypot(link,dh),quayColor,angle,-Math.atan2(dh,link));checks.quayAnchors++;checks.quayPorts[p.ko]=(checks.quayPorts[p.ko]||0)+1;}if(landing){const near=lotFronts.slice().sort((a,b)=>dist(...a,...shore)-dist(...b,...shore))[0];if(near&&dist(...near,...shore)>14){const [sx,sz]=project(...shore),[nx,nz]=project(...near),length=Math.hypot(nx-sx,nz-sz),n=Math.ceil(length/9),route=[shore];for(let t=1;t<n;t++){const x=sx+(nx-sx)*t/n,z=sz+(nz-sz)*t/n,q=[wrap(lon+x/(66*cos)),lat-z/66];if(surfaceAt(...q)!=null)route.push(q);}route.push(near);for(let t=1;t<route.length;t++)street(route[t-1],route[t],style);}else street(near||[landing[0],landing[1]],shore,style);street(shore,approach,style);}
   checks.piers++;occupied.push([x,z]);
  }
  checks.portHomes[p.ko]=buildings;markerList.push({port:p,x:px,z:pz,y:Math.max(anchorHeight||0,landing?.[4]||0)+(major?4.0:2.8),homes:buildings});
 }
 for(const c of ordered){if(c.d>175)break;const {i,j,mid}=c,[lo,la]=mid;const arid=Math.abs(la)<34&&((lo>-20&&lo<63&&la>13)||(lo>110&&lo<150&&la< -15)),biome=Math.abs(la)<24?'palm':(Math.abs(la)>43?'pine':'leaf');
  const cluster=.76*forestNoise(i*.093,j*.093,51)+.24*forestNoise(i*.31,j*.31,87),near=c.d<85,n=near?(arid?1:5):(arid?0:1),[cx,cz]=project(lo,la),town=settlementZones.some(q=>Math.hypot(q[0]-cx,q[1]-cz)<q[2]);if(cluster>.61)checks.forestClumps++;if(cluster<.31)checks.forestClearings++;
  for(let k=0;k<n&&checks.trees<treeCap;k++){if(town&&hash(i,j,78+k)>.10){checks.settlementTreeSkips++;continue;}if(hash(i,j,8+k)>(arid?.045+.12*cluster:.018+.92*Math.pow(Math.max(0,(cluster-.19)/.81),1.18)))continue;const p=geog(i+.16+.68*hash(i,j,12+k),j+.16+.68*hash(i,j,19+k));if(occupied.some(q=>{const [x,z]=project(...p);return Math.hypot(q[0]-x,q[1]-z)<1.35}))continue;{const variety=hash(i,j,35+k),species=arid?'palm':Math.abs(la)<24?(variety<.56?'palm':'leaf'):Math.abs(la)>43?(variety<.78?'pine':'leaf'):(variety<.22?'pine':'leaf'),size=.55+1.95*Math.pow(hash(i,j,k),1.65);tree(...p,size,hash(i,j,4+k),species,near)}}
  if(checks.rocks<rockCap&&!town&&hash(i,j,28)<(.085+.21*Math.pow(1-cluster,1.4))){const p=geog(i+.15+.7*hash(i,j,29),j+.15+.7*hash(i,j,30));if(!occupied.some(q=>{const [x,z]=project(...p);return Math.hypot(q[0]-x,q[1]-z)<1.15}))rock(...p,.45+hash(i,j,31)*.85,hash(i,j,32))}
 }
 // No per-tree drawcalls: all pieces of each shape share one material and instance buffer.
 for(const [type,arr] of Object.entries(batches)){const tex=textureBy[type],foliage=/Card|Twig/.test(type),mat=new T.MeshStandardMaterial({roughness:1,vertexColors:/^rock[A-C]$/.test(type),...(tex?{map:tex,...(foliage?{alphaTest:.49,side:T.DoubleSide,transparent:false}:(/^rock/.test(type)?{bumpMap:tex,bumpScale:.17}:{}))}:{})}),mesh=new T.InstancedMesh(shape[type],mat,arr.length);if(['hip','hipMing','gable','gableJapan'].includes(type)&&tex){mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\n vec2 uv=vMapUv;float row=floor(uv.y*10.0);float u=fract(uv.x*13.0+mod(row,2.0)*0.47);float v=fract(uv.y*10.0);float edge=smoothstep(.025,.10,u)*smoothstep(.025,.10,1.-u)*smoothstep(.02,.15,v);float fine=texture2D(map,uv*1.5).r;diffuseColor.rgb*=mix(.68,.97,edge)*mix(.87,1.12,fine);\n#endif');};mat.customProgramCacheKey=()=> 'roof-grooves-057';}arr.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.sx,p.sy,p.sz);dummy.rotation.set(p.tilt,p.angle,0,'YXZ');dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tints.setHex(p.tint))});mesh.computeBoundingSphere();group.add(mesh);checks[type+'Instances']=arr.length;}
 for(const [type,g] of Object.entries(shape))if(!batches[type])g.dispose();
 if(streetVerts.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(streetVerts,3));g.setAttribute('color',new T.Float32BufferAttribute(streetColors,3));g.computeVertexNormals();const uv=[];for(let i=0;i<streetVerts.length;i+=3)uv.push(streetVerts[i]/2.5,streetVerts[i+2]/2.5);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,...(textures?.ground_road?{map:textures.ground_road,bumpMap:textures.ground_road,bumpScale:.045}:{})}));if(textures?.ground_road){m.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvec3 coastSeam(sampler2D tex,vec2 uv){vec2 f=fract(uv),edge=min(f,1.-f),w=smoothstep(vec2(.035),vec2(.22),edge);vec3 a=texture2D(tex,uv).rgb,b=texture2D(tex,uv+vec2(.5,0.)).rgb,c=texture2D(tex,uv+vec2(0.,.5)).rgb,d=texture2D(tex,uv+vec2(.5,.5)).rgb;return mix(mix(d,c,w.x),mix(b,a,w.x),w.y);}').replace('#include <map_fragment>','#ifdef USE_MAP\n diffuseColor *= vec4(coastSeam(map,vMapUv),1.);\n#endif');};m.material.customProgramCacheKey=()=> 'road-seam-055';}m.name='harbor-street-visual';group.add(m)}
 surfaceMap.clear();if(!checks.trees)checks.treeMin=0;checks.batchCount=Object.keys(batches).length;checks.portMarkers=markerList.length;
 return {group,markers:markerList,checks,sample,visualHeight};
}
