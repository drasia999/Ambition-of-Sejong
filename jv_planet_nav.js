/* Global ocean routing for the game. Natural Earth v5.1.2; not a navigation chart. */
(() => {
  'use strict';
  const W=2880,H=1440,RES=8;
  let bitmap=null;
  const norm=x=>((x+180)%360+360)%360-180;
  const dx=(a,b)=>norm(b-a);
  let ready=null, loading=false, lastAttempt=0;
  function ensureReady(force=false){
    if(bitmap)return Promise.resolve(true);
    if(loading)return ready;
    if(!force&&ready&&Date.now()-lastAttempt<8000)return ready;
    loading=true;lastAttempt=Date.now();
    const load=async()=>{
      for(let i=0;i<2;i++){
        const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);
        try{
          const r=await fetch('assets/continuous/planet.bin',{signal:ctl.signal,cache:i?'reload':'default'});
          if(!r.ok)throw Error('world water '+r.status);
          const b=await r.arrayBuffer();
          if(b.byteLength!==W*H/8)throw Error('world water size');
          bitmap=new Uint8Array(b);return true;
        }catch(_){}finally{clearTimeout(timer);}
      }
      return false;
    };
    ready=load().finally(()=>{loading=false;});return ready;
  }
  ensureReady(true);
  function water(lon,lat){
    if(!bitmap)return null;
    if(!Number.isFinite(lon)||!Number.isFinite(lat)||lat < -90||lat > 90)return false;
    const x=Math.floor((norm(lon)+180)*RES),y=Math.min(H-1,Math.floor((90-lat)*RES));
    const k=y*W+x;
    return (bitmap[k>>3]&(128>>(k&7)))!==0;
  }
  function line(a,b){
    if(!water(...a)||!water(...b))return false;
    const x0=(norm(a[0])+180)*RES,y0=(90-a[1])*RES;
    const vx=dx(a[0],b[0])*RES,vy=(a[1]-b[1])*RES;
    let x=Math.floor(x0),y=Math.floor(y0);
    const sx=Math.sign(vx),sy=Math.sign(vy),ix=vx?Math.abs(1/vx):Infinity,iy=vy?Math.abs(1/vy):Infinity;
    let tx=vx?(x+(sx>0?1:0)-x0)/vx:Infinity,ty=vy?(y+(sy>0?1:0)-y0)/vy:Infinity;
    const cell=(u,v)=>{
      if(v<0||v>=H)return false;
      const k=v*W+((u%W+W)%W);return (bitmap[k>>3]&(128>>(k&7)))!==0;
    };
    // Exact raster traversal (the date line wraps). A diagonal corner alone is
    // not a passage if it cuts the corner of a land cell.
    while(Math.min(tx,ty)<1-1e-10){
      if(Math.abs(tx-ty)<1e-10){
        if(!cell(x+sx,y)||!cell(x,y+sy))return false;
        x+=sx;y+=sy;tx+=ix;ty+=iy;
      }else if(tx<ty){x+=sx;tx+=ix;}
      else{y+=sy;ty+=iy;}
      if(!cell(x,y))return false;
    }
    return true;
  }
  function distance(a,b){return Math.hypot(dx(a[0],b[0]),a[1]-b[1]);}
  function same(a,b){return distance(a,b)<1e-7;}
  function snap(p,other){
    if(water(...p))return p;
    // Some legacy port dots sit on the coast. Approach the closest seaward cell,
    // but keep the real harbor coordinates for the engine to complete docking.
    const x=Math.floor((norm(p[0])+180)*RES),y=Math.floor((90-p[1])*RES);
    let best=null,bestD=Infinity;
    for(let r=0;r<=12;r++){
      for(let oy=-r;oy<=r;oy++)for(let ox=-r;ox<=r;ox++){
        if(Math.max(Math.abs(oy),Math.abs(ox))!==r)continue;
        const q=[norm((x+ox+.5)/RES-180),90-(y+oy+.5)/RES];
        if(!water(...q))continue;
        const d=distance(q,p)+Math.min(6,distance(q,other))*.025;
        if(d<bestD){bestD=d;best=q;}
      }
      if(best&&bestD<(r+.4)/RES)break;
    }
    return best;
  }
  function push(h,x){
    let i=h.length;h.push(x);
    while(i){const p=(i-1)>>1;if(h[p][0]<=x[0])break;h[i]=h[p];i=p;}
    h[i]=x;
  }
  function pop(h){
    const x=h[0],end=h.pop();if(!h.length)return x;
    let i=0;
    while(i*2+1<h.length){
      let c=i*2+1;
      if(c+1<h.length&&h[c+1][0]<h[c][0])c++;
      if(h[c][0]>=end[0])break;
      h[i]=h[c];i=c;
    }
    h[i]=end;return x;
  }
  const moves=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  function detour(a,b,step,budget,deadline){
    const w=Math.round(360/step),h=Math.round(180/step);
    const wrap=x=>((x%w)+w)%w;
    const cell=p=>[wrap(Math.floor((norm(p[0])+180)/step)),Math.max(0,Math.min(h-1,Math.floor((90-p[1])/step)))];
    const pt=(x,y)=>[x*step+step/2-180,90-y*step-step/2];
    const id=(x,y)=>y*w+x;
    function entry(p){
      const [x,y]=cell(p);
      let best=null,score=Infinity;
      for(let oy=-3;oy<=3;oy++)for(let ox=-3;ox<=3;ox++){
        const yy=y+oy,xx=wrap(x+ox);
        if(yy<0||yy>=h)continue;
        const q=pt(xx,yy),d=distance(p,q);
        if(d<score&&line(p,q)){best=[xx,yy];score=d;}
      }
      return best;
    }
    const fr=entry(a),to=entry(b);if(!fr||!to)return null;
    const s=id(...fr),t=id(...to),q=[],prev=new Map(),cost=new Map([[s,0]]);
    const estimate=(x,y)=>{const d=Math.abs(x-to[0]);return Math.hypot(Math.min(d,w-d), y-to[1]);};
    push(q,[estimate(...fr),s,0]);
    for(let seen=0;q.length&&seen<budget;){
      const [,u,g]=pop(q);if(cost.get(u)!==g)continue;seen++;
      if((seen&63)===0&&performance.now()>deadline)return null;
      if(u===t){
        const points=[b];
        for(let k=u;k!==undefined;k=prev.get(k))points.push(pt(k%w,Math.floor(k/w)));
        points.push(a);points.reverse();
        const out=[points[0]];
        for(let start=0;start<points.length-1;){
          let end=Math.min(points.length-1,start+30);
          while(end>start+1&&!line(points[start],points[end]))end--;
          out.push(points[end]);start=end;
        }
        return out;
      }
      const x=u%w,y=Math.floor(u/w),p=pt(x,y);
      for(const [ox,oy] of moves){
        const nx=wrap(x+ox),ny=y+oy;if(ny<0||ny>=h)continue;
        const v=id(nx,ny),ng=g+(ox&&oy?Math.SQRT2:1);
        if(ng>=(cost.get(v)??Infinity)||!line(p,pt(nx,ny)))continue;
        prev.set(v,u);cost.set(v,ng);push(q,[ng+estimate(nx,ny)*1.0001,v,ng]);
      }
    }
    return null;
  }
  function plan(waypoints,{fine=false}={}){
    if(!Array.isArray(waypoints)||waypoints.length<2||waypoints.some(p=>!Array.isArray(p)||!Number.isFinite(p[0])||!Number.isFinite(p[1])||p[1]<-90||p[1]>90))return null;
    if(fine)return waypoints.map(p=>p.slice(0,2));
    if(!bitmap)return null;
    const raw=waypoints.map(([x,y])=>[norm(x),y]),safe=[],deadline=performance.now()+240;
    for(let i=0;i<raw.length;i++){
      const p=raw[i];
      if(water(...p)){safe.push(p);continue;}
      if(i>0&&i<raw.length-1)continue; // a coarse-land survey waypoint is not a harbor
      const q=snap(p,raw[i===0?raw.length-1:0]);if(!q)return null;safe.push(q);
    }
    const out=[raw[0]];
    if(!same(raw[0],safe[0]))out.push(safe[0]);
    for(let i=1;i<safe.length;i++){
      const a=safe[i-1],b=safe[i];if(same(a,b))continue;
      if(line(a,b)){out.push(b);continue;}
      if(performance.now()>deadline)return null;
      const p=detour(a,b,.5,26000,deadline)||detour(a,b,.25,15500,deadline)||detour(a,b,.125,9500,deadline);
      if(!p)return null;
      out.push(...p.slice(1));
    }
    if(!same(raw.at(-1),out.at(-1)))out.push(raw.at(-1));
    return out.length>1?out:null;
  }
  window.JVPLANET={get ready(){return ready;},ensureReady,get loading(){return loading;},water,waterLine:(a,b)=>bitmap?line(a,b):null,plan};
})();
