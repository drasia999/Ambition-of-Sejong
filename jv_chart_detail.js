/* Detailed chart vegetation drawn once into each near-zoom seasonal bitmap.
   Original rivers, port locations and every navigable water cell stay untouched. */
(()=>{
 'use strict';
 const path='assets/terrain_detail/jv_biome_tree_marks.webp', step=.255;
 const density=[0,.75,.40,.40,.56,.58,.60,.20,.09,.20,0,0,.17,0,.32], seasons={spring:0,summer:1,autumn:2,winter:3,wet:1,dry:1};
 const norm=x=>((x+180)%360+360)%360-180;
 const mix=(x,z)=>{const k=Math.sin(x*73.123+z*25.719)*43517.518;return k-Math.floor(k);};
 let pending=null,image=null;
 function load(worker=false){
  if(!pending)pending=(worker?fetch(path).then(r=>{if(!r.ok)throw 0;return r.blob();}).then(b=>createImageBitmap(b)):new Promise((ok,no)=>{const a=new Image();a.decoding='async';a.onload=()=>ok(a);a.onerror=no;a.src=path;})).then(a=>image=a).catch(()=>null);
  return pending;
 }
 function ready(){if(!pending)load();return image;}
 function paint(cx,d,bbox,stamp,water,grid,eco,cClimate,art){
  if(!eco||!water||!grid||!art)return 0;
  const bx=globalThis.JVCHARTBIOME;if(!bx)return 0;
  const [L,B,R,T]=bbox,{width:w,height:h,data:a}=d,kx=w/(R-L),ky=h/(T-B),scale=cx.canvas.width/w;
  const sx=art.width/4,sy=art.height/3;
  const alpha=(lon,lat,rad)=>{
   const lx=lon-rad,rx=lon+rad,bt=lat-rad,tp=lat+rad;
   const pL=Math.floor((lx-L)*kx)-1,pR=Math.ceil((rx-L)*kx)+1,pT=Math.floor((T-tp)*ky)-1,pB=Math.ceil((T-bt)*ky)+1;
   if(pL<3||pR>w-4||pT<3||pB>h-4)return false;
   // Read all pixels beneath this square; do not cover any old blue/water/ink pixel.
   for(let y=pT;y<=pB;y++)for(let x=pL,z=(y*w+pL)*4;x<=pR;x++,z+=4){
    const r=a[z],g=a[z+1],b=a[z+2];
    if(a[z+3]<254||r-b<=6||g-b<=9||g<42||g>226||r-g>=98)return false;
   }
   const xx0=Math.floor((lx+180)*8),xx1=Math.floor((rx+180)*8),yy0=Math.floor((90-tp)*8),yy1=Math.floor((90-bt)*8);
   for(let y=yy0;y<=yy1;y++)for(let x=xx0;x<=xx1;x++)if(water((x+.5)/8-180,90-(y+.5)/8))return false;
   const aa=Math.floor((lx-L)/(R-L)*grid.w),bb=Math.ceil((rx-L)/(R-L)*grid.w),cc=Math.floor((T-tp)/(T-B)*grid.h),dd=Math.ceil((T-bt)/(T-B)*grid.h);
   for(let y=cc;y<=dd;y++)for(let x=aa;x<=bb;x++)if(grid.bits[y*grid.w+x])return false;
   return true;
  };
  let total=0;
  cx.save();cx.imageSmoothingEnabled=true;
  for(let j=Math.floor(B/step);j<=Math.ceil(T/step);j++)for(let i=Math.floor(L/step);i<=Math.ceil(R/step);i++){
   const lon=(i+.18+.64*mix(i,j))*step,lat=(j+.18+.64*mix(j+8,i))*step;
   const x=(lon-L)*kx,y=(T-lat)*ky;
   if(x<4||x>w-4||y<4||y>h-4)continue;
   const place=norm(lon),tk=bx.klass(eco,place,lat);
   const coherent=.56+.44*Math.sin(lon*2.8+lat*1.87)*Math.cos(lat*2.9-lon*.71);
   const prob=(density[tk]||0)*(.35+1.18*coherent);
   if(!prob||mix(i-7,j+13)>=prob||(grid.ports||[]).some(p=>Math.abs(p[1]-lat)<.29&&Math.abs(norm(p[0]-place))<.32))continue;
   const c=cClimate(stamp*10+5,lat,place),row=tk===5||tk===6||tk===3?2:tk===1||tk===2||tk===14||Math.abs(lat)<28?1:0;
   const col=c.season==='winter'&&c.temperature>10?1:seasons[c.season]??1;
   const rad=(.086+mix(i+22,j+14)*.038)*(tk===7||tk===12?.73:1);
   if(!alpha(lon,lat,rad))continue;
   const dx=rad*kx,dy=rad*ky;
   cx.globalAlpha=(.77+mix(i+9,j-6)*.21)*(tk===7||tk===12?.70:1);
   cx.drawImage(art,col*sx,row*sy,sx,sy,(x-dx)*scale,(y-dy)*scale,2*dx*scale,2*dy*scale);
   total++;
  }
  cx.restore();return total;
 }
 // Cap a single high-zoom bitmap at ~3.8 million pixels. Other chart tiles
 // retain ordinary resolution; one additional native bitmap only.
 const upscale=(w,h)=>Math.max(1,Math.min(1.58,2520/w,1600/h));
 globalThis.JVCHARTDETAIL={load,ready,paint,upscale};
})();
