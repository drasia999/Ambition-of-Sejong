/* Optional true-3D ship render layer for existing 2.5D tactical canvas. Rules stay in JVNAV. */
import * as THREE from './vendor/three/build/three.module.js';
import {GLTFLoader} from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
const A='assets/ships/models/',SIZE=256,STEP=15,MAX_FRAMES=128,MAX_MODELS=8;
const models=new Map(),frames=new Map(),pending=new Map(),wanted=[];
let manifest=null,enabled=true,renderer,scene,camera,loader,root,busy=false,failed=false;
function disposeScene(s){s.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [].concat(o.material||[])){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}}});}
function trim(map,n,onEvict){while(map.size>n){const k=map.keys().next().value,v=map.get(k);map.delete(k);onEvict?.(k,v);}}
function refresh(map,k){const v=map.get(k);if(v){map.delete(k);map.set(k,v);}return v}
function reset(reason){failed=true;enabled=false;console.warn('Ship 3D unavailable, keeping original naval art:',reason);}
async function manifestLoad(){try{const r=await fetch(A+'manifest.json',{cache:'no-cache'});if(!r.ok)throw Error(r.status);const v=await r.json();manifest=new Map(v.models.map(x=>[x.id,x]));}catch(e){manifest=new Map();reset(e);}}
manifestLoad();
function init(){if(renderer)return true;if(!enabled||failed)return false;
 try{
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
  renderer.setSize(SIZE,SIZE,false);renderer.setPixelRatio(1);renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();reset('WebGL context lost')});
  scene=new THREE.Scene();root=new THREE.Group();scene.add(root);const hemi=new THREE.HemisphereLight(0xfff4e5,0xb4c6d6,2.0);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffefdb,2.2);sun.position.set(2,4,3);scene.add(sun);const fill=new THREE.DirectionalLight(0xdde9ff,.7);fill.position.set(-3,2,-2);scene.add(fill);
  camera=new THREE.OrthographicCamera(-.84,.84,.84,-.84,.05,30);camera.position.set(0,2.5,3.2);camera.lookAt(0,.46,0);
  loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);return true;
 }catch(e){reset(e);return false}
}
function load(id){if(!manifest?.has(id)||pending.has(id)||models.has(id)||!init())return;
 const meta=manifest.get(id);pending.set(id,true);loader.load(A+meta.file,g=>{
  pending.delete(id);const s=g.scene;if(!enabled||failed){disposeScene(s);return}const box=new THREE.Box3().setFromObject(s),size=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3());let m=Math.max(size.x,size.y,size.z);
  if(!Number.isFinite(m)||m<1e-5){disposeScene(s);return}
  const fit=new THREE.Group();fit.add(s);fit.scale.setScalar(1/m);fit.position.set(-c.x/m,-box.min.y/m,-c.z/m);
  const pivot=new THREE.Group();pivot.add(fit);const axisYaw=size.z>size.x?Math.PI/2:0;
  models.set(id,{pivot,baseYaw:axisYaw+(Number(meta.yawDegrees)||0)*Math.PI/180,h:size.y/m});
  trim(models,MAX_MODELS,(k,v)=>{root.remove(v.pivot);disposeScene(v.pivot)});
 },undefined,e=>{pending.delete(id);manifest.delete(id);console.warn('Using painted ship fallback',id,e);});
}
function key(id,deg){return id+':'+((Math.round(deg/STEP)*STEP%360)+360)%360}
function render(id,deg,k){const v=refresh(models,id);if(!v||!init())return;
 root.clear();v.pivot.rotation.y=v.baseYaw-deg*Math.PI/180;root.add(v.pivot);
 const targetY=v.h*.46;camera.position.set(0,targetY+2.25,3.2);camera.lookAt(0,targetY,0);camera.updateMatrixWorld(true);
 renderer.render(scene,camera);
 const raw=document.createElement('canvas');raw.width=raw.height=SIZE;const rx=raw.getContext('2d',{willReadFrequently:true});rx.drawImage(renderer.domElement,0,0);
 const data=rx.getImageData(0,0,SIZE,SIZE).data;let l=SIZE,r=0,t=SIZE,b=0;
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(data[(y*SIZE+x)*4+3]>8){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 if(r<=l||b<=t)return;
 l=Math.max(0,l-2);t=Math.max(0,t-2);r=Math.min(SIZE-1,r+2);b=Math.min(SIZE-1,b+2);
 const canvas=document.createElement('canvas');canvas.width=r-l+1;canvas.height=b-t+1;
 canvas.getContext('2d').drawImage(raw,l,t,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
 const q=new THREE.Vector3(0,v.h*.12,0).project(camera);
 canvas.anchorX=((q.x+1)*SIZE/2-l)/canvas.width;canvas.anchorY=((1-q.y)*SIZE/2-t)/canvas.height;
 canvas.ok=1;canvas.model3d=true;frames.set(k,canvas);trim(frames,MAX_FRAMES);
}
function pump(){if(busy)return;busy=true;requestAnimationFrame(()=>{
 busy=false;if(!enabled||failed)return;const item=wanted.shift();if(!item)return;
 try{if(!frames.has(item.k))render(item.id,item.deg,item.k)}catch(e){reset(e);return}
 if(wanted.length)pump();
})}
function frame(id,heading){if(!enabled||failed||!manifest?.has(id))return null;
 const deg=((Math.round(heading/STEP)*STEP%360)+360)%360,k=key(id,deg);
 const exact=refresh(frames,k);if(exact)return exact;
 if(!models.has(id)){load(id)}else if(!wanted.some(o=>o.k===k)){if(wanted.length>=24)wanted.shift();wanted.push({id,deg,k});pump()}
 for(const d of [STEP,-STEP,2*STEP,-2*STEP]){const n=refresh(frames,key(id,deg+d));if(n)return n}
 return null;
}
function clear(){wanted.length=0;frames.clear();for(const v of models.values())disposeScene(v.pivot);models.clear();root?.clear();}
window.JVSHIP3D={frame,clear,get enabled(){return enabled&&!failed},setEnabled(v){enabled=!!v&&!failed;if(!enabled)clear()},status(){return {enabled:enabled&&!failed,models:models.size,frames:frames.size,queued:wanted.length}}};
