/* A small turn and continued forward speed, without crossing a dry cell. */
(() => {
'use strict';
const rad=Math.PI/180, headings=[12,24,36,48,60,72,84,94], last=new WeakMap();
const heading=x=>(x%360+360)%360;
const leg=(a,h,d,c)=>[a[0]+d*Math.sin(h*rad)/c,a[1]+d*Math.cos(h*rad)];
function choose(state,a,head,d,c,check){
 if(!(d>0&&c>0))return null;
 const straight=leg(a,head,d,c), hit=check(straight);
 if(hit?.ok){last.delete(state);return {p:straight,result:hit,head,mult:1};}
 if(hit?.locked)return {result:hit};
 const prev=last.get(state),preferred=prev?.sea===state.sea?prev.side:1;
 let pick=null;
 for(const angle of headings){
  for(const side of [preferred,-preferred]){
   const h=heading(head+side*angle);
   for(const mult of [.93,.60,.32]){
    const p=leg(a,h,d*mult,c),result=check(p);
    if(!result?.ok)continue;
    const ahead=result.rid==null||!result.rid?check(leg(a,h,d*Math.max(mult*2.2,1.14),c)):result;
    const score=angle*.6+(1-mult)*30+(side!==preferred?4:0)+(ahead?.ok?0:29);
    if(!pick||score<pick.score)pick={p,result,head:h,mult,side,score};
    break;
   }
  }
  if(pick&&pick.score<angle*.6+6.5)break;
 }
 if(pick){last.set(state,{side:pick.side,sea:state.sea});return pick;}
 return null;
}
window.JVCOAST={choose};
})();
