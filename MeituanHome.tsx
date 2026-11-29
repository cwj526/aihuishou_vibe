import { useLayoutEffect, useRef, type RefObject } from "react";
import { ChevronLeft, ChevronRight, Search, Ticket, ReceiptText, Smile } from "lucide-react";
import "./storefront.css";

const categories = ["美食","吃什么","超市便利","蔬菜水果","看病买药","早餐","拼好饭","跑腿","天天补贴","包子粥铺"];
const benefits = ["推荐","免配送费","奶茶咖啡","约30分钟达","小吃西餐","炒菜盖饭"];
const deals = [
  ["森林村楽（三明治）","【爆款专享】手工意面","27.9"],
  ["麦当劳麦乐送","早餐随心选双人4件","29"],
  ["肯德基","早餐单人活力随心配","29.9"],
  ["馬交太子（横琴店）","【惊喜价】经典馬交饭","35.9"],
];
const offers = [
  ["drink","瑞幸咖啡","木薯桃胶炖奶","51","1","30分钟　942m","软糯香甜","13","10","23"],
  ["meal0","荔银肠粉","热销主食双拼 / 三拼小吃套餐","100+","4.5","40分钟　3.9km","值得二刷","24.8","18","42.8"],
  ["meal1","麦当劳＆麦咖啡","超值满分六件套","44","6","30分钟　3.2km","大众点评高分店铺","41.3","28.1","69.4"],
  ["meal2","一号广式茶点","虾饺＋虾仁烧卖＋百酱凤爪","5","2","47分钟　5.8km","单人套餐","33.9","18.2","52.2"],
  ["meal3","潮汕牛肉粿条汤","新鲜牛腩汤粉面","28","4","50分钟　5.2km","店内销量第3名","18.9","10","28.9"],
];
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
        return i===1?<button key={name} onClick={onEnter}>{content}</button>:<div key={name}>{content}</div>;
      })}<span className="mt-dots" aria-hidden="true"/></div>
      <div className="mt-deals"><div className="mt-dealhead"><b>神抢手</b><span>品质精选省心价</span><small>更多 <ChevronRight/></small></div>
        <div className="mt-grid">{deals.map(([shop,title,price],i)=><div className="mt-deal" key={shop}>{picture('deal'+i)}<div><b>{shop}</b><div>{title}</div><strong>¥{price}</strong> <small>买贵必赔</small></div></div>)}</div>
      </div>
      <div className="mt-offerhead"><span>附近商家</span><b>特价外卖</b><small>一键下单</small></div>
      <div className="mt-benefits">{benefits.map((name,i)=><div key={name}>{picture('benefit'+i)}{name}</div>)}</div>
      {offers.map(([img,shop,title,sales,fee,eta,reason,price,saving,original])=><div key={img} className="mt-offer">{picture(img)}<div className="mt-info"><div className="mt-name"><span>{shop}</span> | {title}</div><div className="mt-meta">月售 {sales} 配送 ¥{fee}<span>{eta}</span></div><div className="mt-reason">{reason}</div><div className="mt-price"><strong>¥{price}</strong><b>约省{saving}元</b><del>¥{original}</del><span>去抢购</span></div></div></div>)}
    </div>
    <div className="mt-foot" aria-label="外卖底部导航"><b>外卖</b><span><Ticket/>神券</span><span><ReceiptText/>订单</span><span><Smile/>我的</span></div>
  </main>;
}
