/* 토큰 상점의 읽기 전용 상품 도감. 토큰, 함대, 장비와 인물 데이터는 바꾸지 않아요. */
(() => {
'use strict';
const A='assets/',J=()=>window.JV;
const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ST=[['⚑','통솔','선원을 지휘하고 사기와 피로 관리에 관여해요.'],['⚔','무력','백병전과 1대1 공격에 관여해요.'],['📐','지력','조사와 정보 판단 등 머리를 쓰는 일에 관여해요.'],['🤝','매력','교역, 호감, 고용과 같은 사람 상대에 관여해요.'],['♥','체력','1대1과 폭풍 등에서 버티는 힘에 관여해요.']];
const SK={
 nav:['⛵','항해','배를 몰고 바다를 건너는 데 쓰여요.'],sur:['🧭','측량','숨은 장소 조사와 예상 항해일을 판단하는 데 쓰여요.'],
 gun:['◎','포술','해전 화포 명중에 쓰여요.'],mel:['⚔','백병','적 배에 붙어 겨룰 때 쓰여요.'],trd:['⚖','교역','시장 거래와 가격 판단에 쓰여요.'],
 dip:['🤝','외교·통역','항구 사람들과 협상하거나 통역할 때 쓰여요.'],rep:['⚒','수리','배의 손상을 수리하는 데 쓰여요.'],med:['✚','의술','부상자를 치료하는 데 쓰여요.']
};
const FX={
 cap:['▦','적재','배에 실을 수 있는 교역품 양이에요.'],rng:['⌖','사거리','화포가 닿는 최대 거리를 칸으로 표시해요.'],
 acc:['◎','명중','화포로 적을 맞힐 가능성이에요.'],rel:['↻','장전','한 차례 포격할 때 쏘는 포탄 수에 영향을 줘요.'],
 spd:['⛵','속도','해도에서 배가 이동하는 빠르기예요.'],hull:['⬡','내구','배가 피해를 받고도 버티는 힘이에요.'],
 crew:['👥','선원 정원','배에 태울 수 있는 선원의 최대 수예요.'],sup:['◒','보급 소모','항해 중 식량과 물을 쓰는 양이에요.'],
 buy:['⚖','사는 값','시장 물건을 살 때 내는 값이에요.'],sell:['⚖','파는 값','시장에 물건을 팔 때 받는 값이에요.'],
 mel:['⚔','백병 힘','해전에서 배를 붙인 다음 선원들이 겨루는 힘이에요.'],pre:['➶','백병 선제 피해','백병전을 시작할 때 적 선원에게 먼저 주는 피해 비율이에요.'],
 mor:['⚑','시작 사기','백병전을 시작할 때 우리 선원의 사기에 더해요.'],
 storm:['☂','폭풍 피해','폭풍 때문에 잃는 선원 수를 줄여요.'],fat:['◔','피로 쌓임','항해 중 피로가 쌓이는 속도를 줄여요.'],
 wind:['↶','맞바람 손해','정면에서 부는 바람 때문에 느려지는 정도를 줄여요.'],oar:['≈','약한 바람 속도','바람이 약한 날 배가 더 빨라져요.'],
 gauge:['✦','1대1 게이지','결투 기술을 쓰는 게이지가 차는 양이에요.'],ctr:['↪','반격 확률','1대1에서 공격받을 때 곧바로 되받아칠 확률이에요.'],
 ctrM:['⚔','반격 피해','반격이 성공할 때 일반 공격 피해에 곱하는 비율이에요.'],fut:['⌛','등장 시기','이 물건이 나온 때를 표시해요.']
};
const PAT={two:'2연사',three:'3연사',five:'5연속 일제 사격',line:'전열 일제 사격'};
const SHN={a:16,b:20,c:24,r:18,s:18,L:20};
const nfmt=v=>Number.isFinite(v)?new Intl.NumberFormat('ko-KR',{maximumFractionDigits:2}).format(v):'기록 없음';
const sign=v=>v>0?'+':v<0?'−':'';
const signed=(v,unit='')=>sign(v)+nfmt(Math.abs(v))+unit;
const plain=v=>typeof v==='number'?nfmt(v):String(v??'기록 없음');
const imgPath=(dir,prefix,id)=>A+dir+'/'+prefix+id+'.webp';
const valid=s=>/^[a-z0-9_]+$/.test(s||'');
function fallback(c,id){
 if(window.JVRC?.portraitFallback)return JVRC.portraitFallback(c,id);
 const rg={gen_japan:'japan',gen_ming:'ming',gen_joseon:'joseon',gen_south:'south',gen_arab:'arab',gen_euro:'euro'};
 const g=rg[window.JVRC?.dsheet?.(id)]||rg[window.JVRC?.duelSheetForNation?.((c.who||'').split(' · ')[0])]||'euro';
 return imgPath('portraits','jv_pt_',window.JVRC?.personSex?.(id,c)==='f'?'n_tavern_'+(g==='euro'?'europe':g):'n_'+g+'_captain');
}
function portrait(c,id){
 const primary=window.JVRC?.srcOf?.(c,id)||imgPath('portraits','jv_pt_',valid(c.pt)?c.pt:id);
 const set=c.fc,atlas=set?set.join(':'):'';
 return '<div class="qtc-art qtc-portrait"><img loading="lazy" decoding="async" alt="'+E(c.ko)+' 초상" src="'+E(primary)+'" data-qtc-fallback="'+E(fallback(c,id))+'"'+(window.JVRC?.portraitAttrs?.(c,id)?' '+JVRC.portraitAttrs(c,id):atlas?' data-fc="'+E(atlas)+'"':'')+'><small class="qtc-shared" hidden>공용 초상</small></div>';
}
function itemIcon(id){
 const t=window.JVITEM?.IT?.[id],p=window.JVITEM?.shopPreview?.(id,2);
 const [s,i]=p?.ic||t?.ic||[];
 if(!SHN[s]||!Number.isInteger(i))return '<span class="qtc-item-icon qtc-icon-fallback" aria-hidden="true">✦</span>';
 // 기존 장비 칸과 같은 그림 시트. sprite size/offset을 작은 카드에 맞춰 조정한다.
 const name=s==='L'?'jv_item_legend_icons':'jv_item_icons_'+s;
 return '<span class="qtc-item-icon" aria-hidden="true" style="--qtc-sheet:url('+imgPath('ui','',name)+');--qtc-cols:'+SHN[s]+';--qtc-cell:'+i+'"></span>';
}
function field([sym,label],v,cls=''){
 return '<div class="qtc-field'+(cls?' '+cls:'')+'"><dt><i aria-hidden="true">'+E(sym)+'</i>'+E(label)+'</dt><dd>'+E(v)+'</dd></div>';
}
const group=(title,contents)=>contents?'<section class="qtc-group"><h4>'+E(title)+'</h4>'+contents+'</section>':'';
const fields=(arr,cls='')=>'<dl class="qtc-fields '+cls+'">'+arr.join('')+'</dl>';
function bioLine(c,p){
 return p?'<p class="qtc-lead">'+E(p)+'</p>':(c.who?'<p>'+E(c.who)+'</p>':'');
}
function crew(id){
 const c=window.JVCOMP?.C?.[id];if(!c)return '';
 const bio=window.JVBIO?.of?.(id),skills=window.JVTR?.compSkill?.(id),t=window.JVLSK?.T?.[id];
 const traits=(window.JVTR?.baseTraits?.(id)||[]).map(key=>window.JV_TRAITS?.[key]).filter(Boolean);
 const bits=c.skill?'<p>'+E(c.skill)+'</p>':'';
 const lang=window.JVLANG?.rawOf?.(id)||[];
 const power=t?'<p class="qtc-power"><b>'+E(t.ic)+' '+E(t.ko)+'</b> <small>'+(t.k==='b'?'해전':'항해')+'</small><br>'+E(t.d)+'</p>':'';
 const info=(bio?.story||[]).filter(x=>typeof x==='string'&&x.trim()).map(x=>'<p>'+E(x)+'</p>').join('');
 return group('능력치 · 100 기준',fields(ST.map((x,i)=>field(x,nfmt(c.st?.[i])))))
  +group('영입 시 숙련 · 1,000 기준',skills?fields(Object.entries(SK).map(([k,x])=>field(x,nfmt(skills[k])))):'<p>숙련 기록 없음</p>')
  +group('고유 능력과 언어',bits+power+(lang.length?'<p><b>언어</b> '+E(lang.join(' · '))+'</p>':''))
  +(window.JVSIG?.profile(id,J()?.S)||'')
  +group('기본 특성',traits.length?'<ul class="qtc-traits">'+traits.map(x=>'<li><b>'+E(x[0])+'</b><small>'+E(x[2])+'</small></li>').join('')+'</ul>':'')
  +group('인물 이야기',bioLine(c,bio?.hook)+(info||''));
}
function ship(id){
 const sh=J()?.SHIP?.[id];if(!sh)return '';
 // 조선소 상세와 같은 공식: 선박 DB의 압축 수치를 직접 제품 수량으로 보여 주지 않는다.
 const stats=[
  [['⛵','속도'],sh.spd],[['↪','선회'],sh.turn],[['↶','맞바람'],sh.up],
  [['⬡','내구'],shipHullRating(sh)],[['🛡','해전 최대 내구'],J().shipMaxHP(sh)],
  [['▦','짐칸'],cap(sh)+'칸'],[['◎','화포'],sh.guns+'문'],
  [['👥','최소 선원'],crewMin(sh)+'명'],[['👥','선원 정원'],J().crewMax(sh)+'명'],
  [['⚒','장비칸'],sh.slots+'칸'],[['◒','식량 용량'],supMax(sh)+'섬'],[['◒','물 용량'],supMax(sh)+'통']
 ];
 const wp=window.JVNAV?.WP?.[id],tr=window.JVNAV?.TR?.[wp?.t];
 const weapons=(wp?.w||[]).map(k=>window.JVNAV?.WD?.[k]).filter(Boolean);
 const armed=(PAT[wp?.p]?'<p><b>기본 포격</b> '+E(PAT[wp.p])+'</p>':'')+(tr?'<p class="qtc-power"><b>✦ '+E(tr.ko)+'</b><br>'+E(tr.d)+'</p>':'')
  +(weapons.length?'<ul class="qtc-traits">'+weapons.map(x=>'<li><b>'+E(x.ic)+' '+E(x.ko)+'</b><small>'+E(x.d)+'</small></li>').join('')+'</ul>':'');
 const extra=sh.far?'<p>원정 중 식량·물 소모 '+signed((sh.far-1)*100,'%')+'</p>':'';
 return group('기본 제원 · 장비 미포함',fields(stats.map(([label,v])=>field(label,plain(v))))+extra)
  +group('포격 방식과 선박 특성',armed);
}
function effectText(k,v){
 if(k==='rng')return signed(v,'칸');
 if(k==='mor')return signed(v);
 if(k==='fut')return nfmt(v)+'년 무렵';
 const val=['buy','pre','storm','fat','wind'].includes(k)?-v:v;
 return ['ctr','ctrM'].includes(k)?nfmt(v*100)+'%':signed(val*100,'%');
}
function gear(id){
 const p=window.JVITEM?.shopPreview?.(id,2);if(!p)return '';
 const stats=[], explanations=new Map();
 const add=(x,v,extra='')=>{stats.push(field(x,v,extra));explanations.set(x[1],x);};
 for(const [i,v] of Object.entries(p.stats))if(ST[i]&&v)add(ST[i],signed(v));
 // 인물창의 숙련 표시 눈금은 1,000점. 장비 원본 +1은 인물창 10점.
 for(const [k,v] of Object.entries(p.skills))if(SK[k]&&v)add(SK[k],signed(v*10,'점'));
 for(const [k,v] of Object.entries(p.fx))if(FX[k]&&v)add(FX[k],effectText(k,v),v<0?'qtc-negative':'');
 const access=id==='steady_gunbed'?'화포 3문 이상인 배에 장착할 수 있어요.':id==='highdeck'?'화포 6문 이상인 배에 장착할 수 있어요.':id==='cargo2'?'장비칸 6칸 이상인 배에 장착할 수 있어요.':'';
 const kind=p.slot==='ship'?'선박 장비칸을 하나 사용해요.':p.slot==='carry'?'가방에 두면 효과가 나요. 같은 효과는 한 번만 적용돼요.':'인물의 '+p.slotName+' 칸에 장착해요.';
 const scope=['tool','acc'].includes(p.slot)&&Object.keys(p.fx).some(k=>['cap','rng','acc','rel','spd','hull','crew','sup'].includes(k))?'선박 효과는 장착한 인물이 직책을 맡은 배에 적용돼요.':'';
 return (p.desc?'<p class="qtc-lead">'+E(p.desc)+'</p>':'')
  +group('장착과 사용','<p>'+E([kind,access,scope].filter(Boolean).join(' '))+'</p>')
  +group('실제 장착 효과',stats.length?fields(stats):'<p>별도의 수치 효과는 없어요. 위 사용 설명을 확인하세요.</p>')
  +group('아이콘 뜻',explanations.size?'<ul class="qtc-guide">'+Array.from(explanations.values()).map(([icon,label,meaning])=>'<li><b><i aria-hidden="true">'+E(icon)+'</i>'+E(label)+'</b> '+E(meaning)+'</li>').join('')+'</ul>':'');
}
function row({type,id,name,sub,cost,why}){
 if(!valid(id)||!['ship','crew','gear'].includes(type))return '';
 const c=type==='crew'?window.JVCOMP?.C?.[id]:null,sh=type==='ship'?J()?.SHIP?.[id]:null,gear=type==='gear'?window.JVITEM?.shopPreview?.(id,2):null;
 const art=c?portrait(c,id):sh?'<div class="qtc-art qtc-ship-img"><img loading="lazy" decoding="async" alt="'+E(name)+' 위에서 본 모습" src="'+imgPath('ships','jv_ship_',id+'_top')+'">'+(typeof tierBadge==='function'?tierBadge(id,true):'')+'</div>':itemIcon(id);
 const grade=sh?(typeof SHIP_GRADE!=='undefined'&&SHIP_GRADE[id]?'':'전설'):c?'전설':gear?.grade||'장비';
 const tags=sh?[grade,shipRoleLabel(sh),sh.fut?'미래의 배':''].filter(Boolean):c?[grade,c.role].filter(Boolean):[gear?.slotName,grade].filter(Boolean);
 const short=sh?sh.year+(sub?' · '+sub:''):c?(c.who||sub):'';
 const panel='qtc-'+type+'-'+id;
 return '<article class="qtc-card qtc-'+type+(why?' qtc-unavailable':'')+'"><div class="qtc-main">'+art
  +'<header class="qtc-title"><div class="qtc-badges">'+tags.map(v=>'<span>'+E(v)+'</span>').join('')+'</div><b>'+E(name)+'</b>'+(short?'<small>'+E(short)+'</small>':'')+'</header>'
  +'<div class="qtc-buy"><span class="qtc-price"><i aria-hidden="true">✦</i> 토큰 '+E(cost)+'개</span><button class="btn sm'+(why?'':' main')+'" type="button" data-qtex="'+E(type+':'+id)+'"'+(why?' disabled':'')+'>'+E(why||'교환하기')+'</button></div></div>'
  +'<div class="qtc-actions"><button class="btn sm" type="button" data-qtdetail="'+E(type+':'+id)+'" aria-controls="'+panel+'" aria-expanded="false">상세 보기</button>'
  +(sh?'<button class="btn sm qtc-side" type="button" data-qt-side="'+E(id)+'">옆모습 보기</button>':'')+'</div><div class="qtc-detail" id="'+panel+'" hidden></div></article>';
}
const panes={crew,ship,gear};
function entry(o){
 const {type,id,name,sub,cost,why}=o;
 if(!valid(id)||!Object.hasOwn(panes,type))return null;
 const c=type==='crew'?window.JVCOMP?.C?.[id]:null,sh=type==='ship'?J()?.SHIP?.[id]:null;
 // 기존 카드에서 초상·옆모습·가격·교환 동작을 그대로 재사용하고 펼치기만 제거해요.
 const html=row(o),at=html.indexOf('<div class="qtc-actions">');
 if(at<0)return null;
 const art=c?portrait(c,id):sh?'<div class="qtc-art qtc-ship-img"><img loading="lazy" decoding="async" alt="" src="'+imgPath('ships','jv_ship_',id+'_top')+'">'+(typeof tierBadge==='function'?tierBadge(id,true):'')+'</div>':itemIcon(id);
 const side=sh?'<div class="qtc-actions"><button class="btn sm qtc-side" type="button" data-qt-side="'+E(id)+'">옆모습 보기</button></div>':'';
 const detail=html.slice(0,at)+side+'<div class="qtc-detail">'+(panes[type](id)||'<p>상세 기록이 없어요.</p>')+'</div></article>';
 const summary=sh?['속도 '+sh.spd,'선회 '+sh.turn,'화포 '+sh.guns+'문'].join(' · '):c?[c.role,'무력 '+c.st?.[1],'지력 '+c.st?.[2]].filter(Boolean).join(' · '):sub;
 return {key:type+':'+id,name,sort:{price:cost,type,score:c?.st?.reduce((a,b)=>a+b,0),speed:sh?.spd},icon:'<span class="qtc-tile-art">'+art+'</span>',detail,
  hover:'<div>토큰 '+E(cost)+'개</div>'+(summary?'<small>'+E(summary)+'</small>':'')+(why?'<div><small>'+E(why)+'</small></div>':'')};
}

document.addEventListener('click',e=>{
 const b=e.target.closest?.('.qt-shop [data-qtdetail]');if(!b)return;
 const card=b.closest('.qtc-card'),panel=card?.querySelector('.qtc-detail');if(!panel)return;
 const [type,id]=b.dataset.qtdetail.split(':');
 const open=panel.hidden;
 if(open&&!panel.hasChildNodes()&&valid(id))panel.innerHTML=panes[type]?.(id)||'<p>상세 기록이 없어요.</p>';
 panel.hidden=!open;b.setAttribute('aria-expanded',String(open));b.textContent=open?'상세 닫기':'상세 보기';
});
document.addEventListener('error',e=>{
 const el=e.target;if(!(el instanceof HTMLImageElement))return;
 const fallback=el.dataset.qtcFallback;
 if(!fallback||!el.closest('.qt-shop,.rc-profile'))return;
 delete el.dataset.qtcFallback;el.src=fallback;el.alt=el.alt+' (공용 그림)';const note=el.nextElementSibling;if(note)note.hidden=false;
},true);
function showPerson(id,opener){
 const c=window.JVCOMP?.C?.[id];if(!valid(id)||!c||document.querySelector('.rc-profile'))return;
 const people=[...(opener?.closest('.rcc')?.querySelectorAll('[data-rcprofile]')||[])].filter(b=>window.JVCOMP?.C?.[b.dataset.rcprofile]);
 let at=people.findIndex(b=>b.dataset.rcprofile===id);
 const win=document.createElement('dialog');win.className='rc-profile';win.setAttribute('aria-labelledby','rc-profile-name');
 const header=document.createElement('header');header.className='sg-head';
 header.innerHTML='<strong id="rc-profile-name">'+E(c.ko)+'</strong><button type="button" class="sg-back" autofocus>닫기</button>';
 const list=document.createElement('div');list.className='qtc-detail rc-profile-body';
 function populate(pid){const person=window.JVCOMP.C[pid];header.querySelector('strong').textContent=person.ko;
  list.innerHTML='<div class="rc-profile-intro">'+portrait(person,pid)+'<p><b>'+E(person.role)+'</b><br>'+E(person.who)+'</p></div>'+crew(pid);}
 populate(id);
 function cleanup(){if(!win.isConnected)return;win.remove();if(opener?.isConnected)opener.focus({preventScroll:true});}
 function dismiss(){if(win.open)win.close();cleanup();}
 const back=header.querySelector('button');back.onclick=dismiss;
 if(window.JVSHOPGRID&&at>=0){
  function step(dir){const next=people[at+dir];if(!next)return;const pos=JVSHOPGRID.captureScroll(list);opener=next;at+=dir;populate(next.dataset.rcprofile);JVSHOPGRID.restoreScroll(list,pos);update();}
  const left=JVSHOPGRID.navButton(-1,step),right=JVSHOPGRID.navButton(1,step);
  function update(){left.disabled=at<=0;right.disabled=at>=people.length-1;}
  header.prepend(left);header.insertBefore(right,back);update();
 }
 win.append(header,list);document.body.append(win);
 win.addEventListener('click',e=>{if(e.target!==win)return;const r=win.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();});
 win.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
 win.addEventListener('close',cleanup,{once:true});
 win.showModal();
}
const style=document.createElement('style');style.textContent=`
:is(.qt-shop,.rc-profile) .qtc-card{min-width:0;overflow:hidden;border:1px solid #ae894d;border-radius:9px;background:linear-gradient(145deg,#fff5d9,#f4e3bd 80%);box-shadow:0 2px 5px #55371937;color:#332719}
:is(.qt-shop,.rc-profile) .qtc-main{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px}
:is(.qt-shop,.rc-profile) .qtc-art,:is(.qt-shop,.rc-profile) .qtc-item-icon{border:1px solid #d3ad64;border-radius:6px;background-color:#1d2b3e;overflow:hidden}
:is(.qt-shop,.rc-profile) .qtc-art{display:grid;place-items:center;width:56px;height:70px}
:is(.qt-shop,.rc-profile) .qtc-art img{width:100%;height:100%;object-fit:contain;object-position:center;background:#e0caa4;box-sizing:border-box}
:is(.qt-shop,.rc-profile) .qtc-ship-img{width:60px;height:62px;background:radial-gradient(ellipse at center,#7194a4,#233b50 75%)}
:is(.qt-shop,.rc-profile) .qtc-ship-img img{object-fit:contain;object-position:center;background:transparent}
:is(.qt-shop,.rc-profile) .qtc-shared{position:absolute;align-self:end;padding:1px 3px;color:#fff8e8;background:#172333;font-size:9px}
:is(.qt-shop,.rc-profile) .qtc-item-icon{--qtc-icon-size:46px;display:inline-block;width:var(--qtc-icon-size);height:var(--qtc-icon-size);box-sizing:content-box;background-image:var(--qtc-sheet);background-size:calc(var(--qtc-icon-size)*var(--qtc-cols)) var(--qtc-icon-size);background-position:calc(-1*var(--qtc-icon-size)*var(--qtc-cell)) 0;background-repeat:no-repeat}
:is(.qt-shop,.rc-profile) .qtc-icon-fallback{display:grid;place-items:center;color:#f9d897;font-size:22px}
:is(.qt-shop,.rc-profile) .qtc-title{min-width:0;display:grid;align-content:center;gap:3px;overflow-wrap:anywhere}
:is(.qt-shop,.rc-profile) .qtc-title b{color:#263748;font-size:16px;line-height:1.2}:is(.qt-shop,.rc-profile) .qtc-title>small{color:#594729;line-height:1.4}
:is(.qt-shop,.rc-profile) .qtc-badges{display:flex;gap:4px;flex-wrap:wrap}:is(.qt-shop,.rc-profile) .qtc-badges span{border:1px solid #a77942;border-radius:8px;padding:1px 5px;background:#213044;color:#fae4b7;font-size:10px;font-weight:600;white-space:nowrap}
:is(.qt-shop,.rc-profile) .qtc-buy{display:grid;justify-items:end;gap:3px;text-align:right;min-width:0}
:is(.qt-shop,.rc-profile) .qtc-buy .btn,:is(.qt-shop,.rc-profile) .qtc-actions .btn{margin:0;min-height:34px;white-space:normal}
:is(.qt-shop,.rc-profile) .qtc-buy .btn:disabled{opacity:.8;color:#4e3b23;background:#f2e5c5}
:is(.qt-shop,.rc-profile) .qtc-price{font-size:12px;font-weight:bold;color:#53350e;white-space:nowrap}
:is(.qt-shop,.rc-profile) .qtc-price i{font-style:normal;color:#6c491c;background:#f9d484;border:1px solid #9b7029;border-radius:50%;padding:0 2px}
:is(.qt-shop,.rc-profile) .qtc-tile-art{width:100%;height:100%;min-width:0;min-height:0;display:grid;place-items:center}
:is(.qt-shop,.rc-profile) .qtc-tile-art .qtc-art{width:100%;height:100%;max-width:100%;max-height:100%;border:0;background:transparent;border-radius:0}
:is(.qt-shop,.rc-profile) .qtc-tile-art .qtc-shared{display:none}
:is(.qt-shop,.rc-profile) .qtc-portrait img[src*="/jv_pt_n_obs_"]{padding:6%;background:#e0caa4}
:is(.qt-shop,.rc-profile) .qtc-tile-art .qtc-item-icon{--qtc-icon-size:40px;max-width:100%;max-height:100%;border:0;background-color:transparent}
:is(.qt-shop,.rc-profile) .qtc-actions{display:flex;flex-wrap:wrap;gap:6px;padding:3px 8px 8px 8px;justify-content:flex-end}
:is(.qt-shop,.rc-profile) .qtc-actions .qtc-side{color:#fbecd1;background:#293e54;border-color:#8c6a34}
:is(.qt-shop,.rc-profile) .qtc-detail{padding:8px 10px 10px;background:#fff7e3;border-top:1px solid #c6a365}
:is(.qt-shop,.rc-profile) .qtc-group{margin:0 0 9px}:is(.qt-shop,.rc-profile) .qtc-group:last-child{margin-bottom:0}
:is(.qt-shop,.rc-profile) .qtc-group h4{margin:0 0 5px;padding:3px 6px;border-left:3px solid #c6984a;color:#27394b;background:#ebdfc1;line-height:1.4;font-size:13px}
:is(.qt-shop,.rc-profile) .qtc-detail p{font-size:13px;line-height:1.6;margin:4px 0 6px;overflow-wrap:anywhere}
:is(.qt-shop,.rc-profile) .qtc-lead{font-weight:bold;color:#674618}:is(.qt-shop,.rc-profile) .qtc-power{background:#f5ead0;padding:5px 7px;border-radius:4px}
:is(.qt-shop,.rc-profile) .qtc-fields{margin:0;display:grid;gap:4px;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr))}
:is(.qt-shop,.rc-profile) .qtc-field{display:flex;justify-content:space-between;align-items:center;gap:2px;min-width:0;padding:3px 4px;background:#faf0d5;border:1px solid #dbc49b;border-radius:4px;font-size:12px}
:is(.qt-shop,.rc-profile) .qtc-field dt{display:flex;align-items:center;gap:3px;min-width:0;overflow-wrap:anywhere}:is(.qt-shop,.rc-profile) .qtc-field dd{margin:0;text-align:right;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;color:#253a4b}
:is(.qt-shop,.rc-profile) .qtc-field.qtc-negative dd{color:#8a352a}:is(.qt-shop,.rc-profile) .qtc-field i,:is(.qt-shop,.rc-profile) .qtc-guide i{font-style:normal;flex:none;display:inline-grid;place-items:center;width:15px;min-height:14px;font-size:11px;color:#f6deb1;background:#39485a;border-radius:3px}
:is(.qt-shop,.rc-profile) .qtc-traits,:is(.qt-shop,.rc-profile) .qtc-guide{margin:0;padding:0;list-style:none;display:grid;gap:4px}
:is(.qt-shop,.rc-profile) .qtc-traits li,:is(.qt-shop,.rc-profile) .qtc-guide li{padding:4px;border-bottom:1px solid #ddc79c;line-height:1.35;font-size:12px;overflow-wrap:anywhere}
:is(.qt-shop,.rc-profile) .qtc-traits small{display:block;color:#594729;margin-top:2px}
:is(.qt-shop,.rc-profile) .qtc-guide i{margin-right:4px}
@media(max-width:500px){:is(.qt-shop,.rc-profile) .qtc-main{grid-template-columns:auto minmax(0,1fr);gap:6px}:is(.qt-shop,.rc-profile) .qtc-buy{grid-column:1 / -1;display:flex;align-items:center;justify-content:space-between;gap:4px}:is(.qt-shop,.rc-profile) .qtc-actions{justify-content:stretch}:is(.qt-shop,.rc-profile) .qtc-actions>.btn{flex:1 1 auto}:is(.qt-shop,.rc-profile) .qtc-fields{grid-template-columns:repeat(auto-fit,minmax(min(106px,100%),1fr))}}

.rc-portrait-btn{display:block;flex:none;padding:0;border:0;background:transparent;cursor:pointer;border-radius:4px}
.rc-portrait-btn img{display:block}.rc-portrait-btn:focus-visible{outline:2px solid #315c84;outline-offset:2px}
.rc-profile{box-sizing:border-box;width:min(440px,calc(100% - 24px));max-height:80dvh;color:#2c2116;box-shadow:0 7px 21px #100d08a0;overflow:hidden}
.rc-profile[open]{display:flex;flex-direction:column}.rc-profile::backdrop{background:#11191a52}
.rc-profile .rc-profile-body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:4px 2px;background:none;border:0}
.rc-profile-intro{display:flex;gap:9px;align-items:center;margin-bottom:8px}
.rc-profile-intro .qtc-art{flex:none}
`;
document.head.appendChild(style);
window.JVTCATALOG={row,entry,showPerson};
})();
