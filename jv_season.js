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
// This registered picture matches the original Joseon chart's geographic crop.
const JOSEON=[119.26,32.25,135.74,39.75],FOREST='assets/terrain_detail/jv_vegetation_joseon.webp';
const overlapsJoseon=b=>b[0]<JOSEON[2]&&b[2]>JOSEON[0]&&b[1]<JOSEON[3]&&b[3]>JOSEON[1];
const palettes={summer:[112,153,95],spring:[149,173,103],autumn:[197,135,76],wet:[111,155,105],dry:[190,150,94]};
function landStrength(r,g,b){
 // Every shipped chart uses blue/cyan water; retain that artwork exactly.
 // A margin on either color classifier keeps antialiased coast pixels and fills intact.
 return smooth((r-b-9)/28)*smooth((g-b-6)/21);
}
function tintPixels(d,[l,bot,r,top],stamp,waterAt,gridData,auth=null,texture=null,detail=null,forest=null){
 const w=d.width,h=d.height,span=top-bot,a=d.data,v=auth?.data,t=texture?.data,qv=detail?.data,fv=forest?.data;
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
    if(c.frost<.025&&!p&&!v&&!t&&!qv&&!fv)continue;
    const intensity=c.arid?.025:c.season==='summer'?.075:c.season==='spring'?.12*c.deciduous:c.season==='autumn'?.21*c.deciduous:c.season==='wet'?.05:Math.abs(lat)<7?0:.035;
    for(let x=ax;x<bx;x++){
     const j=(y*w+x)*4;let R=a[j],G=a[j+1],B=a[j+2],grove=0;
     if(a[j+3]<12)continue;
     const land=landStrength(R,G,B);if(land<.015)continue;
     if(waterRow){
      const i=cols[x];if(!waterRow[i])waterRow[i]=waterAt((i+.5)/8-180,lat)===true?2:1;
      if(waterRow[i]===2)continue;
     }
     if(grid&&gridData.bits[gy*grid[0]+gridX[x]]===1)continue;
     if(fv&&lat>JOSEON[1]&&lat<=JOSEON[3]){
      const lon=normLon(l+(x+.5)*degX),fx=(lon-JOSEON[0])/(JOSEON[2]-JOSEON[0]),fy=(JOSEON[3]-lat)/(JOSEON[3]-JOSEON[1]);
      // Paint crop explicitly excludes the neighboring continental/Japanese shores
      // and keeps Jeju. Original blue waterways/rivers have already been rejected.
      const mainland=fx>.315&&fx<.66&&fy<.74;
      const jeju=fx>.408&&fx<.478&&fy>.78&&fy<.875;
      if(mainland||jeju){
       const k=(Math.min(forest.height-1,(fy*forest.height)|0)*forest.width+Math.min(forest.width-1,(fx*forest.width)|0))*4;
       const rr=fv[k],gg=fv[k+1],bb=fv[k+2];
       grove=land*smooth((gg-rr+21)/27)*smooth((gg-bb-17)/29);
       const mix=grove*.86*(1-c.frost*.73)*smooth((G-43)/58);
       const fall=c.season==='autumn',early=c.season==='spring';
       R+=(rr+(fall?34:early?7:0)-R)*mix;
       G+=(gg+(fall?-14:early?8:0)-G)*mix;
       B+=(bb+(fall?-3:early?6:0)-B)*mix;
      }
     }
     const bright=(.245*R+.62*G+.135*B)/255;
     // Pale ridge crests receive stronger accumulation; dark woodland keeps definition.
     const dust=c.frost*land*(.47+.50*smooth((bright-.26)/.60));
     const tint=intensity*land*(1-dust);
     const lift=clamp(200+bright*64,0,249);
     a[j]=R+(lift-13-R)*dust+(p?p[0]-R:0)*tint;
     a[j+1]=G+(lift-2-G)*dust+(p?p[1]-G:0)*tint;
     a[j+2]=B+(lift+6-B)*dust+(p?p[2]-B:0)*tint;
     if(t&&!c.arid&&bright>.24){
      const tt=texture.width>>1,th=texture.height>>1,idx=c.season==='spring'?0:c.season==='autumn'?2:c.season==='winter'&&c.frost>.18?3:1;
      const u=((Math.floor(normLon(l+(x+.5)*degX)*21)%tt)+tt)%tt+tt*(idx%2);
      const b=((Math.floor(lat*21)%th)+th)%th+th*(idx>>1),k=(b*texture.width+u)*4;
      const mix=land*(idx===3?.16:.095)*(t[k+3]/255);
      for(let n=0;n<3;n++)a[j+n]+=(t[k+n]-a[j+n])*mix;
     }
     if(v&&v[j+3]){
      const mix=land*.78*(v[j+3]/255)*(1-grove*(c.season==='winter'?.06:.6));
      for(let n=0;n<3;n++)a[j+n]+=(v[j+n]-a[j+n])*mix;
     }
     // Draw the real ridge shadows and rivers after snow; lightly desaturate
     // them in a frost zone so topography stays readable in all seasons.
     if(qv&&qv[j+3]){
      const mix=land*(qv[j+3]/255),cool=c.frost*.26;
      const gray=.245*qv[j]+.62*qv[j+1]+.135*qv[j+2];
      for(let n=0;n<3;n++){
       let tone=qv[j+n]+(gray+(n-1)*8-qv[j+n])*cool;
       // Keep shaded ridges legible; remove the warm bare-earth cast only
       // where the registered scene actually has woodland.
       tone+=grove*(1-c.frost)*(c.season==='autumn'?[-5,-2,1][n]:[-14,4,-3][n]);
       a[j+n]+=(tone-a[j+n])*mix;
      }
     }
    }
   }
  }
}
if(typeof window==='undefined'){
 const waterMask=fetch('assets/continuous/planet.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>b.byteLength===2880*1440/8?new Uint8Array(b):null).catch(()=>null);
 const textures=new Map();
 function textureOf(uri){
  if(!uri)return null;
  if(!textures.has(uri))textures.set(uri,fetch(uri).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b)).then(im=>{
   const c=new OffscreenCanvas(512,512),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,512,512);im.close();return x.getImageData(0,0,512,512);
  }).catch(()=>null));
  return textures.get(uri);
 }
 let green=null;
 function greenery(b){
  if(!overlapsJoseon(b))return null;
  if(!green)green=fetch(FOREST).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b)).then(im=>{
   const c=new OffscreenCanvas(im.width,im.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);im.close();return x.getImageData(0,0,c.width,c.height);
  }).catch(()=>null);
  return green;
 }
 self.onmessage=async({data:{id,image,bbox,stamp,grid,overlay,textureURL,terrainOverlay}})=>{
  try{
   const bits=await waterMask, water=bits?(lon,lat)=>{
    const x=Math.floor((normLon(lon)+180)*8),y=Math.max(0,Math.min(1439,Math.floor((90-lat)*8)));
    const n=y*2880+x;return (bits[n>>3]&(128>>(n&7)))!==0;
   }:null;
   const c=new OffscreenCanvas(image.width,image.height), cx=c.getContext('2d',{willReadFrequently:true});
   cx.drawImage(image,0,0);image.close();
   const d=cx.getImageData(0,0,c.width,c.height);
   function bitmapData(bit){if(!bit)return null;cx.clearRect(0,0,c.width,c.height);cx.drawImage(bit,0,0,c.width,c.height);bit.close();return cx.getImageData(0,0,c.width,c.height);}
   const over=bitmapData(overlay),detail=bitmapData(terrainOverlay);
   tintPixels(d,bbox,stamp,water,grid,over,await textureOf(textureURL),detail,await greenery(bbox));
   cx.putImageData(d,0,0);
   const result=c.transferToImageBitmap();
   self.postMessage({id,result},[result]);
  }catch{try{image.close();overlay?.close();terrainOverlay?.close();}catch{}self.postMessage({id,failed:true});}
 };
 return;
}
const cache=new WeakMap(), canvases=[];
let frame=0,built=0,frameAt=0,wanted=null;
const compact=matchMedia('(pointer:coarse), (max-width:900px)');
function beginFrame(){frame++;built=0;frameAt=performance.now();wanted=null;}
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
const authoredImages=new Map();
function authoredImage(uri){
 if(!uri)return null;
 let rec=authoredImages.get(uri);
 if(!rec){rec=new Image();rec.decoding='async';rec.src=uri;authoredImages.set(uri,rec);}
 if(authoredImages.size>18)for(const [old] of authoredImages){if(old!==uri){authoredImages.delete(old);break;}}
 return rec.complete&&rec.naturalWidth?rec:null;
}
let fallbackTexture=null,fallbackTextureIM=null;
function syncTexture(){
 if(!manifest.texture)return null;
 if(fallbackTexture)return fallbackTexture;
 if(!fallbackTextureIM){fallbackTextureIM=new Image();fallbackTextureIM.src=manifest.texture;}
 if(fallbackTextureIM.complete&&fallbackTextureIM.naturalWidth){
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(fallbackTextureIM,0,0,512,512);fallbackTexture=x.getImageData(0,0,512,512);
 }
 return fallbackTexture;
}
function plan(list,day){
 const sorted=[...list].filter(c=>c.im?.ok).sort((a,b)=>b.priority-a.priority),pick=[];
 for(const q of sorted){if(!pick.some(x=>x.im===q.im))pick.push(q);if(pick.length>=cacheCapacity())break;}
 wanted=new Set(pick.map(q=>q.im));
 for(const p of pick)terrain(p.im,p.bbox,day,p.rid,p.detailKey);
}
let mainForest=null;
function syncForest(b){
 if(!overlapsJoseon(b))return null;
 if(mainForest)return mainForest;
 const im=authoredImage(FOREST);if(!im)return null;
 const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);mainForest=x.getImageData(0,0,c.width,c.height);
 return mainForest;
}
function terrain(im,bbox,day,rid=null,detailKey=null){
 if(!im?.ok||!bbox||!Number.isFinite(day))return im;
 const [l,bot,r,top]=bbox,entry=cache.get(im),stamp=Math.floor(day/10);
 const planet=window.JVPLANET,mask=planet?.water(0,0)!=null,game=rid!=null&&window.JV?.REG?.[rid]?window.JV:null;
 const [lon,lat]=[(l+r)/2,(bot+top)/2],local=climate(day,lat,lon);
 const cseason=(local.season==='wet'||local.season==='dry')&&!manifest.map?.[rid]?.[local.season]?'summer':local.season;
 const baseRatio=(im.naturalWidth||im.width)/(im.naturalHeight||im.height);
 const fit=im=>im&&Math.abs(im.naturalWidth/im.naturalHeight-baseRatio)<.035?im:null;
 const overlay=fit(authoredImage(manifest.map?.[rid]?.[cseason]));
 const terrainOverlay=fit(authoredImage(manifest.detail?.[detailKey||(rid!=null?'region_'+rid:r-l>=359?'world':'')]));
 const asyncWorker=useWorker(),forest=asyncWorker?null:syncForest(bbox);
 const src=(overlay?.src||'')+'|'+(terrainOverlay?.src||'')+(forest?'|forest':'');
 if(entry?.stamp===stamp&&entry.l===l&&entry.top===top&&entry.mask===mask&&entry.rid===rid&&entry.game===!!game&&entry.src===src){entry.at=performance.now();entry.frame=frame;return entry.value;}
 if(wanted&&!wanted.has(im))return im;
 const active=frame>0;
 const textureURL=manifest.texture||null,texture=asyncWorker?null:syncTexture();

 // Defer alternate art over a few animation frames on a calendar or camera jump.
 // Do not tear down an image that is already visible this frame.
 if((asyncWorker&&jobs.size>=(compact.matches?1:2))||(active&&(built>=2||(built>0&&performance.now()-frameAt>=14)))){if(entry)entry.frame=frame;return entry?.value||im;}
 if(!entry&&canvases.length>=cacheCapacity()){
  const older=canvases.filter(v=>!wanted?.has(v.im)&&(v.frame!==frame||!active)).sort((a,b)=>a.at-b.at)[0];
  if(!older)return im;
  discard(older);canvases.splice(canvases.indexOf(older),1);
 }
 // Warm seas and tropical maps need no winter reskin; keep their original washed water.
 const work=()=>{
  const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;
  if(!W||!H)return im;
  const w=W,h=H;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const cx=c.getContext('2d',{willReadFrequently:true});if(!cx)return im;
  cx.drawImage(im,0,0,w,h);const d=cx.getImageData(0,0,w,h),a=d.data;
  function imageData(im){if(!im)return null;cx.clearRect(0,0,w,h);cx.drawImage(im,0,0,w,h);return cx.getImageData(0,0,w,h);}
  tintPixels(d,bbox,stamp,mask?planet.water:null,game?gridDataFor(rid):null,imageData(overlay),texture,imageData(terrainOverlay),forest);
  cx.putImageData(d,0,0);
  // Draw order, coastline, fog and navigation masks are unmodified.
  c.ok=true;return c;
 };
 if(active)built++;
 const rec=entry||{im,value:im,pending:0};
 Object.assign(rec,{stamp,l,top,mask,rid,src,game:!!game,frame,at:performance.now()});
 if(!entry){cache.set(im,rec);canvases.push(rec);}
 if(asyncWorker){
  const id=++seq;rec.pending=id;jobs.set(id,rec);
  const grid=game?gridDataFor(rid):null;
  const bitmap=im=>im?createImageBitmap(im).catch(()=>null):null;
  Promise.all([createImageBitmap(im),bitmap(overlay),bitmap(terrainOverlay)]).then(([image,over,detail])=>{
   if(worker!==asyncWorker||rec.pending!==id||cache.get(im)!==rec){jobs.delete(id);image.close();over?.close();detail?.close();return;}
   try{asyncWorker.postMessage({id,image,bbox,stamp,grid,overlay:over,textureURL,terrainOverlay:detail},[image,over,detail].filter(Boolean));}catch{image.close();over?.close();detail?.close();loseWorker();}
  },loseWorker);
  return rec.value;
 }
 let value=im;try{value=work();}catch{}
 dispose(rec.value,im);rec.value=value;return value;
}
const names={winter:'겨울',spring:'봄',summer:'여름',autumn:'가을',wet:'우기',dry:'건기'};
const manifest=window.JVSEASON_ART||{port:{},map:{},hamlet:{}};
const artwork='assets/season/jv_season_';
function portKey(port){return String(port?.en||port?.key||'').toLowerCase().replace(/[^a-z]/g,'');}
const eastKeys=new Set(('hanyang ganghwa haeju gunsan yeongsanpo yeosu jeju busanpo jepo yeompo tsushima hakata hirado bonotsu akamagaseki hyogo sakai matsumae tosaminato easternbeachcove pinewindanchorage naha dengzhou tianjin lushun jiaozhou taicang ningbo zhoushan wenzhou fuzhou quanzhou zhangzhou penghu guangzhou tuenmun qiongzhou').split(' '));
function eastPort(port){
 const country=window.JV?.natOf?.(port)||port?.nat;
 return eastKeys.has(portKey(port))||['조선','일본','명','중국'].includes(country);
}
function portLook(day,port,hamlet=null){
 if(!port)return null;
 const lat=Number(port.lat)||0,lon=normLon(Number(port.lon)||0),key=portKey(port);
 const c=climate(day,lat,lon),m=c.month,localMonth=lat<0?(m+5)%12+1:m;
 const four=localMonth===12||localMonth<=2?'winter':localMonth<=5?'spring':localMonth<=8?'summer':'autumn';
 const east=eastPort(port);
 const season=east?four:c.season;
 const grade=c.arid?(c.heat>.02?'arid-hot':'arid-cool'):season==='winter'&&c.temperature>8?'winter-mild':season;
 const label=c.arid?(grade==='arid-hot'?'건기 · 더운 철':'건기 · 선선한 철'):names[season];
 const hs=hamlet&&manifest.hamlet?.[hamlet],ps=manifest.port?.[key];
 const artSeason=ps?.includes(grade)?grade:c.arid?(ps?.includes(four)?four:null):(ps?.includes(season)?season:null);
 let full=hs?.includes(grade)?artwork+'hamlet_'+hamlet+'_'+grade+'.webp':!hamlet&&artSeason?artwork+'port_'+key+'_'+artSeason+'.webp':null;
 let front=null;
 if(!c.arid&&season==='wet')front=artwork+'tropical_wet.webp';
 if(!c.arid&&['spring','autumn','winter'].includes(season)&&grade!=='winter-mild'){
  const group=east?'east_asia':lat>=30&&lon<-48&&lon>=-171&&season!=='winter'?'north_america':lat>=32&&lat<=46&&lon>=-7&&lon<=38&&season!=='winter'?'mediterranean':lat>=41&&lon>=17&&lon<=53&&season!=='spring'?'east_europe':lat>=22?'north_europe':'south_ocean';
  front=artwork+group+'_'+season+'.webp';
 }
 const polar=Math.abs(lat)>=63||[18,32,33,34].includes(port.region)&&Math.abs(lat)>=48;
 const med=lat>=29&&lat<44&&lon>=-12&&lon<38&&!!manifest.world?.mediterranean?.length;
 const australian=lat<0&&lon>=108&&lon<=157&&!!manifest.world?.austral?.length;
 const family=c.arid?'arid':polar?'polar':season==='wet'||season==='dry'?'tropical':med?'mediterranean':australian?'austral':'temperate';
 const customary=family==='tropical'?season:season==='wet'||season==='dry'?four:season;
 if((hamlet||!front||['polar','arid','austral','tropical','mediterranean'].includes(family))&&manifest.world?.[family]?.includes(customary)&&!full)front=artwork+'world_'+family+'_'+customary+'.webp';
 return {season,grade,label,full,front,east,family,arid:c.arid};
}
function portArt(day,port,allowFull=true){
 const v=portLook(day,port);return v&&((allowFull&&v.full)||v.front)||null;
}
window.JVSEASON={climate,weather,terrain,names,landStrength,portArt,portLook,beginFrame,plan,cacheCapacity};
})();
