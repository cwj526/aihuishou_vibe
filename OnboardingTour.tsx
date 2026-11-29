import {useLayoutEffect,useRef,useState} from "react";
import "./tour.css";

const steps = [
  ["scenes","不知道吃什么？","选个符合今天状态的场景，或者直接把午餐交给我。"],
  ["request","有自己的想法？","告诉我今天想怎么吃，口味、预算、配送时间都可以提。"],
  ["diary","每一顿午餐，都值得被记住。","回顾你的午餐记录，给喜欢的餐点点个赞，让我更懂你。"],
  ["profile","让午餐更合你的胃口。","设置忌口、饮食习惯和预算，让以后的推荐更懂你。"]
];
export function OnboardingTour({finish}:{finish:()=>void}) {
  const [index,next]=useState(0);
  const layer=useRef<HTMLDivElement>(null),card=useRef<HTMLDivElement>(null);
  const [box,place]=useState({left:0,top:0,width:0,height:0,y:0,above:false,arrow:0});
  const [id,title,body]=steps[index];
  useLayoutEffect(()=>{
    const host=layer.current!, tip=card.current!;
    const target=host.parentElement!.querySelector<HTMLElement>('[data-tour="'+id+'"]')!;
    if(id==="scenes") target.scrollIntoView({block:"nearest",behavior:"instant"});
    function measure(){
      const r=target.getBoundingClientRect(), frame=host.getBoundingClientRect();
      const scale=frame.width/host.offsetWidth;
      const left=(r.left-frame.left)/scale,top=(r.top-frame.top)/scale,width=r.width/scale,height=r.height/scale;
      const above=top+height+tip.offsetHeight+16>host.offsetHeight && top>host.offsetHeight-top-height;
      const y=Math.max(8,Math.min(host.offsetHeight-tip.offsetHeight-8,above?top-tip.offsetHeight-14:top+height+14));
      place({left,top,width,height,y,above,arrow:Math.min(tip.offsetWidth-18,Math.max(18,left+width/2-(host.offsetWidth-tip.offsetWidth)/2))});
    }
    measure();tip.querySelector<HTMLButtonElement>(".tour-next")?.focus({preventScroll:true});
    const observer=new ResizeObserver(measure);[host,tip,target].forEach(el=>observer.observe(el));
    window.addEventListener("resize",measure);document.addEventListener("scroll",measure,true);
    return ()=>{observer.disconnect();window.removeEventListener("resize",measure);document.removeEventListener("scroll",measure,true)};
  },[id]);
  return <div ref={layer} className="tour-layer" role="dialog" aria-modal="true" aria-labelledby="tour-title" onKeyDown={e=>{if(e.key==="Escape")finish()}}>
    <div className="tour-highlight" style={{left:box.left,top:box.top,width:box.width,height:box.height}}/>
    <div className="tour-tip" ref={card} style={{top:box.y}}>
      <i className={box.above?"below":""} style={{left:box.arrow}}/>
      <div className="tour-copy" aria-live="polite"><b>{index+1}/4</b><strong id="tour-title">{title}</strong><p>{body}</p></div>
      <div className="tour-actions"><button onClick={finish}>跳过</button><button className="tour-next" onClick={()=>index===3?finish():next(index+1)}>{index===3?"开始安排午餐":"下一步"}</button></div>
    </div>
  </div>
}
