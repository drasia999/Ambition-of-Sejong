export function polarLayer(T,world){
 const group=new T.Group();world.add(group);let last='',originKey='',proofKey=null,entries=[],job=null,stamp=0;const dummy=new T.Object3D();
 function shape(berg,variant){
  const n=innerWidth<600?18:24,p=[],c=[],rings=berg?6:4,seed=variant*2.71+.32;
  const widths=berg?(variant===2?[.96,1,.99,.96,.90,.73]:variant===1?[.96,1,.92,.78,.59,.48]:[.97,1,.98,.87,.74,.60]):[.96,1,.98,.76];
  const colors=berg?[[.025,.19,.31],[.065,.37,.52],[.16,.54,.67],[.38,.72,.82],[.67,.86,.93],[.80,.91,.95]]:[[.045,.25,.38],[.12,.48,.59],[.65,.85,.89],[.82,.92,.94]];
  const profile=a=>variant===2?.46+.035*Math.cos(a*3+seed):variant===1?.48+.20*Math.cos(a-seed)+.085*Math.sin(a*3+seed):.51+.13*Math.cos(a*2+seed)+.06*Math.sin(a*5+seed);
  let capY=0;
  for(let k=0;k<rings;k++)for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,cut=(.5+.5*Math.cos(a*5+seed))**6,rough=1+.105*Math.sin(a*3+seed)+.075*Math.cos(a*7-seed)+.035*Math.sin(a*11+seed)-.065*cut;
   const radius=widths[k]*rough,top=berg?profile(a):.205+.011*Math.sin(a*5+seed);
   const h=berg?(k===0?-.24:k===1?.005:k===2?.13+(top-.46)*.18:k===3?top*.56:k===4?top*.84:top):(k===0?-.18:k===1?.025:k===2?top*.80:top);
   const shift=berg&&variant===1?Math.sin(seed)*k*.026:0;
   p.push(Math.cos(a)*radius*(variant===2?1.23:variant===1?1.10:1)+shift,h,Math.sin(a)*radius*(variant===2?.64:.82));
   if(k===rings-1)capY+=h/n;
   const v=colors[k],f=.88+.075*Math.cos(a*5+seed)+.025*Math.sin(a*11+k*1.8);c.push(...v.map(q=>q*f));
  }
  p.push(berg&&variant===1?Math.sin(seed)*.10:0,capY+.006,0);c.push(.82,.92,.96);
  const idx=[];for(let k=0;k<rings-1;k++)for(let i=0;i<n;i++){let a=k*n+i,b=k*n+(i+1)%n;idx.push(a,b+n,b,a,a+n,b+n)}for(let i=0;i<n;i++)idx.push((rings-1)*n+i,rings*n,(rings-1)*n+(i+1)%n);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:0,side:T.DoubleSide,emissive:0x123b52,emissiveIntensity:.11});
 mat.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 iceP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\niceP=position;');
  sh.fragmentShader='varying vec3 iceP;\nfloat iceHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat iceNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(iceHash(i),iceHash(i+vec3(1,0,0)),f.x),mix(iceHash(i+vec3(0,1,0)),iceHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(iceHash(i+vec3(0,0,1)),iceHash(i+vec3(1,0,1)),f.x),mix(iceHash(i+vec3(0,1,1)),iceHash(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float ni=iceNoise(iceP*vec3(13.,8.,13.)),detail=iceNoise(iceP*38.);
  float striations=.5+.5*sin(iceP.y*62.+ni*3.+iceP.x*6.);
  float fissure=1.-smoothstep(.018,.065,abs(iceNoise(iceP*vec3(8.,2.,8.))-.51));
  float edge=1.-smoothstep(.13,.45,iceP.y);float grooves=fissure*(.18+.40*edge);
  diffuseColor.rgb*=.80+.18*ni+.08*detail-.12*striations*edge-grooves*.30;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.04,.32,.51),grooves*.30);
  `);
 };
 const meshes=Array.from({length:6},(_,i)=>{const o=new T.InstancedMesh(shape(i>=3,i%3),mat,18);o.count=0;o.frustumCulled=false;group.add(o);return o});
 const sampleGlobal=(lo,la)=>window.JVPLANET.water(lo,la)===true;
 const footprint=(a,wet)=>{if(!wet(a.lo,a.la))return false;const rr=a.size*1.32/66,cc=Math.max(.15,Math.cos(a.la*Math.PI/180));for(let i=0;i<8;i++){const t=i*Math.PI/4;if(!wet(((a.lo+Math.cos(t)*rr/cc+540)%360)-180,a.la+Math.sin(t)*rr))return false;}return true;};
 return {update(s,origin,xy,wet,now,proof){const cpu=performance.now(),m=window.JV.dateOf(s.day).m,c=window.JVPOLAR.climate(s.lon,s.lat,m),mobile=innerWidth<600,key=[Math.floor(s.lon*5),Math.floor(s.lat*5),m,mobile].join('/'),okey=origin.join('/');
  if(c.pack+c.berg<.001&&Math.abs(s.lat)<49){for(const o of meshes)o.count=0;last='';entries=[];job=null;return {pack:0,bergs:0,climate:c,cpuMs:performance.now()-cpu,pending:false};}
  if((key!==last&&now-stamp>350||originKey!==okey||proofKey!==proof)&&!job){last=key;originKey=okey;proofKey=proof;stamp=now;const all=window.JVPOLAR.samples(s.lon,s.lat,m,2.4,.26,sampleGlobal),pack=Math.round((mobile?30:54)*c.pack),bergs=mobile?9:17;job={all,at:0,approved:[],pack,bergs,p:0,b:0,proof};}
  // Actual fine-coast footprint checks are spread over frames. No long synchronous scan.
  if(job){const start=performance.now();let tested=0;while(job.at<job.all.length&&tested<5&&(tested===0||performance.now()-start<2.0)){const a=job.all[job.at++];if(a.berg?job.b>=job.bergs:job.p>=job.pack)continue;tested++;if(footprint(a,wet)){job.approved.push(a);if(a.berg)job.b++;else job.p++;}}
   if(job.at>=job.all.length||job.b>=job.bergs&&job.p>=job.pack){if(job.proof===proof)entries=job.approved;job=null;}
  }
  const count=[0,0,0,0,0,0],center=xy(s.lon,s.lat),lane=window.JVPOLAR.corridor(s);let pack=0,bergs=0,minClearance=Infinity;
  for(const a of entries){const [x,z]=xy(a.lo,a.la),d=Math.hypot(x-center[0],z-center[1]),clear=window.JVPOLAR.clearance(s,lane,a),f=Math.max(0,Math.min(1,(d-7-a.size*1.32)/6,(clear-a.size*1.32-3)/6,(148-d)/20));if(f<.04)continue;const id=(a.berg?3:0)+Math.min(2,Math.floor(a.seed*3));if(count[id]>=18)continue;
   dummy.position.set(x,(a.berg?.015:.11)+Math.sin(now/1600+a.seed*50)*(a.berg?.025:.055),z);dummy.rotation.set(.005*Math.sin(now/1300+a.seed*40),a.yaw,.006*Math.sin(now/1450+a.seed*30));
   dummy.scale.set(a.size*f,(a.berg?a.size:Math.min(2.35,Math.max(1.9,a.size*.60)))*f,a.size*f);dummy.updateMatrix();meshes[id].setMatrixAt(count[id]++,dummy.matrix);minClearance=Math.min(minClearance,clear-a.size*1.32*f);if(a.berg)bergs++;else pack++;
  }
  for(let i=0;i<6;i++){meshes[i].count=count[i];meshes[i].instanceMatrix.needsUpdate=true;}return {pack,bergs,climate:c,minClearance:Number.isFinite(minClearance)?minClearance:null,cpuMs:performance.now()-cpu,pending:!!job};
 }};
}