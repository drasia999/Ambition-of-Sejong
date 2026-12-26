import * as T from './vendor/three/build/three.module.js';
import {GLTFLoader} from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {mergeVertices} from './vendor/three/examples/jsm/utils/BufferGeometryUtils.js';
import {MeshoptDecoder} from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
const lab={frame:0,position:null,motion:0,wake:0,landCells:0,waterCells:0,coastInvalid:0,active:false,model:null};
// One navigation scene, with a replaceable visual layer below the existing HUD.
const shell=document.createElement('section');shell.id='sailing-depth-lab';shell.style.cssText='display:none;position:fixed;inset:0;z-index:1;background:#312b22;color:#fff;font:14px system-ui;touch-action:none';
const host=document.createElement('div');host.style.cssText='position:absolute;inset:0;touch-action:none';shell.append(host);document.getElementById('c').after(shell);
const tools=document.createElement('div');tools.id='sail-depth-tools';tools.style.cssText='display:none;position:fixed;top:calc(max(5px,env(safe-area-inset-top)) + 118px);left:max(8px,env(safe-area-inset-left));z-index:12;gap:4px;align-items:center;flex-wrap:wrap;max-width:calc(100vw - 16px);pointer-events:auto;color:#fff;font:12px system-ui';
tools.innerHTML='<select aria-label="보는 함선" id="sail-depth-ship" style="max-width:130px;min-height:36px;background:#f7edd4;color:#382817;border:1px solid #a98d5f;border-radius:6px"></select><button class="btn sm" type="button" data-cam="out" aria-label="축소">−</button><button class="btn sm" type="button" data-cam="in" aria-label="확대">+</button><button class="btn sm" type="button" data-cam="reset">시점 복원</button><small id="sail-depth-caption" style="width:100%;text-shadow:0 1px 3px #000">드래그 회전 · 두 손가락 확대</small>';document.body.append(tools);
const layerCss=document.createElement('style');layerCss.textContent='body.jv-sail3d-active #jv-sea-atmosphere{display:none!important}body.jv-sail3d-active #hudTL{flex-wrap:wrap!important;max-width:calc(100vw - 14px)!important;flex-basis:auto!important}body.jv-sail3d-active #sail-depth-tools .btn{margin:0;min-width:36px;min-height:36px;padding:0 7px;font:700 12px system-ui;background:#f7edd4;color:#382817;border:1px solid #a98d5f;border-radius:6px}body.jv-sail3d-active #jv-notice-fly{top:var(--jv-sail-tools-bottom,200px)}body.jv-sail3d-active #ver{display:none}';document.head.append(layerCss);
function layoutTools(){if(!lab.active)return;const h=document.getElementById('hud').getBoundingClientRect();tools.style.top=Math.max(8,Math.ceil(h.bottom)+6)+'px';document.body.style.setProperty('--jv-sail-tools-bottom',Math.ceil(tools.getBoundingClientRect().bottom)+5+'px')}new ResizeObserver(layoutTools).observe(document.getElementById('hud'));
const select=tools.querySelector('select'),toggle=document.getElementById('bSailDepth');
let renderer,world,camera,water,boat=new T.Group(),terrain=new T.Group(),manifest,raf,prev,origin,modelFit,loading=false,lastTime=0,lastModel,coastBuiltAt,lastMoved=0,owner=null,opening=false,epoch=0,desired=false,blocked=false,selected=0,fleetSig='',visualHeading=null,az=0,elev=.32,radius=27,fitHeight=2.55,offsetX=0,offsetZ=0;
const scale=66,lonDelta=(a,b)=>((a-b+540)%360+360)%360-180;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
try{desired=localStorage.getItem('jv-sailing-view')==='3d'}catch(_){}
function state(){return window.JV?.S}
function shipId(s){return s.fleet?.[selected]?.id||s.fleet?.[0]?.id||s.ship}
function permitted(){const j=window.JV,s=state();return !!(j&&s&&j.scene==='sea'&&s.inPort==null&&!j.evWait?.()&&!window.JVNAV?.B&&!document.querySelector('.scr.on,#story.on,dialog[open],.encw,.shipv,.smenu,.svw,.voy-ask,.chart-port-pick,.goask,.quest-contact,.jv-hamlet,.admportmap,.game-update-ask,.awask')&&!document.hidden)}
function resetCamera(){const h=(visualHeading??((Number(state()?.head)||0)*Math.PI/180)),fx=Math.sin(h),fz=-Math.cos(h);az=Math.atan2(-fx*19+fz*16,-fz*19-fx*16);elev=.36;radius=innerWidth<600?31:27;}
function refreshFleet(s){const arr=s.fleet?.length?s.fleet:[{id:s.ship}],sig=arr.map(x=>x.id).join('|');if(sig===fleetSig)return;fleetSig=sig;selected=clamp(selected,0,arr.length-1);select.replaceChildren(...arr.map((f,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+(window.JV.SHIP?.[f.id]?.ko||f.id);return o}));select.value=selected;}
function modeUi(){if(toggle){toggle.textContent=lab.active?'해도':'입체 항해';toggle.setAttribute('aria-pressed',String(lab.active));toggle.disabled=opening;}tools.style.display=lab.active?'flex':'none';document.body.classList.toggle('jv-sail3d-active',lab.active);layoutTools();}
function pref(value){desired=value;try{localStorage.setItem('jv-sailing-view',value?'3d':'map')}catch(_){}}
function close(keep=false){epoch++;opening=false;owner=null;lab.active=false;shell.style.display='none';cancelAnimationFrame(raf);prev=null;visualHeading=null;lab.motion=0;lab.wake=0;points.clear();if(!keep)pref(false);modeUi()}
function fail(reason){lab.error=String(reason);blocked=true;close(false);window.JV?.toast?.('입체 항해를 사용할 수 없어 기존 해도로 돌아왔어요.',3500)}
function menuSync(){if(lab.active&&!permitted())close(true);if(desired&&!blocked&&!lab.active&&!opening&&permitted())void open();}
setInterval(menuSync,350);document.addEventListener('visibilitychange',menuSync);document.addEventListener('keydown',e=>{if(lab.active&&e.key==='Escape'&&!document.querySelector('dialog[open],.scr.on')){e.preventDefault();close()}});
select.onchange=()=>{selected=Number(select.value)||0;const s=state();if(s)void model(shipId(s));};
function zoom(mult){radius=clamp(radius*mult,9,95)}
tools.addEventListener('click',e=>{const key=e.target.closest('[data-cam]')?.dataset.cam;if(key==='in')zoom(.81);if(key==='out')zoom(1.24);if(key==='reset')resetCamera()});
const points=new Map();
host.addEventListener('pointerdown',e=>{if(!lab.active)return;host.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);});
host.addEventListener('pointermove',e=>{const prev=points.get(e.pointerId);if(!prev)return;const dx=e.clientX-prev[0],dy=e.clientY-prev[1];if(points.size===2){const other=[...points].find(([id])=>id!==e.pointerId)[1];const old=Math.hypot(prev[0]-other[0],prev[1]-other[1]),next=Math.hypot(e.clientX-other[0],e.clientY-other[1]);if(next>5&&old>5)zoom(old/next)}else if(points.size===1){az-=dx*.008;elev=clamp(elev+dy*.006,.10,1.38)}points.set(e.pointerId,[e.clientX,e.clientY]);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(event,e=>points.delete(e.pointerId));
host.addEventListener('wheel',e=>{if(!lab.active)return;e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-200,200)*.0025))},{passive:false});
host.addEventListener('dblclick',resetCamera);
const waterVert=`
varying vec3 wp;
uniform float tm;uniform vec2 phaseOffset;
void main(){
vec3 p=position;vec2 a=p.xz+phaseOffset;
float h=0.18*sin(a.x*.22+a.y*.11+tm*1.45)+.12*sin(-a.x*.61+a.y*.36-tm*1.8)+.08*sin(a.y*.98+a.x*.15+tm*2.15);
p.y += h;
wp=(modelMatrix*vec4(p,1.)).xyz;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const waterFrag=`
uniform float tm;uniform vec2 phaseOffset;uniform vec2 ship;uniform vec2 forward;uniform float moving;uniform vec3 eye;
varying vec3 wp;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float wave(vec2 p){
vec2 q=p+vec2(noise(p*.03+tm*.04),noise(-p*.04-tm*.04))*3.;
return .11*sin(q.x*.22+q.y*.14+tm*1.2)+.07*sin(q.x*.37-q.y*.32-tm*.95)+.13*noise(q*.45+vec2(tm*.31,-tm*.18))+.065*noise(q*.91+vec2(-tm*.47,tm*.21))+.029*noise(q*1.85+vec2(tm*.61,tm*.15))+.013*noise(q*3.6+vec2(tm*.37,-tm*.62));}
void main(){
vec2 p=wp.xz;
vec2 qphase=p+phaseOffset;float h=wave(qphase), k=.07;
vec3 N=normalize(vec3((h-wave(qphase+vec2(k,0.)))/k,1.,(h-wave(qphase+vec2(0.,k)))/k));
vec3 V=normalize(eye-wp),L=normalize(vec3(-.6,.52,-.48));
float fres=pow(1.-max(dot(N,V),0.),3.3);
float sp=pow(max(dot(N,normalize(V+L)),0.),90.)*.8+pow(max(dot(N,normalize(V+L)),0.),16.)*.08;
float glitter=.42+.58*noise(qphase*1.4+tm*.17);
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
renderer.domElement.style.cssText='display:block;width:100%;height:100%';renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lab.contextLost=true;fail('WebGL context lost')});
world=new T.Scene();world.background=new T.Color(0xc0d4cf);world.fog=new T.FogExp2(0xb4cec9,.0062);camera=new T.PerspectiveCamera(43,innerWidth/innerHeight,.10,720);world.add(boat,terrain,new T.HemisphereLight(0xfff3d1,0x608997,2.0));const sun=new T.DirectionalLight(0xffe1ab,3.0);sun.position.set(-80,60,-50);world.add(sun);
const seg=innerWidth<600?128:180;const g=new T.PlaneGeometry(900,900,seg,seg);g.rotateX(-Math.PI/2);water=new T.Mesh(g,new T.ShaderMaterial({uniforms:{tm:{value:0},phaseOffset:{value:new T.Vector2()},ship:{value:new T.Vector2()},forward:{value:new T.Vector2(0,-1)},moving:{value:0},eye:{value:new T.Vector3()}},vertexShader:waterVert,fragmentShader:waterFrag}));world.add(water);const sky=new T.Mesh(new T.SphereGeometry(600,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 ray;float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);}void main(){vec3 r=normalize(ray);float y=max(0.,r.y);vec3 col=mix(vec3(.72,.81,.79),vec3(.29,.53,.65),pow(y,.55));vec2 p=r.xz/(.12+y)*3.;float n=noise(p*.8)*.52+noise(p*1.6)*.26+noise(p*3.2)*.14+noise(p*6.4)*.08;float cloud=smoothstep(.50,.75,n)*smoothstep(.015,.20,y);col=mix(col,vec3(.94,.91,.84),cloud*.74);gl_FragColor=vec4(col,1.);}`}));sky.renderOrder=-2;world.add(sky);
resize();
}
function resize(){if(!renderer)return;renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
window.addEventListener('resize',()=>{resize();layoutTools()});
function xy(lon,lat){return [lonDelta(lon,origin[0])*Math.cos(origin[1]*Math.PI/180)*scale,(origin[1]-lat)*scale]}
function coast(lon,lat){if(origin){const [x,z]=xy(lon,lat);offsetX+=x;offsetZ+=z;}origin=[lon,lat];coastBuiltAt=[lon,lat];for(const m of [...terrain.children]){terrain.remove(m);m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}let positions=[],colors=[],land=0,wet=0,bad=0,hidden=0;
const r=.0625,N=58,field=new Map(),key=(i,j)=>i+','+j;
for(let j=-N-1;j<=N+1;j++)for(let i=-N-1;i<=N+1;i++){const is=JVPLANET.water(lon+i*r,lat-j*r);field.set(key(i,j),is===false)}
function height(i,j){if(!field.get(key(i,j)))return 0;let near=4;for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){if(!field.get(key(i+dx,j+dy)))near=Math.min(near,Math.hypot(dx,dy))}const relief=.52+.27*Math.sin((lon+i*r)*2.5)+.21*Math.cos((lat-j*r)*3.8);return -.05+Math.max(0,near-1.5)*4.0*relief}
function vert(i,j){const p=xy(lon+i*r,lat-j*r);return[p[0],height(i,j),p[1]]}
const color=new T.Color();const uvs=[];
for(let j=-N;j<N;j++)for(let i=-N;i<N;i++){const pts=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];if(!pts.every(([x,y])=>field.get(key(x,y)))){wet++;continue}const mid=[lon+(i+.5)*r,lat-(j+.5)*r];if(!state()?.adminChartAll&&(typeof worldFogAt!=='function'||!worldFogAt(...mid))){wet++;hidden++;continue}if(JVPLANET.water(...mid)!==false){bad++;continue}if(Math.hypot((mid[0]-lon)*Math.cos(lat*Math.PI/180),mid[1]-lat)<.17){wet++;continue}land++;const a=pts.map(([x,y])=>vert(x,y));for(const z of [0,3,1,1,3,2]){const v=a[z];positions.push(...v);uvs.push((v[0]/(Math.cos(origin[1]*Math.PI/180)*scale)+N*r)/(2*N*r),1-(v[2]/scale+N*r)/(2*N*r));color.setHSL(.105+.09*Math.min(1,v[1]/5),.26,.46-.10*Math.min(1,v[1]/5));colors.push(color.r,color.g,color.b)}}
let obj=new T.BufferGeometry();obj.setAttribute('position',new T.Float32BufferAttribute(positions,3));obj.setAttribute('color',new T.Float32BufferAttribute(colors,3));obj.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));obj=mergeVertices(obj);obj.computeVertexNormals();const ground=new T.Mesh(obj,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));terrain.add(ground);paintTerrain(ground,lon,lat,N*r);lab.landCells=land;lab.waterCells=wet;lab.coastInvalid=bad;lab.fogSuppressedLand=hidden;
}
async function paintTerrain(mesh,lon,lat,d){try{const cv=document.createElement('canvas');cv.width=cv.height=768;const ctx=cv.getContext('2d');ctx.fillStyle='#9c9871';ctx.fillRect(0,0,768,768);const deg=11.25,lo=lon-d,top=lat+d,ix0=Math.floor((lo+180)/deg),ix1=Math.floor((lon+d+180)/deg),iy0=Math.floor((90-top)/deg),iy1=Math.floor((90-(lat-d))/deg);const rows=[];for(let y=iy0;y<=iy1;y++)for(let i=ix0;i<=ix1;i++){const x=((i%32)+32)%32;if(y<0||y>=16)continue;rows.push((async()=>{const im=new Image();im.src='assets/world2/4/'+x+'_'+y+'.webp';await im.decode();const l=-180+i*deg,t=90-y*deg;ctx.drawImage(im,2,2,512,512,(l-lo)*768/(2*d),(top-t)*768/(2*d),deg*768/(2*d),deg*768/(2*d));return true})())}const ok=(await Promise.allSettled(rows)).filter(x=>x.status==='fulfilled').length;if(ok&&terrain.children.includes(mesh)){const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());mesh.material.map=tex;mesh.material.vertexColors=false;mesh.material.color.set(0xcbd0b1);mesh.material.needsUpdate=true;lab.paintedCoastTiles=ok;lab.coastPaint='existing aligned world2 artwork, visual only';}}catch(e){lab.coastPaint=String(e)}}
async function model(id){if(id===lastModel||loading)return;loading=true;try{manifest??=await fetch('assets/ships/models/manifest.json').then(r=>r.json());const meta=manifest.models.find(x=>x.id===id);if(!meta)throw Error('ship unavailable');const gl=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/ships/models/'+meta.file),g=gl.scene,b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),factor=8.7/Math.max(size.x,size.y,size.z);const fit=new T.Group();fit.add(g);fit.scale.setScalar(factor);fit.position.set(-c.x*factor,-b.min.y*factor-.62,-c.z*factor);if(modelFit){boat.remove(modelFit);modelFit.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material)){for(const x of Object.values(m))if(x?.isTexture)x.dispose();m.dispose()}}})};const pivot=new T.Group();pivot.add(fit);pivot.rotation.y=(size.z>size.x?Math.PI/2:0)+(Number(meta.yawDegrees)||0)*Math.PI/180;modelFit=pivot;boat.add(pivot);fitHeight=clamp(size.y*factor*.42,1.2,3.6);lastModel=id;lab.model=id;lab.originalMesh=true;}catch(e){fail(e)}finally{loading=false}}
async function currentWet(s){if(!await JVPLANET.ensureReady())return false;if(s.oceanFree||s.oceanRun)return JVPLANET.water(s.lon,s.lat)===true;let fine=window.JVCONT?.position(s);for(let i=0;fine==='pending'&&i<12;i++){await new Promise(r=>setTimeout(r,120));if(s!==state())return false;fine=window.JVCONT?.position(s)}if(typeof fine==='boolean')return fine;if(fine==='pending')return false;const [gx,gy]=window.JV.toGrid(s.sea,s.lon,s.lat);return window.JV.isSea(s.sea,gx,gy)||JVPLANET.water(s.lon,s.lat)===true}
async function open(){const s=state();if(lab.active)return true;if(opening)return false;if(!permitted()||lab.contextLost){lab.error='sea only or unavailable';return false}pref(true);blocked=false;opening=true;modeUi();const e=++epoch;try{if(!await currentWet(s)){if(e===epoch&&s===state())fail('water not verified');return false}if(e!==epoch||s!==state()||!permitted())return false;renderer??=null;if(!renderer)init();origin=null;offsetX=offsetZ=0;coast(s.lon,s.lat);prev=[s.lon,s.lat];owner=s;visualHeading=(Number(s.head)||0)*Math.PI/180;resetCamera();refreshFleet(s);lastMoved=0;lastTime=performance.now();await model(shipId(s));if(lastModel!==shipId(s)&&!blocked)await model(shipId(s));if(lastModel!==shipId(s)&&!blocked){fail('ship model not ready');return false}if(e!==epoch||s!==state()||!permitted()||blocked)return false;lab.active=true;shell.style.display='block';modeUi();raf=requestAnimationFrame(frame);return true}catch(e2){if(e===epoch)fail(e2);return false}finally{if(e===epoch){opening=false;modeUi()}}}
function frame(now){if(!lab.active)return;const s=state();if(!permitted()||s!==owner){close(true);return}const dt=clamp((now-lastTime)/1000,.001,.1);lastTime=now;
const p=[s.lon,s.lat],dx=lonDelta(p[0],prev[0])*Math.cos(p[1]*Math.PI/180),dy=p[1]-prev[1],dist=Math.hypot(dx,dy),jump=dist>.20;
if(dist>1e-8&&!jump){lastMoved=now;visualHeading=Math.atan2(dx,dy)}else if(jump||now-lastMoved>180){visualHeading=(Number(s.head)||0)*Math.PI/180}
const actual=(!jump&&lastMoved>0&&now-lastMoved<180)?1:0;lab.motion=actual;lab.wake+=(actual-lab.wake)*Math.min(1,dt*(actual?7:3));if(jump){lab.wake=0;lastMoved=0;}prev=p;
if(Math.hypot(lonDelta(p[0],coastBuiltAt[0]),p[1]-coastBuiltAt[1])>.45)coast(...p);
const [x,z]=xy(...p),h=visualHeading??0,fx=Math.sin(h),fz=-Math.cos(h);
boat.position.set(x,.12+.10*Math.sin(now/650),z);boat.rotation.set(.012*Math.sin(now/760),Math.PI/2-h,.018*Math.sin(now/890),'YXZ');
water.material.uniforms.tm.value=now/1000;water.material.uniforms.phaseOffset.value.set(offsetX,offsetZ);water.material.uniforms.ship.value.set(x,z);water.material.uniforms.forward.value.set(fx,fz);water.material.uniforms.moving.value=lab.wake;
const r=radius*Math.cos(elev);camera.position.set(x+r*Math.sin(az),fitHeight+radius*Math.sin(elev),z+r*Math.cos(az));camera.lookAt(x,fitHeight,z);
water.material.uniforms.eye.value.copy(camera.position);renderer.render(world,camera);lab.frame++;lab.position=p;lab.model=lastModel;lab.heading=h*180/Math.PI;lab.yaw=boat.rotation.y;lab.forward=[fx,fz];lab.camera={az,elev,radius};lab.gpu=renderer.getContext().getParameter(renderer.getContext().VERSION);lab.drawCalls=renderer.info.render.calls;lab.triangles=renderer.info.render.triangles;
refreshFleet(s);if(shipId(s)!==lastModel)void model(shipId(s));document.getElementById('sail-depth-caption').textContent=(window.JV?.SHIP?.[lastModel]?.ko||lastModel||'함선')+' · '+(lab.wake>.12?'항해 중':'정지')+' · 드래그 회전 / 핀치 확대';raf=requestAnimationFrame(frame)}
window.JVSAILDEPTH={open,close,toggle:()=>lab.active?close():open(),available:()=>permitted()&&!lab.contextLost&&!opening,status:()=>({...lab}),lose:()=>renderer?.getContext()?.getExtension('WEBGL_lose_context')?.loseContext()};
