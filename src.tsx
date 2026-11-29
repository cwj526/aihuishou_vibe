import {
  Zap,
  Wallet,
  Leaf,
  Shuffle,
  WandSparkles,
  Ellipsis,
  BriefcaseBusiness,
  Gift,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  SlidersHorizontal,
  Sparkles,
  Plus,
  X as Close,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
} from "lucide-react";
import React, { useState as S } from "react";
import { IPhone17Frame } from "./iPhone17Frame";
import { createRoot } from "react-dom/client";
import { meals, labels, fresh, habits } from "./data";
import "./style.css";
const pages = ["今天午饭吃什么", "今日午餐提案", "午餐日记", "我的"],
  icons = [Zap, Wallet, Leaf, Shuffle, BriefcaseBusiness, Gift],
  week = [3, 6, 1, 12, 4],
  paid = [30, 25, 29, 21, 23],
  rank = [4, 3, 6, 1, 5];
const img = (i: number) => (
  <img
    src={"/img/" + i + ".jpg"}
    alt={meals[i].name}
    onError={(e) => {
      e.currentTarget.onerror = null;
      e.currentTarget.src = "/bowl.svg";
    }}
  />
);
function AppShell() {
  const read = () =>
    Math.max(
      0,
      ["", "proposal", "diary", "me"].indexOf(location.hash.slice(1)),
    );
  const [page, P] = S(read),
    [modal, M] = S(""),
    [scene, U] = S(0),
    [noodle, N] = S(false),
    [msgs, A] = S<string[]>([]),
    [busy, B] = S(false),
    [f, F] = S(fresh),
    [d, D] = S(fresh),
    [ban, X] = S(["香菜", "洋葱"]),
    [habit, H] = S(habits.slice(0, 4)),
    [budget, V] = S(25),
    [more, E] = S(false),
    [pick, K] = S(0),
    [sel, T] = S<string[]>([]),
    [custom, C] = S(""),
    [votes, Q] = S<Record<number, number>>({}),
    [used, Y] = S<string[]>([]);
  const [draft, setDraft] = S<number | null>(null);
  const delivery = React.useRef(page === 1 ? 1 : 0);
  const content = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (page < 2) delivery.current = page;
    content.current?.scrollTo(0, 0);
  }, [page]);
  const pending = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [extras, setExtras] = S<string[]>([]),
    [draftExtras, setDraftExtras] = S<string[]>([]);
  React.useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") M("");
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
    };
  }, [modal]);
  React.useEffect(() => {
    const change = () => {
      clearTimeout(pending.current);
      B(false);
      P(read());
      M("");
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  function go(i: number) {
    clearTimeout(pending.current);
    B(false);
    M("");
    location.hash = ["", "proposal", "diary", "me"][i];
    P(i);
    content.current?.scrollTo(0, 0);
  }
  function send(i: number) {
    if (busy) return;
    setDraft(null);
    B(true);
    A(i < 12 ? [labels[i]] : [...msgs, labels[i]]);
    if (i < 12) {
      setExtras([]);
      U(i);
      N(false);
      F({
        ...fresh,
        t: [1, 8, 9].includes(i) ? 30 : 0,
        hi: { 2: 20, 9: 25, 10: 30 }[i] || 80,
        c: i === 10 ? "日料" : "全部",
      });
    } else if (i === 12) N(true);
    else F({ ...f, lo: Math.min(f.lo, 30), hi: 30 });
    content.current?.scrollTo(0, 0);
    pending.current = setTimeout(() => {
      B(false);
      go(1);
    }, 580);
  }
  function score(m: (typeof meals)[number]) {
    const has = (s: string) => Number(m.tags.includes(s));
    return (
      (noodle ? has("面条") * 20 : 0) +
      (!noodle && [8, 9].includes(scene) ? has("鱼肉") * 12 : 0) +
      ([3, 8, 11].includes(scene) ? has("少油") * 4 : 0) +
      (scene === 11 ? has("清淡") * 5 : 0) +
      (scene === 4
        ? -week.filter((id) => meals[id].c === m.c).length * 4 -
          week.filter((id) => meals[id].mainDishId === m.mainDishId).length * 8
        : 0) +
      (scene === 3 ? has("蔬菜") * 5 : 0) +
      (scene === 5 ? has("方便食用") * 8 : 0) +
      (scene === 1
        ? -m.t
        : scene === 2
          ? -m.p
          : scene === 6
            ? m.r * 30
            : scene === 7
              ? m.count * 10
              : 0) +
      Number(
        habit.includes("优先有主食") &&
          ["面条", "米饭", "杂粮"].some((x) => m.tags.includes(x)),
      ) +
      Number(
        habit.includes("荤素搭配") &&
          ["鸡肉", "鱼肉", "牛肉"].some((x) => m.tags.includes(x)),
      ) +
      Number(habit.includes(m.c + "优先")) +
      Number(habit.includes("少油少炸")) * (has("少油") - has("油炸")) +
      Number(habit.includes("清淡优先")) * has("清淡") +
      Number(
        habit.includes("外国菜系优先") &&
          ["日料", "韩餐", "西餐"].includes(m.c),
      ) +
      Number(
        habit.includes("高蛋白质") &&
          ["鸡蛋", "鱼肉", "鸡肉", "牛肉"].some((x) => m.tags.includes(x)),
      ) +
      2 / (1 + Math.abs(budget - m.p - m.fee))
    );
  }
  const list = meals
    .filter(
      (m) =>
        !ban.some((x) => m.ingredients.includes(x)) &&
        !(habit.includes(habits[0]) && m.mainDishId === "tomato_beef") &&
        m.p + m.fee >= f.lo &&
        m.p + m.fee <= f.hi &&
        (!f.t || m.t <= f.t) &&
        (f.c === "全部" || f.c === m.c),
    )
    .sort((a, b) =>
      f.sort === "价格最低"
        ? a.p + a.fee - b.p - b.fee
        : f.sort === "配送最快"
          ? a.t - b.t
          : f.sort === "评分最高"
            ? b.r - a.r
            : score(b) - score(a),
    );
  const edit = (s: string) => {
      M(s);
      C("");
      T([]);
    },
    panel = (s: string) => {
      setDraftExtras([...extras]);
      D({ ...f });
      M(s);
    },
    btn = (s: string, fn: () => void, cl = "") => (
      <button key={s} className={cl} onClick={fn}>
        {s === "＋ 添加" ? (
          <>
            <Plus />
            添加
          </>
        ) : cl === "tag" ? (
          <>
            {s.slice(0, -2)}
            <Close />
          </>
        ) : (
          s
        )}
      </button>
    );
  const priceText = f.lo ? `¥${f.lo}–${f.hi}` : `¥${f.hi}以内`;
  function demoOptions(items: string[]) {
    return (
      <div className="choices">
        {items.map((x) =>
          btn(
            x,
            () =>
              setDraftExtras(
                draftExtras.includes(x)
                  ? draftExtras.filter((k) => k !== x)
                  : [...draftExtras, x],
              ),
            draftExtras.includes(x) ? "selected" : "",
          ),
        )}
      </div>
    );
  }
  function reason(m: (typeof meals)[number]) {
    if (noodle && m.tags.includes("面条"))
      return "已换成你想吃的面条，预计" + m.t + "分钟送达。";
    if (!noodle && [8, 9].includes(scene) && m.tags.includes("鱼肉"))
      return (
        "今天想吃鱼，这份" +
        (m.tags.includes("少油") ? "少油，" : "") +
        "预计" +
        m.t +
        "分钟送达。"
      );
    if (scene === 4 && !week.some((id) => meals[id].c === m.c))
      return "本周午餐日记里还没吃过" + m.c + "，今天换个口味。";
    if (scene === 7 && m.count) return "你曾点过这份午餐" + m.count + "次。";
    if ([3, 8, 11].includes(scene) && m.tags.includes("少油"))
      return "这份套餐少油，适合今天的口味。";
    if (m.p + m.fee <= budget)
      return "含配送共" + (m.p + m.fee) + "元，在你的单餐预算内。";
    return "搭配时蔬和主食，预计" + m.t + "分钟送达。";
  }
  return (
    <main data-page={page}>
      <header className={page < 2 ? "delivery-header" : ""}>
        {page < 2 ? (
          <>
            {page === 1 ? (
              <button className="delivery-back" aria-label="返回对话" onClick={() => go(0)}>
                <ChevronLeft aria-hidden="true" />
              </button>
            ) : (
              <ChevronLeft aria-hidden="true" />
            )}
            <strong>{pages[page]}</strong>
            <Ellipsis aria-hidden="true" />
          </>
        ) : (
          <strong>{pages[page]}</strong>
        )}
      </header>
      <div className="app-content" ref={content} inert={!!modal}>
        {page === 0 ? (
          <>
            {!msgs.length ? (
              <>
                <div className="opening">
                  <img src="/lunch-buddy.png" alt="米饭搭子" />
                  <h1>
                    今天午饭，我来安排
                    <i className="rays" aria-hidden="true" />
                  </h1>
                </div>
                <div className="greeting">
                  <img src="/lunch-buddy.png" alt="" />
                  <p>昨天吃了番茄牛腩饭，今天帮你换个口味吧～</p>
                </div>
                <section className="scenarios">
                  <h2>
                    今天想怎么吃？
                    <i className="rays" aria-hidden="true" />
                  </h2>
                  <div className="quick">
                    {icons.map((Icon, i) => (
                      <button key={i} onClick={() => send(i + 1)}>
                        <span className={"tile tone" + i}>
                          <Icon />
                        </span>
                        <span>
                          <b>{labels[i + 1]}</b>
                          <small>
                            {
                              [
                                "优先快速送达",
                                "20元以内有主食",
                                "少油多蔬菜",
                                "尝点不一样的",
                                "气味小，方便吃",
                                "精选高品质好餐",
                              ][i]
                            }
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                  <button className="arrange" onClick={() => send(0)}>
                    <WandSparkles />
                    {labels[0]}
                    <ChevronRight />
                  </button>
                </section>
              </>
            ) : (
              <section className="conversation">
                <label>
                  <Sparkles /> 午餐搭子 · 模拟 AI
                </label>
                {msgs.map((x, i) => (
                  <React.Fragment key={i}>
                    <p className="bubble">{x}</p>
                    <div className="chat">
                      <img src="/lunch-buddy.png" alt="搭子" />
                      <p>
                        {busy && i === msgs.length - 1
                          ? "正在整理你的午餐需求…"
                          : "收到，已按这次的需求整理午餐提案。"}
                      </p>
                    </div>
                  </React.Fragment>
                ))}
                {!busy && (
                  <>
                    {btn("查看上次提案", () => go(1), "primary")}
                    <h4>调整这份提案</h4>
                    {[12, 13].map((i) => btn(labels[i], () => send(i)))}
                    {btn(
                      "重新选择",
                      () => {
                        A([]);
                        F(fresh);
                        U(0);
                        N(false);
                        setExtras([]);
                      },
                      "wide",
                    )}
                  </>
                )}
              </section>
            )}
          </>
        ) : page === 1 ? (
          <>
            <div className="filters">
              <div>
                {[f.sort, f.c === "全部" ? "菜品分类" : f.c, "全部筛选"].map(
                  (x, i) => (
                    <button
                      key={i}
                      onClick={() => panel(["排序", "分类", "全部筛选"][i])}
                    >
                      {x}
                      {i === 2 ? <SlidersHorizontal /> : <ChevronDown />}
                    </button>
                  ),
                )}
              </div>
              {(f.lo > 0 || f.hi < 80 || f.t > 0) && (
                <div className="applied">
                  {(f.lo > 0 || f.hi < 80) &&
                    btn(priceText, () => panel("全部筛选"))}
                  {f.t > 0 && btn(f.t + "分钟内", () => panel("全部筛选"))}
                </div>
              )}
            </div>
            <aside>
              为你推荐 <strong>{list.length}</strong> 份午餐
            </aside>
            {list.map((m) => (
              <article className="meal" key={m.i}>
                {img(m.i)}
                <div>
                  <label className="shop">{m.shop}</label>
                  <h3>{m.name}</h3>
                  <p>
                    {m.c} · 人均¥{m.p + 3}
                  </p>
                  <small>
                    {m.r}分　月售 {230 + m.i * 41}　{m.t}分钟
                  </small>
                  <p>{m.contents}</p>
                  <footer>
                    <strong>¥{m.p}</strong>
                    <small>配送¥{m.fee}</small>
                    {btn(
                      "就吃它",
                      () => {
                        K(m.i);
                        M("确认午餐");
                      },
                      "red",
                    )}
                  </footer>
                </div>
                <div className="reason">
                  <Sparkles />
                  {reason(m)}
                </div>
              </article>
            ))}
            {!list.length && (
              <section>
                暂无符合条件的午餐 {btn("调整筛选", () => panel("全部筛选"))}
              </section>
            )}
          </>
        ) : page === 2 ? (
          <>
            <section className="report">
              <label>本周午餐报告</label>
              <p>11月23日 — 11月29日</p>
              <div className="stats">
                {["128|本周花费 / 元", "25.6|每餐均价 / 元", "5|记录 / 顿"].map(
                  (x) => (
                    <div key={x}>
                      <b>{x.split("|")[0]}</b>
                      {x.split("|")[1]}
                    </div>
                  ),
                )}
              </div>
              <div className="review">
                <label>
                  <Sparkles /> AI 本周评价
                </label>
                <h2>不重样的干饭达人</h2>
                这周5顿午餐，5种不同主菜，平均每顿25.6元。工作可以重复，午饭可不能天天重样。
              </div>
            </section>
            <aside>每日午餐记录</aside>
            {week.map((id, i) => (
              <React.Fragment key={id}>
                <div className="date">
                  11月{27 - i}日 · 周{"五四三二一"[i]}
                </div>
                <article className="order">
                  {img(id)}
                  <div>
                    <label className="shop">{meals[id].shop}</label>
                    <h3>{meals[id].name}</h3>
                    <p>
                      实付 <b>¥{paid[i]}</b>
                    </p>
                    {btn("查看订单", () => {
                      K(id);
                      M("历史订单");
                    })}
                  </div>
                  <div className="feedback">
                    这顿吃得怎么样？
                    <span />
                    {[1, -1].map((v) => (
                      <button
                        key={v}
                        aria-label={v === 1 ? "赞" : "踩"}
                        aria-pressed={votes[id] === v}
                        onClick={() =>
                          Q({ ...votes, [id]: votes[id] === v ? 0 : v })
                        }
                      >
                        {v === 1 ? <ThumbsUp /> : <ThumbsDown />}
                      </button>
                    ))}
                  </div>
                </article>
              </React.Fragment>
            ))}
          </>
        ) : (
          <>
            {["我的忌口", "我的用餐排行", "饮食习惯", "午餐预算"].map(
              (s, i) => (
                <section key={s}>
                  <h2>
                    {s}
                    {[0, 2].includes(i) && (
                      <button className="right" onClick={() => edit(s)}>
                        <Plus />
                        添加
                      </button>
                    )}
                  </h2>
                  {i === 1 ? (
                    <>
                      {rank.slice(0, more ? 5 : 3).map((id, j) => (
                        <div className="rank" key={id}>
                          <em>{j + 1}</em>
                          {img(id)}
                          <div>
                            <b>{meals[id].name}</b>
                            <p>{meals[id].shop}</p>
                          </div>
                          <small>{meals[id].count}次</small>
                        </div>
                      ))}
                      {btn(more ? "收起" : "查看更多", () => E(!more), "wide")}
                    </>
                  ) : i === 3 ? (
                    <>
                      <strong className="money">{budget}</strong> 元 / 餐左右
                      <input
                        type="range"
                        aria-label="单餐预算"
                        min="10"
                        max="80"
                        step="5"
                        value={budget}
                        onChange={(e) => V(+e.target.value)}
                      />
                      <div className="ends">
                        <span>¥10</span>
                        <span>¥80</span>
                      </div>
                    </>
                  ) : (
                    <>
                      {(i === 0 ? ban : habit).map((x) =>
                        btn(
                          x + " ×",
                          () =>
                            i === 0
                              ? X(ban.filter((k) => k !== x))
                              : H(habit.filter((k) => k !== x)),
                          "tag",
                        ),
                      )}
                      {i === 2 && (
                        <>
                          <hr />
                          <h4>AI 发现的新习惯</h4>
                          {["高蛋白质", "外国菜系优先"]
                            .filter(
                              (x) => !used.includes(x) && !habit.includes(x),
                            )
                            .map((x) => (
                              <p key={x}>
                                {x}
                                {btn(
                                  "＋ 添加",
                                  () => {
                                    H([...habit, x]);
                                    Y([...used, x]);
                                  },
                                  "right",
                                )}
                              </p>
                            ))}
                        </>
                      )}
                    </>
                  )}
                </section>
              ),
            )}
          </>
        )}
      </div>
      {page === 0 && (
        <div className="composer">
          <button
            className="prompt"
            disabled={busy}
            onClick={() => M("选择预设需求")}
          >
            {draft === null ? "试着告诉我你的想法..." : labels[draft]}
          </button>
          <button
            aria-label="发送需求"
            className="send"
            disabled={busy || draft === null}
            onClick={() => draft !== null && send(draft)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M20.8 2.7 2.9 9.6c-.9.4-.9 1.5.1 1.8l6 1.9 7.1-6.2-5.5 7.7 1.7 5.5c.3 1 1.5 1.1 2 .2l7.8-16.4c.5-1-.3-1.9-1.3-1.4Z"
              />
            </svg>
          </button>
        </div>
      )}

      <nav>
        {[0, 2, 3].map((n, i) => (
          <button
            aria-current={(page < 2 ? 0 : page) === n ? "page" : undefined}
            className={(page < 2 ? 0 : page) === n ? "active" : ""}
            key={n}
            onClick={() => go(n === 0 && page > 1 ? delivery.current : n)}
          >
            <b>
              <svg
                aria-hidden="true"
                viewBox="0 0 28 28"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {i === 0 ? (
                  <path d="M4 19v-5a10 10 0 0 1 19-4l2 5H14v6H8z M18 10h2" />
                ) : i === 1 ? (
                  <>
                    <rect x="4.5" y="3" width="19" height="22" rx="4" />
                    <path d="M10 11h8m-8 6h7" />
                  </>
                ) : (
                  <>
                    <circle cx="14" cy="14" r="11" />
                    <path d="M10 16q4 5 8 0" />
                  </>
                )}
              </svg>
            </b>
            {["外卖", "午餐日记", "我的"][i]}
          </button>
        ))}
      </nav>
      {modal && (
        <div
          className={
            "shade " +
            (["排序", "分类", "全部筛选"].includes(modal) ? "top" : "")
          }
          onClick={() => M("")}
        >
          <div
            className="sheet"
            role="dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>
              {modal}
              {
                <button
                  aria-label="关闭弹窗"
                  className="right"
                  onClick={() => M("")}
                >
                  <Close />
                </button>
              }
            </h2>
            {modal === "选择预设需求" ? (
              labels.slice(8, 12).map((x, i) => (
                <button
                  key={x}
                  className="sentence"
                  onClick={() => {
                    setDraft(i + 8);
                    M("");
                  }}
                >
                  <MessageCircle />
                  {x}
                  <ChevronRight />
                </button>
              ))
            ) : ["排序", "分类", "全部筛选"].includes(modal) ? (
              <>
                {modal === "全部筛选" && (
                  <>
                    <h4>
                      省钱福利 <small>仅展示</small>
                    </h4>
                    <div className="options muted">
                      {demoOptions([
                        "神券商家",
                        "新客立减",
                        "免配送费",
                        "0元起送",
                      ])}
                    </div>
                    <h4>
                      午餐价格 <small>含配送费</small>
                    </h4>
                    <div className="ends">
                      <b>¥{d.lo}</b>
                      <b>¥{d.hi}</b>
                    </div>
                    <div
                      className="dual"
                      style={
                        {
                          "--lo": d.lo * 1.25 + "%",
                          "--hi": d.hi * 1.25 + "%",
                        } as React.CSSProperties
                      }
                    >
                      {(["lo", "hi"] as const).map((k) => (
                        <input
                          key={k}
                          aria-label={k === "lo" ? "最低价格" : "最高价格"}
                          type="range"
                          min="0"
                          max="80"
                          value={d[k]}
                          style={{ zIndex: k === "lo" && d.hi === 80 ? 2 : 1 }}
                          onChange={(e) =>
                            D({
                              ...d,
                              [k]:
                                k === "lo"
                                  ? Math.min(+e.target.value, d.hi)
                                  : Math.max(+e.target.value, d.lo),
                            })
                          }
                        />
                      ))}
                    </div>
                    <h4>配送速度及距离</h4>
                    {[0, 30, 40, 50].map((t) =>
                      btn(
                        t ? t + "分钟" : "不限",
                        () => D({ ...d, t }),
                        d.t === t ? "yellow" : "",
                      ),
                    )}
                  </>
                )}
                {modal === "全部筛选" &&
                  demoOptions(["1公里内", "2公里内", "3公里内", "5公里内"])}
                {modal === "分类" && (
                  <>
                    <h4>菜品分类</h4>
                    {[
                      "全部",
                      "中餐",
                      "粉面",
                      "日料",
                      "西餐",
                      "轻食",
                      "韩餐",
                    ].map((c) =>
                      btn(c, () => D({ ...d, c }), d.c === c ? "yellow" : ""),
                    )}
                  </>
                )}
                {modal === "排序" && (
                  <>
                    <h4>综合排序</h4>
                    {["智能推荐", "价格最低", "配送最快", "评分最高"].map(
                      (sort) =>
                        btn(
                          sort,
                          () => D({ ...d, sort }),
                          d.sort === sort ? "yellow" : "",
                        ),
                    )}
                  </>
                )}
                {modal === "全部筛选" && (
                  <>
                    <h4>
                      商家特色 <small>仅展示</small>
                    </h4>
                    {demoOptions([
                      "堂食店",
                      "新商家",
                      "美团配送",
                      "去自取",
                      "跨天预定",
                      "线上开票",
                      "赠准时宝",
                      "放心吃",
                    ])}
                    <h4>
                      品质 <small>仅展示</small>
                    </h4>
                    {demoOptions(["必点榜", "点评高分", "4.6分以上"])}
                  </>
                )}
                <div className="actions">
                  {btn("重置", () => {
                    D({ ...fresh });
                    setDraftExtras([]);
                  })}
                  {btn(
                    "完成",
                    () => {
                      setExtras([...draftExtras]);
                      F(d);
                      M("");
                    },
                    "yellow",
                  )}
                </div>
              </>
            ) : ["我的忌口", "饮食习惯"].includes(modal) ? (
              <>
                {(modal === "我的忌口"
                  ? ["香菜", "洋葱", "鱼肉", "鸡蛋", "牛肉", "葱", "鸡肉"]
                  : habits
                ).map((x) =>
                  btn(
                    x,
                    () =>
                      T(
                        sel.includes(x)
                          ? sel.filter((k) => k !== x)
                          : [...sel, x],
                      ),
                    sel.includes(x) ? "yellow" : "",
                  ),
                )}
                <input
                  placeholder="输入自定义名称"
                  value={custom}
                  onChange={(e) => C(e.target.value)}
                />
                {btn(
                  "确认添加",
                  () => {
                    const next = [
                      ...new Set(
                        [
                          ...(modal === "我的忌口" ? ban : habit),
                          ...sel,
                          custom.trim(),
                        ].filter(Boolean),
                      ),
                    ];
                    modal === "我的忌口" ? X(next) : H(next);
                    M("");
                  },
                  "primary",
                )}
              </>
            ) : (
              <>
                <div className="summary">
                  {img(pick)}
                  <div>
                    <label className="shop">{meals[pick].shop}</label>
                    <h3>{meals[pick].name}</h3>
                    <small>{meals[pick].contents}</small>
                  </div>
                </div>
                <p>
                  {modal === "历史订单" ? "历史实付" : "预计合计"} ¥
                  {modal === "历史订单"
                    ? paid[week.indexOf(pick)]
                    : meals[pick].p + meals[pick].fee}
                </p>
                {modal === "确认午餐" ? (
                  <div className="actions">
                    {btn("取消", () => M(""))}
                    {btn("模拟确认", () => M("已模拟选定今日午餐"), "yellow")}
                  </div>
                ) : modal === "历史订单" ? (
                  btn("关闭", () => M(""))
                ) : (
                  <>
                    {btn("返回首页", () => go(0))}
                    {btn("查看午餐日记", () => go(2), "yellow")}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <IPhone17Frame>
    <AppShell />
  </IPhone17Frame>,
);
