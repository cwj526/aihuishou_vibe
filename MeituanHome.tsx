import { meals } from "./data";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { ChevronLeft, ChevronRight, Search, Ticket, ReceiptText, Smile } from "lucide-react";
import "./storefront.css";

const categories = ["美食","吃什么","超市便利","蔬菜水果","看病买药","早餐","拼好饭","跑腿","天天补贴","包子粥铺"];
const benefits = ["推荐","免配送费","奶茶咖啡","约30分钟达","小吃西餐","炒菜盖饭"];
function picture(file: string) {
  return <img src={'/img/store/'+file+'.webp'} alt="" draggable={false}/>;
}
export function MeituanHome({onEnter, offset}: {onEnter:()=>void; offset:RefObject<number>}) {
  const scroll = useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{ if(scroll.current) scroll.current.scrollTop=offset.current; },[offset]);
  return <main className="mt-home" aria-label="美团外卖首页">
    <div className="mt-top"><span><ChevronLeft/>外卖</span><b>首页</b><em>自取</em></div>
    <div className="mt-search"><div><Search/>奶茶<strong>搜索</strong></div></div>
    <div className="mt-scroll" ref={scroll} onScroll={e=>{offset.current=e.currentTarget.scrollTop}}>
      <div className="mt-categories">{categories.map((name,i)=>{
        const content=<>{picture('category'+i)}{name}</>;
        return i===1?<button className="mt-lunch-entry" key={name} onClick={onEnter}>{picture("category1")}<span>{name}</span></button>:<div key={name}>{content}</div>;
      })}<span className="mt-dots" aria-hidden="true"/></div>
      <div className="mt-deals"><div className="mt-dealhead"><b>神抢手</b><span>品质精选省心价</span><small>更多 <ChevronRight/></small></div>
        <div className="mt-grid">{meals.slice(0,4).map(m=><div className="mt-deal" key={m.i}><img src={m.image} alt=""/><div><b>{m.name}</b><div>{m.shop}</div><strong>¥{m.p.toFixed(1)}</strong></div></div>)}</div>
      </div>
      <div className="mt-offerhead"><span>附近商家</span><b>特价外卖</b><small>一键下单</small></div>
      <div className="mt-benefits">{benefits.map((name,i)=><div key={name}>{picture('benefit'+i)}{name}</div>)}</div>
      {meals.slice(4).map(m=><div key={m.i} className="mt-offer"><img src={m.image} alt=""/><div className="mt-info"><div className="mt-name">{m.name}</div><div className="mt-meta">配送约 ¥{m.fee.toFixed(1)}<span>{m.t}分钟</span></div><div className="mt-reason">{m.shop}</div><div className="mt-price"><strong>¥{m.p.toFixed(1)}</strong><span>去抢购</span></div></div></div>)}
    </div>
    <div className="mt-foot" aria-label="外卖底部导航"><b>外卖</b><span><Ticket/>神券</span><span><ReceiptText/>订单</span><span><Smile/>我的</span></div>
  </main>;
}
