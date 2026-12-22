/* Calendar and purely visual seasonal chart rendering. No voyage or save mutations. */
(()=>{
'use strict';
const BASE=Date.UTC(1432,2,1), DAY=86400000, TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const normLon=x=>((x+180)%360+360)%360-180;
const dateMemo=new Map();
function solarDate(day){
 const k=Math.floor(Number(day)||0);let f=dateMemo.get(k);if(f)return f;
 const date=new Date(BASE+k*DAY),y=date.getUTCFullYear(),n=(date-Date.UTC(y,0,1))/DAY,span=(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/DAY;
 f={day:n,month:date.getUTCMonth()+1,annual:n/span};if(dateMemo.size>256)dateMemo.clear();dateMemo.set(k,f);return f;
}
const easterlies=(lon,lat)=>lon>=45&&lon<=145&&lat>=0;
function climate(day,lat=0,lon=0){
 lat=Number(lat)||0;lon=normLon(Number(lon)||0);
 const {month,annual}=solarDate(day),a=Math.abs(lat),south=lat<0;
 // Approximate local normals, not a historical climate forecast. Latitude governs temperature;
 // southern and northern warm seasons reverse, and wet months vary with the coast.
 const t=(month+(south?5:11))%12+1;
 const heat=Math.cos(TAU*(annual-(south?.052:.548)));
 const continental=2.8*smooth((lon-78)/25)*smooth((161-lon)/27)*smooth((lat-26)/9)-2.8*smooth((lon+37)/20)*smooth((30-lon)/22)*smooth((lat-28)/12);
 const japan=lat>=33&&lat<=42&&lon>=131&&lon<=143,winterJapan=japan&&heat<-.28,innerJapan=japan?1-smooth((lon-(134.7+(lat-34)*.75))/1.7):0;
 const temperature=29-a*.48+heat*Math.min(16,a*.31)-continental-(winterJapan?innerJapan*.9:0);
 const bayMonsoon=lat>=0&&lat<24&&lon>=70&&lon<=100;
 let season,wet;
 if(a<22||bayMonsoon){
  let rainCenter=easterlies(lon,lat)?.57:south?.10:.62,amp=.16;
  if(a<7){rainCenter=.31;amp=.09;}
  if(lon<-68&&lon>-83&&south){rainCenter=.15;amp=.04;} // eastern Pacific desert coast
  const equatorStraits=a<7&&lon>=95&&lon<=110;
  const northAustralia=lat<=-9&&lat>=-22&&lon>=110&&lon<=154;
  const q=equatorStraits?Math.cos(TAU*(annual-.947)):northAustralia?Math.cos(TAU*(annual-.072)):Math.cos(TAU*(annual-rainCenter)*(a<7?2:1));
  if(equatorStraits)amp=.09;
  if(northAustralia)amp=.16;
  season=(northAustralia?month>=10||month<=4:equatorStraits?month>=10||month<=2:q>=0)?'wet':'dry';
  wet=clamp((equatorStraits?.30:.24)+amp*q,.07,.45);
 }else{
  season=t===12||t<=2?'winter':t<=5?'spring':t<=8?'summer':'autumn';
  const med=lat>28&&lat<46&&lon>-15&&lon<38;
  wet=med?.19-.11*heat:lon>95&&lon<145&&lat>22&&lat<43?.23+.09*heat:.23+.04*heat;
  if(winterJapan)wet+=.18*innerJapan;
 }
 const arid=(lon>=30&&lon<=59&&lat>=11&&lat<=32) // Red Sea, Arabian coast
  ||(lon>=-19&&lon<=-10&&lat>=15&&lat<=32) // Atlantic Sahara
  ||(lon>=-83&&lon<=-69&&lat<=-4&&lat>=-31) // Peru · Atacama coast
  ||(lon>=10&&lon<=18&&lat<=-13&&lat>=-31); // Namib
 if(arid){if(a<22)season='dry';wet*=.23;}
 const snow=smooth((3-temperature)/11)*smooth((a-26)/14);
 const frost=clamp(smooth((7-temperature)/12)*smooth((a-27)/12)*(winterJapan?.82+.28*innerJapan:1));
 const deciduous=smooth((a-21)/12)*smooth((72-a)/12);
 return {season,temperature,snow,frost,wet,deciduous,heat,month,arid,wetSeason:season==='wet'};
}
function weather(day,lat=0,region=0,isStorm=false,lon=0){
 if(isStorm)return 'squall';
 const b=Math.floor(day/4),c=climate(b*4,lat,lon);
 let x=Math.imul((b|0)^0x857319dc,0x45d9f3b)^Math.imul((Number(region)||0)+84,0x27d4eb2d);
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 const v=((x^(x>>>16))>>>0)/4294967296;
 if(v<c.wet){
  if(c.temperature<1&&Math.abs(lat)>27)return 'snow';
  if(v<c.wet*.16&&c.temperature>8)return 'squall';
  return 'rain';
 }
 return v<c.wet+.085&&Math.abs(lat)>18?'fog':'clear';
}
const palettes={spring:[149,173,103],autumn:[197,135,76],wet:[111,155,105],dry:[190,150,94]};
function landStrength(r,g,b){
 // Every shipped chart uses blue/cyan water; retain that artwork exactly.
 // A margin on either color classifier keeps antialiased coast pixels and fills intact.
 return smooth((r-b-9)/28)*smooth((g-b-6)/21);
}
function tintPixels(d,[l,bot,r,top],stamp,waterAt,gridData){
 const w=d.width,h=d.height,span=top-bot,a=d.data;
  const lonSteps=Math.max(1,Math.ceil((r-l)/18));
  const degX=(r-l)/w,degY=span/h;
  const grid=gridData?[gridData.w,gridData.h]:null;
  // Neighboring art pixels share the same navigation-water cell. Sample it
  // once per source row/cell rather than making a geographic call per pixel.
  const cols=waterAt?new Uint16Array(w):null,waterRow=waterAt?new Uint8Array(2880):null;
  if(cols)for(let x=0;x<w;x++)cols[x]=Math.floor((normLon(l+(x+.5)*degX)+180)*8);
  const gridX=grid?Array.from({length:w},(_,x)=>((x+.5)*grid[0]/w)|0):null;
  let lastCellY=-1;
  for(let y=0;y<h;y++){
   const lat=top-(y+.5)*degY,gy=grid?((y+.5)*grid[1]/h)|0:0;
   const cellY=Math.min(1439,Math.floor((90-lat)*8));
   if(waterRow&&lastCellY!==cellY){lastCellY=cellY;waterRow.fill(0);}
   for(let q=0;q<lonSteps;q++){
    const ax=(q*w/lonSteps)|0,bx=((q+1)*w/lonSteps)|0;
    const c=climate(stamp*10+5,lat,l+(q+.5)*(r-l)/lonSteps),p=palettes[c.season];
    if(c.frost<.025&&!p)continue;
    const intensity=c.arid?0:c.season==='spring'?.12*c.deciduous:c.season==='autumn'?.21*c.deciduous:c.season==='wet'?.05:Math.abs(lat)<7?0:.035;
    for(let x=ax;x<bx;x++){
     const j=(y*w+x)*4,R=a[j],G=a[j+1],B=a[j+2];
     if(a[j+3]<12)continue;
     const land=landStrength(R,G,B);if(land<.015)continue;
     if(waterRow){
      const i=cols[x];if(!waterRow[i])waterRow[i]=waterAt((i+.5)/8-180,lat)===true?2:1;
      if(waterRow[i]===2)continue;
     }
     if(grid&&gridData.bits[gy*grid[0]+gridX[x]]===1)continue;
     const bright=(.245*R+.62*G+.135*B)/255;
     // Pale ridge crests receive stronger accumulation; dark woodland keeps definition.
     const dust=c.frost*land*(.47+.50*smooth((bright-.26)/.60));
     const tint=intensity*land*(1-dust);
     const lift=clamp(200+bright*64,0,249);
     a[j]=R+(lift-13-R)*dust+(p?p[0]-R:0)*tint;
     a[j+1]=G+(lift-2-G)*dust+(p?p[1]-G:0)*tint;
     a[j+2]=B+(lift+6-B)*dust+(p?p[2]-B:0)*tint;
    }
   }
  }
}
if(typeof window==='undefined'){
 const waterMask=fetch('assets/continuous/planet.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>b.byteLength===2880*1440/8?new Uint8Array(b):null).catch(()=>null);
 self.onmessage=async({data:{id,image,bbox,stamp,grid}})=>{
  try{
   const bits=await waterMask, water=bits?(lon,lat)=>{
    const x=Math.floor((normLon(lon)+180)*8),y=Math.max(0,Math.min(1439,Math.floor((90-lat)*8)));
    const n=y*2880+x;return (bits[n>>3]&(128>>(n&7)))!==0;
   }:null;
   const c=new OffscreenCanvas(image.width,image.height), cx=c.getContext('2d',{willReadFrequently:true});
   cx.drawImage(image,0,0);image.close();
   const d=cx.getImageData(0,0,c.width,c.height);
   tintPixels(d,bbox,stamp,water,grid);
   cx.putImageData(d,0,0);
   const result=c.transferToImageBitmap();
   self.postMessage({id,result},[result]);
  }catch{try{image.close();}catch{}self.postMessage({id,failed:true});}
 };
 return;
}
const cache=new WeakMap(), canvases=[];
let frame=0,built=0,frameAt=0;
const compact=matchMedia('(pointer:coarse), (max-width:900px)');
function beginFrame(){frame++;built=0;frameAt=performance.now();}
function cacheCapacity(){return compact.matches?7:13;}
compact.addEventListener?.('change',()=>{
 canvases.sort((a,b)=>a.at-b.at);
 while(canvases.length>cacheCapacity())discard(canvases.shift());
});
const gridMasks=new Map();
function gridDataFor(rid){
 let g=gridMasks.get(rid);if(g)return g;
 const j=window.JV,r=j?.REG?.[rid];if(!r)return null;
 const d=j.toGrid(rid,r.bbox[2],r.bbox[1]),w=Math.round(d[0]),h=Math.round(d[1]),bits=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)bits[y*w+x]=j.isSea(rid,x,y)?1:0;
 g={w,h,bits};gridMasks.set(rid,g);return g;
}
const workerURL=document.currentScript?.src;
let worker=null,workerBroken=false,seq=0;const jobs=new Map();
const dispose=(v,im)=>{if(v!==im&&typeof ImageBitmap==='function'&&v instanceof ImageBitmap)v.close();};
function discard(e){cache.delete(e.im);dispose(e.value,e.im);}
function loseWorker(){
 workerBroken=true;worker?.terminate();worker=null;
 for(const e of jobs.values()){e.pending=0;e.stamp=NaN;}
 jobs.clear();
}
function useWorker(){
 if(workerBroken||!workerURL||typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||typeof createImageBitmap!=='function')return null;
 if(worker)return worker;
 try{
  worker=new Worker(workerURL);
  worker.onerror=loseWorker;
  worker.onmessage=({data:{id,result,failed}})=>{
   const e=jobs.get(id);jobs.delete(id);
   if(!e||cache.get(e.im)!==e||e.pending!==id){result?.close();return;}
   e.pending=0;
   if(failed){e.stamp=NaN;loseWorker();return;}
   dispose(e.value,e.im);e.value=result;
  };
 }catch{loseWorker();}
 return worker;
}
function terrain(im,bbox,day,rid=null){
 if(!im?.ok||!bbox||!Number.isFinite(day))return im;
 const [l,bot,r,top]=bbox,entry=cache.get(im),stamp=Math.floor(day/10);
 const planet=window.JVPLANET,mask=planet?.water(0,0)!=null,game=rid!=null&&window.JV?.REG?.[rid]?window.JV:null;
 if(entry?.stamp===stamp&&entry.l===l&&entry.top===top&&entry.mask===mask&&entry.rid===rid&&entry.game===!!game){entry.at=performance.now();entry.frame=frame;return entry.value;}
 const active=frame>0;
 const asyncWorker=useWorker();
 // Defer alternate art over a few animation frames on a calendar or camera jump.
 // Do not tear down an image that is already visible this frame.
 if((asyncWorker&&jobs.size>=(compact.matches?1:2))||(active&&(built>=2||(built>0&&performance.now()-frameAt>=14)))){if(entry)entry.frame=frame;return entry?.value||im;}
 if(!entry&&canvases.length>=cacheCapacity()){
  const older=canvases.filter(v=>v.frame!==frame||!active).sort((a,b)=>a.at-b.at)[0];
  if(!older)return im;
  discard(older);canvases.splice(canvases.indexOf(older),1);
 }
 // Warm seas and tropical maps need no winter reskin; keep their original washed water.
 const sameHemi=bot*top>0, center=(l+r)/2, span=top-bot;
 const first=climate(stamp*10+5,top,center),last=climate(stamp*10+5,bot,center);
 if(sameHemi&&Math.min(Math.abs(bot),Math.abs(top))<22&&Math.max(Math.abs(bot),Math.abs(top))<23&&first.season===last.season)return im;
 const work=()=>{
  const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;
  if(!W||!H)return im;
  const w=W,h=H;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const cx=c.getContext('2d',{willReadFrequently:true});if(!cx)return im;
  cx.drawImage(im,0,0,w,h);const d=cx.getImageData(0,0,w,h),a=d.data;
  tintPixels(d,bbox,stamp,mask?planet.water:null,game?gridDataFor(rid):null);
  cx.putImageData(d,0,0);
  // Draw order, coastline, fog and navigation masks are unmodified.
  c.ok=true;return c;
 };
 if(active)built++;
 const rec=entry||{im,value:im,pending:0};
 Object.assign(rec,{stamp,l,top,mask,rid,game:!!game,frame,at:performance.now()});
 if(!entry){cache.set(im,rec);canvases.push(rec);}
 if(asyncWorker){
  const id=++seq;rec.pending=id;jobs.set(id,rec);
  const grid=game?gridDataFor(rid):null;
  createImageBitmap(im).then(image=>{
   if(worker!==asyncWorker||rec.pending!==id||cache.get(im)!==rec){jobs.delete(id);image.close();return;}
   try{asyncWorker.postMessage({id,image,bbox,stamp,grid},[image]);}catch{image.close();loseWorker();}
  },loseWorker);
  return rec.value;
 }
 let value=im;try{value=work();}catch{}
 dispose(rec.value,im);rec.value=value;return value;
}
const names={winter:'겨울',spring:'봄',summer:'여름',autumn:'가을',wet:'우기',dry:'건기'};
const fullPortArt={
 hanyang:['winter','spring'],
 akamagaseki:['spring','autumn'],
 london:['winter','autumn'],
 calicut:['wet'],
 lisbon:['spring']
};
function portArt(day,port,allowFull=true){
 if(!port)return null;
 const lat=Number(port?.lat)||0,lon=normLon(Number(port?.lon)||0);
 const c=climate(day,lat,lon);
 if(c.arid)return null;
 const key=window.JV?.portKey?.(port)||String(port?.en||'').toLowerCase().replace(/[^a-z]/g,'');
 if(allowFull&&fullPortArt[key]?.includes(c.season))return 'assets/season/jv_season_port_'+key+'_'+c.season+'.webp';
 if(c.season==='wet')return 'assets/season/jv_season_tropical_wet.webp';
 if(!['spring','autumn','winter'].includes(c.season))return null;
 if(c.season==='winter'&&c.temperature>8)return null;
 let group='';
 if(lat>=22&&lat<=62&&lon>=95&&lon<=162)group='east_asia';
 else if(lat>=30&&lon<-48&&lon>=-171&&c.season!=='winter')group='north_america';
 else if(lat>=32&&lat<=46&&lon>=-7&&lon<=38&&c.season!=='winter')group='mediterranean';
 else if(lat>=41&&lon>=17&&lon<=53&&c.season!=='spring')group='east_europe';
 else if(lat>=24)group='north_europe';
 else if(lat<=-22)group='south_ocean';
 return group?'assets/season/jv_season_'+group+'_'+c.season+'.webp':null;
}
window.JVSEASON={climate,weather,terrain,names,landStrength,portArt,beginFrame,cacheCapacity};
})();
