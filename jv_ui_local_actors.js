/* Select scenery costumes from the actual port nation. The current hero is
   still selected by its own ID, not by the country in which it travels. */
(()=>{
'use strict';
const d=document;
const AMERICA=new Set([23,24,28,31]),OCEAN=new Set([19,20,26]),AUSTRALIA=new Set([29,30,35]),NORTH=new Set([17,18,32,33,34]);
const local=['japan','ming','south','india','swahili','ryukyu','america','africa','ocean','australia','north','andes'];
function region(p){
 const j=window.JV,area=Number(p?.region),nat=String(p&&j?.natOf?.(p)||''),tw=window.JVQ?.twOf?.(p)?.[0];
 if(area===16)return 'america';
 if(area===25)return 'andes';
 if(AMERICA.has(area))return 'america_mainland';
 if(area===20&&+p.lat<=-10.8&&+p.lon>=128&&+p.lon<=143)return 'australia';
 if(OCEAN.has(area))return 'ocean';
 if(AUSTRALIA.has(area))return 'australia';
 if(area===13||/서아프리카|남서아프리카/.test(nat))return 'africa';
 if(area===27)return 'japan';
 if(/페구/.test(p?.ko||''))return 'south';
 if(['joseon','japan','ming','south','india','swahili','ryukyu','arab'].includes(tw))return tw;
 if(/조선/.test(nat))return 'joseon';
 if(/일본/.test(nat))return 'japan';
 if(/류큐/.test(nat))return 'ryukyu';
 if(/^명|明/.test(nat))return 'ming';
 return NORTH.has(area)?'north':'europe';
}
const src=key=>key==='america_mainland'?null:local.includes(key)?'jv_local_civilian_'+key+'.webp':({joseon:'jv_living_merchant_east.webp',arab:'jv_living_merchant_arab.webp',europe:'jv_living_merchant_europe.webp'}[key]);
const seller=key=>key==='america_mainland'?'jv_market_seller_full_america.webp':local.includes(key)?'jv_local_seller_'+key+'.webp':'jv_market_seller_full_'+({joseon:'east',arab:'arab',europe:'europe'}[key]||'europe')+'.webp';
const trainingImages=new Map();
function readyDuel(name){
 if(['america','africa','oceania'].includes(name))return false; // use painted local footwork until matching duel art is available
 if(trainingImages.has(name))return trainingImages.get(name);
 trainingImages.set(name,false);const img=new Image();img.onload=()=>{trainingImages.set(name,true);update();};img.src='assets/duel/jv_duel_gen_'+name+'.webp';return false;
}
function update(){
 const j=window.JV,p=j?.S?.inPort!=null?j.PORTS?.[j.S.inPort]:null,panel=d.querySelector('#panel'),main=panel?.querySelector('.pmain');
 if(!p||!panel?.matches('.port.on'))return;
 const key=region(p);
 if(panel.dataset.jvActorRegion!==key)panel.dataset.jvActorRegion=key;
 if(!main)return;
 if(main.dataset.jvActorRegion!==key)main.dataset.jvActorRegion=key;
 main.style.setProperty('--local-walker',src(key)?'url("assets/ui/'+src(key)+'")':'none');
 main.style.setProperty('--local-seller','url("assets/ui/'+seller(key)+'")');
 // Use the civilian source as the distant instructor only. The fighting
 // sprites are still the country's actual duel art (trainingScene).
 const instructor=main.querySelector('.jv-training-actor-2 .jv-training-fighter');
 const trainers=main.querySelectorAll('.jv-training-actor:not(.jv-training-actor-2) .jv-training-fighter');
 const duel=({america:'america',africa:'africa',ocean:'oceania',america_mainland:'america'})[key];
 if(duel&&readyDuel(duel)){for(const f of trainers){f.classList.remove('jv-local-footwork');f.style.setProperty('--training-actor','url(assets/duel/jv_duel_gen_'+duel+'.webp)');}}
 else if(duel||['india','swahili','ryukyu','australia','north','andes'].includes(key)){for(const f of trainers)if(!f.classList.contains('jv-local-footwork'))f.classList.add('jv-local-footwork');}
 if(instructor&&(local.includes(key)||key==='america_mainland')&&!instructor.classList.contains('jv-local-instructor')){
   instructor.classList.add('jv-local-instructor');
 }
}
function init(){
 const panel=d.querySelector('#panel');if(!panel)return;
 let raf=0;
 const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;update();});};
 const obs=new MutationObserver(draw);obs.observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 draw();
}
window.JVLOCALACTOR={region,src,seller};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
