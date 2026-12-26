/* World2: cartographic presentation only. Existing navigation owns state. */
(()=>{'use strict';if(new URLSearchParams(location.search).get('chart')!=='world2')return;
const N=512,G=2,MAXZ=5,MAXSCALE=100,ROOT='assets/world2/',cache=new Map();let loading=0;
const sparse=new Set(window.JVWORLD2_SPARSE||[]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mod=(x,n)=>((x%n)+n)%n;
const overview=new Image();overview.decoding='async';overview.onload=()=>overview.ok=1;overview.src=ROOT+'overview.webp';
function get(z,x,y,wanted,cap){const nx=2**(z+1),ny=2**z;if(y<0||y>=ny)return null;x=mod(x,nx);const key=z+'/'+x+'_'+y;if(z>4&&!sparse.has(key))return null;const now=performance.now();let e=cache.get(key);if(e){e.at=now;if(e.bad&&now-e.bad>10000){cache.delete(key);e=null;}else return e.im.ok?e.im:null;}
 if(loading>=4)return null;
 if(cache.size>=cap){const older=[...cache].filter(([key,e])=>!wanted.has(key)&&(e.im.ok||e.bad)).sort((a,b)=>a[1].at-b[1].at)[0];if(!older)return null;cache.delete(older[0]);}
 const im=new Image();im.decoding='async';e={im,at:now};cache.set(key,e);loading++;im.onload=()=>{loading--;im.ok=1};im.onerror=()=>{loading--;e.bad=performance.now()};im.src=ROOT+key+'.webp';return null;}
function queueTiles({queue,xy,pos,centerLat,k,w,h}){if(!overview.ok)return false;const wanted=new Set(),lo=pos[0]-w/(2*k),hi=pos[0]+w/(2*k),bot=centerLat-h/(2*k),top=centerLat+h/(2*k),cap=w<850?24:40;
 for(let copy=Math.floor((lo+180)/360);copy<=Math.floor((hi+180)/360);copy++){const [x,y]=xy(-180+360*copy,90,true);queue(overview,[-180,-90,180,90],x,y,360*k,180*k,10,null,'world2_overview');}
 const dpr=Math.min(devicePixelRatio||1,1.5),z=clamp(Math.ceil(Math.log2(k*dpr*360/(N*2))),0,MAXZ);
 const levels=[];
 for(let zz=0;zz<=z;zz++){const nx=2**(zz+1),ny=2**zz,deg=360/nx,ig=deg*G/N;
  const i0=Math.floor((lo+180)/deg),i1=Math.floor((hi+180)/deg),j0=clamp(Math.floor((90-top)/deg),0,ny-1),j1=clamp(Math.floor((90-bot)/deg),0,ny-1);
  const visible=[];for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const key=zz+'/'+mod(i,nx)+'_'+j;if(zz<=4||sparse.has(key)){visible.push([i,j]);wanted.add(key);}}
  visible.sort((a,b)=>Math.hypot(-180+(a[0]+.5)*deg-pos[0],90-(a[1]+.5)*deg-centerLat)-Math.hypot(-180+(b[0]+.5)*deg-pos[0],90-(b[1]+.5)*deg-centerLat));
  levels.push({zz,nx,ny,deg,ig,i0,i1,j0,j1,visible});
 }
 for(const {zz,nx,deg,ig,visible} of levels){
  for(const [i,j] of visible){const im=get(zz,i,j,wanted,cap);if(!im)continue;const l=-180+i*deg,canon=-180+mod(i,nx)*deg,t=90-j*deg;const [x,y]=xy(l-ig,t+ig,true);queue(im,[canon-ig,t-deg-ig,canon+deg+ig,t+ig],x,y,(deg+2*ig)*k,(deg+2*ig)*k,20+zz*10,null,'world2_'+zz+'_'+mod(i,nx)+'_'+j);}
 }
 const {zz,i0,i1,j0,j1}=levels.at(-1);
 for(let i=i0-1;i<=i1+1;i++)for(let j=j0-1;j<=j1+1;j++)if(i<i0||i>i1||j<j0||j>j1)get(zz,i,j,wanted,cap);
 for(const [key,e] of [...cache].sort((a,b)=>a[1].at-b[1].at)){if(cache.size<=cap)break;if(!wanted.has(key)&&(e.im.ok||e.bad))cache.delete(key);}
 return true;
}
window.JVWORLD2={ready:()=>!!overview.ok,queue:queueTiles,maxScale:MAXSCALE,status:()=>({ready:!!overview.ok,cached:cache.size,loading,maxScale:MAXSCALE})};
})();
