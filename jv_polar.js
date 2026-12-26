(function(G){
"use strict";
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),wrap=x=>((x+540)%360+360)%360-180;
function season(lat,month){const peak=lat>=0?3:9;return .5+.5*Math.cos((month-peak)*Math.PI/6)}
function climate(lo,la,m){const a=Math.abs(la),cold=season(la,m);if(a<48)return {pack:0,berg:0,snow:0};const atl=la>0&&lo>-73&&lo<5,pac=la>0&&(lo>145||lo< -145),edge=la<0?59:atl?59:pac?62:69;
return {pack:clamp((a-edge+6*cold)/10)*(.25+.75*cold),berg:clamp((a-(la<0?53:atl?51:pac?57:65))/10)*.58,snow:clamp((a-62+5*cold)/13)}}
function hash(i,j,k){let x=Math.imul(i+197,1597334677)^Math.imul(j+313,3812015801)^Math.imul(k+41,1103515245);x=Math.imul(x^(x>>>16),2246822519);return ((x^(x>>>13))>>>0)/4294967296}
function samples(lo,la,m,r,step,wet){if(Math.abs(la)<45)return [];const c=Math.max(.15,Math.cos(la*Math.PI/180)),ny=Math.ceil(r/step),iy=Math.floor(la/step),out=[];
for(let y=iy-ny;y<=iy+ny;y++){const dx=360/Math.ceil(360*Math.max(.15,Math.cos((y+.5)*step*Math.PI/180))/step),ix=Math.floor(lo/dx);for(let x=ix-ny-2;x<=ix+ny+2;x++){const gx=((x%Math.round(360/dx))+Math.round(360/dx))%Math.round(360/dx);const X=wrap((x+.22+.55*hash(gx,y,1))*dx),Y=(y+.22+.55*hash(gx,y,2))*step;if(Math.abs(Y)>88)continue;const d=Math.hypot(wrap(X-lo)*c,Y-la),q=climate(X,Y,m);if(d>r||q.pack+q.berg===0||!wet(X,Y))continue;const berg=hash(gx,y,4)<q.berg*.31,choice=hash(gx,y,3);if(!berg&&choice>q.pack*.85)continue;const size=berg?3.2+hash(gx,y,5)*8:1.2+hash(gx,y,5)*4.8;
if(![0,1,2,3,4,5,6,7].every(n=>{let a=n*Math.PI/4,rr=size*1.32/66,cc=Math.max(.15,Math.cos(Y*Math.PI/180));return wet(wrap(X+Math.cos(a)*rr/cc),Y+Math.sin(a)*rr)}))continue;
out.push({lo:X,la:Y,d,berg,size,seed:hash(gx,y,6),yaw:hash(gx,y,7)*Math.PI*2});}}
return out.sort((a,b)=>a.d-b.d);}
function corridor(s){
 const origin=[s.lon,s.lat],c=Math.max(.15,Math.cos(s.lat*Math.PI/180)),to=p=>[wrap(p[0]-origin[0])*c*66,(p[1]-origin[1])*66];
 let points=s.oceanTarget?.length?s.oceanTarget:window.JV?.path?.length?JV.path:null;
 if(!points&&s.oceanRun?.points?.length){const q=s.oceanRun.points;let near=0,best=Infinity;for(let i=0;i<q.length-1&&i<2048;i++){const d=seg(to(q[i]),to(q[i+1]),[0,0]);if(d<best){best=d;near=i}}points=q.slice(near+1,near+10);}
 if(!points?.length){if(s.spd>0||Number.isFinite(s.oceanTurn)){const h=window.JV.presentationHeading?.('true')??s.head*Math.PI/180;return {c,segments:[[[0,0],[Math.sin(h)*32,Math.cos(h)*32]]]}}return {c,segments:[]}}
 const p=[[0,0],...points.slice(0,18).map(to)],segments=[];for(let i=1;i<p.length;i++){segments.push([p[i-1],p[i]]);if(Math.hypot(...p[i])>180)break;}return {c,segments};
}
function seg(a,b,p){const x=b[0]-a[0],y=b[1]-a[1],d=x*x+y*y,t=d?clamp(((p[0]-a[0])*x+(p[1]-a[1])*y)/d):0;return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)}
function clearance(s,lane,a){const p=[wrap(a.lo-s.lon)*lane.c*66,(a.la-s.lat)*66];let d=Math.hypot(...p);for(const [x,y] of lane.segments)d=Math.min(d,seg(x,y,p));return d;}
let chartCache=null;
function chart(ctx,s,view,xy){if(!s||Math.abs(view.pos[1])<44||!G.JVPLANET?.water||view.scale<9)return;const m=G.JV.dateOf(s.day).m,[lo,la]=view.pos,k=view.scale,tag=[Math.floor(lo*2),Math.floor(la*2),m,Math.round(k/6)].join(':');if(chartCache?.tag!==tag){const r=Math.min(12,Math.max(2,view.width/k*.58));chartCache={tag,list:samples(lo,la,m,r,Math.max(.28,5/k),(x,y)=>G.JVPLANET.water(x,y)===true).slice(0,95)}}
const lane=corridor(s);ctx.save();for(const a of chartCache.list){if(clearance(s,lane,a)<a.size*1.32+3)continue;const [x,y]=xy(a.lo,a.la),z=clamp(a.size*k/66,1.3,11);if(x<-z||x>view.width+z||y<-z||y>view.height+z)continue;ctx.save();ctx.translate(x,y);ctx.rotate(a.yaw);ctx.beginPath();for(let i=0;i<7;i++){const t=i*Math.PI*2/7,r=z*(.69+.29*hash(i,Math.floor(a.seed*1024),1));ctx[i?'lineTo':'moveTo'](Math.cos(t)*r,Math.sin(t)*r*.65)}ctx.closePath();ctx.fillStyle=a.berg?'rgba(222,245,248,.81)':'rgba(233,245,242,.64)';ctx.strokeStyle='rgba(87,147,164,.65)';ctx.lineWidth=.7;ctx.fill();ctx.stroke();ctx.restore()}ctx.restore()}
G.JVPOLAR={climate,samples,chart,season,corridor,clearance};
})(globalThis);
