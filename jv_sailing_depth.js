import * as T from './vendor/three/build/three.module.js';
import {GLTFLoader} from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {mergeVertices} from './vendor/three/examples/jsm/utils/BufferGeometryUtils.js';
import {MeshoptDecoder} from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
const lab={frame:0,position:null,motion:0,wake:0,landCells:0,waterCells:0,coastInvalid:0,active:false,model:null};
const shell=document.createElement('section');shell.id='sailing-depth-lab';shell.style.cssText='display:none;position:fixed;inset:0;z-index:100000;background:#312b22;color:#fff;font:14px system-ui';
const host=document.createElement('div');host.style.cssText='position:absolute;inset:0';
const head=document.createElement('div');head.style.cssText='position:absolute;inset:16px 14px auto;display:flex;justify-content:space-between;align-items:start;gap:8px;pointer-events:none';
head.innerHTML='<div style="background:#39291eaa;border:1px solid #bea06a;padding:10px 15px;border-radius:4px;letter-spacing:1px"><b>航海 · 항해 시점</b><div id="sail-depth-caption" style="font-size:12px;margin-top:5px;color:#f3e2b7"></div></div>';
const btn=document.createElement('button');btn.textContent='해도로 돌아가기';btn.style.cssText='pointer-events:auto;border:1px solid #c8af73;background:#39291eee url(assets/ui/jv_ui_wood_button_surface.webp) center/cover;color:#ffecc5;padding:10px 14px;border-radius:4px;font-weight:bold';head.appendChild(btn);
const foot=document.createElement('div');foot.style.cssText='position:absolute;bottom:20px;left:50%;transform:translateX(-50%);background:#39291eaa;border:1px solid #bea06a;padding:8px 16px;white-space:nowrap;border-radius:4px;font-size:12px';foot.innerHTML='<span id=sail-depth-res></span><br><small>항로 및 조타는 해도에서</small>';foot.style.textAlign='center';
shell.append(host,head,foot);document.body.appendChild(shell);
const openBtn=document.createElement('button');openBtn.id='bSailDepth';openBtn.className='btn sm';openBtn.type='button';openBtn.textContent='입체 항해';openBtn.title='선박 가까이 보기';openBtn.hidden=true;(document.getElementById('hudTL')||document.body).append(openBtn);
let renderer,world,camera,water,boat=new T.Group(),terrain=new T.Group(),manifest,raf,prev,origin,modelFit,loading=false,lastTime=0,lastModel,coastBuiltAt,lastMoved=0,owner=null,opening=false,epoch=0;
const scale=66,lonDelta=(a,b)=>((a-b+540)%360)-180;
function state(){return window.JV?.S}
function permitted(){const j=window.JV,s=state();return !!(j&&s&&j.scene==='sea'&&s.inPort==null&&!j.evWait?.()&&!document.querySelector('.scr.on,#story.on,dialog[open]')&&!document.hidden)}
function menuSync(){openBtn.hidden=!!lab.contextLost||!permitted();if(lab.active&&!permitted())close()}
setInterval(menuSync,300);document.addEventListener('visibilitychange',menuSync);document.addEventListener('keydown',e=>{if(lab.active&&e.key==='Escape'){e.preventDefault();close()}});
function close(){epoch++;opening=false;owner=null;lab.active=false;shell.style.display='none';cancelAnimationFrame(raf);prev=null;lab.motion=0;lab.wake=0}
btn.onclick=close; openBtn.onclick=()=>open();
const waterVert=`
varying vec3 wp;
uniform float tm;
void main(){
vec3 p=position;
float h=0.18*sin(p.x*.22+p.z*.11+tm*1.45)+.12*sin(-p.x*.61+p.z*.36-tm*1.8)+.08*sin(p.z*.98+p.x*.15+tm*2.15);
p.y += h;
wp=(modelMatrix*vec4(p,1.)).xyz;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const waterFrag=`
uniform float tm;uniform vec2 ship;uniform vec2 forward;uniform float moving;uniform vec3 eye;
varying vec3 wp;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float wave(vec2 p){
vec2 q=p+vec2(noise(p*.03+tm*.04),noise(-p*.04-tm*.04))*3.;
return .11*sin(q.x*.22+q.y*.14+tm*1.2)+.07*sin(q.x*.37-q.y*.32-tm*.95)+.13*noise(q*.45+vec2(tm*.31,-tm*.18))+.065*noise(q*.91+vec2(-tm*.47,tm*.21))+.029*noise(q*1.85+vec2(tm*.61,tm*.15))+.013*noise(q*3.6+vec2(tm*.37,-tm*.62));}
void main(){
vec2 p=wp.xz;
float h=wave(p), k=.07;
vec3 N=normalize(vec3((h-wave(p+vec2(k,0.)))/k,1.,(h-wave(p+vec2(0.,k)))/k));
vec3 V=normalize(eye-wp),L=normalize(vec3(-.6,.52,-.48));
float fres=pow(1.-max(dot(N,V),0.),3.3);
float sp=pow(max(dot(N,normalize(V+L)),0.),90.)*.8+pow(max(dot(N,normalize(V+L)),0.),16.)*.08;
float glitter=.42+.58*noise(p*1.4+tm*.17);
vec3 col=mix(vec3(.045,.19,.22),vec3(.40,.62,.65),fres);
col+=vec3(.12,.22,.20)*max(dot(N,L),0.);
vec3 R=reflect(-V,N);float skyn=noise(R.xz/(.16+max(0.,R.y))*5.)*.7+noise(R.xz/(.19+max(0.,R.y))*11.)*.3;vec3 reflected=mix(vec3(.38,.57,.62),vec3(.77,.82,.77),smoothstep(.42,.73,skyn));col=mix(col,reflected,fres*.50);col+=sp*vec3(.98,.82,.57)*glitter;
vec2 q=p-ship;
float along=-dot(q,forward),cross=abs(dot(q,vec2(forward.y,-forward.x)));
float trail=clamp((along-2.3)/4.,0.,1.)*exp(-max(0.,along)/29.);
float rip=.23+.77*noise(vec2(along*1.20-tm*1.15,cross*3.3));
float foam=exp(-pow((cross-(1.2+along*.22+(noise(vec2(along*.25,tm*.22))-.5)*.35))/.38,2.))*trail*rip;
float center=exp(-pow(cross/(.78+max(along,0.)*.06),2.))*trail*(.14+.7*noise(vec2(along*1.5-tm*.7,cross*3.1)));
float edge=exp(-pow((cross-.95)/.17,2.)-pow((along+0.1)/3.3,2.));
float hullshadow=exp(-pow(cross/1.35,2.)-pow(along/3.9,2.));col=mix(col,vec3(.025,.093,.103),hullshadow*.53);float bow=exp(-pow((along+3.0)/.52,2.)-pow(cross/1.28,2.));col=mix(col,vec3(.87,.91,.79),clamp((foam+center+edge*.30+bow*.45)*moving,0.,.88));
float haze=1.-exp(-length(eye-wp)*.005);
col=mix(col,vec3(.66,.78,.75),haze);
gl_FragColor=vec4(col,1.);
}`;
function init(){
renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power',alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<600?1.25:1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;host.append(renderer.domElement);
renderer.domElement.style.cssText='display:block;width:100%;height:100%';renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lab.contextLost=true;close()});
world=new T.Scene();world.background=new T.Color(0xc0d4cf);world.fog=new T.FogExp2(0xb4cec9,.0062);camera=new T.PerspectiveCamera(43,innerWidth/innerHeight,.10,720);world.add(boat,terrain,new T.HemisphereLight(0xfff3d1,0x608997,2.0));const sun=new T.DirectionalLight(0xffe1ab,3.0);sun.position.set(-80,60,-50);world.add(sun);
const seg=innerWidth<600?128:180;const g=new T.PlaneGeometry(900,900,seg,seg);g.rotateX(-Math.PI/2);water=new T.Mesh(g,new T.ShaderMaterial({uniforms:{tm:{value:0},ship:{value:new T.Vector2()},forward:{value:new T.Vector2(0,-1)},moving:{value:0},eye:{value:new T.Vector3()}},vertexShader:waterVert,fragmentShader:waterFrag}));world.add(water);const sky=new T.Mesh(new T.SphereGeometry(600,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 ray;float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);}void main(){vec3 r=normalize(ray);float y=max(0.,r.y);vec3 col=mix(vec3(.72,.81,.79),vec3(.29,.53,.65),pow(y,.55));vec2 p=r.xz/(.12+y)*3.;float n=noise(p*.8)*.52+noise(p*1.6)*.26+noise(p*3.2)*.14+noise(p*6.4)*.08;float cloud=smoothstep(.50,.75,n)*smoothstep(.015,.20,y);col=mix(col,vec3(.94,.91,.84),cloud*.74);gl_FragColor=vec4(col,1.);}`}));sky.renderOrder=-2;world.add(sky);
resize();
}
function resize(){if(!renderer)return;renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
window.addEventListener('resize',resize);
function xy(lon,lat){return [lonDelta(lon,origin[0])*Math.cos(origin[1]*Math.PI/180)*scale,(origin[1]-lat)*scale]}
function coast(lon,lat){origin=[lon,lat];coastBuiltAt=[lon,lat];for(const m of [...terrain.children]){terrain.remove(m);m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}let positions=[],colors=[],land=0,wet=0,bad=0,hidden=0;
const r=.0625,N=58,field=new Map(),key=(i,j)=>i+','+j;
for(let j=-N-1;j<=N+1;j++)for(let i=-N-1;i<=N+1;i++){const is=JVPLANET.water(lon+i*r,lat-j*r);field.set(key(i,j),is===false)}
function height(i,j){if(!field.get(key(i,j)))return 0;let near=4;for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){if(!field.get(key(i+dx,j+dy)))near=Math.min(near,Math.hypot(dx,dy))}const relief=.52+.27*Math.sin((lon+i*r)*2.5)+.21*Math.cos((lat-j*r)*3.8);return -.05+Math.max(0,near-1.5)*4.0*relief}
function vert(i,j){const p=xy(lon+i*r,lat-j*r);return[p[0],height(i,j),p[1]]}
const color=new T.Color();const uvs=[];
for(let j=-N;j<N;j++)for(let i=-N;i<N;i++){const pts=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];if(!pts.every(([x,y])=>field.get(key(x,y)))){wet++;continue}const mid=[lon+(i+.5)*r,lat-(j+.5)*r];if(!state()?.adminChartAll&&(typeof worldFogAt!=='function'||!worldFogAt(...mid))){wet++;hidden++;continue}if(JVPLANET.water(...mid)!==false){bad++;continue}if(Math.hypot((mid[0]-lon)*Math.cos(lat*Math.PI/180),mid[1]-lat)<.17){wet++;continue}land++;const a=pts.map(([x,y])=>vert(x,y));for(const z of [0,3,1,1,3,2]){const v=a[z];positions.push(...v);uvs.push((v[0]/(Math.cos(origin[1]*Math.PI/180)*scale)+N*r)/(2*N*r),1-(v[2]/scale+N*r)/(2*N*r));color.setHSL(.105+.09*Math.min(1,v[1]/5),.26,.46-.10*Math.min(1,v[1]/5));colors.push(color.r,color.g,color.b)}}
let obj=new T.BufferGeometry();obj.setAttribute('position',new T.Float32BufferAttribute(positions,3));obj.setAttribute('color',new T.Float32BufferAttribute(colors,3));obj.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));obj=mergeVertices(obj);obj.computeVertexNormals();const ground=new T.Mesh(obj,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));terrain.add(ground);paintTerrain(ground,lon,lat,N*r);lab.landCells=land;lab.waterCells=wet;lab.coastInvalid=bad;lab.fogSuppressedLand=hidden;
}
async function paintTerrain(mesh,lon,lat,d){try{const cv=document.createElement('canvas');cv.width=cv.height=768;const ctx=cv.getContext('2d');ctx.fillStyle='#9c9871';ctx.fillRect(0,0,768,768);const deg=11.25,lo=lon-d,top=lat+d,ix0=Math.floor((lo+180)/deg),ix1=Math.floor((lon+d+180)/deg),iy0=Math.floor((90-top)/deg),iy1=Math.floor((90-(lat-d))/deg);const rows=[];for(let y=iy0;y<=iy1;y++)for(let i=ix0;i<=ix1;i++){const x=((i%32)+32)%32;if(y<0||y>=16)continue;rows.push((async()=>{const im=new Image();im.src='assets/world2/4/'+x+'_'+y+'.webp';await im.decode();const l=-180+i*deg,t=90-y*deg;ctx.drawImage(im,2,2,512,512,(l-lo)*768/(2*d),(top-t)*768/(2*d),deg*768/(2*d),deg*768/(2*d));return true})())}const ok=(await Promise.allSettled(rows)).filter(x=>x.status==='fulfilled').length;if(ok&&terrain.children.includes(mesh)){const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());mesh.material.map=tex;mesh.material.vertexColors=false;mesh.material.color.set(0xcbd0b1);mesh.material.needsUpdate=true;lab.paintedCoastTiles=ok;lab.coastPaint='existing aligned world2 artwork, visual only';}}catch(e){lab.coastPaint=String(e)}}
async function model(id){if(id===lastModel||loading)return;loading=true;try{manifest??=await fetch('assets/ships/models/manifest.json').then(r=>r.json());const meta=manifest.models.find(x=>x.id===id);if(!meta)throw Error('ship unavailable');const gl=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/ships/models/'+meta.file),g=gl.scene,b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),factor=8.7/Math.max(size.x,size.y,size.z);const fit=new T.Group();fit.add(g);fit.scale.setScalar(factor);fit.position.set(-c.x*factor,-b.min.y*factor-.62,-c.z*factor);if(modelFit){boat.remove(modelFit);modelFit.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material)){for(const x of Object.values(m))if(x?.isTexture)x.dispose();m.dispose()}}})};modelFit=fit;boat.add(fit);fit.rotation.y=(size.z>size.x?Math.PI/2:0)+(Number(meta.yawDegrees)||0)*Math.PI/180;lastModel=id;lab.model=id;lab.originalMesh=true;}catch(e){lab.error=String(e);close()}finally{loading=false}}
async function currentWet(s){if(!await JVPLANET.ensureReady())return false;if(s.oceanFree||s.oceanRun)return JVPLANET.water(s.lon,s.lat)===true;let fine=window.JVCONT?.position(s);for(let i=0;fine==='pending'&&i<12;i++){await new Promise(r=>setTimeout(r,120));if(s!==state())return false;fine=window.JVCONT?.position(s)}if(typeof fine==='boolean')return fine;if(fine==='pending')return false;const [gx,gy]=window.JV.toGrid(s.sea,s.lon,s.lat);return window.JV.isSea(s.sea,gx,gy)||JVPLANET.water(s.lon,s.lat)===true}
async function open(){const s=state();if(lab.active||opening)return false;if(!permitted()||lab.contextLost){lab.error='sea only or unavailable';return false}opening=true;const e=++epoch;try{if(!await currentWet(s)){lab.error='water not verified';return false}if(e!==epoch||s!==state()||!permitted())return false;renderer??=null;if(!renderer)init();coast(s.lon,s.lat);prev=[s.lon,s.lat];owner=s;lab.active=true;lastMoved=0;lastTime=performance.now();shell.style.display='block';await model(s.fleet?.[0]?.id||s.ship);if(e!==epoch||!lab.active||s!==state())return false;raf=requestAnimationFrame(frame);return true}catch(e2){lab.error=String(e2);close();return false}finally{if(e===epoch)opening=false}}
function frame(now){if(!lab.active)return;let s=state();if(!permitted()||s!==owner){close();return}let dt=Math.min(.1,Math.max(.001,(now-lastTime)/1000));lastTime=now;const p=[s.lon,s.lat],dx=lonDelta(p[0],prev[0]),dy=p[1]-prev[1],dist=Math.hypot(dx*Math.cos(p[1]*Math.PI/180),dy);if(dist>1e-8)lastMoved=now;const actual=(now-lastMoved<220&&lastMoved>0)?1:0;lab.motion=actual;lab.wake+=(actual-lab.wake)*Math.min(1,dt*(actual?8:2.5));prev=p;
if(Math.hypot(lonDelta(p[0],coastBuiltAt[0]),p[1]-coastBuiltAt[1])>.45)coast(...p);
const [x,z]=xy(...p),h=(Number(s.head)||0)*Math.PI/180,fx=Math.sin(h),fz=-Math.cos(h);boat.position.set(x,.12+.15*Math.sin(now/650),z);boat.rotation.set(.024*Math.sin(now/760),h+Math.PI/2,.036*Math.sin(now/890));water.material.uniforms.tm.value=now/1000;water.material.uniforms.ship.value.set(x,z);water.material.uniforms.forward.value.set(fx,fz);water.material.uniforms.moving.value=lab.wake;const mobile=innerWidth<600,side=mobile?17:16,back=mobile?22:19;camera.position.set(x-fx*back+fz*side,mobile?10.0:8.3,z-fz*back-fx*side);camera.lookAt(x+fx*(mobile?.3:1.6),2.55,z+fz*(mobile?.3:1.6));water.material.uniforms.eye.value.copy(camera.position);renderer.render(world,camera);lab.frame++;lab.position=p;lab.model=lastModel;lab.gpu=renderer.getContext().getParameter(renderer.getContext().VERSION);lab.drawCalls=renderer.info.render.calls;lab.triangles=renderer.info.render.triangles;const shipName=window.JV?.SHIP?.[lastModel]?.ko||window.JV?.SHIP?.[lastModel]?.name||lastModel,region=window.JV?.REG?.[s.sea]?.ko||'';document.getElementById('sail-depth-caption').textContent=shipName+' · '+(lab.wake>.12?'항해 중':'정박/정지');document.getElementById('sail-depth-res').textContent=region+' | '+window.JV.dateStr(s.day)+' | 식량 '+Math.floor(s.food)+' · 식수 '+Math.floor(s.water);
if((s.fleet?.[0]?.id||s.ship)!==lastModel)model(s.fleet?.[0]?.id||s.ship);raf=requestAnimationFrame(frame)}
window.JVSAILDEPTH={open,close,available:()=>permitted()&&!lab.contextLost&&!opening,status:()=>({...lab}),lose:()=>renderer?.getContext()?.getExtension('WEBGL_lose_context')?.loseContext()};
