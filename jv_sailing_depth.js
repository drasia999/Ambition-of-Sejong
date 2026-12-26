import * as T from './vendor/three/build/three.module.js';
import {GLTFLoader} from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {buildCoastalScene,buildCoastalSceneSteps,chooseCoastalView} from './jv_sailing_landscape.js?v=landmark3slice1';
import {LANDMARKS} from './jv_sailing_landmarks.js?v=3';
import {MeshoptDecoder} from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
const lab={frame:0,position:null,motion:0,wake:0,landCells:0,waterCells:0,coastInvalid:0,active:false,model:null};
// One navigation scene, with a replaceable visual layer below the existing HUD.
const shell=document.createElement('section');shell.id='sailing-depth-lab';shell.style.cssText='display:none;position:fixed;inset:0;z-index:1;background:#312b22;color:#fff;font:14px system-ui;touch-action:none';
const labels=document.createElement('div');labels.id='sail-depth-ports';labels.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3';
const host=document.createElement('div');host.style.cssText='position:absolute;inset:0;touch-action:none';shell.append(host,labels);document.getElementById('c').after(shell);
const tools=document.createElement('div');tools.id='sail-depth-tools';tools.style.cssText='display:none;position:fixed;top:calc(max(5px,env(safe-area-inset-top)) + 118px);left:max(8px,env(safe-area-inset-left));z-index:12;gap:4px;align-items:center;flex-wrap:wrap;max-width:calc(100vw - 16px);pointer-events:auto;color:#fff;font:12px system-ui';
tools.innerHTML='<select aria-label="보는 함선" id="sail-depth-ship" style="max-width:130px;min-height:36px;background:#f7edd4;color:#382817;border:1px solid #a98d5f;border-radius:6px"></select><button class="btn sm" type="button" data-cam="out" aria-label="축소">−</button><button class="btn sm" type="button" data-cam="in" aria-label="확대">+</button><button class="btn sm" type="button" data-cam="reset">시점 복원</button><small id="sail-depth-caption" style="width:100%;text-shadow:0 1px 3px #000">드래그 회전 · 두 손가락 확대</small>';document.body.append(tools);
const layerCss=document.createElement('style');layerCss.textContent='body.jv-sail3d-active #jv-sea-atmosphere{display:none!important}body.jv-sail3d-active #hudTL{flex-wrap:wrap!important;max-width:calc(100vw - 14px)!important;flex-basis:auto!important}body.jv-sail3d-active #sail-depth-tools .btn{margin:0;min-width:36px;min-height:36px;padding:0 7px;font:700 12px system-ui;background:#f7edd4;color:#382817;border:1px solid #a98d5f;border-radius:6px}body.jv-sail3d-active #jv-notice-fly{top:var(--jv-sail-tools-bottom,200px)}body.jv-sail3d-active #ver{display:none}body.jv-sail3d-active #seaZoomTools{display:none!important}';document.head.append(layerCss);
function layoutTools(){if(!lab.active)return;const h=document.getElementById('hud').getBoundingClientRect();tools.style.top=Math.max(8,Math.ceil(h.bottom)+6)+'px';document.body.style.setProperty('--jv-sail-tools-bottom',Math.ceil(tools.getBoundingClientRect().bottom)+5+'px')}new ResizeObserver(layoutTools).observe(document.getElementById('hud'));
const select=tools.querySelector('select'),toggle=document.getElementById('bSailDepth');
let coastMarkers=[],lastLabelUpdate=0,zoomLock=0,coastView=null,manualOrbit=false,cameraChoice=null,lastAutoView=0,azTarget=null,elevTarget=null,coastTextures=null,texturePromise=null;
let coastJob=null;let lastVectorCheck=-Infinity,lastVectorPrefetch=-Infinity,lastVectorMode=null,lastVectorLocation=null,vectorNavKey=null;let renderer,world,camera,water,boat=new T.Group(),terrain=new T.Group(),manifest,raf,prev,origin,modelFit,loading=false,lastTime=0,lastModel,coastBuiltAt,lastMoved=0,owner=null,opening=false,epoch=0,desired=false,blocked=false,selected=0,fleetSig='',visualHeading=null,az=0,elev=.32,radius=27,fitHeight=2.55,offsetX=0,offsetZ=0;
const scale=66,lonDelta=(a,b)=>((a-b+540)%360+360)%360-180;
let focusId=null,focusFitPending=false;const landmarkSelect=document.createElement('select');landmarkSelect.id='sail-depth-landmark';landmarkSelect.setAttribute('aria-label','명소 관찰');landmarkSelect.style.cssText='display:none;max-width:150px;min-height:36px;background:#f7edd4;color:#382817;border:1px solid #a98d5f;border-radius:6px';tools.insertBefore(landmarkSelect,tools.querySelector('small'));landmarkSelect.onchange=()=>{focusId=landmarkSelect.value||null;if(focusId){manualOrbit=true;azTarget=elevTarget=null;elev=.52;if(focusId==='gwanghwamun')az=0;else if(focusId==='dolmen')az=Math.PI/2;const site=(coastView?.landmarkSites||[]).find(x=>x.id===focusId);if(Number.isFinite(site?.inspectAz))az=site.inspectAz;if(Number.isFinite(site?.inspectElev))elev=site.inspectElev;const holder=landmarkLayer.children.find(x=>x.userData.id===focusId);focusFitPending=!holder?.userData.dims;if(site)radius=fitLandmarkRadius(site,holder?.userData.dims);else radius=24;}else resetCamera();};const landmarkLayer=new T.Group(),landmarkCache=new Map(),landmarkErrors=new Map();let landmarkGen=0,lastLandmarkFrame=0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
try{desired=localStorage.getItem('jv-sailing-view')==='3d'}catch(_){}
function state(){return window.JV?.S}
function shipId(s){return s.fleet?.[selected]?.id||s.fleet?.[0]?.id||s.ship}
function permitted(){const j=window.JV,s=state();return !!(j&&s&&j.scene==='sea'&&s.inPort==null&&!j.evWait?.()&&!window.JVNAV?.B&&!document.querySelector('.scr.on,#story.on,dialog[open],.encw,.shipv,.smenu,.svw,.voy-ask,.chart-port-pick,.goask,.quest-contact,.jv-hamlet,.admportmap,.game-update-ask,.awask')&&!document.hidden)}
function headingView(){const h=(visualHeading??((Number(state()?.head)||0)*Math.PI/180)),fx=Math.sin(h),fz=-Math.cos(h);return Math.atan2(-fx*19+fz*16,-fz*19-fx*16)}
function autoView(force=false){const s=state();if(!s||!origin||!coastView||manualOrbit)return;
 const now=performance.now();if(!force&&now-lastAutoView<1250)return;
 const [x,z]=xy(s.lon,s.lat),geo=(dx,dz)=>[origin[0]+(x+dx)/(scale*Math.max(.15,Math.cos(origin[1]*Math.PI/180))),origin[1]-(z+dz)/scale],waterAt=(dx,dz)=>(coastView?.proof?.water||JVPLANET.water)(...geo(dx,dz))===true,heightAt=(dx,dz)=>coastView.visualHeight(...geo(dx,dz));
 const near=coastMarkers.map(m=>({m,d:Math.hypot(m.x-x,m.z-z)})).filter(q=>q.d<65).sort((a,b)=>a.d-b.d)[0],away=near?Math.atan2(x-near.m.x,z-near.m.z):null;
 const choice=chooseCoastalView({preferred:force?headingView():az,elev,radius,fitHeight,waterAt,heightAt,portAway:away});lastAutoView=now;
 // Confirm actual rendered ground line of sight once, not on every frame.
 const ground=coastView.group.children[0],test=q=>{const r=radius*Math.cos(q.elev),eye=new T.Vector3(x+r*Math.sin(q.az),fitHeight+radius*Math.sin(q.elev),z+r*Math.cos(q.az)),target=new T.Vector3(x,fitHeight,z),ray=new T.Raycaster(eye,target.clone().sub(eye).normalize(),0,eye.distanceTo(target)-.5);terrain.updateMatrixWorld(true);return ray.intersectObject(ground,false).length>0};
 if(!force&&!choice.current.blocked&&!test(choice.current)){cameraChoice={...choice.current,rayBlocked:false,near:near?.m.port.ko||null};return;}let picked={...choice,rayBlocked:test(choice)};
 if(picked.rayBlocked){for(const add of [.14,.28,.42]){const q={...picked,elev:Math.min(1.35,picked.elev+add)};if(!test(q)){picked={...q,rayBlocked:false};break}}}
 cameraChoice={...picked,near:near?.m.port.ko||null};if(force){az=picked.az;elev=picked.elev;azTarget=elevTarget=null;}else{azTarget=picked.az;elevTarget=picked.elev;}
}
function resetCamera(){focusId=null;focusFitPending=false;landmarkSelect.value='';manualOrbit=false;az=headingView();elev=.36;radius=innerWidth<600?31:27;azTarget=elevTarget=null;autoView(true);}

function refreshFleet(s){const arr=s.fleet?.length?s.fleet:[{id:s.ship}],sig=arr.map(x=>x.id).join('|');if(sig===fleetSig)return;fleetSig=sig;selected=clamp(selected,0,arr.length-1);select.replaceChildren(...arr.map((f,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+(window.JV.SHIP?.[f.id]?.ko||f.id);return o}));select.value=selected;}
function modeUi(){if(toggle){toggle.textContent=lab.active?'해도':'입체 항해';toggle.setAttribute('aria-pressed',String(lab.active));toggle.disabled=opening;}tools.style.display=lab.active?'flex':'none';document.body.classList.toggle('jv-sail3d-active',lab.active);layoutTools();}
function pref(value){desired=value;try{localStorage.setItem('jv-sailing-view',value?'3d':'map')}catch(_){}}
function close(keep=false){cancelCoastJob();focusId=null;focusFitPending=false;landmarkSelect.value='';epoch++;opening=false;owner=null;lab.active=false;shell.style.display='none';cancelAnimationFrame(raf);prev=null;visualHeading=null;lab.motion=0;lab.wake=0;points.clear();if(!keep)pref(false);modeUi()}
function fail(reason){lab.error=String(reason);blocked=true;close(false);window.JV?.toast?.('입체 항해를 사용할 수 없어 기존 해도로 돌아왔어요.',3500)}
function menuSync(){if(lab.active&&!permitted())close(true);if(desired&&!blocked&&!lab.active&&!opening&&permitted())void open();}
setInterval(menuSync,350);document.addEventListener('visibilitychange',menuSync);document.addEventListener('keydown',e=>{if(lab.active&&e.key==='Escape'&&!document.querySelector('dialog[open],.scr.on')){e.preventDefault();close()}});
select.onchange=()=>{selected=Number(select.value)||0;const s=state();if(s)void model(shipId(s));};
function zoom(mult){focusFitPending=false;const next=radius*mult;if(mult>1&&next>102&&performance.now()>zoomLock){zoomLock=performance.now()+950;close(false);window.JVSAILChartReturn?.();return;}radius=clamp(next,focusId?Math.max(2.2,((coastView?.landmarkSites||[]).find(x=>x.id===focusId)?.size||3)*.44):9,102);if(!manualOrbit&&lab.active){autoView(false)}}
tools.addEventListener('click',e=>{const key=e.target.closest('[data-cam]')?.dataset.cam;if(key==='in')zoom(.81);if(key==='out')zoom(1.24);if(key==='reset')resetCamera()});
const points=new Map();
host.addEventListener('pointerdown',e=>{if(!lab.active)return;host.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);});
host.addEventListener('pointermove',e=>{const prev=points.get(e.pointerId);if(!prev)return;const dx=e.clientX-prev[0],dy=e.clientY-prev[1];if(points.size===2){const other=[...points].find(([id])=>id!==e.pointerId)[1];const old=Math.hypot(prev[0]-other[0],prev[1]-other[1]),next=Math.hypot(e.clientX-other[0],e.clientY-other[1]);if(next>5&&old>5)zoom(old/next)}else if(points.size===1){if(Math.abs(dx)+Math.abs(dy)>1){manualOrbit=true;azTarget=elevTarget=null;}az-=dx*.008;elev=clamp(elev+dy*.006,.10,1.38)}if(lab.active)points.set(e.pointerId,[e.clientX,e.clientY]);});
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
world=new T.Scene();world.background=new T.Color(0xc0d4cf);world.fog=new T.FogExp2(0xb4cec9,.0062);camera=new T.PerspectiveCamera(43,innerWidth/innerHeight,.10,720);world.add(boat,terrain,landmarkLayer,new T.HemisphereLight(0xfff3d1,0x608997,2.0));const sun=new T.DirectionalLight(0xffe1ab,3.0);sun.position.set(-80,60,-50);world.add(sun);
const seg=innerWidth<600?128:180;const g=new T.PlaneGeometry(900,900,seg,seg);g.rotateX(-Math.PI/2);water=new T.Mesh(g,new T.ShaderMaterial({uniforms:{tm:{value:0},phaseOffset:{value:new T.Vector2()},ship:{value:new T.Vector2()},forward:{value:new T.Vector2(0,-1)},moving:{value:0},eye:{value:new T.Vector3()}},vertexShader:waterVert,fragmentShader:waterFrag}));world.add(water);const sky=new T.Mesh(new T.SphereGeometry(600,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 ray;float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);}void main(){vec3 r=normalize(ray);float y=max(0.,r.y);vec3 col=mix(vec3(.72,.81,.79),vec3(.29,.53,.65),pow(y,.55));vec2 p=r.xz/(.12+y)*3.;float n=noise(p*.8)*.52+noise(p*1.6)*.26+noise(p*3.2)*.14+noise(p*6.4)*.08;float cloud=smoothstep(.50,.75,n)*smoothstep(.015,.20,y);col=mix(col,vec3(.94,.91,.84),cloud*.74);gl_FragColor=vec4(col,1.);}`}));sky.renderOrder=-2;world.add(sky);
resize();
}
function resize(){if(!renderer)return;renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
window.addEventListener('resize',()=>{resize();layoutTools()});
function xy(lon,lat){return [lonDelta(lon,origin[0])*Math.cos(origin[1]*Math.PI/180)*scale,(origin[1]-lat)*scale]}
async function loadCoastTextures(){if(coastTextures)return coastTextures;if(texturePromise)return texturePromise;const keys=['tree_broad','tree_pine','tree_palm','tree_broad_branch','tree_pine_branch','rock','ground_grass','ground_tropical','ground_sand','ground_road','ground_stone','ground_arid'];const loader=new T.TextureLoader();texturePromise=Promise.allSettled(keys.map(async k=>{const t=await loader.loadAsync((k.startsWith('harbor_')?'assets/harbor3d/':'assets/coastal3d/')+k+'.webp?v=1');t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=Math.min(innerWidth<600?2:4,renderer.capabilities.getMaxAnisotropy());if(k.startsWith('ground_')||k.startsWith('harbor_')||k==='rock'){t.wrapS=T.RepeatWrapping;t.wrapT=T.RepeatWrapping;}t.needsUpdate=true;return [k,t]})).then(results=>{coastTextures=Object.fromEntries(results.filter(x=>x.status==='fulfilled').map(x=>x.value));lab.loadedCoastTextures=Object.keys(coastTextures);lab.missingCoastTextures=keys.filter(k=>!coastTextures[k]);return coastTextures});return texturePromise;}
function disposeCoastGroup(group){if(!group)return;group.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const mat of [].concat(o.material))mat.dispose();}});}
function coastPlan(lon,lat){
 const j=window.JV,s=state(),known=(j.PORTS||[]).filter(p=>p.kind!=='find'&&j.knownP?.(p)&&j.fogVisiblePort?.(p)).map(p=>({...p,nat:j.natOf?.(p),visualDocks:(p.dock||[]).map(d=>{try{return j.fromGrid(d[0],d[1]+.5,d[2]+.5)}catch{return null}}).filter(q=>q&&Number.isFinite(q[0]+q[1]))}));
 const vector=window.JVCOASTVECTOR,copy={sea:s.sea,oceanFree:!!s.oceanFree,oceanRun:!!s.oceanRun},proof=vector?(vector.make(copy,[lon,lat])||vector.make(copy,[lon,lat],{canonicalOnly:true})):null;const args={lon,lat,project:(lo,la)=>[lonDelta(lo,lon)*Math.cos(lat*Math.PI/180)*scale,(lat-la)*scale],proof,water:proof?.water||((x,y)=>JVPLANET.water(x,y)),revealed:(x,y)=>!!s?.adminChartAll||(typeof worldFogAt==='function'&&worldFogAt(x,y)),ports:known,landmarks:LANDMARKS.filter(x=>x.enabled!==false),mobile:innerWidth<600,textures:coastTextures};
 return {lon,lat,args,proof,owner:s,mode:String(s.sea)+"/"+!!(s.oceanFree||s.oceanRun),fog:s.fog,fogSea:s.fogSeaV1,admin:!!s.adminChartAll};
}
function installCoast(plan,coast){
 const {lon,lat,proof}=plan,vector=window.JVCOASTVECTOR;
 if(origin){const [x,z]=xy(lon,lat);offsetX+=x;offsetZ+=z;}
 origin=[lon,lat];coastBuiltAt=[lon,lat];lastVectorMode=String(state()?.sea)+"/"+!!(state()?.oceanFree||state()?.oceanRun);vectorNavKey=null;lastVectorCheck=-Infinity;
 for(const m of [...terrain.children]){terrain.remove(m);disposeCoastGroup(m);}
 coastView=coast;coastView.proof=proof;terrain.add(coast.group);landmarkGen++;landmarkLayer.clear();lastLandmarkFrame=0;lab.landmarkSites=coast.landmarkSites.map(({id,size,spread,footprint})=>({id,size,spread,footprint}));lab.landmarkModels=[];landmarkSelect.replaceChildren(new Option('명소 관찰',''),...coast.landmarkSites.map(x=>new Option(x.ko,x.id)));landmarkSelect.style.display=coast.landmarkSites.length?'inline-block':'none';if(focusId&&!coast.landmarkSites.some(x=>x.id===focusId)){focusId=null;manualOrbit=false;}landmarkSelect.value=focusId||'';Object.assign(lab,coast.checks);lab.coastPaint=proof?(proof.canonicalOnly?'canonical navigation mask, waiting vector data':'global Natural Earth vector coast and blended relief'):'anchored landscape, fine surface texture';lab.coastCache=vector?.status?.()||null;
 coastMarkers=coast.markers;labels.replaceChildren();for(const m of coastMarkers){
  const b=document.createElement('button');b.type='button';b.className='jv-sail-depth-port';b.textContent='⚓ '+m.port.ko;b.title=m.port.ko+' 항구 정보';b.setAttribute('aria-label',b.title);b.style.cssText='position:absolute;display:none;transform:translate(-50%,-100%);pointer-events:auto;white-space:nowrap;padding:5px 9px;border:1px solid #bd9c62;border-radius:7px;background:rgba(33,43,39,.90);color:#fff0c9;text-shadow:0 1px 2px #000;font:700 13px system-ui;box-shadow:0 2px 6px #0006;cursor:pointer';
  b.addEventListener('click',ev=>{ev.stopPropagation();const j=window.JV,p=j.PORTS.find(p=>p.i===m.port.i);if(!lab.active||!p||!j.knownP(p)||!j.fogVisiblePort(p))return;j.awAsk(p,{mode:j.canDockHere(p)?'dock':'auto'});});labels.append(b);m.button=b;
 }
 lastLabelUpdate=0;
}
function cancelCoastJob(){const j=coastJob;if(!j)return;coastJob=null;try{j.iter?.return()}catch(_){}disposeCoastGroup(j.group);lab.coastPending=false;}
function coast(lon,lat){cancelCoastJob();const plan=coastPlan(lon,lat),t=performance.now(),coast=buildCoastalScene(T,plan.args);installCoast(plan,coast);lab.lastSyncCoastMs=performance.now()-t;}
function startCoastJob(lon,lat){if(coastJob)return;const plan=coastPlan(lon,lat),j={plan,iter:null,group:null,started:performance.now(),cpu:0,slices:0,maxSlice:0};j.iter=buildCoastalSceneSteps(T,{...plan.args,onGroup:g=>{j.group=g}});coastJob=j;lab.coastPending=true;lab.coastJobCount=(lab.coastJobCount||0)+1;}
function advanceCoastJob(s){
 const j=coastJob;if(!j)return;
 const p=j.plan,mode=String(s.sea)+"/"+!!(s.oceanFree||s.oceanRun);
 // Same owner, navigation mode and fog store only. Revealed fog grows monotonically during a voyage.
 // On a reset or admin fog switch, discard partial geometry, never publish stale revealed land.
 if(s!==p.owner||mode!==p.mode||s.fog!==p.fog||s.fogSeaV1!==p.fogSea||!!s.adminChartAll!==p.admin){cancelCoastJob();return;}
 const start=performance.now(),deadline=start+4.0;let r;
 try{do{r=j.iter.next();if(r.done)break;}while(performance.now()<deadline);}catch(e){cancelCoastJob();console.warn('coast preparation aborted',e);return}
 const used=performance.now()-start;j.cpu+=used;j.slices++;j.maxSlice=Math.max(j.maxSlice,used);lab.coastMaxSliceMs=Math.max(lab.coastMaxSliceMs||0,used);if(window.__bench)window.__bench.slices?.push(used);
 if(!r?.done)return;
 // Verify current navigation key once more before the atomic scene swap.
 const vec=window.JVCOASTVECTOR;if(vec&&p.proof&&vec.navKey(s)!==p.proof.key){cancelCoastJob();return;}
 coastJob=null;lab.coastPending=false;const installAt=performance.now();installCoast(p,r.value);lab.lastCoastBuildMs=performance.now()-j.started;lab.lastCoastCpuMs=j.cpu;lab.lastCoastSlices=j.slices;lab.lastCoastInstallMs=performance.now()-installAt;lab.coastCommits=(lab.coastCommits||0)+1;
 if(!manualOrbit){lastAutoView=0;autoView(false);}
 if(window.__bench)window.__bench.coast.push(j.cpu);
}
const portPos=new T.Vector3();
function layoutPortLabels(now){
 if(now-lastLabelUpdate<75)return;lastLabelUpdate=now;
 camera.updateMatrixWorld();const used=[];let shown=0;
 for(const m of coastMarkers){
  portPos.set(m.x,m.y,m.z).project(camera);const x=(portPos.x+1)*innerWidth/2,rawY=(1-portPos.y)*innerHeight/2;
  const hudBottom=tools.getBoundingClientRect().bottom,b=m.button,y=clamp(rawY,Math.max(60,hudBottom+36),innerHeight-50),rect={x,y};const width=Math.max(66,m.port.ko.length*14+27);
  const ok=portPos.z>-1&&portPos.z<1&&x>width/2+5&&x<innerWidth-width/2-5&&rawY>=0&&rawY<=innerHeight&&y>Math.max(60,hudBottom+35)&&y<innerHeight-40&&shown<8&&!used.some(q=>Math.abs(q.x-x)<(q.w+width)/2+7&&Math.abs(q.y-y)<36);
  b.style.display=ok?'block':'none';if(ok){b.style.left=x+'px';b.style.top=y+'px';used.push({...rect,w:width});shown++}
 }lab.visiblePortLabels=shown;
}
async function model(id){if(id===lastModel||loading)return;loading=true;try{manifest??=await fetch('assets/ships/models/manifest.json').then(r=>r.json());const meta=manifest.models.find(x=>x.id===id);if(!meta)throw Error('ship unavailable');const gl=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/ships/models/'+meta.file),g=gl.scene,b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),factor=8.7/Math.max(size.x,size.y,size.z);const fit=new T.Group();fit.add(g);fit.scale.setScalar(factor);fit.position.set(-c.x*factor,-b.min.y*factor-.62,-c.z*factor);if(modelFit){boat.remove(modelFit);modelFit.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material)){for(const x of Object.values(m))if(x?.isTexture)x.dispose();m.dispose()}}})};const pivot=new T.Group();pivot.add(fit);pivot.rotation.y=(size.z>size.x?Math.PI/2:0)+(Number(meta.yawDegrees)||0)*Math.PI/180;modelFit=pivot;boat.add(pivot);fitHeight=clamp(size.y*factor*.42,1.2,3.6);lastModel=id;lab.model=id;lab.originalMesh=true;}catch(e){fail(e)}finally{loading=false}}
async function currentWet(s){if(!await JVPLANET.ensureReady())return false;if(s.oceanFree||s.oceanRun)return JVPLANET.water(s.lon,s.lat)===true;let fine=window.JVCONT?.position(s);for(let i=0;fine==='pending'&&i<12;i++){await new Promise(r=>setTimeout(r,120));if(s!==state())return false;fine=window.JVCONT?.position(s)}if(typeof fine==='boolean')return fine;if(fine==='pending')return false;const [gx,gy]=window.JV.toGrid(s.sea,s.lon,s.lat);return window.JV.isSea(s.sea,gx,gy)||JVPLANET.water(s.lon,s.lat)===true}
async function open({fromChart=false}={}){const s=state();if(lab.active)return true;if(opening)return false;if(!permitted()||lab.contextLost){lab.error='sea only or unavailable';return false}pref(true);blocked=false;opening=true;modeUi();const e=++epoch;try{if(!await currentWet(s)){if(e===epoch&&s===state())fail('water not verified');return false}if(e!==epoch||s!==state()||!permitted())return false;renderer??=null;if(!renderer)init();const coastLoad=window.JVCOASTVECTOR?.enabled?JVCOASTVECTOR.prefetch(s.lon,s.lat,true):null;await loadCoastTextures();if(coastLoad)await Promise.race([coastLoad,new Promise(r=>setTimeout(r,1700))]);if(e!==epoch||s!==state()||!permitted())return false;origin=null;offsetX=offsetZ=0;coast(s.lon,s.lat);prev=[s.lon,s.lat];owner=s;visualHeading=(Number(s.head)||0)*Math.PI/180;manualOrbit=false;az=headingView();elev=fromChart?.62:.36;radius=fromChart?82:(innerWidth<600?31:27);azTarget=elevTarget=null;refreshFleet(s);lastMoved=0;lastTime=performance.now();await model(shipId(s));if(lastModel!==shipId(s)&&!blocked)await model(shipId(s));if(lastModel!==shipId(s)&&!blocked){fail('ship model not ready');return false}if(e!==epoch||s!==state()||!permitted()||blocked)return false;autoView(true);lab.active=true;shell.style.display='block';modeUi();raf=requestAnimationFrame(frame);return true}catch(e2){if(e===epoch)fail(e2);return false}finally{if(e===epoch){opening=false;modeUi()}}}
 // Model caches are visual-only; never set S or call arrival/discovery logic.
 async function landmarkAsset(site,lod){const file=site[lod];if(!file||performance.now()<(landmarkErrors.get(file)||0))return null;let e=landmarkCache.get(file);if(e){e.used=performance.now();return e.promise}e={used:performance.now(),scene:null};e.promise=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('assets/landmarks3d/'+file+'?v=1').then(gl=>{const g=gl.scene;g.traverse(o=>{if(o.isMesh&&(site.hide||[]).some(n=>[].concat(o.material).every(m=>m.name===n)))o.visible=false;});const b=new T.Box3();g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh&&o.visible){o.geometry.computeBoundingBox();const box=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);b.union(box);}});if(b.isEmpty())throw Error('landmark mesh empty');e.scene=g;return {g,b};}).catch(()=>{landmarkCache.delete(file);landmarkErrors.set(file,performance.now()+15000);return null});landmarkCache.set(file,e);return e.promise;}
 function fitLandmarkRadius(site,dims){const [w,h,l]=dims||site.ratio.map(q=>q*site.size),yaw=site.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw),a=az,e=elev,tanV=Math.tan((camera?.fov||43)*Math.PI/360),tanH=tanV*Math.max(.2,innerWidth/innerHeight);let radius=0;for(const x of [-w/2,w/2])for(const y of [0,h])for(const z of [-l/2,l/2]){const X=x*c+z*s,Y=y-h*.5,Z=-x*s+z*c,rad=X*Math.sin(a)*Math.cos(e)+Y*Math.sin(e)+Z*Math.cos(a)*Math.cos(e),right=X*Math.cos(a)-Z*Math.sin(a),up=-X*Math.sin(a)*Math.sin(e)+Y*Math.cos(e)-Z*Math.cos(a)*Math.sin(e);radius=Math.max(radius,rad+Math.abs(right)/(tanH*.77),rad+Math.abs(up)/(tanV*.69));}return Math.max(3.2,radius*1.04)}
function updateLandmarks(now){if(now-lastLandmarkFrame<450||!coastView)return;lastLandmarkFrame=now;const sites=coastView.landmarkSites||[],gen=landmarkGen,visible=[];for(const site of sites){const p=new T.Vector3(site.x,site.y,site.z),dist=camera.position.distanceTo(p),px=site.size*Math.max(1,site.ratio[1])*innerHeight/(Math.max(1,dist)*2*Math.tan(camera.fov*Math.PI/360)),lod=site.raw&&px>240&&innerWidth>=600?'raw':px>96?'near':'far';if(px<9&&site.id!==focusId)continue;visible.push(site.id);let holder=landmarkLayer.children.find(o=>o.userData.id===site.id);if(!holder){holder=new T.Group();holder.userData.id=site.id;holder.position.copy(p);holder.rotation.y=site.yaw||0;landmarkLayer.add(holder);}holder.userData.px=px;if(holder.userData.want===lod)continue;holder.userData.want=lod;const h=holder;void landmarkAsset(site,lod).then(out=>{if(!out||gen!==landmarkGen||!landmarkLayer.children.includes(h)||h.userData.want!==lod){if(!out&&h.userData.want===lod)h.userData.want=null;return}const g=out.g.clone(true),b=out.b,size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3()),factor=site.size/Math.max(size.x,size.z);const fit=new T.Group();fit.add(g);fit.scale.set(site.normalizeBounds?site.size*site.ratio[0]/size.x:factor,site.normalizeBounds||site.normalizeHeight?site.size*site.ratio[1]/size.y:factor,site.normalizeBounds?site.size*site.ratio[2]/size.z:factor);g.position.sub(new T.Vector3(center.x,b.min.y,center.z));h.clear();h.add(fit);h.userData.lod=lod;h.userData.file=site[lod];h.userData.dims=[size.x*fit.scale.x,size.y*fit.scale.y,size.z*fit.scale.z];if(focusFitPending&&focusId===site.id){radius=fitLandmarkRadius(site,h.userData.dims);focusFitPending=false;}});}for(const h of [...landmarkLayer.children])if(!visible.includes(h.userData.id))landmarkLayer.remove(h);lab.landmarkModels=landmarkLayer.children.filter(o=>o.children.length).map(o=>({id:o.userData.id,lod:o.userData.lod,file:o.userData.file,px:o.userData.px,position:o.position.toArray()}));const active=new Set(landmarkLayer.children.map(o=>o.userData.file));if(landmarkCache.size>8)for(const [key,e] of [...landmarkCache].sort((a,b)=>a[1].used-b[1].used)){if(landmarkCache.size<=8)break;if(active.has(key)||!e.scene||now-e.used<8000)continue;e.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material)){for(const k of ['map','normalMap','roughnessMap','metalnessMap','aoMap'])m[k]?.dispose();m.dispose();}}});landmarkCache.delete(key);}}
function frame(now){if(!lab.active)return;const s=state();if(!permitted()||s!==owner){close(true);return}const dt=clamp((now-lastTime)/1000,.001,.1);lastTime=now;
const p=[s.lon,s.lat],dx=lonDelta(p[0],prev[0])*Math.cos(p[1]*Math.PI/180),dy=p[1]-prev[1],dist=Math.hypot(dx,dy),jump=dist>.20;
if(dist>1e-8&&!jump){lastMoved=now;visualHeading=Math.atan2(dx,dy)}else if(jump||now-lastMoved>180){visualHeading=(Number(s.head)||0)*Math.PI/180}
const actual=(!jump&&lastMoved>0&&now-lastMoved<180)?1:0;lab.motion=actual;lab.wake+=(actual-lab.wake)*Math.min(1,dt*(actual?7:3));if(jump){lab.wake=0;lastMoved=0;}prev=p;
const vector=window.JVCOASTVECTOR,travel=Math.hypot(lonDelta(p[0],coastBuiltAt[0]),p[1]-coastBuiltAt[1]);let navChanged=false,loaded=false;if(vector){const mode=String(s.sea)+"/"+!!(s.oceanFree||s.oceanRun);if(mode!==lastVectorMode||now-lastVectorCheck>500){lastVectorMode=mode;lastVectorCheck=now;const key=vector.navKey(s);navChanged=!!coastView?.proof&&coastView.proof.key!==key;vectorNavKey=key;}if(vector.enabled&&(now-lastVectorPrefetch>1700||(!lastVectorLocation||Math.hypot(lonDelta(p[0],lastVectorLocation[0]),p[1]-lastVectorLocation[1])>.18))){lastVectorPrefetch=now;lastVectorLocation=p;vector.prefetch(...p);}if(vector.enabled&&travel>.25)loaded=vector.ready(...p);}if(navChanged||jump){cancelCoastJob();coast(...p);if(!manualOrbit){lastAutoView=0;autoView(false)}}else{if(!coastJob&&(travel>(vector?.enabled&&!loaded?1.05:.45)||(coastView?.proof?.canonicalOnly&&loaded&&travel>.25)))startCoastJob(...p);advanceCoastJob(s);}
 if(!manualOrbit&&azTarget!=null){const d=Math.atan2(Math.sin(azTarget-az),Math.cos(azTarget-az)),k=Math.min(1,dt*2.6);az+=d*k;elev+=(elevTarget-elev)*k;if(Math.abs(d)<.004&&Math.abs(elevTarget-elev)<.004)azTarget=elevTarget=null;}
const [x,z]=xy(...p),h=visualHeading??0,fx=Math.sin(h),fz=-Math.cos(h);
boat.position.set(x,.12+.10*Math.sin(now/650),z);boat.rotation.set(.012*Math.sin(now/760),Math.PI/2-h,.018*Math.sin(now/890),'YXZ');
water.material.uniforms.tm.value=now/1000;water.material.uniforms.phaseOffset.value.set(offsetX,offsetZ);water.material.uniforms.ship.value.set(x,z);water.material.uniforms.forward.value.set(fx,fz);water.material.uniforms.moving.value=lab.wake;
const focus=(coastView?.landmarkSites||[]).find(q=>q.id===focusId),cx=focus?focus.x:x,cz=focus?focus.z:z,cy=focus?focus.y+((landmarkLayer.children.find(q=>q.userData.id===focus.id)?.userData.dims?.[1]||focus.size*focus.ratio[1])*.50):fitHeight,r=radius*Math.cos(elev);camera.position.set(cx+r*Math.sin(az),cy+radius*Math.sin(elev),cz+r*Math.cos(az));camera.lookAt(cx,cy,cz);lab.focus=focus?.id||null;lab.focusFit=focus?{radius,dims:landmarkLayer.children.find(q=>q.userData.id===focus.id)?.userData.dims||null}:null;
updateLandmarks(now);water.material.uniforms.eye.value.copy(camera.position);renderer.render(world,camera);layoutPortLabels(now);lab.frame++;lab.position=p;lab.model=lastModel;lab.heading=h*180/Math.PI;lab.yaw=boat.rotation.y;lab.forward=[fx,fz];lab.camera={az,elev,radius,mode:manualOrbit?'manual':'auto',choice:cameraChoice};lab.gpu=renderer.getContext().getParameter(renderer.getContext().VERSION);lab.drawCalls=renderer.info.render.calls;lab.triangles=renderer.info.render.triangles;
refreshFleet(s);if(shipId(s)!==lastModel)void model(shipId(s));landmarkSelect.title=focus?.note||'명소 관찰';document.getElementById('sail-depth-caption').textContent=focus?.note?focus.ko+' · '+focus.note:(window.JV?.SHIP?.[lastModel]?.ko||lastModel||'함선')+' · '+(lab.wake>.12?'항해 중':'정지')+' · 드래그 회전 / 핀치 확대 · 축소하여 해도로';raf=requestAnimationFrame(frame)}
window.JVSAILDEPTH={open,close,toggle:()=>lab.active?close():open(),available:()=>permitted()&&!lab.contextLost&&!opening&&!blocked,zoomBy:mult=>zoom(mult),canEnterFromChart:()=>!lab.active&&!opening&&!blocked&&performance.now()>zoomLock&&permitted(),status:()=>({...lab}),lose:()=>renderer?.getContext()?.getExtension('WEBGL_lose_context')?.loseContext()};
