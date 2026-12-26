/* World2: cartographic presentation only. Existing navigation owns state. */
(()=>{'use strict';if(new URLSearchParams(location.search).get('chart')!=='world2')return;
const N=512,G=2,MAXZ=5,MAXSCALE=100,ROOT='assets/world2/',cache=new Map();let loading=0,last=null;
const sparse=new Set(window.JVWORLD2_SPARSE||[]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mod=(x,n)=>((x%n)+n)%n;
const overview=new Image();overview.decoding='async';overview.onload=()=>overview.ok=1;overview.src=ROOT+'overview.webp';
const tileKey=(z,x,y)=>z+'/'+mod(x,2**(z+1))+'_'+y;
function get(z,x,y,wanted,cap,request=true){const nx=2**(z+1),ny=2**z;if(y<0||y>=ny)return null;x=mod(x,nx);const key=tileKey(z,x,y);if(z>4&&!sparse.has(key))return null;const now=performance.now();let e=cache.get(key);if(e){e.at=now;if(e.bad&&now-e.bad>10000){cache.delete(key);e=null;}else return e.im.ok?e.im:null;}
 if(!request||loading>=4)return null;
 if(cache.size>=cap){const older=[...cache].filter(([key,e])=>!wanted.has(key)&&(e.im.ok||e.bad)).sort((a,b)=>a[1].at-b[1].at)[0];if(!older)return null;cache.delete(older[0]);}
 const im=new Image();im.decoding='async';e={im,at:now};cache.set(key,e);loading++;im.onload=()=>{loading--;im.ok=1};im.onerror=()=>{loading--;e.bad=performance.now()};im.src=ROOT+key+'.webp';return null;}
function queueTiles({queue,xy,pos,centerLat,k,w,h}){if(!overview.ok)return false;const lo=pos[0]-w/(2*k),hi=pos[0]+w/(2*k),bot=centerLat-h/(2*k),top=centerLat+h/(2*k),cap=w<850?24:40;
 for(let copy=Math.floor((lo+180)/360);copy<=Math.floor((hi+180)/360);copy++){const [x,y]=xy(-180+360*copy,90,true);queue(overview,[-180,-90,180,90],x,y,360*k,180*k,10,null,'world2_overview');}
 const dpr=Math.min(devicePixelRatio||1,1.5),z=clamp(Math.ceil(Math.log2(k*dpr*360/(N*2))),0,MAXZ),levels=[];
 for(let zz=0;zz<=z;zz++){const nx=2**(zz+1),ny=2**zz,deg=360/nx,ig=deg*G/N;
  const i0=Math.floor((lo+180)/deg),i1=Math.floor((hi+180)/deg),j0=clamp(Math.floor((90-top)/deg),0,ny-1),j1=clamp(Math.floor((90-bot)/deg),0,ny-1);
  const visible=[];for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const key=tileKey(zz,i,j);if(zz<=4||sparse.has(key))visible.push([i,j]);}
  visible.sort((a,b)=>Math.hypot(-180+(a[0]+.5)*deg-pos[0],90-(a[1]+.5)*deg-centerLat)-Math.hypot(-180+(b[0]+.5)*deg-pos[0],90-(b[1]+.5)*deg-centerLat));
  const keys=new Set(visible.map(([i,j])=>tileKey(zz,i,j)));
  levels.push({zz,nx,ny,deg,ig,i0,i1,j0,j1,visible,keys});
 }
 // One complete visible base level must fit the existing decoded-tile budget.
 // Never reserve every ancestor forever, which previously starved the highest
 // level on tall/mobile and large desktop viewports. Overview + already decoded
 // ancestors remain available while the selected layer arrives.
 const base=levels.filter(l=>l.zz<=4&&l.keys.size<=cap).at(-1)||levels[0],wanted=new Set(base.keys);
 const fine=base.zz===4&&z===5?levels[5]:null;
 if(fine)for(const [i,j] of fine.visible){const key=tileKey(5,i,j);if(wanted.size<cap)wanted.add(key);}
 const selected=[...base.visible.map(([i,j])=>[base.zz,i,j]),...(fine?.visible||[]).map(([i,j])=>[5,i,j]).filter(([zz,i,j])=>wanted.has(tileKey(zz,i,j)))];
 // Fetch the selected complete layer in center-first order; cached lower levels
 // are opportunistic visual fallbacks only, not new requests.
 let complete=true;
 const requested=new Set();
 for(const [zz,i,j] of selected){const key=tileKey(zz,i,j);if(requested.has(key))continue;requested.add(key);if(!get(zz,i,j,wanted,cap))complete=false;}
 for(const {zz,nx,deg,ig,visible} of levels){
  if(zz>base.zz&&zz!==5)continue;
  for(const [i,j] of visible){const key=tileKey(zz,i,j);if(zz===5&&!wanted.has(key))continue;const im=get(zz,i,j,wanted,cap,false);if(!im)continue;const l=-180+i*deg,canon=-180+mod(i,nx)*deg,t=90-j*deg;const [x,y]=xy(l-ig,t+ig,true);queue(im,[canon-ig,t-deg-ig,canon+deg+ig,t+ig],x,y,(deg+2*ig)*k,(deg+2*ig)*k,20+zz*10,null,'world2_'+zz+'_'+mod(i,nx)+'_'+j);}
 }
 // Adjacent prefetch only after visible images settle, never evict selected tiles.
 if(complete&&wanted.size<cap){
  const {zz,ny,deg,i0,i1,j0,j1}=base,prefetch=new Map();
  for(let i=i0-1;i<=i1+1;i++)for(let j=j0-1;j<=j1+1;j++)if(j>=0&&j<ny&&(i<i0||i>i1||j<j0||j>j1)){
    const key=tileKey(zz,i,j);if(wanted.has(key))continue;
    const d=Math.hypot(-180+(i+.5)*deg-pos[0],90-(j+.5)*deg-centerLat);
    const old=prefetch.get(key);if(!old||d<old.d)prefetch.set(key,{i,j,d});
  }
  const chosen=[...prefetch].sort((a,b)=>a[1].d-b[1].d).slice(0,cap-wanted.size),guard=new Set([...wanted,...chosen.map(x=>x[0])]);
  for(const [,v] of chosen)get(zz,v.i,v.j,guard,cap);
 }
 for(const [key,e] of [...cache].sort((a,b)=>a[1].at-b[1].at)){if(cache.size<=cap)break;if(!wanted.has(key)&&(e.im.ok||e.bad))cache.delete(key);}
 last={targetLevel:z,baseLevel:base.zz,selected:wanted.size,complete,cap};
 return true;
}
window.JVWORLD2={ready:()=>!!overview.ok,queue:queueTiles,maxScale:MAXSCALE,status:()=>({ready:!!overview.ok,cached:cache.size,loading,maxScale:MAXSCALE,...last})};
})();
