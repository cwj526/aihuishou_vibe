import { useState, type ReactNode } from "react";
import { Bell, Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { deliveredPrice, type meals } from "./data";
import "./checkout.css";

type Props = {
  meal: (typeof meals)[number];
  photo: ReactNode;
  close: () => void;
  showDiary: () => void;
};

export function Checkout({ meal, photo, close, showDiary }: Props) {
  const [paid, setPaid] = useState(false);
  const [start] = useState(Date.now);
  const time = (minutes: number) => new Date(start + minutes * 60000)
    .toLocaleTimeString("zh-CN", {hour:"2-digit", minute:"2-digit", hour12:false});
  const total = deliveredPrice(meal).toFixed(2);
  return <main className="checkout" aria-label="确认订单">
    <div className="co-top">
      <button aria-label="返回午餐提案" onClick={close}><ChevronLeft/></button>
      <span><Bell/> 点餐请适量，环保又健康</span>
      <button aria-label="关闭确认订单" onClick={close}><X/></button>
    </div>
    <div className="co-body">
      <div className="co-address">
        <strong>晴禾创意园 D 座 1208 <ChevronRight/></strong>
        <p><b>小禾　138****0000</b>　联系不上放哪里</p>
        <div className="co-options"><div><Check/><b>立即配送</b><strong>{time(meal.t)}–{time(meal.t+15)}</strong></div>
        <div><b>预约配送</b><strong>选择时间 <ChevronRight/></strong></div></div>
      </div>
      <div className="co-card">
        <div className="co-shop">{meal.shop}<small>商家自配</small></div>
        <div className="co-item">{photo}<div><div className="co-itemtitle"><b>{meal.name}</b><strong>¥{meal.p.toFixed(2)}</strong></div>
          <div className="co-contents"><b>套餐组成</b><p>{meal.contents.replaceAll("·","、")}</p><small>×1</small></div>
        </div></div>
        <div className="co-line">用户配送费<b>¥{meal.fee.toFixed(2)}</b></div>
        <div className="co-line">美团红包<span>暂无可用红包</span></div>
        <div className="co-line co-note"><label htmlFor="co-note">备注</label><input id="co-note" placeholder="请填写您的要求" maxLength={100}/></div>
        <div className="co-line">餐具<span>按餐量提供</span></div>
      </div>
    </div>
    <div className="co-pay"><div><small>应付</small><strong>¥{total}</strong></div><button onClick={()=>setPaid(true)}>立即支付</button></div>
    {paid && <div className="co-mask"><div role="dialog" aria-modal="true" aria-labelledby="co-result" className="co-dialog">
      <i><Check/></i><h2 id="co-result">支付成功</h2><p>你的午餐已安排好啦！</p>
      <button autoFocus onClick={showDiary}>查看午餐日记</button><small>模拟支付，未产生真实扣款</small>
    </div></div>}
  </main>;
}
