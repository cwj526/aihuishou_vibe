import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { meals } from "./data";
import "./diary.css";

function order(day: number, mealId: number, unitPrice: number) {
  const meal = meals[mealId],
    packing = 1,
    delivery = meal.fee,
    discount = packing + delivery;
  return {
    day,
    meal,
    unitPrice,
    packing,
    delivery,
    discount,
    paid: unitPrice + packing + delivery - discount,
    id: "DEMO-2611" + day + "-" + String(mealId + 1).padStart(3, "0"),
  };
}
export const weeks = [
  {
    range: "11.23 — 11.29 · 本周",
    title: "不重样的干饭达人",
    review:
      "这周吃了5顿不同主菜的午餐，还尝试了不同菜系。工作可以重复，午饭可不能天天重样！",
    orders: [
      order(27, 3, 30),
      order(26, 6, 25),
      order(25, 1, 29),
      order(24, 12, 21),
      order(23, 4, 23),
    ],
  },
  {
    range: "11.16 — 11.22 · 上周",
    title: "办公室省钱王",
    review:
      "四顿午餐，每顿都在20元以内。蒸蛋豆腐饭和热汤面轮着吃，省下预算也吃得满足。",
    orders: [
      order(20, 11, 18),
      order(19, 5, 19),
      order(17, 15, 16),
      order(16, 13, 20),
    ],
  },
  {
    range: "11.09 — 11.15 · 前两周",
    title: "清爽派干饭人",
    review:
      "清蒸鲈鱼、鸡胸肉谷物碗和香菇滑鸡，这周的三顿午餐都选了少油的搭配。",
    orders: [order(13, 1, 25), order(11, 8, 28), order(9, 4, 23)],
  },
];
export type LunchOrder = ReturnType<typeof order>;
const money = (v: number) => "¥" + v.toFixed(2);
function Photo({ entry }: { entry: LunchOrder }) {
  return <img src={"/img/" + entry.meal.i + ".jpg"} alt={entry.meal.name} />;
}
export function Diary({
  index,
  change,
  feedback,
  vote,
  open,
}: {
  index: number;
  change: (i: number) => void;
  feedback: Record<string, number>;
  vote: (id: string, v: number) => void;
  open: (o: LunchOrder) => void;
}) {
  const { range, title, review, orders } = weeks[index],
    total = orders.reduce((n, o) => n + o.paid, 0);
  return (
    <div className="diary">
      <section className="week-report">
        <div className="week-intro">
          <div>
            <h2>本周午餐报告</h2>
            <p>每一顿午餐，都值得被记住</p>
          </div>
          <img src="/lunch-buddy.png" alt="午餐搭子" />
        </div>
        <div className="week-picker">
          <button
            aria-label="上一周"
            disabled={index === weeks.length - 1}
            onClick={() => change(index + 1)}
          >
            <ChevronLeft />
          </button>
          <b>{range}</b>
          <button
            aria-label="下一周"
            disabled={!index}
            onClick={() => change(index - 1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="week-numbers">
          <span>本周午餐花费</span>
          <strong>{money(total)}</strong>
          <div>
            <span>
              平均每餐<b>{money(total / orders.length)}</b>
            </span>
            <span>
              午餐记录
              <b>
                {orders.length}
                <small> 顿</small>
              </b>
            </span>
          </div>
        </div>
        <div className="week-review">
          <label>
            <Sparkles /> 午餐搭子的本周评价
          </label>
          <h3>{title}</h3>
          <p>{review}</p>
        </div>
      </section>
      <div className="records-head">
        <h2>每日午餐记录</h2>
        <small>共 {orders.length} 顿</small>
      </div>
      {orders.map((o) => (
        <div key={o.id}>
          <div className="record-date">
            11月{o.day}日 周
            {"日一二三四五六"[new Date(Date.UTC(2026, 10, o.day)).getUTCDay()]}
          </div>
          <article className="record">
            <div className="record-main">
              <Photo entry={o} />
              <div>
                <label>
                  {o.meal.shop}
                  <ChevronRight />
                </label>
                <h3>{o.meal.name}</h3>
                <small>已完成</small>
              </div>
              <div className="record-link">
                <b>{money(o.paid)}</b>
                <button onClick={() => open(o)}>
                  查看订单
                  <ChevronRight />
                </button>
              </div>
            </div>
            <div className="feedback">
              这顿吃得怎么样？
              <span />
              {[1, -1].map((v) => (
                <button
                  key={v}
                  aria-label={v === 1 ? "满意" : "不满意"}
                  aria-pressed={feedback[o.id] === v}
                  onClick={() => vote(o.id, v)}
                >
                  {v === 1 ? <ThumbsUp /> : <ThumbsDown />}
                </button>
              ))}
            </div>
          </article>
        </div>
      ))}
    </div>
  );
}
export function OrderDetail({
  entry: o,
  rated,
  reorder,
}: {
  entry: LunchOrder;
  rated: boolean;
  reorder: () => void;
}) {
  const fields = [
    ["期望时间", "立即配送"],
    ["配送地址", "晴禾创意园 · D座共享办公区（虚构）"],
    ["配送服务", "美团快送"],
    ["配送骑手", "小栗（模拟）"],
    ["订单号码", o.id],
    ["下单时间", "2026-11-" + String(o.day).padStart(2, "0") + " 11:42"],
    ["支付方式", "模拟支付（实付 " + money(o.paid) + "）"],
  ];
  return (
    <div className="order-detail">
      <section className="done">
        <div>
          <h2>订单已完成</h2>
          <p>{rated ? "感谢您的评价" : "本次午餐已送达"}，期待再次光临</p>
        </div>
        <button onClick={reorder}>再来一单</button>
      </section>
      <section>
        <h3>订单信息</h3>
        <dl>
          {fields.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h3>商品费用</h3>
        <h4>
          {o.meal.shop}
          <ChevronRight />
        </h4>
        <div className="bill-item">
          <Photo entry={o} />
          <div>
            <b>{o.meal.name}</b>
            <small>单人套餐 · ×1</small>
          </div>
          <b>{money(o.unitPrice)}</b>
        </div>
        {[
          ["打包费", money(o.packing)],
          ["配送费", money(o.delivery)],
          ["商家优惠", "-" + money(o.discount)],
        ].map(([key, value]) => (
          <p className="bill-line" key={key}>
            {key}
            <span>{value}</span>
          </p>
        ))}
        <div className="bill-total">
          <b>合计</b>
          <span>
            实付 <strong>{money(o.paid)}</strong>
          </span>
        </div>
      </section>
    </div>
  );
}
