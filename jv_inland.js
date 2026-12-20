/* Inland relief is a display layer. It never marks water, ports or discoveries as explored. */
(() => {
 'use strict';
 const W=1440,H=568,K=4,threshold=.18;
 const norm=x=>((x+30)%360+360)%360;
 let parcels=null,owner=null,previous=new Map();
 function load(){
  if(parcels||!window.JVINLAND_DATA)return;
  const raw=atob(window.JVINLAND_DATA),v=new Uint8Array(W*H);
  let off=0;
  for(let i=0;i+1<raw.length;i+=2){
   const n=raw.charCodeAt(i),id=raw.charCodeAt(i+1);
   v.fill(id,off,off+n);off+=n;
  }
  if(off===v.length)parcels=v;
 }
 function parcel(x,y){
  load();const j=Math.floor((80-y)*K);
  return j>=0&&j<H&&parcels?parcels[j*W+Math.floor(norm(x)*K)]:0;
 }
 function layer(s,fogPct){
  if(owner!==s){owner=s;previous=new Map();}
  const unlocked=new Set(s.open),active=new Uint8Array(36);
  const list=[];
  for(const id of new Set(s.visited||[])){
   if(id<=0||id>=active.length||!unlocked.has(id))continue;
   const bits=s.fog?.[id],done=!!s.fogDone?.[id],old=previous.get(id);
   const on=done||((old&&old.bits===bits)?old.on:fogPct(id)>=threshold);
   previous.set(id,{bits,on});if(!on)continue;
   active[id]=1;list.push(id);
  }
  if(!list.length)return null;
  return {key:list.sort((a,b)=>a-b).join(','),visible:(x,y)=>active[parcel(x,y)]===1};
 }
 window.JVINLAND={layer,parcel,threshold};
})();
