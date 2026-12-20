// 항해 동료 대사에 쓸 정보만 조회. 단서, 항로, 저장 상태는 바꾸지 않음.
(function(root){
  'use strict';
  const EXPLORE=new Set(['cache','wreck','ruins','cave','stele','landmark','mapfrag']);
  const MAX_NEAR=25;
  const dir=(dx,dy)=>{
    if(Math.abs(dx)>Math.abs(dy))return dx>0?'동쪽':'서쪽';
    return dy>0?'남쪽':'북쪽';
  };
  const validId=x=>typeof x==='string'&&/^[\w:-]+$/.test(x);
  const point=p=>Array.isArray(p)&&p.length>=2&&p.slice(0,2).every(Number.isFinite);
  const owns=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);

  function lookup(s){
    if(s?.fd?.lastTipDay===s?.day&&s?.day!=null)return null;
    const j=root.JV;
    if(!s||!j||s.inPort!=null||!Number.isInteger(s.sea)||!s.open?.includes?.(s.sea)||
       !Number.isFinite(s.lon)||!Number.isFinite(s.lat)||!j.REG?.[s.sea])return null;
    try{
      const here=j.toGrid(s.sea,s.lon,s.lat);
      if(!point(here)||!j.isSea(s.sea,Math.floor(here[0]),Math.floor(here[1])))return null;
      const list=[];
      function add(key,kind,p,phrase,priority){
        if(!point(p))return;
        const dx=p[0]-here[0],dy=p[1]-here[1],distance=Math.hypot(dx,dy);
        if(distance>MAX_NEAR)return;
        const side=distance>4?dir(dx,dy)+' 바다':'이 근처';
        list.push({key,kind,text:phrase(side),priority,distance});
      }
      // 일지 렌더러는 상태를 초기화할 수 있다. 대신 저장된 실제 활성 조합 의뢰와 검증된 소문만 읽는다.
      for(const q of Array.isArray(s.qs?.act)?s.qs.act:[]){
        if(!q||!validId(q.id)||!Number.isFinite(s.day)||!Number.isFinite(q.due)||
           (q.state!=='go'&&q.state!=='ret')||(q.state!=='ret'&&s.day>q.due))continue;
        let pi,phrase;
        if(q.kind==='deliver'){
          if(q.state!=='go'||!Number.isFinite(q.n)||q.n<=0||typeof q.g!=='string'||!q.g)continue;
          if((s.cargo?.[q.g]?.n||0)>=q.n){
            pi=q.from;phrase=side=>`${side}에 납품할 조합이 있어요. 의뢰 장부를 살펴볼까요?`;
          }else if(q.known?.[q.src]==='t'){
            pi=q.src;phrase=side=>`${side}에서 의뢰에 필요한 물건을 살 수 있다고 했어요. 의뢰 장부를 확인해 보세요.`;
          }
        }else if(q.kind==='hunt'||q.kind==='bounty'){
          if(q.state==='ret'){
            pi=q.from;phrase=side=>`${side}에 의뢰 결과를 보고할 조합이 있어요. 가기 전에 의뢰 장부를 확인해 봐요.`;
          }else{
            const next=q.kind==='hunt'?q.near:(Array.isArray(q.route)&&Number.isInteger(q.k)?q.route[q.k]:null);
            // 지난 수배 경유지·미확인 또는 거짓 소문·서로 어긋난 해역 표기는 말하지 않는다.
            if(q.known?.[next]==='t'&&(q.kind!=='hunt'||q.reg===s.sea)){
              pi=next;phrase=side=>`${side}에는 이미 들은 의뢰 소문이 있어요. 의뢰 장부를 다시 읽어 볼까요?`;
            }
          }
        }
        if(!Number.isInteger(pi))continue;
        const p=j.PORTS?.[pi];
        if(!p||p.i!==pi||p.kind==='find'||p.region!==s.sea||
           !Number.isFinite(p.lon)||!Number.isFinite(p.lat))continue;
        add('quest:'+q.id+':'+q.state+':'+pi,'quest',j.toGrid(p.region,p.lon,p.lat),phrase,0);
      }
      for(const p of Array.isArray(root.JVFIND?.FP)?root.JVFIND.FP:[]){
        if(!p||!validId(p.id)||p.r!==s.sea||!EXPLORE.has(p.k)||!Number.isFinite(p.lo)||!Number.isFinite(p.la)||
           (owns(s.fd?.got,p.id)&&s.fd.got[p.id]!=null))continue;
        const xy=root.JVFIND.grid(p);
        if(!point(xy)||!j.isSea(p.r,Math.floor(xy[0]),Math.floor(xy[1])))continue;
        add('find:'+p.id,'discovery',xy,side=>`${side}에 아직 조사하지 않은 흔적이 있을지도 몰라요. 가까이 가면 주변을 살펴봐요.`,1);
      }
      list.sort((a,b)=>a.priority-b.priority||a.distance-b.distance||(a.key<b.key?-1:a.key>b.key?1:0));
      if(!list.length)return null;
      const {key,text,kind}=list[0];
      return {key,text,kind};
    }catch(_){return null;}
  }
  root.JVVOYHINT={lookup};
})(window);
