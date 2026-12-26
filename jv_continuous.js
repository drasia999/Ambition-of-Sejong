/* Shared geographic camera and detailed water passages. Existing voyage rules own the save. */
(() => {
  'use strict';
  if(new URLSearchParams(location.search).get('chart')==='legacy')return;
  const data=window.JVCONT_DATA;
  const world2=()=>!!window.JVWORLD2?.ready();
  if(!data)return;
  const zones=Object.entries({...data.zones,...window.JVTERRAIN?.zones}).map(([id,z])=>({...z,id,bytes:null,pending:false}));
  const routes=Object.values({...data.routes,...window.JVTERRAIN?.routes});
  const j=()=>window.JV;
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const baseScale=w=>clamp(w/15,38,76);
  const minZoom=(w,h)=>Math.max(.001,Math.min(w*.96/360,h*.80/(world2()?180:142))/baseScale(w));
  const unwrap=(x,ref)=>x+360*Math.round((ref-x)/360);
  const bounds=(a,z)=>a[0]>=z.bbox[0]&&a[0]<z.bbox[2]&&a[1]>z.bbox[1]&&a[1]<=z.bbox[3];
  const dist=(a,b)=>Math.hypot((a[0]-unwrap(b[0],a[0]))*.82,a[1]-b[1]);
  const css=document.createElement('style');
  css.textContent='#cont-near{position:fixed;right:12px;bottom:90px;max-width:min(372px,91vw);z-index:79;display:none;gap:5px;flex-wrap:wrap;justify-content:flex-end}#cont-trip{display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:85px;z-index:79;pointer-events:none;max-width:92vw;text-align:center}.cont-cross #hudB .edge,.cont-cross #bPort,.cont-cross #bFree,.cont-cross #bFast,.cont-cross #hudR{display:none!important}.cont-cross #c{pointer-events:none}.cont-pilot #hudB .edge,.cont-pilot #bFree{display:none!important}@media(max-height:460px){#cont-near,#cont-trip{bottom:58px}}';
  document.head.append(css);
  const near=document.createElement('div');near.id='cont-near';document.body.append(near);
  const stamp=document.createElement('div');stamp.id='cont-trip';stamp.className='hbox';document.body.append(stamp);
  let transit=null,guide=null,lastFrame=null,lastMarks=[],lastUI='',lastAt=0,lastCross=null,lastPassed=null;
  const art=new Map(),soft=new WeakMap();
  function softEdges(im,limit=1024,fade=.09){
    if(!im.ok)return im;
    let v=soft.get(im);if(v&&v.width>=Math.min(limit,im.naturalWidth))return v;
    v=document.createElement('canvas');v.width=Math.min(limit,im.naturalWidth);v.height=Math.max(1,Math.round(v.width*im.naturalHeight/im.naturalWidth));const x=v.getContext('2d');
    x.drawImage(im,0,0,v.width,v.height);x.globalCompositeOperation='destination-in';
    const edge=(w,h,vertical)=>{
      const g=x.createLinearGradient(0,0,vertical?0:w,vertical?h:0);
      g.addColorStop(0,'transparent');g.addColorStop(fade,'#fff');g.addColorStop(1-fade,'#fff');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(0,0,w,h);
    };
    edge(v.width,v.height,false);edge(v.width,v.height,true);v.ok=true;soft.set(im,v);return v;
  }
  function chartArt(url,keep){
    keep.add(url);
    let i=art.get(url);
    if(!i){i=new Image();i.onload=()=>{i.ok=true;};i.onerror=()=>{i.ok=false;};i.src=url;art.set(url,i);}
    return i;
  }
  function trimArt(keep){
    for(const old of art.keys()){if(art.size<=10)break;if(!keep.has(old))art.delete(old);}
  }
  function preload(z){
    if(z.bytes||z.pending)return;
    z.pending=true;const c=new AbortController(),t=setTimeout(()=>c.abort(),4500);
    fetch('assets/continuous/'+z.id+'.bin',{signal:c.signal}).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();})
      .then(b=>{if(b.byteLength===Math.ceil(z.w*z.h/8))z.bytes=new Uint8Array(b);else z.bad=true;}).catch(()=>{z.bad=true;}).finally(()=>clearTimeout(t));
  }
  function wet(z,p){
    if(!z.bytes||!bounds(p,z))return null;
    // Same generous game-only Kanmon corridor as the coarse pathfinder.
    if(z.id==='seto'&&window.JVKANMON_WATER?.(...p))return true;
    const [x0,y0,x1,y1]=z.bbox;
    const xx=Math.floor((p[0]-x0)/(x1-x0)*z.w),yy=Math.floor((y1-p[1])/(y1-y0)*z.h);
    const n=yy*z.w+xx;
    return (z.bytes[n>>3]&(128>>(n&7)))===0;
  }
  function wetLine(z,start,end){
    const steps=Math.max(1,Math.ceil(dist(start,end)*Math.max(z.w/(z.bbox[2]-z.bbox[0]),z.h/(z.bbox[3]-z.bbox[1]))*2));
    for(let i=1;i<=steps;i++){const q=i/steps;const r=wet(z,[start[0]+(end[0]-start[0])*q,start[1]+(end[1]-start[1])*q]);if(r===false)return false;}
    return true;
  }
  function zoneAt(s,p){return zones.find(z=>z.ids.includes(s.sea)&&bounds(p,z));}
  function canBridge(s,z,b){
    if(z.id==='gibraltar'&&s.sea===14&&b[0]>-5.36&&b[1]>=35.74&&b[1]<=36.25&&!s.open.includes(15))return -15;
    if(z.id==='gibraltar'){
      if(s.sea===14&&b[0]>-3.22&&s.open.includes(15))return 15;
      if(s.sea===15&&b[0]<-3.29&&s.open.includes(14))return 14;
    }
    if(z.id==='tsugaru'){
      if(s.sea===27&&b[1]>41.31&&s.open.includes(17))return 17;
      if(s.sea===17&&b[1]<40.96&&s.open.includes(27)&&b[0]>140.45)return 27;
    }
    if(z.id==='babmandeb'){
      if(s.sea===11&&b[1]>=12.76&&b[0]<43.58)return s.open.includes(21)?21:-21;
      if(s.sea===21&&b[1]<=12.57&&b[0]>43.46)return s.open.includes(11)?11:-11;
    }
    return 0;
  }
  function position(s){
    const p=[s.lon,s.lat],z=zoneAt(s,p);if(!z)return null;preload(z);if(z.bad)return null;return z.bytes?wet(z,p):'pending';
  }
  function motion(s,a,b,{legacyRoute=false}={}){
    const z=zoneAt(s,b)||zoneAt(s,a);
    if(!z||legacyRoute&&!z.collisionOnly)return null;
    preload(z);
    if(!z.bytes)return null;
    if(!wetLine(z,a,b))return {ok:false};
    const rid=canBridge(s,z,b);
    if(rid<0)return {ok:false,locked:-rid};
    return {ok:true,rid};
  }
  function entry(s,route){
    const z=zones.find(x=>x.id===route.zone);
    if(!z.ids.includes(s.sea))return null;
    const a=[s.lon,s.lat], p=route.points;
    const d0=dist(a,p[0]),d1=dist(a,p.at(-1));
    const d=Math.min(d0,d1),to=route.zone==='babmandeb'?(d0<=d1?11:21):route.region;
    if(!s.open.includes(to)||d>(z.passReach??(route.zone==='gibraltar'?.52:route.zone==='seto'?.16:.31)))return null;
    return {z,points:d0<=d1?p:p.slice().reverse(),d};
  }
  function available(s){
    return routes.map(r=>({r,e:entry(s,r)})).filter(v=>v.e).sort((a,b)=>a.e.d-b.e.d).slice(0,2);
  }
  function start(s,id){
    if(!s||s.inPort!=null||guide||transit||window.JV.scene!=='sea')return;
    const r=routes.find(x=>x.id===id);
    const e=r&&entry(s,r);
    if(!e)return;
    if(!e.z.bytes){preload(e.z);return j().toast(e.z.bad?'상세 해도를 불러오지 못했어요.':'상세 해도를 불러오는 중이에요.',1800);}
    if(!wetLine(e.z,[s.lon,s.lat],e.points[0]))return j().toast('입구 표지까지 물길을 따라 조금 더 가까이 오세요.',2200);
    j().clearChartMovement();
    guide={state:s,z:e.z,ps:e.points,i:0,id:r.id,name:r.name};document.body.classList.add('cont-pilot');near.style.display='none';
    j().toast(r.name+' 통과 중',1200);
  }
  near.onclick=e=>{const b=e.target.closest('[data-cont-pass]');if(b)start(j()?.S,b.dataset.contPass);};
  function stop(){guide=null;document.body.classList.remove('cont-pilot');}
  function drive(s,v){
    const g=guide;
    if(!g||g.state!==s||s.inPort!=null)return false;
    const a=[s.lon,s.lat],b=g.ps[g.i],dx=(b[0]-a[0])*.82,dy=b[1]-a[1],d=Math.hypot(dx,dy);
    const f=d>0?Math.min(1,v/d):1,p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
    if(!wetLine(g.z,a,p)){stop();j().toast('얕은 곳을 피해 직접 돌아가세요.',1800);return true;}
    const rid=canBridge(s,g.z,p);
    if(rid<0){stop();j().warnSeaGate?.(-rid);return true;}
    if(d>.000001)s.head=(Math.atan2(dx,dy)*180/Math.PI+360)%360;
    s.lon=p[0];s.lat=p[1];
    if(rid)j().enterRegion(rid,false);
    if(f>=1&&++g.i>=g.ps.length){lastPassed=g.id;stop();s.spd=0;j().autosave();j().toast(g.name+'을 지났어요.',2000);}
    return true;
  }
  function resetTransit(){
    if(transit?.raf)cancelAnimationFrame(transit.raf);
    transit=null;stamp.style.display='none';document.body.classList.remove('cont-cross');
  }
  function voyage({s,order,leg,extra,complete,paused,alive}){
    if(!leg?.waypoints||leg.waypoints.length<2)return false;
    if(transit)return transit.order===order;
    const pts=leg.waypoints.map(p=>p.slice());
    pts[0]=[s.lon,s.lat];
    for(let i=1;i<pts.length;i++)pts[i][0]=unwrap(pts[i][0],pts[i-1][0]);
    const ds=pts.slice(1).map((p,i)=>dist(p,pts[i])),total=ds.reduce((a,b)=>a+b,0);
    if(total<.006)return false;
    const tr={s,order,leg,pts,ds,total,p:0,t:performance.now(),ms:0,dur:leg.days===0?1900:clamp(3500+(leg.days||2)*100,3800,8200),raf:0,alive};
    transit=tr;document.body.classList.add('cont-cross');stamp.style.display='block';
    function tick(t){
      if(transit!==tr||!alive()){if(transit===tr)resetTransit();return;}
      if(!paused())tr.ms+=clamp(t-tr.t,0,100);
      tr.t=t;tr.p=clamp(tr.ms/tr.dur,0,1);
      if(tr.p===1){lastCross=leg.id;resetTransit();complete(extra);return;}
      const days=leg.days+(Number.isFinite(extra)?Math.max(0,Math.floor(extra)):0);
      const tx=leg.name||'대양 항로';
      const info=days?tx+' · '+Math.floor(days*tr.p)+'/'+days+'일':tx;
      if(stamp.dataset.msg!==info){stamp.dataset.msg=info;stamp.replaceChildren(info,document.createElement('br'),Object.assign(document.createElement('small'),{textContent:days?'보급과 경과일은 도착할 때 반영돼요.':'기존 항해를 이어 가는 중이에요.'}));}
      tr.raf=requestAnimationFrame(tick);
    }
    tr.raf=requestAnimationFrame(tick);return true;
  }
  function virtual(tr){
    let d=tr.p*tr.total,i=0;
    while(i<tr.ds.length-1&&d>tr.ds[i])d-=tr.ds[i++];
    const a=tr.pts[i],b=tr.pts[i+1],t=tr.ds[i]?d/tr.ds[i]:0;
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1])];
  }
  function paint(ctx,{s,all,cam,w,h,zoom,img,mapFile,IW,IH,portScene}){
    const r=all[s.sea];if(!r)return null;
    if(guide&&(guide.state!==s||s.inPort!=null))stop();
    const cross=transit?.s===s&&transit.alive(),physical=!!(s.oceanRun||s.oceanFree);
    const [x0,y0,x1,y1]=r.bbox;
    const pos=cross?virtual(transit):cam.free?[x0+cam.fx/IW*(x1-x0),y1-cam.fy/IH*(y1-y0),(j().presentationHeading?.('chart')??s.head*Math.PI/180)]:[s.lon,s.lat,(j().presentationHeading?.('chart')??s.head*Math.PI/180)];
    // 같은 해도 배율로 근해·외해·자동 건너기를 이어서 그린다.
    const rawK=baseScale(w)*clamp(zoom,minZoom(w,h),4), minK=baseScale(w)*minZoom(w,h);
    // Increase geographic detail scale by 12% only at near-coast zooms. With
    // 20% smaller hull art this makes land 40% larger relative to a ship,
    // but leaves the full-globe limit and overview handoff completely intact.
    const f=clamp((rawK-16)/16,0,1), naturalK=rawK*(1+.12*f*f*(3-2*f)), k=world2()&&!portScene?Math.min(naturalK,JVWORLD2.maxScale):naturalK, overview=!portScene&&k<16;
    const ownHull=window.chartHullSize?.(s.ship,1,true,zoom)??38.4;
    document.body.classList.toggle('chart-overview',overview);
    const blend=portScene?0:clamp((16-k)/Math.max(1,16-minK),0,1);
    // Local chart follows the ship slightly below the physical screen centre.
    // Ease the bias out before world overview, which retains its exact camera.
    const bias=portScene||overview?0:h*.08*clamp((k-16)/10,0,1);
    const anchorY=h/2+bias,centerLat=pos[1]+(9-pos[1])*blend+bias/k, detail=1-clamp((23-k)/15,0,1);
    const xy=(lon,lat,raw=false)=>[w/2+((raw?lon:unwrap(lon,pos[0]))-pos[0])*k,h/2+(centerLat-lat)*k];
    const keep=new Set(),paintQueue=[];
    const queue=(im,bbox,x,y,w,h,priority,rid=null,detailKey=null)=>{
      if(im.ok)paintQueue.push({im,bbox,x,y,w,h,priority,rid,detailKey,alpha:ctx.globalAlpha});
    };
    function crop(im,x,y,w0,h0){
      const t=Math.max(0,y), l=Math.max(0,x), bw=Math.min(w,x+w0)-l,bh=Math.min(h,y+h0)-t;
      const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(bw<=0||bh<=0||!iw||!ih)return;
      const wx=iw/w0,hy=ih/h0;
      ctx.drawImage(im,(l-x)*wx,(t-y)*hy,bw*wx,bh*hy,l,t,bw,bh);
    }
    function draw(im,bbox,priority,rid=null,detailKey=null){
      if(!im.ok)return;
      const [a,b,c,d]=bbox,[x,y]=xy(a,d),ww=(c-a)*k,hh=(d-b)*k;
      if(x<w&&x+ww>0&&y<h&&y+hh>0)queue(im,bbox,x,y,ww,hh,priority,rid,detailKey);
    }
    ctx.fillStyle='#7398a8';ctx.fillRect(0,0,w,h);
    if(world2()&&!portScene){JVWORLD2.queue({queue,xy,pos,centerLat,k,w,h});for(const z of zones)if(z.ids.includes(s.sea))preload(z);}else{
    const global=img('assets/maps/jv_map_world.webp');
    if(global.ok){
      const mid=Math.floor((pos[0]+30)/360);
      for(let i=mid-1;i<=mid+1;i++){
        const [x,y]=xy(-30+i*360,80,true),ww=360*k,hh=142*k;
        if(x<w&&x+ww>0)queue(global,[-30,-62,330,80],x,y,ww,hh,overview?140:10);
      }
    }
    if(detail>.015){
      ctx.save();ctx.globalAlpha=detail;
      const i0=Math.floor((pos[0]-w/(2*k)+180)/45),i1=Math.floor((pos[0]+w/(2*k)+180)/45);
      const j0=clamp(Math.floor((82-centerLat-h/(2*k))/38),0,3),j1=clamp(Math.floor((82-centerLat+h/(2*k))/38),0,3);
      for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
        const [x,y]=xy(-180+i*45,82-j*38,true),w0=45*k,h0=38*k;
        if(x>=w||x+w0<=0||y>=h||y+h0<=0)continue;
        const t=chartArt('assets/continuous/world/'+((i%8+8)%8)+'_'+j+'.webp',keep);
        if(t.ok)queue(t,[-180+((i%8+8)%8)*45,44-j*38,-135+((i%8+8)%8)*45,82-j*38],x,y,w0,h0,22,null,'tile_'+((i%8+8)%8)+'_'+j);
      }
      const reliefRows=[255,255,252,244];
      const strength=clamp((k-16)/10,0,1);
      // Only visible land-cover tiles are decoded; no change to navigable geography.
      if(strength>0){
        ctx.globalAlpha=detail*strength;
        for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
          const ti=(i%8+8)%8;if((reliefRows[j]&(1<<ti))===0)continue;
          const [x,y]=xy(-180+i*45,82-j*38,true),w0=45*k,h0=38*k;
          if(x>=w||x+w0<=0||y>=h||y+h0<=0)continue;
          const tile=chartArt('assets/continuous/relief/'+ti+'_'+j+'.webp',keep);
          if(tile.ok)queue(tile,[-180+ti*45,44-j*38,-135+ti*45,82-j*38],x,y,w0,h0,28,null,'relief_'+ti+'_'+j);
        }
      }
      ctx.globalAlpha=detail;
    const visible=Object.values(all).filter(m=>{
      if(!s.open.includes(m.id)&&m.id!==s.sea)return false;
      const [x,y]=xy(m.bbox[0],m.bbox[3]);
      return x<w&&y<h&&x+(m.bbox[2]-m.bbox[0])*k>0&&y+(m.bbox[3]-m.bbox[1])*k>0;
    }).sort((a,b)=>(b.bbox[2]-b.bbox[0])*(b.bbox[3]-b.bbox[1])-(a.bbox[2]-a.bbox[0])*(a.bbox[3]-a.bbox[1])||a.id-b.id);
    // Jiangsu seam between the high-detail Yellow Sea and East China maps.
    // This cartographic overlay has alpha zero over every protected water cell.
    if(k>=38&&(s.sea===3||s.sea===4||s.open.includes(3)||s.open.includes(4))){
      const gap=[112.6,31.55,125.8,36.15],[gx,gy]=xy(gap[0],gap[3]);
      if(gx<w&&gx+(gap[2]-gap[0])*k>0&&gy<h&&gy+(gap[3]-gap[1])*k>0)
        draw(chartArt('assets/terrain_detail/jv_chart_jiangsu_link.webp',keep),gap,95,null,'coastfill_jiangsu');
    }
    const nativeRegions=new Set();
    if(k>=53){
      nativeRegions.add(s.sea);
      // If a neighbouring chart occupies a significant part of the camera,
      // retain its original pixels too. Cap the additional full-size canvas.
      const area=m=>{const [x,y]=xy(m.bbox[0],m.bbox[3]),a=(m.bbox[2]-m.bbox[0])*k,b=(m.bbox[3]-m.bbox[1])*k;
        return Math.max(0,Math.min(w,x+a)-Math.max(0,x))*Math.max(0,Math.min(h,y+b)-Math.max(0,y));};
      let more=null,largest=.23*w*h;
      for(const m of visible){if(m.id===s.sea)continue;const v=area(m);if(v>largest){more=m;largest=v;}}
      if(more)nativeRegions.add(more.id);
    }
    for(const m of visible.slice(0,7))draw(softEdges(chartArt(mapFile(m),keep),nativeRegions.has(m.id)?1800:1024),m.bbox,m.id===s.sea?140:115,m.id);
    for(const z of zones){
      if(!z.ids.some(id=>id===s.sea||s.open.includes(id)))continue;
      const [x,y]=xy(z.bbox[0],z.bbox[3]);
      if(x>=w||y>=h||x+(z.bbox[2]-z.bbox[0])*k<=0||y+(z.bbox[3]-z.bbox[1])*k<=0)continue;
      if(!z.collisionOnly)draw(softEdges(chartArt('assets/continuous/'+z.id+'.webp'+(['seto','gibraltar','tsugaru'].includes(z.id)?'?v=2':''),keep),1800,.07),z.bbox,z.ids.includes(s.sea)?160:130,null,'zone_'+z.id);if(z.ids.includes(s.sea))preload(z);
    }
    ctx.restore();
    }
    }
    // Prepare fine shoreline/region art first while drawing in the original stacking order.
    if(!portScene){for(const p of paintQueue)p.sharp=!overview&&k>=53&&p.rid===s.sea&&!p.detailKey;window.JVSEASON?.plan(paintQueue,s.day);}
    const outerAlpha=ctx.globalAlpha;
    for(const p of paintQueue){
      const im=portScene?p.im:window.JVSEASON?.terrain(p.im,p.bbox,s.day,p.rid,p.detailKey,p.sharp)||p.im;
      ctx.globalAlpha=p.alpha;crop(im,p.x,p.y,p.w,p.h);
    }
    ctx.globalAlpha=outerAlpha;

    trimArt(keep);
    const view={pos:[pos[0],centerLat],scale:k,width:w,height:h,inland:!portScene};
    const native=window.JV;
    if(!portScene&&window.JVPOLAR)window.JVPOLAR.chart(ctx,s,view,xy);
    if(overview){ctx.save();ctx.globalAlpha=1-blend*.89;native?.drawSharedSeaFog?.(ctx,view);ctx.restore();}
    else native?.drawSharedSeaFog?.(ctx,view);
    lastMarks=window.JVSEAPORTS?.visible(s,view,native?.PORTS||[],{visible:p=>overview?(s.open.includes(p.region)&&native?.knownP?.(p)):native?.fogVisiblePort?.(p)})||[];
    window.JVHAMLET?.paint(ctx,s,xy,w,h,!overview,overview);
    function ribbon(pts,color){
      if(!world2()){ctx.beginPath();pts.forEach(([a,b],i)=>{const [x,y]=xy(a,b);ctx[i?'lineTo':'moveTo'](x,y);});ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);return;}
      if(!Array.isArray(pts)||pts.length<2)return;
      // Unwrap by preceding route point, not the camera, then draw only
      // whole wrapped copies in the visible longitude span. This prevents a
      // date-line segment being drawn as an apparent land-crossing streak.
      const path=[];for(const p of pts){const prev=path.at(-1);path.push([unwrap(p[0],prev?prev[0]:pos[0]),p[1]]);}
      const left=pos[0]-w/(2*k),right=pos[0]+w/(2*k);
      let lo=Infinity,hi=-Infinity;for(const [a] of path){lo=Math.min(lo,a);hi=Math.max(hi,a);}
      const first=Math.ceil((left-hi)/360),last=Math.floor((right-lo)/360);
      ctx.beginPath();for(let copy=first;copy<=last;copy++)path.forEach(([a,b],i)=>{const [x,y]=xy(a+360*copy,b,true);ctx[i?'lineTo':'moveTo'](x,y);});
      ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);
    }
    const since=performance.now();
    if(overview){
      near.style.display='none';
      const point=cam.free&&!cross?xy(s.lon,s.lat):xy(pos[0],pos[1]);
      lastFrame={center:[w/2,h/2],pos:pos.slice(0,2),scale:k,region:s.sea,overview:true,point,worldSpan:w/k};
      if(cross)ribbon(transit.pts,'#a0653e');else if(s.oceanRun)ribbon(s.oceanRun.points,'#a0653e');
      ctx.save();for(const {p,x,y} of lastMarks){if(p.i===s.inPort)continue;ctx.fillStyle='#954733';ctx.strokeStyle='#fff0cb';ctx.lineWidth=1.25;ctx.beginPath();ctx.arc(x,y,3.1,0,Math.PI*2);ctx.fill();ctx.stroke();}ctx.restore();
      ctx.save();ctx.translate(...point);ctx.rotate(pos[2]);
      const sh=img('assets/ships/jv_ship_'+s.ship+'_top.webp'),sz=Math.max(14.4,ownHull*(1-.625*blend));
      if(sh.ok){const sw=sz*sh.width/sh.height;ctx.drawImage(sh,-sw/2,-sz/2,sw,sz);}
      else{ctx.fillStyle='#f4d481';ctx.strokeStyle='#3f2b1f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-sz*.5);ctx.lineTo(sz*.31,sz*.38);ctx.lineTo(-sz*.31,sz*.38);ctx.closePath();ctx.fill();ctx.stroke();}
      ctx.restore();
      if(blend>.1){
        ctx.save();ctx.globalAlpha=Math.min(1,(blend-.1)*2.3);
        ctx.font='600 13px system-ui';ctx.textAlign='center';
        const title='세계 해도 · 항구 점을 누르면 자동 항해',x=w/2,y=Math.max(64,h*.21),tw=ctx.measureText(title).width;
        ctx.fillStyle='#25201ce8';ctx.fillRect(x-tw/2-10,y-16,tw+20,23);ctx.fillStyle='#ffeed1';ctx.fillText(title,x,y);ctx.restore();
      }
      return true;
    }
    if(cross||physical){
      near.style.display='none';lastFrame={center:[w/2,anchorY],pos:pos.slice(0,2),scale:k,region:s.sea};
      if(cross)ribbon(transit.pts,'#a0653e');else if(s.oceanRun)ribbon(s.oceanRun.points,'#a0653e');else if(s.oceanTarget?.length)ribbon([[s.lon,s.lat],...s.oceanTarget],'#a0653e');
      window.JVSEAPORTS?.paint(ctx,lastMarks,{width:w,height:h});
      ctx.save();ctx.translate(...(cam.free&&!cross?xy(s.lon,s.lat):[w/2,anchorY]));ctx.rotate(pos[2]);const sh=img('assets/ships/jv_ship_'+s.ship+'_top.webp');
      // 일반 항해와 배 크기도 같아야 해역 전환에서 갑자기 커 보이지 않는다.
      if(sh.ok){const f=ownHull*sh.width/sh.height;ctx.shadowColor='#231b16';ctx.shadowBlur=5;ctx.drawImage(sh,-f/2,-ownHull/2,f,ownHull);}
      ctx.restore();return true;
    }
    if(!portScene){
      for(const route of routes){const z=zones.find(x=>x.id===route.zone);if(!z.ids.includes(s.sea))continue;
        const [u,v]=xy(...route.points[0]);if(u<-140||u>w+140||v<-140||v>h+140)continue;
        ribbon(route.points,'#244b5cc8');
        ctx.font='600 12px system-ui';ctx.strokeStyle='#f0e2bf';ctx.lineWidth=4;ctx.strokeText(route.name,u+5,v-8);ctx.fillStyle='#2b3334';ctx.fillText(route.name,u+5,v-8);
      }
    }
    if(since-lastAt>260){
      const L=!portScene&&!guide&&!document.querySelector('.scr.on')&&s.inPort==null?available(s):[];
      const key=L.map(x=>x.r.id).join('|');
      if(key!==lastUI){
        near.replaceChildren(...L.map(({r})=>{const b=document.createElement('button');b.className='btn sm main';b.dataset.contPass=r.id;b.textContent='⚓ '+r.name+' 통과';return b;}));lastUI=key;
      }
      near.style.display=L.length?'flex':'none';lastAt=since;
    }
    lastFrame={center:[w/2,anchorY],pos:pos.slice(0,2),scale:k,region:s.sea};
    const [cx,cy]=xy(x0,y1);
    return {x:-cx,y:-cy,s:(x1-x0)*k/IW,sy:(y1-y0)*k/IH,centerY:anchorY};
  }
  function hide(){near.style.display='none';document.body.classList.remove('chart-overview');}
  window.JVCONT={paint,minZoom,maxZoom:w=>world2()?Math.min(4,JVWORLD2.maxScale/(baseScale(w)*1.12)):4,position,motion,drive,available:()=>available(j().S).map(v=>v.r.id),guide:()=>!!guide,stop,voyage,hide,wetAt:(id,p)=>wet(zones.find(x=>x.id===id),p),marks:()=>lastMarks,status:()=>({frame:lastFrame,cross:transit?.leg.id??null,guide:guide?.id??null,lastPassed,lastCross})};
})();
