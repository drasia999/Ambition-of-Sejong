/* Shaded sailing chart: visual landcover only. RESOLVE Ecoregions 2017, CC BY 4.0.
   This file is shared by the canvas fallback and the season Web Worker. */
(()=>{
 'use strict';
 const root='assets/terrain_detail/', maskURL=root+'jv_biome_ecoregions.webp', artURL=root+'jv_biome_canopy.webp';
 // BIOME_NUM -> one of nine painted tiles. Desert (13) uses existing terrain, never forest.
 // 1 rainforest, 2 seasonal dry forest, 3 conifer, 4 broadleaf, 5 conifer,
 // 6 boreal, 7 savanna, 8 steppe, 9 flooded grasslands, 10 alpine,
 // 11 tundra, 12 Mediterranean scrub, 13 deserts, 14 mangroves.
 const tile=[-1,0,1,4,3,4,4,2,2,8,7,7,6,-1,8];
 const cover=[0,.85,.66,.60,.74,.69,.65,.44,.32,.59,.13,.11,.40,0,.72];
 let pair=null, pending=null;
 const norm=x=>((x%360+540)%360)-180;
 function read(im,w,h,worker){
  const c=worker?new OffscreenCanvas(w,h):document.createElement('canvas');
  if(!worker){c.width=w;c.height=h;}
  const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,w,h);return cx.getImageData(0,0,w,h).data;
 }
 function unpack(m,a,worker){
  if(m.width!==2880||m.height!==1440||a.width!==768||a.height!==768)return null;
  const rgba=read(m,2880,1440,worker), mask=new Uint8Array(2880*1440);
  for(let o=0,i=0;o<mask.length;o++,i+=4)mask[o]=rgba[i];
  return {mask,art:read(a,768,768,worker)};
 }
 const img=url=>new Promise((resolve,reject)=>{const m=new Image();m.decoding='async';m.onload=()=>resolve(m);m.onerror=reject;m.src=url;});
 const bitmap=async url=>{const r=await fetch(url);if(!r.ok)throw new Error('chart biome');return createImageBitmap(await r.blob());};
 function load(worker=false){
  if(!pending){
   const open=worker?bitmap:img;
   pending=Promise.allSettled([open(maskURL),open(artURL)]).then(([m,a])=>{
    try{if(m.status==='fulfilled'&&a.status==='fulfilled')pair=unpack(m.value,a.value,worker);}
    finally{if(worker){m.value?.close();a.value?.close();}}
    return pair;
   }).catch(()=>null);
  }
  return pending;
 }
 const ready=()=>{if(!pending)load();return pair;};
 const tx=x=>Math.max(0,Math.min(2879,Math.floor((norm(x)+180)*8)));
 const ty=y=>Math.max(0,Math.min(1439,Math.floor((90-y)*8)));
 const klass=(b,lon,lat)=>b.mask[ty(lat)*2880+tx(lon)];
 const mirror=n=>{const q=(((n|0)%512)+512)%512;return q<256?q:511-q;};
 const idx=(b,lon,lat,k)=>{
  const id=tile[k]??-1;if(id<0)return -1;
  const x=mirror(lon*56+18*lat)+(id%3)*256,y=mirror(lat*59-lon*13)+(id/3|0)*256;
  return (y*768+x)*4;
 };
 // Defer to the separately authored East Asian restoration; the global inherited tiles
 // otherwise use the same biome blend as their regional chart at all zoom levels.
 function influence(lon,lat,k){
  return cover[k]||0;
 }
 self.JVCHARTBIOME={load,ready,klass,idx,influence};
})();
