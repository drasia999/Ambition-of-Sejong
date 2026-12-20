/* One saved longitude/latitude fog field for the continuous chart. */
(() => {
 'use strict';
 const G=8,W=360*G,H=180*G,C=8;
 const norm=x=>((x+180)%360+360)%360-180;
 const wrap=(x,n)=>((x%n)+n)%n;
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
 const point=(x,y)=>[Math.floor((norm(x)+180)*G),clamp(Math.floor((90-y)*G),0,H-1)];
 let saved=null,store=null,chunks=new Map(),serial=0,last=null,canvas=null,workKey='';
 function select(s){
  if(saved===s&&store===s.fogSeaV1)return;
  saved=s;store=s.fogSeaV1;chunks=new Map();serial++;last=null;workKey='';
 }
 function chunk(s,k,make=false){
  if(chunks.has(k))return chunks.get(k);
  const v=s.fogSeaV1?.[k];if(!v&&!make)return null;
  const a=new Uint8Array(C);
  if(v){try{const x=atob(v);for(let i=0;i<C;i++)a[i]=x.charCodeAt(i)||0;}catch(e){}}
  chunks.set(k,a);return a;
 }
 function test(s,x,y){
  const [i,j]=point(x,y),k=(i>>3)+'_'+(j>>3),a=chunk(s,k);
  return !!(a&&(a[j&7]&(128>>(i&7))));
 }
 function trace(s,x,y,r,{connect=true,long=false}={}){
  if(!s?.fog||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(r))return 0;
  if(!s.fogSeaV1)s.fogSeaV1={};
  select(s);x=norm(x);y=clamp(y,-89.999,89.999);r=clamp(r,.28,2.1);
  const dx=last?norm(x-last[0]):0,dy=last?y-last[1]:0,cos=Math.max(.28,Math.cos(y*Math.PI/180));
  const d=Math.hypot(dx*cos,dy);if(last&&connect&&d<.030&&last[2]===r)return 0;
  const stamp=last&&connect&&d<= (long?12:2.4)?Math.max(1,Math.ceil(d/Math.max(.10,r*.5))):1;
  const from=last&&connect&&d<= (long?12:2.4)?last:[x,y];
  const changed=new Map();let n=0;
  for(let at=1;at<=stamp;at++){
   const k=at/stamp,u=norm(from[0]+norm(x-from[0])*k),v=from[1]+(y-from[1])*k,[px,py]=point(u,v),c=Math.max(.28,Math.cos(v*Math.PI/180));
   const wx=Math.ceil(r/c*G),wy=Math.ceil(r*G);
   for(let j=Math.max(0,py-wy);j<=Math.min(H-1,py+wy);j++)for(let i=px-wx;i<=px+wx;i++){
    const lon=(i+.5)/G-180,lat=90-(j+.5)/G;
    if((norm(lon-u)*c)**2+(lat-v)**2>r*r)continue;
    const ii=wrap(i,W),key=(ii>>3)+'_'+(j>>3),a=chunk(s,key,true),m=128>>(ii&7);
    if(!(a[j&7]&m)){a[j&7]|=m;changed.set(key,a);n++;}
   }
  }
  last=[x,y,r];
  if(changed.size){for(const [k,a] of changed)s.fogSeaV1[k]=btoa(String.fromCharCode(...a));serial++;}
  return n;
 }
 function legacy(sources,x,y){
  for(const a of sources){
   const {bbox:b}=a,lo=norm(x-(b[0]+b[2])/2)+(b[0]+b[2])/2;
   if(lo<b[0]||lo>=b[2]||y<=b[1]||y>b[3])continue;
   if(a.done)return true;
   if(!a.bits)continue;
   const i=Math.floor((lo-b[0])/(b[2]-b[0])*a.worldW/a.cell);
   const j=Math.floor((b[3]-y)/(b[3]-b[1])*a.worldH/a.cell);
   if(i>=0&&i<a.w&&j>=0&&j<a.h&&a.bits[j*a.w+i])return true;
  }
  return false;
 }
 function revealed(s,x,y,sources=[]){
  if(!s?.fog)return true;
  select(s);return test(s,x,y)||legacy(typeof sources==='function'?sources():sources,x,y);
 }
 function draw(ctx,s,f,sourcesFor,legacyRev=0,inland=null){
  if(!s?.fog||!f||!f.scale)return;
  select(s);
  const {width:w,height:h,scale:k,scaleY:ky=k,pixelBoost:boost=1}=f,[lon,lat]=f.pos;
  // A globally snapped geographic grid. Panning translates the same texture instead
  // of stretching/stamping the neighboring area's cloud mask a second time.
  // At close zoom, interpolate the saved fog cells themselves, rather than
  // expanding each cell into multiple hard-edged samples before scaling.
  const step=2**Math.floor(Math.log2(Math.max(1/G,4/(Math.max(k,ky)*boost))));
  const x0=Math.floor((lon-w/(2*k))/step)-2,y0=Math.floor((90-lat-h/(2*ky))/step)-2;
  const ww=Math.ceil(w/(k*step))+6,hh=Math.ceil(h/(ky*step))+6;
  const key=[x0,y0,ww,hh,step,serial,legacyRev,inland?.key||''].join('/');
  if(!canvas)canvas=document.createElement('canvas');
  if(workKey!==key){
   canvas.width=ww;canvas.height=hh;
   const c=canvas.getContext('2d'),im=c.createImageData(ww,hh);
   const left=x0*step,right=(x0+ww)*step,top=90-y0*step,bottom=90-(y0+hh)*step;
   const src=sourcesFor(left,bottom,right,top);
   for(let yy=0;yy<hh;yy++){
    const y=90-(y0+yy+.5)*step;
    for(let xx=0;xx<ww;xx++){
     const x=(x0+xx+.5)*step;if(test(s,x,y)||legacy(src,x,y)||inland?.visible(x,y))continue;
     const j=4*(yy*ww+xx),phase=norm(x);
     const v=Math.sin(phase*21+y*8)*4+Math.sin(y*20-phase*7)*3+Math.sin(phase*6+y*29)*2;
     im.data[j]=228+v;im.data[j+1]=233+v;im.data[j+2]=234+v;im.data[j+3]=255;
    }
   }
   c.putImageData(im,0,0);workKey=key;
  }
  ctx.save();ctx.imageSmoothingEnabled=true;
  const area=[w/2+(x0*step-lon)*k,h/2+(lat-(90-y0*step))*ky,ww*step*k,hh*step*ky];
  // Filter only the rendered edge. The interior is still opaque, and the
  // exact explored cells used by gameplay are never changed by interpolation.
  ctx.drawImage(canvas,...area);
  ctx.restore();
 }
 window.JVSEAGOFOG={trace,draw,revealed};
})();
