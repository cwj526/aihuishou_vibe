import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { meals, deliveredPrice } from "./data";
import "./diary.css";

function item(name: string, image: string, unitPrice: number, quantity = 1) {
  return { name, image, unitPrice, quantity };
}
function dish(name: string, asset: string, unitPrice: number) {
  return item(name, "/order-items/" + asset + ".webp", unitPrice);
}
function whole(mealId: number, unitPrice: number) {
  return item(meals[mealId].name, "/img/" + mealId + ".jpg", unitPrice);
}
const rice = (name: string) => dish(name, "rice", 3);
const greens = dish("清炒时蔬", "greens", 3);
const chicken = dish("香菇滑鸡", "chicken", 17);
function order(
  day: number,
  orderTime: string,
  mealId: number,
  ...items: ReturnType<typeof item>[]
) {
  const meal = meals[mealId],
    packing = 1,
    delivery = meal.fee,
    discount = packing + delivery;
  return {
    day,
    date: "2026-11-" + String(day).padStart(2, "0"),
    selected: false,
    orderTime,
    meal,
    items,
    quantity: items.reduce((sum, i) => sum + i.quantity, 0),
    packing,
    delivery,
    discount,
    paid:
      items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0) +
      packing +
      delivery -
      discount,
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
      order(
        27,
        "12:06",
        3,
        dish("照烧三文鱼", "salmon", 23),
        rice("日式米饭"),
        dish("盐水毛豆", "edamame", 4),
      ),
      order(
        26,
        "11:48",
        6,
        dish("番茄炖牛腩", "brisket", 19),
        rice("香软米饭"),
        greens,
      ),
      order(25, "12:18", 9, whole(9, 29)),
      order(
        24,
        "11:39",
        12,
        dish("牛肉面", "beef-noodles", 16),
        dish("卤蛋", "egg", 2),
        dish("凉拌黄瓜", "cucumber", 3),
      ),
      order(23, "11:56", 8, whole(8, 20), dish("凉拌黄瓜", "cucumber", 3)),
    ],
  },
  {
    range: "11.16 — 11.22 · 上周",
    title: "办公室省钱王",
    review:
      "四顿午餐，每顿都在20元以内。蒸蛋豆腐饭和热汤面轮着吃，省下预算也吃得满足。",
    orders: [
      order(20, "12:09", 11, dish("蒸蛋豆腐", "tofu", 15), rice("白米饭")),
      order(19, "11:47", 5, whole(5, 17), dish("卤蛋", "egg", 2)),
      order(17, "12:21", 15, whole(15, 16)),
      order(16, "11:53", 13, whole(13, 20)),
    ],
  },
  {
    range: "11.09 — 11.15 · 前两周",
    title: "清爽派干饭人",
    review:
      "清蒸鲈鱼、鸡胸肉谷物碗和香菇滑鸡，这周的三顿午餐都选了少油的搭配。",
    orders: [
      order(13, "11:45", 1, dish("清蒸鲈鱼", "bass", 22), rice("白米饭")),
      order(11, "12:14", 8, whole(8, 28)),
      order(9, "11:58", 4, chicken, rice("香软米饭"), greens),
    ],
  },
];
export type LunchOrder = ReturnType<typeof order>;
export const completedOrders = weeks
  .flatMap((w) => w.orders)
  .sort((a, b) => (b.date + b.orderTime).localeCompare(a.date + a.orderTime));
export const latestMeal = completedOrders[0];
export function lastMealLabel(date: string, now = new Date()) {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const local = [
    yesterday.getFullYear(),
    String(yesterday.getMonth() + 1).padStart(2, "0"),
    String(yesterday.getDate()).padStart(2, "0"),
  ].join("-");
  return date === local ? "昨天" : "上次午餐";
}
export function selection(mealId: number): LunchOrder {
  const meal = meals[mealId],
    now = new Date();
  return {
    ...order(
      now.getDate(),
      now.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
      mealId,
      whole(mealId, meal.p),
    ),
    date: [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-"),
    id: "selected-" + mealId,
    selected: true,
    packing: 0,
    discount: 0,
    paid: deliveredPrice(meal),
  };
}
const money = (v: number) => "¥" + v.toFixed(2);
export function Diary({
  index,
  selections,
  change,
  feedback,
  vote,
  open,
}: {
  index: number;
  selections: LunchOrder[];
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
        <small>已完成 {orders.length} 顿</small>
      </div>
      {[...(index === 0 ? selections : []), ...orders].map((o) => (
        <article key={o.id} id={o.id} className="record">
          <div className="record-heading">
            <img
              className="shop-logo"
              src={
                o.selected
                  ? o.items[0].image
                  : "/shop-logos/" + o.meal.shop + ".svg"
              }
              alt=""
            />
            <div>
              <b>
                {o.meal.shop}
                <ChevronRight />
              </b>
              <small className="record-time">
                {o.selected
                  ? "本次会话"
                  : `11月${o.day}日 周${"日一二三四五六"[new Date(o.date + "T12:00:00").getDay()]}`}{" "}
                {o.orderTime}
              </small>
            </div>
            <small>{o.selected ? "模拟选定" : "已完成"}</small>
          </div>
          <div className="record-main">
            <div className="record-items">
              {o.items.map((i) => (
                <figure key={i.name}>
                  <img src={i.image} alt={i.name} />
                  <figcaption>{i.name}</figcaption>
                </figure>
              ))}
            </div>
            <div className="record-link">
              <b>{money(o.paid)}</b>
              <small>
                {o.selected ? "预计含配送" : "共" + o.quantity + "件"}
              </small>
            </div>
          </div>
          <div className="feedback">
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
            {!o.selected && (
              <button className="view-order" onClick={() => open(o)}>
                查看订单
              </button>
            )}
          </div>
        </article>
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
    [
      "下单时间",
      "2026-11-" + String(o.day).padStart(2, "0") + " " + o.orderTime,
    ],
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
        {o.items.map((i) => (
          <div className="bill-item" key={i.name}>
            <img src={i.image} alt={i.name} />
            <div>
              <b>{i.name}</b>
              <small>×{i.quantity}</small>
            </div>
            <b>{money(i.unitPrice)}</b>
          </div>
        ))}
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
